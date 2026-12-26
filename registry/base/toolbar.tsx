"use client"
import { Toolbar } from "@base-ui/react/toolbar"
import { type ReactNode } from "react"
import { cn } from "cn"
import { Button } from "@/components/preview-ui/base/button"
import { Separator } from "@/components/preview-ui/base/separator"
import { Toggle } from "@/components/preview-ui/base/toggle"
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
    <Toolbar.Button
      render={<Button variant="ghost" size="icon-sm" />}
      focusableWhenDisabled={false}
      type="button"
      aria-label={label}
      title={label}
      disabled={history.disabled}
      onClick={() => history.activate()}
    >
      {children ?? <Icon aria-hidden="true" />}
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
    <Toolbar.Button
      render={
        <Toggle
          size="sm"
          className="size-7 p-0"
          pressed={control.active}
          onPressedChange={() => control.activate()}
        />
      }
      focusableWhenDisabled={false}
      type="button"
      aria-label={label}
      title={label}
      disabled={control.disabled}
    >
      {children ?? <Icon aria-hidden="true" />}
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
