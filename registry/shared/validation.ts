import { z } from "zod"
const linkDestinationSchema = z
  .string()
  .trim()
  .regex(/^https?:\/\//i)
  .regex(/^[^\s\u0000-\u001f\u007f\\]+$/u)
  .pipe(z.url({ protocol: /^https?$/ }))
  // Run this only after URL parsing succeeds, so malformed input never throws.
  .pipe(
    z.string().refine((href) => {
      const url = new URL(href)
      return !url.username && !url.password
    }),
  )

/** Returns the trimmed HTTP/HTTPS destination, or null if validation fails. */
export function validateLinkDestination(input: string): string | null {
  const result = linkDestinationSchema.safeParse(input)
  return result.success ? result.data : null
}

export const validateImageSource = validateLinkDestination
