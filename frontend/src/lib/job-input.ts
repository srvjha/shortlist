// A bare domain counts only with a common lowercase ending, so "B.Tech/M.Tech" or "Node.js/React" stay a role.
const url =
  /(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]{2,}(?:\.[a-z0-9-]+)*\.(?:com|in|co|org|net|io|jobs|careers|ai|app|dev|me)\/\S*/

// What to send for a pasted job: a link (with https:// added) when the input is one, or a short role line with a
// link in it; otherwise the text. Under 200 characters the server reads text as a role, not a job post.
export function jobBody(input: string, asLink = false) {
  const text = input.trim()
  const link = (text.match(url) ?? text.match(/https?:\/\/\S+/i))?.[0]
  const isLink =
    asLink || (link !== undefined && (link === text || text.length < 200))
  if (!isLink) return { rawText: text }
  const found = asLink ? text : link!
  return { sourceUrl: /^https?:\/\//i.test(found) ? found : `https://${found}` }
}
