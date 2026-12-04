"use client"
import { Toolbar } from "@base-ui/react/toolbar"
import { type ReactNode } from "react"
import { cn } from "cn"
import { Button } from "@/components/preview-ui/base/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/preview-ui/base/select"
import { Separator } from "@/components/preview-ui/base/separator"
import { Toggle } from "@/components/preview-ui/base/toggle"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/preview-ui/base/toggle-group"
import {
  useHistoryControl,
  useStyleControl,
  useMarkControl,
  useListControl,
  useListState,
  useAlignmentControl,
  useAlignmentState,
  styleItems,
} from "../shared/controls"
import type {
  PortableTextMark,
  PortableTextList,
  PortableTextAlignment,
} from "../shared/schema"
export function PortableTextToolbar({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <Toolbar.Root
      aria-label="Text formatting"
      className={cn("flex flex-wrap items-center gap-1", className)}
    >
      {children}
    </Toolbar.Root>
  )
}

export function PortableTextHistoryButton({
  action,
  label,
  children,
}: {
  action: "undo" | "redo"
  label: string
  children: ReactNode
}) {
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
      {children}
    </Toolbar.Button>
  )
}

export function PortableTextStyleSelect() {
  const { activeStyle, activeItem, disabled, selectStyle } = useStyleControl()
  const ActiveIcon = activeItem.icon

  return (
    <Select items={styleItems} value={activeStyle} onValueChange={selectStyle}>
      <Toolbar.Button
        render={<SelectTrigger size="sm" className="w-36" />}
        focusableWhenDisabled={false}
        aria-label="Text style"
        disabled={disabled}
      >
        <SelectValue>
          <ActiveIcon aria-hidden="true" />
          {activeItem.label}
        </SelectValue>
      </Toolbar.Button>
      <SelectContent alignItemWithTrigger={false}>
        <SelectGroup>
          {styleItems.map(({ value, label, icon: Icon }) => (
            <SelectItem key={value} value={value}>
              <Icon aria-hidden="true" />
              {label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

export function PortableTextMarkToggle({
  mark,
  label,
  children,
}: {
  mark: PortableTextMark
  label: string
  children: ReactNode
}) {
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
      {children}
    </Toolbar.Button>
  )
}

export function PortableTextListGroup({ children }: { children: ReactNode }) {
  const activeList = useListState()

  return (
    <ToggleGroup
      aria-label="List formatting"
      size="sm"
      spacing={0}
      value={activeList ? [activeList] : []}
    >
      {children}
    </ToggleGroup>
  )
}

export function PortableTextListToggle({
  list,
  label,
  children,
}: {
  list: PortableTextList
  label: string
  children: ReactNode
}) {
  const control = useListControl(list)
  return (
    <ToggleGroupItem
      type="button"
      value={list}
      aria-label={label}
      title={label}
      className="size-7 group-data-[spacing=0]/toggle-group:px-0"
      disabled={control.disabled}
      onPressedChange={() => control.activate()}
    >
      {children}
    </ToggleGroupItem>
  )
}

export function PortableTextAlignmentGroup({
  children,
}: {
  children: ReactNode
}) {
  const activeAlignment = useAlignmentState()

  return (
    <ToggleGroup
      aria-label="Text alignment"
      size="sm"
      spacing={0}
      value={activeAlignment ? [activeAlignment] : []}
    >
      {children}
    </ToggleGroup>
  )
}

export function PortableTextAlignmentToggle({
  alignment,
  label,
  children,
}: {
  alignment: PortableTextAlignment
  label: string
  children: ReactNode
}) {
  const activate = useAlignmentControl(alignment)

  return (
    <ToggleGroupItem
      type="button"
      value={alignment}
      aria-label={label}
      title={label}
      className="size-7 group-data-[spacing=0]/toggle-group:px-0"
      onPressedChange={activate}
    >
      {children}
    </ToggleGroupItem>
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
