"use client"
import { Toolbar } from "radix-ui"
import { type ReactNode } from "react"
import { cn } from "cn"
import { Button } from "@/components/preview-ui/radix/button"
import { Separator } from "@/components/preview-ui/radix/separator"
import { Toggle } from "@/components/preview-ui/radix/toggle"
import {
  useHistoryControl,
  useMarkControl,
  markItems,
  historyItems,
} from "../shared/controls"
import type { PortableTextMark } from "../shared/schema"

export function PortableTextToolbar({
  children,
  label = "Text formatting",
  className,
}: {
  children: ReactNode
  label?: string
  className?: string
}) {
  return (
    <Toolbar.Root
      aria-label={label}
      className={cn(
        "flex flex-wrap items-center gap-1 border-b p-2",
        className,
      )}
    >
      {children}
    </Toolbar.Root>
  )
}

export function PortableTextHistoryButton({
  action,
  label = historyItems[action].label,
  children,
}: {
  action: "undo" | "redo"
  label?: string
  children?: ReactNode
}) {
  const Icon = historyItems[action].icon
  const history = useHistoryControl(action)

  return (
    <Toolbar.Button asChild disabled={history.disabled}>
      <Button
        type="button"
        aria-label={label}
        title={label}
        variant="ghost"
        size="icon-sm"
        disabled={history.disabled}
        onClick={() => history.activate()}
      >
        {children ?? <Icon aria-hidden="true" />}
      </Button>
    </Toolbar.Button>
  )
}

export function PortableTextMarkToggle({
  mark,
  label = markItems[mark].label,
  children,
}: {
  mark: PortableTextMark
  label?: string
  children?: ReactNode
}) {
  const Icon = markItems[mark].icon
  const control = useMarkControl(mark)
  return (
    <Toolbar.Button asChild disabled={control.disabled}>
      <Toggle
        type="button"
        aria-label={label}
        title={label}
        size="sm"
        className="size-7 p-0"
        pressed={control.active}
        disabled={control.disabled}
        onPressedChange={() => control.activate()}
      >
        {children ?? <Icon aria-hidden="true" />}
      </Toggle>
    </Toolbar.Button>
  )
}

export function PortableTextToolbarSeparator({
  className,
}: {
  className?: string
}) {
  return (
    <Separator
      orientation="vertical"
      className={cn("mx-1 h-4 data-vertical:self-center", className)}
    />
  )
}
