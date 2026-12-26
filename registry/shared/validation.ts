/** Only allow absolute web URLs without credentials, whitespace or control characters. */
export function validateLinkDestination(input: string): string | null {
  const href = input.trim()
  if (!/^https?:\/\/[^/]/i.test(href) || /[\s\\\p{Cc}]/u.test(href)) return null

  try {
    const url = new URL(href)
    return url.hostname && !url.username && !url.password ? href : null
  } catch {
    return null
  }
}

export const validateImageSource = validateLinkDestination
