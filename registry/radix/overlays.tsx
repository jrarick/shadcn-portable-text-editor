"use client"

import { Popover as Primitive } from "radix-ui"
import { useEffect, useMemo, useRef, type ReactNode } from "react"
import { Dialog, DialogContent } from "@/components/preview-ui/radix/dialog"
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
  const virtualRef = useMemo(
    () => ({
      current: {
        getBoundingClientRect: () =>
          (typeof anchor === "function"
            ? anchor()
            : anchor
          )?.getBoundingClientRect() ?? new DOMRect(),
      },
    }),
    [anchor],
  )
  return (
    <Primitive.Root open={open} modal={false}>
      <Primitive.Anchor virtualRef={virtualRef} />
      <Primitive.Portal>
        <Primitive.Content
          side="bottom"
          align="start"
          sideOffset={8}
          className="flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-3 rounded-lg bg-popover p-3 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none"
          onOpenAutoFocus={(event) => {
            if (!editing) event.preventDefault()
          }}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onEscapeKeyDown={(event) => {
            event.preventDefault()
            onDismiss({ reason: "escape", target: event.target })
          }}
          onInteractOutside={(event) => {
            event.preventDefault()
            onDismiss({
              reason:
                event.type === "dismissableLayer.focusOutside"
                  ? "focus-leave"
                  : "outside-pointer",
              target: event.detail.originalEvent.target,
            })
          }}
        >
          {children}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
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
    if (previous.current && !open) afterClose()
    previous.current = open
  }, [open, afterClose])
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose()
      }}
    >
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          ;(() => {
            const element = editorElement()
            if (element instanceof HTMLElement) element.focus()
          })()
        }}
      >
        {children}
      </DialogContent>
    </Dialog>
  )
}
