import type { Popover } from "@base-ui/react/popover"
import type { Dismissal } from "../shared/dismissal"

export function baseDismissal(
  event: Popover.Root.ChangeEventDetails["event"],
  reason: Popover.Root.ChangeEventReason,
): Dismissal {
  return {
    reason:
      reason === "escape-key"
        ? "escape"
        : reason === "focus-out"
          ? "focus-leave"
          : "outside-pointer",
    target: event instanceof FocusEvent ? event.relatedTarget : event.target,
  }
}
