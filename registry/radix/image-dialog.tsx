"use client"
import { useEffect, useRef, type ReactNode } from "react"
import { Dialog, DialogContent } from "@/components/preview-ui/radix/dialog"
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
          const element = editorElement()
          if (element instanceof HTMLElement) element.focus()
        }}
      >
        {children}
      </DialogContent>
    </Dialog>
  )
}
