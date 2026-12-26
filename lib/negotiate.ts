/** Ordinary browsers and wildcard-only clients keep the HTML page. */
export function wantsMarkdown(accept: string | null) {
  if (!accept?.toLowerCase().includes("text/markdown")) return false
  let markdown = 0
  let html = 0
  for (const part of accept.toLowerCase().split(",")) {
    const [type, ...params] = part.split(";").map((value) => value.trim())
    const q = params.find((param) => param.startsWith("q="))
    const weight = q ? Number(q.slice(2)) : 1
    if (!(weight > 0 && weight <= 1)) continue
    if (type === "text/markdown") markdown = Math.max(markdown, weight)
    if (type === "text/html") html = Math.max(html, weight)
  }
  return markdown > 0 && markdown >= html
}
