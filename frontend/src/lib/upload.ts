import { ApiError, toApiError } from '@/lib/api/client'
import { apiUrl } from '@/lib/env'
import { rememberApiError } from '@/lib/report'

export const FILE_UNREADABLE =
  "We couldn't open this file. If it's in iCloud or Google Drive, download it to your computer first, then choose it again."
const UPLOAD_UNSENT =
  "Your file couldn't be sent. Choose it again, or paste the text instead. If it keeps failing, check your connection."

// Chrome uploads a picked file from disk at send time, and fails with no response if it was saved,
// moved or is only in iCloud or Google Drive. A copy taken when it's picked can always be sent.
// Null when the file can't be read at all.
export async function copyPickedFile(picked: File): Promise<File | null> {
  try {
    return new File([await picked.arrayBuffer()], picked.name, {
      type: picked.type,
    })
  } catch {
    return null
  }
}

// Uploads a resume file and returns its upload id.
export async function uploadFile(file: File): Promise<string> {
  const form = new FormData()
  form.append('file', file)
  const response = await fetch(`${apiUrl}/v1/uploads`, {
    method: 'POST',
    body: form,
    credentials: 'include',
  }).catch(() => {
    rememberApiError({
      message: UPLOAD_UNSENT,
      code: 'UPLOAD_UNSENT',
      status: 0,
      path: '/v1/uploads',
    })
    throw new ApiError(0, 'UPLOAD_UNSENT', UPLOAD_UNSENT)
  })
  // A proxy in front of the API can answer 413 with an HTML page, so the body may not be JSON.
  if (!response.ok)
    throw toApiError(
      response,
      await response.json().catch(() => undefined),
      'Upload failed. Try again.',
    )
  const body = (await response.json()) as { data: { id: string } }
  return body.data.id
}
