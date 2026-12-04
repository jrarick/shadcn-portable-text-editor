export type DismissReason =
  "escape" | "outside-pointer" | "focus-leave" | "cancel"
export type Dismissal = { reason: DismissReason; target?: EventTarget | null }

/** Editor clicks must be allowed to establish the next selection before hiding previews. */
export function isEditorInteraction(
  element: Element | null | undefined,
  dismissal: Dismissal,
) {
  return (
    (dismissal.reason === "outside-pointer" ||
      dismissal.reason === "focus-leave") &&
    dismissal.target instanceof Node &&
    !!element?.contains(dismissal.target)
  )
}
