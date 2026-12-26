"use client"
import { Toolbar } from "react-aria-components"
import { type ReactNode } from "react"
import { cn } from "cn"
import { Button } from "@/components/preview-ui/aria/button"
import { Separator } from "@/components/preview-ui/aria/separator"
import { Toggle } from "@/components/preview-ui/aria/toggle"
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
    <Toolbar
      aria-label={label}
      className={cn(
        "flex flex-wrap items-center gap-1 border-b p-2",
        className,
      )}
    >
      {children}
    </Toolbar>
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
    <Button
      aria-label={label}
      variant="ghost"
      size="icon-sm"
      isDisabled={history.disabled}
      onPress={() => history.activate()}
    >
      {children ?? <Icon aria-hidden="true" />}
    </Button>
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
    <Toggle
      aria-label={label}
      size="sm"
      className="size-7 p-0"
      isSelected={control.active}
      isDisabled={control.disabled}
      onChange={() => control.activate()}
    >
      {children ?? <Icon aria-hidden="true" />}
    </Toggle>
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
