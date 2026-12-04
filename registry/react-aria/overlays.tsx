"use client"

import { Dialog as AriaDialog } from "react-aria-components"
import { useEffect, useRef, type ReactNode } from "react"
import { Popover } from "@/components/preview-ui/aria/popover"
import { Dialog } from "@/components/preview-ui/aria/dialog"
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
  const dismissal = useRef<Dismissal>({ reason: "outside-pointer" })
  useEffect(() => {
    if (!open) return
    const pointer = (event: PointerEvent) => {
      dismissal.current = { reason: "outside-pointer", target: event.target }
    }
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape")
        dismissal.current = { reason: "escape", target: event.target }
    }
    const focus = (event: FocusEvent) => {
      dismissal.current = { reason: "focus-leave", target: event.target }
    }
    document.addEventListener("pointerdown", pointer, true)
    document.addEventListener("keydown", keyboard, true)
    document.addEventListener("focusin", focus, true)
    return () => {
      document.removeEventListener("pointerdown", pointer, true)
      document.removeEventListener("keydown", keyboard, true)
      document.removeEventListener("focusin", focus, true)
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
        if (!value) {
          const { reason, target } = dismissal.current
          if (
            reason !== "escape" &&
            target instanceof Node &&
            contentRef.current?.contains(target)
          )
            return
          onDismiss(dismissal.current)
        }
      }}
    >
      <AriaDialog
        ref={contentRef}
        aria-label={editing ? "Edit link" : "Editor options"}
        className="flex flex-col gap-3 outline-none"
      >
        {children}
      </AriaDialog>
    </Popover>
  )
}

export function ImageDialog({
  open,
  onClose,
  afterClose,
  editorElement,
  children,
}: {
  open: boolean
  onClose: () => void
  afterClose: () => void
  editorElement: () => Element | undefined
  children: ReactNode
}) {
  const previous = useRef(open)
  useEffect(() => {
    if (previous.current && !open) {
      const frame = requestAnimationFrame(() => {
        afterClose()
        ;(() => {
          const element = editorElement()
          if (element instanceof HTMLElement) element.focus()
        })()
      })
      previous.current = open
      return () => cancelAnimationFrame(frame)
    }
    previous.current = open
  }, [open, afterClose, editorElement])
  return (
    <Dialog
      isOpen={open}
      onOpenChange={(value) => {
        if (!value) onClose()
      }}
      className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
    >
      {children}
    </Dialog>
  )
}
