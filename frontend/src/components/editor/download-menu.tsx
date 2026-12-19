import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ChevronDownIcon, DownloadIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from '@/lib/toast'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ApiError, errorMessage } from '@/lib/api/client'
import { upgradeAction } from '@/lib/api/errors'
import { queryKeys, usageQuery } from '@/lib/api/queries'
import { downloadFile, fetchFile } from '@/lib/download'

export function DownloadMenu({
  resumeId,
  title,
  structured,
  saveFirst,
  onFixCompile,
}: {
  resumeId: string
  title: string
  // LaTeX resumes only: opens the AI fix when a download fails to compile.
  onFixCompile?: () => void
  structured: boolean
  saveFirst: () => Promise<void>
}) {
  const queryClient = useQueryClient()
  const { data: usage } = useQuery(usageQuery)
  const pdfsLeft = usage?.pdf
    ? Math.max(0, usage.pdf.limit - usage.pdf.used)
    : null
  // Saving and compiling can take a while on a busy server, so the wait is shown and a second click ignored.
  const [busy, setBusy] = useState(false)
  async function download(path: string, extension: string) {
    setBusy(true)
    const waiting = toast.loading(`Preparing your ${extension.toUpperCase()}…`)
    try {
      await saveFirst()
      await downloadFile(
        `/v1/resumes/${resumeId}/${path}`,
        `${title.trim() || 'resume'}.${extension}`,
      )
    } catch (error) {
      const compileFailed =
        error instanceof ApiError && error.code === 'COMPILE_FAILED'
      toast.error(
        errorMessage(error),
        compileFailed && onFixCompile
          ? { action: { label: 'Fix with AI', onClick: onFixCompile } }
          : upgradeAction(error),
      )
    } finally {
      toast.dismiss(waiting)
      setBusy(false)
      queryClient.invalidateQueries({ queryKey: queryKeys.usage })
    }
  }
  async function copyLatex() {
    try {
      // A promised ClipboardItem keeps Safari's copy permission across the fetch.
      const text = saveFirst()
        .then(() => fetchFile(`/v1/resumes/${resumeId}/tex`))
        .then((response) => response.text())
        .then((tex) => new Blob([tex], { type: 'text/plain' }))
      await navigator.clipboard.write([
        new ClipboardItem({ 'text/plain': text }),
      ])
      toast.success('LaTeX code copied')
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" aria-label="Download" disabled={busy}>
              <DownloadIcon data-icon="inline-start" />
              <span className="hidden sm:inline">Download</span>
              <ChevronDownIcon
                data-icon="inline-end"
                className="max-sm:hidden"
              />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>Save as PDF, LaTeX or JSON</TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        align="end"
        className="w-72 max-w-[calc(100vw-2rem)]"
      >
        <DropdownMenuGroup>
          {[
            {
              path: 'pdf?download=true',
              extension: 'pdf',
              label: 'PDF',
              hint:
                pdfsLeft === null
                  ? 'Ready to send or upload to job portals'
                  : pdfsLeft === 0
                    ? 'No free downloads left. A version you already downloaded is still free.'
                    : `${pdfsLeft} of ${usage?.pdf?.limit} free downloads left. Downloading a version again is free.`,
            },
            {
              path: 'tex',
              extension: 'tex',
              label: 'LaTeX source (.tex)',
              hint: 'Keep editing it on Overleaf',
            },
            ...(structured
              ? [
                  {
                    path: 'json-resume',
                    extension: 'json',
                    label: 'JSON Resume',
                    hint: 'Your data in an open format for other tools',
                  },
                ]
              : []),
          ].map((option) => (
            <DropdownMenuItem
              key={option.path}
              onSelect={() => download(option.path, option.extension)}
              className="flex-col items-start gap-0"
            >
              {option.label}
              <span className="text-xs text-muted-foreground">
                {option.hint}
              </span>
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem
            onSelect={copyLatex}
            className="flex-col items-start gap-0"
          >
            Copy LaTeX code
            <span className="text-xs text-muted-foreground">
              Paste it straight into Overleaf
            </span>
          </DropdownMenuItem>
          {pdfsLeft === 0 && (
            <DropdownMenuItem asChild>
              <Link to="/pricing" className="font-medium text-primary">
                See plans for unlimited PDFs
              </Link>
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
