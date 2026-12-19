const url = /(?:https?:\/\/|www\.)\S+|\b[\w-]+(?:\.[\w-]+)+\/\S*/i

// What to send for a pasted job: a link (with https:// added) when the input is one, or a short role line with a
// link in it; otherwise the text. Under 200 characters the server reads text as a role, not a job post.
export function jobBody(input: string, asLink = false) {
  const text = input.trim()
  const link = text.match(url)?.[0]
  const isLink =
    asLink || (link !== undefined && (link === text || text.length < 200))
  if (!isLink) return { rawText: text }
  const found = asLink ? text : link!
  return { sourceUrl: /^https?:\/\//i.test(found) ? found : `https://${found}` }
}
