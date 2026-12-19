// A bare domain counts only with a common lowercase ending, so "B.Tech/M.Tech" or "Node.js/React" stay a role.
const bareLink =
  /^[a-zA-Z0-9-]{2,}(?:\.[a-zA-Z0-9-]+)*\.(?:com|in|co|org|net|io|jobs|careers|ai|app|dev|me)\/\S*$/

export function jobBody(input: string, asLink = false) {
  const text = input.trim()
  if (
    !asLink &&
    !/^(?:https?:\/\/|www\.)\S+$/i.test(text) &&
    !bareLink.test(text)
  )
    return { rawText: text }
  return { sourceUrl: /^https?:\/\//i.test(text) ? text : `https://${text}` }
}
