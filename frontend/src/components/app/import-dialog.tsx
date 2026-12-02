import { useMutation } from '@tanstack/react-query'
import { FileWarningIcon, UploadCloudIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from '@/lib/toast'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { api, unwrap } from '@/lib/api/client'
import { aiErrorMessage, upgradeAction } from '@/lib/api/errors'
import type { ResumeContent } from '@/lib/api/types'
import { FILE_UNREADABLE, copyPickedFile, uploadFile } from '@/lib/upload'

// Turns an uploaded file or pasted text into structured resume content.
export function ImportDialog({
  open,
  onOpenChange,
  onImported,
  description,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImported: (content: ResumeContent) => void
  description: string
}) {
  const [file, setFile] = useState<File | null>(null)
  const [text, setText] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const [notResume, setNotResume] = useState<'cover_letter' | 'other' | null>(
    null,
  )

  function finish(content: ResumeContent) {
    onImported(content)
    setFile(null)
    setText('')
    setNotResume(null)
    onOpenChange(false)
  }

  async function pick(picked: File | undefined) {
    setNotResume(null)
    if (!picked) return setFile(null)
    const copy = await copyPickedFile(picked)
    if (!copy) toast.error(FILE_UNREADABLE)
    setFile(copy)
  }

  const run = useMutation({
    mutationFn: async () => {
      if (file) {
        const uploadId = await uploadFile(file)
        return unwrap(api.POST('/v1/imports', { body: { uploadId } }))
      }
      return unwrap(api.POST('/v1/imports', { body: { text } }))
    },
    onSuccess: (result) => {
      // A cover letter or other document picked by mistake waits for the user's choice.
      if (result.documentType !== 'resume') setNotResume(result.documentType)
      else finish(result.content)
    },
    onError: (error) =>
      toast.error(aiErrorMessage(error), upgradeAction(error)),
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Import a resume</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-3 rounded-lg border-2 border-dashed px-4 py-6 text-center">
            <UploadCloudIcon className="size-6 text-muted-foreground" />
            <p className="text-sm break-all">
              {file ? file.name : 'PDF, .tex or .txt, up to 5 MB'}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => input.current?.click()}
            >
              {file ? 'Choose a different file' : 'Choose file'}
            </Button>
            <input
              ref={input}
              type="file"
              aria-label="Choose a resume file"
              accept=".pdf,.tex,.txt,application/pdf,text/plain"
              className="sr-only"
              onChange={(event) => void pick(event.target.files?.[0])}
            />
          </div>
          {!file && (
            <Field>
              <FieldLabel htmlFor="import-text">
                Or paste your resume as text
              </FieldLabel>
              <Textarea
                id="import-text"
                rows={5}
                value={text}
                onChange={(event) => {
                  setText(event.target.value)
                  setNotResume(null)
                }}
              />
              <FieldDescription>
                Paste the whole resume. Import needs at least a few lines.
              </FieldDescription>
            </Field>
          )}
          {notResume && run.data && (
            <Alert>
              <FileWarningIcon />
              <AlertTitle>
                {notResume === 'cover_letter'
                  ? 'This looks like a cover letter, not a resume'
                  : "This doesn't look like a resume"}
              </AlertTitle>
              <AlertDescription>
                <p>Choose your resume instead, or import this as it is.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setNotResume(null)
                      setText('')
                      input.current?.click()
                    }}
                  >
                    Choose another file
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => finish(run.data.content)}
                  >
                    Import anyway
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          )}
        </div>
        <DialogFooter>
          <Button
            onClick={() => run.mutate()}
            disabled={
              run.isPending ||
              Boolean(notResume) ||
              (!file && text.trim().length < 20)
            }
          >
            {run.isPending && <Spinner data-icon="inline-start" />}
            {run.isPending ? 'Reading your resume…' : 'Import'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
