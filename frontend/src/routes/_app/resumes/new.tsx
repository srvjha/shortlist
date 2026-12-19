import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  FilePlusIcon,
  FileWarningIcon,
  SparklesIcon,
  EyeOffIcon,
  FileUpIcon,
  UploadCloudIcon,
  UserRoundIcon,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from '@/lib/toast'
import { z } from 'zod'
import { PageHeader } from '@/components/app/page-header'
import { PdfPreview } from '@/components/editor/pdf-preview'
import {
  TemplatePicker,
  layoutOptions,
} from '@/components/templates/template-picker'
import {
  BlankPageSheet,
  LatexSheet,
  ResumeSheet,
} from '@/components/app/paper-sheets'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { ApiError, api, errorMessage, unwrap } from '@/lib/api/client'
import { upgradeAction } from '@/lib/api/errors'
import { jobBody } from '@/lib/job-input'
import {
  customTemplatesQuery,
  profileQuery,
  queryKeys,
  usageQuery,
} from '@/lib/api/queries'
import type {
  CreateResumeBody,
  ResumeContent,
  ResumeDetail,
} from '@/lib/api/types'
import { usePdfPreview } from '@/hooks/use-pdf-preview'
import { recommendTemplate, templateForRole } from '@/lib/recommend-template'
import { FILE_UNREADABLE, copyPickedFile, uploadFile } from '@/lib/upload'
import { track } from '@/lib/analytics'
import type { TemplateRecommendation } from '@/lib/recommend-template'
import { site } from '@/lib/site'
import { blankLatex, templateCatalog } from '@/lib/templates'
import type { TemplateId } from '@/lib/templates'
import { cn } from '@/lib/utils'

const searchSchema = z.object({
  template: z.string().optional(),
  customTemplate: z.string().optional(),
  source: z.enum(['blank', 'profile', 'upload', 'tex', 'ai']).optional(),
})

export const Route = createFileRoute('/_app/resumes/new')({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: `New resume | ${site.name}` }] }),
  loader: ({ context }) => context.queryClient.prefetchQuery(profileQuery),
  component: NewResumePage,
})

type Source = 'profile' | 'upload' | 'ai' | 'tex' | 'blank'

// Two choices up front; each groups the sources it covers.
const starts = [
  {
    id: 'import',
    icon: FileUpIcon,
    title: 'Import my resume',
    body: 'A PDF, .tex or text file, or paste it in',
    options: [
      { id: 'upload', label: 'File or text' },
      { id: 'tex', label: 'LaTeX or Overleaf code' },
    ],
  },
  {
    id: 'fresh',
    icon: FilePlusIcon,
    title: 'Start fresh',
    body: 'Write it with AI from a few notes, use your profile, or fill in a blank layout',
    options: [
      { id: 'ai', label: 'Write with AI' },
      { id: 'profile', label: 'From my profile' },
      { id: 'blank', label: 'Blank layout' },
    ],
  },
] as const

// Set by the ATS checker and Roast my CV before sending someone here.
const pendingJobKey = 'shortlist:pending-job'
// Left by the ATS checker, so the resume just checked doesn't have to be uploaded again.
const pendingResumeKey = 'shortlist:pending-resume'

function NewResumePage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: profile, isSuccess: profileLoaded } = useQuery(profileQuery)
  const hasProfile = Boolean(profile?.updatedAt)
  // Only offer to save over the profile once it is known to be empty, not while loading or failed.
  const canSaveProfile = profileLoaded && !hasProfile

  const { data: customTemplates } = useQuery(customTemplatesQuery)
  const initialTemplate = templateCatalog.some((t) => t.id === search.template)
    ? (search.template as TemplateId)
    : 'developer'
  // What a blank start begins from: a layout, the blank LaTeX page, or one of the user's templates.
  // Null until picked here or on the templates page, so it follows the role typed in the job box.
  const [pickedBlank, setBlankStart] = useState<string | null>(
    search.customTemplate
      ? `custom:${search.customTemplate}`
      : search.template === 'blank'
        ? 'blank-page'
        : search.template === initialTemplate
          ? initialTemplate
          : null,
  )
  const [source, setSource] = useState<Source>(
    search.source ?? (hasProfile ? 'profile' : 'upload'),
  )
  const [title, setTitle] = useState('')
  const [templateId, setTemplateId] = useState<TemplateId>(initialTemplate)
  const [texSource, setTexSource] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [pastedText, setPastedText] = useState('')
  // Null until edited, so a role typed in the job box fills it in.
  const [role, setRole] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [notResume, setNotResume] = useState<ImportResult | null>(null)
  // Optional: a job post, its link, or just a role. The editor then opens ready to tailor to it.
  const [job, setJob] = useState('')
  useEffect(() => {
    const pending = sessionStorage.getItem(pendingJobKey)
    const resumeText = sessionStorage.getItem(pendingResumeKey)
    sessionStorage.removeItem(pendingJobKey)
    sessionStorage.removeItem(pendingResumeKey)
    if (pending) setJob((current) => current || pending)
    if (resumeText) setPastedText((current) => current || resumeText)
  }, [])
  const typedJob = job.trim()
  // A short single line is a role ("Marketing intern"), not a pasted description or a link.
  const jobRole =
    /^[^\n]{2,60}$/.test(typedJob) && 'rawText' in jobBody(typedJob)
      ? typedJob
      : ''
  // Asked after reading a resume when the job box was left empty: confirm the field we guessed, or name a role.
  const [fieldAnswer, setFieldAnswer] = useState<'yes' | 'no' | null>(null)
  const [reviewRole, setReviewRole] = useState('')
  const wanted = typedJob || reviewRole.trim()
  const draftRole = role ?? jobRole
  const blankStart = pickedBlank ?? templateForRole(jobRole) ?? 'developer'
  const { data: usage } = useQuery(usageQuery)
  // Free gets one draft per account; paid plans a monthly allowance; an own AI key has no limit.
  const draftsLeft = usage
    ? usage.ownAiKey
      ? Infinity
      : Math.max(0, usage.draft.limit - usage.draft.used)
    : 1
  const [texChoice, setTexChoice] = useState<'code' | 'form'>('code')
  const [saveToProfile, setSaveToProfile] = useState(true)
  const [dragging, setDragging] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  // Uploaded LaTeX, read in the browser so it can be previewed before creating.
  const [fileTex, setFileTex] = useState('')
  // What the AI read from an uploaded or pasted resume, shown for review before creating.
  const [imported, setImported] = useState<ResumeContent | null>(null)
  const [recommendation, setRecommendation] =
    useState<TemplateRecommendation | null>(null)
  // PDF lines the AI skipped. Placed ones are already in the import as hidden bullets.
  const [missed, setMissed] = useState<Missed>([])
  // The source PDF's link style, so an import that named its links ("LinkedIn") keeps doing so.
  const [linkStyle, setLinkStyle] = useState<ResumeDetail['layout']['links']>()
  const [choosingTemplate, setChoosingTemplate] = useState(false)

  const isTexFile = file ? /\.tex$/i.test(file.name) : false
  const customTemplate =
    source === 'blank' && blankStart.startsWith('custom:')
      ? customTemplates?.find((t) => `custom:${t.id}` === blankStart)
      : undefined
  const makesCodeResume =
    source === 'tex' ||
    (source === 'upload' && isTexFile && texChoice === 'code')
  // A blank layout or LaTeX code has nothing to tailor yet, so its job is only saved with it.
  const canTailor = !makesCodeResume && source !== 'blank'
  const start = source === 'upload' || source === 'tex' ? 'import' : 'fresh'

  const previewInput =
    (source === 'upload' || source === 'ai') && imported
      ? {
          content: imported,
          templateId,
          ...(linkStyle && {
            layout: { spacing: 'normal' as const, links: linkStyle },
          }),
        }
      : source === 'upload' && makesCodeResume && fileTex
        ? { texSource: fileTex }
        : source === 'tex' && texSource.trim()
          ? { texSource }
          : null
  const preview = usePdfPreview(previewInput)
  // Only for an imported resume with no job yet, and not when a template was already picked on the templates page.
  const asksField = source === 'upload' && !typedJob && !search.template
  const guessedField = recommendation?.field
  const templateName =
    templateCatalog.find((t) => t.id === templateId)?.name ?? 'Developer'

  async function importContent(): Promise<ImportResult> {
    if (file) {
      const uploadId = await uploadFile(file)
      return unwrap(api.POST('/v1/imports', { body: { uploadId } }))
    }
    if (source === 'ai') {
      const draft = await unwrap(
        api.POST('/v1/resume-drafts', {
          body: { role: draftRole.trim(), notes: notes.trim() },
        }),
      )
      return { content: draft.content, missed: [] }
    }
    return unwrap(api.POST('/v1/imports', { body: { text: pastedText } }))
  }

  function applyImport({
    content,
    missed: skipped,
    linkStyle: style,
  }: ImportResult) {
    setImported(content)
    // A template picked before arriving here (from the templates page) is kept.
    // The role they're applying for beats the field their past jobs point to.
    if (!search.template) {
      const recommended = recommendTemplate(content)
      setTemplateId(templateForRole(jobRole) ?? recommended.templateId)
      setRecommendation(recommended)
    }
    setFieldAnswer(null)
    setReviewRole('')
    setMissed(skipped)
    setLinkStyle(style)
    setChoosingTemplate(false)
    if (!title && !jobRole && content.basics.name) setTitle(content.basics.name)
  }

  const read = useMutation({
    mutationFn: importContent,
    // A cover letter or other document picked by mistake waits for the user's choice instead of becoming a resume.
    onSuccess: (result) => {
      if (result.documentType && result.documentType !== 'resume')
        setNotResume(result)
      else applyImport(result)
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError && error.code === 'AI_NOT_CONFIGURED'
          ? 'Importing needs AI, which is not set up yet. Start fresh with a blank layout, or paste LaTeX code instead.'
          : errorMessage(error),
      )
    },
  })

  const create = useMutation({
    mutationFn: async () => {
      const name =
        title.trim() || jobRole || reviewRole.trim() || 'Untitled resume'
      let body: CreateResumeBody

      if (makesCodeResume) {
        const tex = source === 'tex' ? texSource : fileTex
        body = {
          title: name,
          mode: 'code',
          source: { type: 'tex', texSource: tex },
        }
      } else if (source === 'upload' || source === 'ai') {
        const content = imported ?? (await importContent()).content
        if (saveToProfile && canSaveProfile) {
          await unwrap(api.PUT('/v1/profile', { body: { content } }))
          queryClient.invalidateQueries({ queryKey: ['profile'] })
        }
        body = {
          title: name,
          mode: 'structured',
          templateId,
          ...(linkStyle && { layout: { spacing: 'normal', links: linkStyle } }),
          source: { type: 'content', content },
        }
      } else if (source === 'blank' && blankStart === 'blank-page') {
        body = {
          title: name,
          mode: 'code',
          source: { type: 'tex', texSource: blankLatex },
        }
      } else if (customTemplate) {
        body = {
          title: name,
          mode: customTemplate.mode,
          ...(customTemplate.templateId && {
            templateId: customTemplate.templateId,
          }),
          source: {
            type: 'customTemplate',
            customTemplateId: customTemplate.id,
          },
        }
      } else {
        body = {
          title: name,
          mode: 'structured',
          templateId: source === 'blank' ? blankStart : templateId,
          source: { type: source },
        }
      }
      track('new_resume_job_step', {
        answered: Boolean(wanted),
        source,
        ...(fieldAnswer && { field_answer: fieldAnswer }),
        from_review: !typedJob && Boolean(wanted),
      })
      const saveJob = async () =>
        (await unwrap(api.POST('/v1/jobs', { body: jobBody(wanted) }))).id
      // A job that can't be read never blocks making the resume; it can be added from the editor.
      const jobId = !wanted
        ? undefined
        : await saveJob().catch((error: unknown) => {
            toast.error(
              `The job wasn't added: ${errorMessage(error)} Add it from Chat with AI in the editor.`,
            )
            return undefined
          })
      const resume = await unwrap(
        api.POST('/v1/resumes', { body: { ...body, jobId } }),
      )
      return { resume, jobId }
    },
    onSuccess: ({ resume, jobId }) => {
      const tailor = canTailor ? jobId : undefined
      queryClient.invalidateQueries({ queryKey: ['resumes'] })
      queryClient.invalidateQueries({ queryKey: ['usage'] })
      if (jobId) queryClient.invalidateQueries({ queryKey: queryKeys.jobs })
      navigate({
        to: '/resumes/$resumeId',
        params: { resumeId: resume.id },
        search: { created: true, ...(tailor && { tailor }) },
      })
    },
    onError: (error) => {
      if (error instanceof ApiError && error.code === 'AI_NOT_CONFIGURED') {
        toast.error(
          'Importing needs AI, which is not set up yet. Start fresh with a blank layout, or paste LaTeX code instead.',
        )
      } else {
        toast.error(errorMessage(error), upgradeAction(error))
      }
    },
  })

  const canSubmit =
    source === 'tex'
      ? texSource.trim().length > 0
      : source === 'upload'
        ? Boolean(file) || pastedText.trim().length >= 20
        : source === 'ai'
          ? draftRole.trim().length >= 2 &&
            notes.trim().length >= 40 &&
            draftsLeft > 0
          : source === 'profile'
            ? hasProfile
            : !blankStart.startsWith('custom:') || Boolean(customTemplate)

  // A PDF or text resume is read by the AI first, then reviewed with a live preview.
  const readsFirst =
    (source === 'upload' && !makesCodeResume) || source === 'ai'
  const busy = create.isPending || read.isPending

  async function pickFile(picked: File | undefined) {
    if (!picked) return
    if (picked.size > 5 * 1024 * 1024) {
      toast.error(
        'That file is over 5 MB. Export a smaller PDF or paste the text instead.',
      )
      return
    }
    const next = await copyPickedFile(picked)
    if (!next) {
      toast.error(FILE_UNREADABLE)
      return
    }
    setFile(next)
    setImported(null)
    setNotResume(null)
    setFileTex('')
    if (/\.tex$/i.test(next.name)) void next.text().then(setFileTex)
    if (!title && !jobRole) setTitle(next.name.replace(/\.[^.]+$/, ''))
  }

  // Checked here, not only by the API, so nobody fills in the form or spends an import to be turned away at the end.
  if (usage && usage.resumes.used >= usage.resumes.limit && !create.isPending)
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-5 py-8 sm:px-8">
        <PageHeader title="New resume" />
        <Alert>
          <SparklesIcon />
          <AlertTitle>The Free plan includes 1 resume</AlertTitle>
          <AlertDescription>
            Nothing is locked: you can keep editing the one you have. Basic and
            Pro include unlimited resumes.{' '}
            <Link to="/pricing" className="underline underline-offset-4">
              See plans
            </Link>
          </AlertDescription>
        </Alert>
        <Button variant="outline" className="self-start" asChild>
          <Link to="/workspace">Back to my resume</Link>
        </Button>
      </div>
    )

  return (
    <div
      className={cn(
        'mx-auto flex w-full flex-col gap-8 px-5 py-8 sm:px-8',
        previewInput ? 'max-w-7xl' : 'max-w-4xl',
      )}
    >
      <PageHeader
        title="New resume"
        description="Tell us the job if you have one, then import your resume or start fresh."
      />

      <div
        className={cn(
          previewInput &&
            'grid items-start gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]',
        )}
      >
        {(source === 'upload' || source === 'ai') && imported ? (
          <section
            aria-labelledby="review"
            className="@container flex flex-col gap-6"
          >
            <div className="flex flex-col gap-2">
              <h2 id="review" className="text-2xl font-semibold tracking-tight">
                {source === 'ai'
                  ? "Here's your first draft"
                  : 'We read your resume'}
              </h2>
              <p className="text-muted-foreground">
                {source === 'ai'
                  ? 'Written only from your notes. Check it in the preview, then create it and add anything missing in the editor.'
                  : 'Check it in the preview, then create the resume below. It opens in the editor, where you can fix anything and tailor it to a job with Chat with AI.'}
              </p>
            </div>
            <dl className="grid gap-3 rounded-lg border bg-card p-4 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-6">
              <dt className="text-muted-foreground">Name</dt>
              <dd className="font-medium">
                {imported.basics.name || 'Not found'}
              </dd>
              <dt className="text-muted-foreground">Sections</dt>
              <dd>
                {imported.sections.map((section) => section.title).join(', ') ||
                  'None found'}
              </dd>
              <dt className="text-muted-foreground">Template</dt>
              <dd>
                <span className="font-medium">{templateName}</span>
                {recommendation?.templateId === templateId && (
                  <span className="text-muted-foreground">
                    {' '}
                    (recommended). {recommendation.reason}
                  </span>
                )}
              </dd>
            </dl>
            {imported.sections.length === 0 && (
              <Alert>
                <FileWarningIcon />
                <AlertTitle>No resume sections found in this file</AlertTitle>
                <AlertDescription>
                  You can still create it and fill it in from the editor, or
                  start over with your resume.
                </AlertDescription>
              </Alert>
            )}
            {asksField && (
              <div className="flex flex-col gap-3 rounded-lg border bg-card p-4">
                {guessedField && fieldAnswer === null ? (
                  <>
                    <p className="font-medium">
                      This looks like a{' '}
                      <mark className="rounded-[2px] bg-highlight/70 px-1 text-inherit">
                        {guessedField}
                      </mark>{' '}
                      resume. Is that what you're applying for?
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="max-sm:h-11"
                        onClick={() => setFieldAnswer('yes')}
                      >
                        Yes
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="max-sm:h-11"
                        onClick={() => setFieldAnswer('no')}
                      >
                        No, something else
                      </Button>
                    </div>
                  </>
                ) : fieldAnswer === 'yes' ? (
                  <p className="text-sm text-muted-foreground">
                    Got it, the {templateName} template suits that.{' '}
                    <button
                      type="button"
                      className="underline underline-offset-4"
                      onClick={() => setFieldAnswer('no')}
                    >
                      Applying for something else?
                    </button>
                  </p>
                ) : (
                  <Field>
                    <FieldLabel htmlFor="review-role">
                      What role are you applying for? (optional)
                    </FieldLabel>
                    <Input
                      id="review-role"
                      className="max-sm:h-11"
                      autoComplete="off"
                      placeholder="Data analyst"
                      value={reviewRole}
                      onChange={(event) => {
                        setReviewRole(event.target.value)
                        setTemplateId(
                          templateForRole(event.target.value) ??
                            recommendation?.templateId ??
                            templateId,
                        )
                      }}
                    />
                    <FieldDescription>
                      We pick a template that fits it, and your resume opens
                      ready to tailor to it.
                    </FieldDescription>
                  </Field>
                )}
              </div>
            )}
            <MissedLines missed={missed} />
            <Field className="max-w-md">
              <FieldLabel htmlFor="review-title">Resume name</FieldLabel>
              <Input
                className="max-sm:h-11"
                id="review-title"
                autoComplete="off"
                placeholder={jobRole || 'Untitled resume'}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </Field>
            {canSaveProfile && (
              <Field orientation="horizontal">
                <Checkbox
                  id="review-save-profile"
                  checked={saveToProfile}
                  onCheckedChange={(checked) =>
                    setSaveToProfile(checked === true)
                  }
                />
                <FieldLabel
                  htmlFor="review-save-profile"
                  className="font-normal"
                >
                  Also save it as my profile, so future resumes can start from
                  it
                </FieldLabel>
              </Field>
            )}

            {choosingTemplate && (
              <TemplatePicker
                value={templateId}
                onChange={(value) => setTemplateId(value as TemplateId)}
                description="The preview updates as you pick. You can switch again anytime in the editor."
                options={layoutOptions()}
              />
            )}

            <div className="flex flex-wrap items-center gap-3 border-t pt-6">
              <Button
                size="lg"
                className="max-sm:h-11"
                disabled={create.isPending}
                onClick={() => create.mutate()}
              >
                {create.isPending && <Spinner data-icon="inline-start" />}
                Create resume with {templateName}
              </Button>
              {!choosingTemplate && (
                <Button
                  size="lg"
                  className="max-sm:h-11"
                  variant="outline"
                  onClick={() => setChoosingTemplate(true)}
                >
                  Choose a different template
                </Button>
              )}
              <Button
                size="lg"
                className="max-sm:h-11"
                variant="ghost"
                onClick={() => setImported(null)}
              >
                Start over
              </Button>
            </div>
          </section>
        ) : (
          <form
            className="@container"
            onSubmit={(event) => {
              event.preventDefault()
              if (!canSubmit) return
              if (readsFirst) read.mutate()
              else create.mutate()
            }}
          >
            <FieldGroup className="gap-8">
              <Field className="max-w-xl">
                <FieldLabel htmlFor="job">
                  What are you applying for? (optional)
                </FieldLabel>
                <Textarea
                  id="job"
                  rows={3}
                  placeholder="Paste the job description or its link, or just type the role, like Marketing intern or Financial analyst"
                  value={job}
                  onChange={(event) => setJob(event.target.value)}
                />
                <FieldDescription>
                  {canTailor
                    ? 'Your resume opens ready to tailor to it.'
                    : 'Saved with your resume, ready to tailor once you fill it in.'}{' '}
                  Just making a resume? Leave it empty.
                </FieldDescription>
              </Field>

              <FieldSet>
                <FieldLegend>Start from</FieldLegend>
                <ToggleGroup
                  type="single"
                  value={start}
                  onValueChange={(value) => {
                    if (!value || value === start) return
                    setSource(
                      value === 'import'
                        ? 'upload'
                        : hasProfile
                          ? 'profile'
                          : 'ai',
                    )
                    setNotResume(null)
                  }}
                  className="grid w-full auto-rows-fr grid-cols-1 gap-3 @md:grid-cols-2"
                  aria-label="Start from"
                >
                  {starts.map((option) => (
                    <ToggleGroupItem
                      key={option.id}
                      value={option.id}
                      className="flex h-full flex-col items-start justify-start gap-1.5 rounded-lg border bg-card p-4 text-left whitespace-normal data-[state=on]:border-primary data-[state=on]:bg-primary/10"
                    >
                      <option.icon className="text-primary" />
                      <span className="font-medium">{option.title}</span>
                      <span className="text-xs font-normal text-muted-foreground">
                        {option.body}
                      </span>
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  value={source}
                  onValueChange={(value) => {
                    if (!value) return
                    setSource(value as Source)
                    setNotResume(null)
                  }}
                  className="flex-wrap"
                  aria-label={
                    start === 'import' ? 'What to import' : 'How to start'
                  }
                >
                  {starts
                    .find((option) => option.id === start)
                    ?.options.filter(
                      (option) =>
                        option.id !== 'profile' ||
                        hasProfile ||
                        source === 'profile',
                    )
                    .map((option) => (
                      <ToggleGroupItem
                        key={option.id}
                        value={option.id}
                        disabled={option.id === 'profile' && !hasProfile}
                        className="data-[state=on]:border-primary data-[state=on]:bg-primary/10 max-sm:h-11"
                      >
                        {option.label}
                      </ToggleGroupItem>
                    ))}
                </ToggleGroup>
              </FieldSet>

              {source === 'ai' && (
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="draft-role">
                      Role you're applying for
                    </FieldLabel>
                    <Input
                      className="max-sm:h-11"
                      id="draft-role"
                      autoComplete="off"
                      placeholder="Marketing intern"
                      value={draftRole}
                      onChange={(event) => setRole(event.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="draft-notes">
                      About you, in your own words
                    </FieldLabel>
                    <Textarea
                      id="draft-notes"
                      rows={9}
                      placeholder={`Final year BBA student, graduating 2026, CGPA 8.1\nMarketing intern at a D2C skincare brand, summer 2025: ran Instagram giveaways that took followers from 4,000 to 11,000\nTreasurer of the college commerce society, managed a ₹2 lakh fest budget\nExcel (pivot tables, VLOOKUP), Canva, Google Analytics`}
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                    />
                    <FieldDescription>
                      Write it the way you'd tell a friend: where you study,
                      internships, college roles, projects, numbers and skills.
                      Rough notes are fine. The AI turns them into a resume and
                      only uses what you write.
                    </FieldDescription>
                  </Field>
                  {draftsLeft === 0 ? (
                    <Alert>
                      <SparklesIcon />
                      <AlertTitle>
                        You've used your free AI-written resume
                      </AlertTitle>
                      <AlertDescription>
                        Basic and Pro include more, or add your own AI key in
                        Settings for unlimited.{' '}
                        <Link
                          to="/pricing"
                          className="underline underline-offset-4"
                        >
                          See plans
                        </Link>
                      </AlertDescription>
                    </Alert>
                  ) : (
                    usage &&
                    !usage.ownAiKey &&
                    usage.plan === 'free' && (
                      <p className="text-sm text-muted-foreground">
                        Your account includes one free AI-written resume.
                      </p>
                    )
                  )}
                </FieldGroup>
              )}

              {source === 'upload' && (
                <div className="flex flex-col gap-4">
                  <div
                    onDragOver={(event) => {
                      event.preventDefault()
                      setDragging(true)
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(event) => {
                      event.preventDefault()
                      setDragging(false)
                      pickFile(event.dataTransfer.files[0])
                    }}
                    className={cn(
                      'flex flex-col items-center gap-3 rounded-xl border-2 border-dashed bg-card px-6 py-10 text-center transition-colors',
                      dragging && 'border-primary bg-primary/5',
                    )}
                  >
                    <UploadCloudIcon className="size-8 text-muted-foreground" />
                    {file ? (
                      <p>
                        <span className="font-medium break-all">
                          {file.name}
                        </span>{' '}
                        <span className="text-muted-foreground">
                          ({Math.ceil(file.size / 1024)} KB)
                        </span>
                      </p>
                    ) : (
                      <p className="text-muted-foreground">
                        Drop your resume here, or choose a file
                      </p>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      className="max-sm:h-11"
                      onClick={() => fileInput.current?.click()}
                    >
                      {file ? 'Choose a different file' : 'Choose file'}
                    </Button>
                    <input
                      ref={fileInput}
                      type="file"
                      aria-label="Choose a resume file"
                      accept=".pdf,.tex,.txt,application/pdf,text/plain"
                      className="sr-only"
                      onChange={(event) => pickFile(event.target.files?.[0])}
                    />
                    <p className="text-xs text-muted-foreground">
                      PDF, .tex or .txt, up to 5 MB
                    </p>
                  </div>

                  {isTexFile ? (
                    <FieldSet>
                      <FieldLegend variant="label">
                        This is a LaTeX file. How do you want to edit it?
                      </FieldLegend>
                      <ToggleGroup
                        type="single"
                        variant="outline"
                        value={texChoice}
                        onValueChange={(value) =>
                          value && setTexChoice(value as typeof texChoice)
                        }
                      >
                        <ToggleGroupItem value="code" className="max-sm:h-11">
                          Keep as LaTeX
                        </ToggleGroupItem>
                        <ToggleGroupItem value="form" className="max-sm:h-11">
                          Convert to form
                        </ToggleGroupItem>
                      </ToggleGroup>
                    </FieldSet>
                  ) : (
                    !file && (
                      <Field>
                        <FieldLabel htmlFor="pasted">
                          Or paste your resume as text
                        </FieldLabel>
                        <Textarea
                          id="pasted"
                          rows={6}
                          placeholder="Copy everything from your current resume and paste it here"
                          value={pastedText}
                          onChange={(event) => {
                            setPastedText(event.target.value)
                            setImported(null)
                            setNotResume(null)
                          }}
                        />
                      </Field>
                    )
                  )}

                  {!makesCodeResume && canSaveProfile && (
                    <Field orientation="horizontal">
                      <Checkbox
                        id="save-profile"
                        checked={saveToProfile}
                        onCheckedChange={(checked) =>
                          setSaveToProfile(checked === true)
                        }
                      />
                      <FieldLabel
                        htmlFor="save-profile"
                        className="font-normal"
                      >
                        Also save it as my profile, so future resumes can start
                        from it
                      </FieldLabel>
                    </Field>
                  )}
                </div>
              )}

              {source === 'tex' && (
                <Field>
                  <FieldLabel htmlFor="tex">LaTeX source</FieldLabel>
                  <Textarea
                    id="tex"
                    rows={12}
                    spellCheck={false}
                    className="font-mono text-sm"
                    placeholder={
                      '\\documentclass[letterpaper,10pt]{article}\n...'
                    }
                    value={texSource}
                    onChange={(event) => setTexSource(event.target.value)}
                  />
                  <FieldDescription>
                    Paste the full main.tex from Overleaf. Single-file documents
                    work; images and extra files are not supported.
                  </FieldDescription>
                </Field>
              )}

              {source === 'profile' && hasProfile && (
                <Alert>
                  <UserRoundIcon />
                  <AlertTitle>Everything from your profile goes in</AlertTitle>
                  <AlertDescription>
                    Tailor it to a job afterwards to keep only what matters for
                    that role.
                  </AlertDescription>
                </Alert>
              )}

              {source === 'blank' ? (
                <TemplatePicker
                  value={blankStart}
                  onChange={setBlankStart}
                  description="Fill in a layout as a form, write LaTeX on a blank page, or reuse one of your templates."
                  options={[
                    {
                      value: 'blank-page',
                      name: 'Blank page',
                      note: 'LaTeX from scratch',
                      preview: <BlankPageSheet className="aspect-17/22" />,
                    },
                    ...layoutOptions(),
                    ...(customTemplates ?? []).map((template) => ({
                      value: `custom:${template.id}`,
                      name: template.name,
                      note: 'Your template',
                      preview:
                        template.mode === 'code' ? (
                          <LatexSheet className="aspect-17/22" />
                        ) : (
                          <ResumeSheet
                            title={template.name}
                            tailored={false}
                            className="aspect-17/22"
                          />
                        ),
                    })),
                  ]}
                  footer={
                    <p className="text-sm text-muted-foreground">
                      Want your own layout?{' '}
                      <Link
                        to="/my-templates/new"
                        className="font-medium text-foreground underline underline-offset-4"
                      >
                        Create a template
                      </Link>
                    </p>
                  }
                />
              ) : (
                !makesCodeResume &&
                source !== 'upload' &&
                source !== 'ai' && (
                  <TemplatePicker
                    value={templateId}
                    onChange={(value) => setTemplateId(value as TemplateId)}
                    description="You can switch templates anytime."
                    options={layoutOptions()}
                  />
                )
              )}

              {notResume && (
                <Alert>
                  <FileWarningIcon />
                  <AlertTitle>
                    {notResume.documentType === 'cover_letter'
                      ? 'This looks like a cover letter, not a resume'
                      : "This doesn't look like a resume"}
                  </AlertTitle>
                  <AlertDescription>
                    <p>
                      {notResume.documentType === 'cover_letter' &&
                      notResume.sourceText
                        ? 'Choose your resume instead, or let the AI write a resume from what your letter says. You can also import it as it is.'
                        : 'Choose your resume instead, or import this file as it is.'}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="max-sm:h-11"
                        onClick={() => {
                          setNotResume(null)
                          setFile(null)
                          setPastedText('')
                          fileInput.current?.click()
                        }}
                      >
                        Choose another file
                      </Button>
                      {notResume.documentType === 'cover_letter' &&
                        notResume.sourceText && (
                          <Button
                            type="button"
                            size="sm"
                            className="max-sm:h-11"
                            variant="outline"
                            onClick={() => {
                              setNotes(notResume.sourceText ?? '')
                              setSource('ai')
                              setNotResume(null)
                            }}
                          >
                            Write a resume from it
                          </Button>
                        )}
                      <Button
                        type="button"
                        size="sm"
                        className="max-sm:h-11"
                        variant="ghost"
                        onClick={() => {
                          applyImport(notResume)
                          setNotResume(null)
                        }}
                      >
                        Import anyway
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              <Field className="max-w-md">
                <FieldLabel htmlFor="title">Resume name</FieldLabel>
                <Input
                  className="max-sm:h-11"
                  id="title"
                  name="title"
                  autoComplete="off"
                  placeholder={jobRole || 'Marketing roles, 2026'}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
                <FieldDescription>
                  Only you see this. Name it after the role or company you are
                  applying to.
                </FieldDescription>
              </Field>

              <div className="flex flex-wrap items-center gap-3 border-t pt-6">
                <Button
                  type="submit"
                  size="lg"
                  className="max-sm:h-11"
                  disabled={!canSubmit || busy || Boolean(notResume)}
                >
                  {busy && <Spinner data-icon="inline-start" />}
                  {readsFirst
                    ? read.isPending
                      ? source === 'ai'
                        ? 'Writing your resume…'
                        : 'Reading your resume…'
                      : source === 'ai'
                        ? 'Write my resume'
                        : 'Read my resume'
                    : 'Create resume'}
                </Button>
                {read.isPending && (
                  <p
                    className="text-sm text-muted-foreground"
                    aria-live="polite"
                  >
                    This takes about 10 seconds.
                  </p>
                )}
              </div>
            </FieldGroup>
          </form>
        )}
        {previewInput && (
          // Fits below the page heading (8rem) so the whole preview is on screen and scrolls inside itself.
          <aside
            aria-label="Preview"
            className="sticky top-4 mt-8 h-[75svh] overflow-hidden rounded-xl border bg-card lg:mt-0 lg:h-[calc(100svh-9rem)]"
          >
            <PdfPreview {...preview} pageLimit={1} />
          </aside>
        )}
      </div>
    </div>
  )
}

type Missed = { text: string; placed: boolean }[]

type ImportResult = {
  content: ResumeContent
  missed: Missed
  linkStyle?: ResumeDetail['layout']['links']
  documentType?: 'resume' | 'cover_letter' | 'other'
  sourceText?: string
}

// After an import, the lines the AI skipped: placed ones are hidden bullets, the rest need adding by hand.
function MissedLines({ missed }: { missed: Missed }) {
  if (missed.length === 0) return null
  const placed = missed.filter((line) => line.placed)
  const unplaced = missed.filter((line) => !line.placed)
  const list = (lines: Missed) => (
    <ul className="mt-2 list-disc pl-4">
      {lines.slice(0, 5).map((line) => (
        <li key={line.text} className="line-clamp-2">
          {line.text}
        </li>
      ))}
      {lines.length > 5 && <li>And {lines.length - 5} more</li>}
    </ul>
  )
  return (
    <Alert>
      <EyeOffIcon />
      <AlertTitle>
        {missed.length === 1
          ? 'We found 1 line the AI skipped'
          : `We found ${missed.length} lines the AI skipped`}
      </AlertTitle>
      <AlertDescription>
        {placed.length > 0 && (
          <div>
            <p>
              Added as hidden bullets under the entry they came from, so they
              won't print until you turn them on with the eye icon in the
              editor:
            </p>
            {list(placed)}
          </div>
        )}
        {unplaced.length > 0 && (
          <div className={placed.length > 0 ? 'mt-3' : undefined}>
            <p>
              Not added, because there was no entry to put them under. Add them
              in the editor if you need them:
            </p>
            {list(unplaced)}
          </div>
        )}
      </AlertDescription>
    </Alert>
  )
}
