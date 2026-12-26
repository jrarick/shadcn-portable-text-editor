"use client"

import { useEffect, useEffectEvent, useRef, type ReactNode } from "react"
import { Dialog } from "@/components/preview-ui/aria/dialog"

// React Aria retains its focus scope during the exit animation. Return focus
// only once the modal content has actually left the DOM.
function RestoreFocus({ afterClose }: { afterClose: () => void }) {
  const restore = useEffectEvent(afterClose)
  const frame = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (frame.current !== undefined) cancelAnimationFrame(frame.current)
    return () => {
      frame.current = requestAnimationFrame(() => restore())
    }
  }, [])
  return null
}

export function ImageDialog({
  open,
  onClose,
  afterClose,
  children,
}: {
  open: boolean
  onClose: () => void
  afterClose: () => void
  children: ReactNode
}) {
  return (
    <Dialog
      isOpen={open}
      onOpenChange={(value) => {
        if (!value) onClose()
      }}
      className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
    >
      <RestoreFocus afterClose={afterClose} />
      {children}
    </Dialog>
  )
}
