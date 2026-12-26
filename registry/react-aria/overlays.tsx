"use client"

import { Dialog as AriaDialog } from "react-aria-components"
import { useLayoutEffect, useRef, type ReactNode } from "react"
import { Popover } from "@/components/preview-ui/aria/popover"

import type { Dismissal } from "../shared/dismissal"

type Anchor = Element | null | (() => Element | null)
export function AnchoredPopover({
  open,
  anchor,
  editing,
  onDismiss,
  children,
}: {
  open: boolean
  anchor: Anchor
  editing: boolean
  onDismiss: (dismissal: Dismissal) => void
  children: ReactNode
}) {
  const triggerRef = {
    current: typeof anchor === "function" ? anchor() : anchor,
  }
  const contentRef = useRef<HTMLElement>(null)
  const dismissal = useRef<Dismissal | null>(null)
  useLayoutEffect(() => {
    if (!open) return
    dismissal.current = null
    // React Aria also requests a close on ancestor scroll. Only forward
    // dismissals caused by a pointer, Escape or an actual focus change.
    const scroll = () => {
      dismissal.current = null
    }
    const pointer = (event: PointerEvent) => {
      dismissal.current = { reason: "outside-pointer", target: event.target }
    }
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape")
        dismissal.current = { reason: "escape", target: event.target }
    }
    const focus = (event: FocusEvent) => {
      dismissal.current = { reason: "focus-leave", target: event.relatedTarget }
    }
    window.addEventListener("scroll", scroll, true)
    document.addEventListener("pointerdown", pointer, true)
    document.addEventListener("keydown", keyboard, true)
    document.addEventListener("focusout", focus, true)
    return () => {
      window.removeEventListener("scroll", scroll, true)
      document.removeEventListener("pointerdown", pointer, true)
      document.removeEventListener("keydown", keyboard, true)
      document.removeEventListener("focusout", focus, true)
    }
  }, [open])
  return (
    <Popover
      shouldCloseOnInteractOutside={(target) =>
        !contentRef.current?.contains(target)
      }
      isOpen={open}
      triggerRef={triggerRef}
      isNonModal
      placement="bottom start"
      offset={8}
      className="w-80 max-w-[calc(100vw-2rem)] p-3"
      onOpenChange={(value) => {
        const event = dismissal.current
        if (value || !event) return
        if (
          event.reason !== "escape" &&
          event.target instanceof Node &&
          contentRef.current?.contains(event.target)
        )
          return
        onDismiss(event)
      }}
    >
      {editing ? (
        <AriaDialog
          ref={contentRef}
          aria-label="Edit link"
          className="flex flex-col gap-3 outline-none"
        >
          {children}
        </AriaDialog>
      ) : (
        // A passive preview must leave the caret in the editor. A dialog
        // automatically focuses its first action after the enter animation.
        <section
          ref={contentRef}
          role="group"
          aria-label="Editor options"
          className="flex flex-col gap-3"
        >
          {children}
        </section>
      )}
    </Popover>
  )
}
