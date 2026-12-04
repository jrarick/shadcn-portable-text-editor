"use client"
import { Toolbar } from "react-aria-components"
import { useId, type ReactNode } from "react"
import { cn } from "cn"
import { Button } from "@/components/preview-ui/aria/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/preview-ui/aria/select"
import { Separator } from "@/components/preview-ui/aria/separator"
import { Toggle } from "@/components/preview-ui/aria/toggle"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/preview-ui/aria/toggle-group"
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
    <Toolbar
      aria-label="Text formatting"
      className={cn("flex flex-wrap items-center gap-1", className)}
    >
      {children}
    </Toolbar>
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
    <Button
      aria-label={label}
      variant="ghost"
      size="icon-sm"
      isDisabled={history.disabled}
      onPress={() => history.activate()}
    >
      {children}
    </Button>
  )
}

export function PortableTextStyleSelect() {
  const labelId = useId()
  const { activeStyle, activeItem, disabled, selectStyle } = useStyleControl()
  const ActiveIcon = activeItem.icon

  return (
    <Select
      selectedKey={activeStyle}
      aria-labelledby={labelId}
      isDisabled={disabled}
      onSelectionChange={(key) =>
        selectStyle(key === null ? null : String(key))
      }
    >
      <span id={labelId} className="sr-only">
        Text style
      </span>
      <SelectTrigger
        aria-labelledby={labelId}
        isDisabled={disabled}
        size="sm"
        className="w-36"
      >
        <SelectValue>
          {() => (
            <>
              <ActiveIcon aria-hidden="true" />
              {activeItem.label}
            </>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent placement="bottom start">
        <SelectGroup>
          {styleItems.map(({ value, label, icon: Icon }) => (
            <SelectItem key={value} id={value} textValue={label}>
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
    <Toggle
      aria-label={label}
      size="sm"
      className="size-7 p-0"
      isSelected={control.active}
      isDisabled={control.disabled}
      onChange={() => control.activate()}
    >
      {children}
    </Toggle>
  )
}

export function PortableTextListGroup({ children }: { children: ReactNode }) {
  const activeList = useListState()

  return (
    <ToggleGroup
      aria-label="List formatting"
      size="sm"
      spacing={0}
      selectionMode="single"
      selectedKeys={activeList ? [activeList] : []}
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
      id={list}
      aria-label={label}
      className="size-7 group-data-[spacing=0]/toggle-group:px-0"
      isDisabled={control.disabled}
      onPress={() => control.activate()}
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
      selectionMode="single"
      selectedKeys={activeAlignment ? [activeAlignment] : []}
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
      id={alignment}
      aria-label={label}
      className="size-7 group-data-[spacing=0]/toggle-group:px-0"
      onPress={activate}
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
