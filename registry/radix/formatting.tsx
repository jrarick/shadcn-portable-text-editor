"use client"
import { Toolbar } from "radix-ui"
import { type ReactNode } from "react"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/preview-ui/radix/select"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/preview-ui/radix/toggle-group"
import {
  listItems,
  alignmentItems,
  useStyleControl,
  useListControl,
  useListState,
  useAlignmentControl,
  useAlignmentState,
} from "../shared/formatting"
import type { PortableTextList, PortableTextAlignment } from "../shared/schema"
export function PortableTextStyleSelect() {
  const { activeStyle, activeItem, items, disabled, selectStyle } =
    useStyleControl()
  const ActiveIcon = activeItem.icon

  return (
    <Select value={activeStyle} onValueChange={selectStyle}>
      <Toolbar.Button asChild disabled={disabled}>
        <SelectTrigger
          aria-label="Text style"
          disabled={disabled}
          size="sm"
          className="w-36"
        >
          <SelectValue>
            <ActiveIcon aria-hidden="true" />
            {activeItem.label}
          </SelectValue>
        </SelectTrigger>
      </Toolbar.Button>
      <SelectContent position="popper">
        <SelectGroup>
          {items.map(({ value, label, icon: Icon }) => (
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

export function PortableTextListGroup({ children }: { children: ReactNode }) {
  const activeList = useListState()

  return (
    <ToggleGroup
      aria-label="List formatting"
      size="sm"
      spacing={0}
      type="single"
      rovingFocus={false}
      value={activeList ?? ""}
    >
      {children}
    </ToggleGroup>
  )
}

export function PortableTextListToggle({
  list,
  label = listItems[list].label,
  children,
}: {
  list: PortableTextList
  label?: string
  children?: ReactNode
}) {
  const Icon = listItems[list].icon
  const control = useListControl(list)
  return (
    <Toolbar.Button asChild disabled={control.disabled}>
      <ToggleGroupItem
        type="button"
        value={list}
        aria-label={label}
        title={label}
        className="size-7 group-data-[spacing=0]/toggle-group:px-0"
        disabled={control.disabled}
        onClick={() => control.activate()}
      >
        {children ?? <Icon aria-hidden="true" />}
      </ToggleGroupItem>
    </Toolbar.Button>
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
      type="single"
      rovingFocus={false}
      value={activeAlignment ?? ""}
    >
      {children}
    </ToggleGroup>
  )
}

export function PortableTextAlignmentToggle({
  alignment,
  label = alignmentItems[alignment].label,
  children,
}: {
  alignment: PortableTextAlignment
  label?: string
  children?: ReactNode
}) {
  const Icon = alignmentItems[alignment].icon
  const activate = useAlignmentControl(alignment)

  return (
    <Toolbar.Button asChild>
      <ToggleGroupItem
        type="button"
        value={alignment}
        aria-label={label}
        title={label}
        className="size-7 group-data-[spacing=0]/toggle-group:px-0"
        onClick={activate}
      >
        {children ?? <Icon aria-hidden="true" />}
      </ToggleGroupItem>
    </Toolbar.Button>
  )
}
