"use client"
import { Toolbar } from "@base-ui/react/toolbar"
import { type ReactNode } from "react"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/preview-ui/base/select"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/preview-ui/base/toggle-group"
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
    <Select items={items} value={activeStyle} onValueChange={selectStyle}>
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
      value={activeList ? [activeList] : []}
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
    <ToggleGroupItem
      type="button"
      value={list}
      aria-label={label}
      title={label}
      className="size-7 group-data-[spacing=0]/toggle-group:px-0"
      disabled={control.disabled}
      onPressedChange={() => control.activate()}
    >
      {children ?? <Icon aria-hidden="true" />}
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
    <ToggleGroupItem
      type="button"
      value={alignment}
      aria-label={label}
      title={label}
      className="size-7 group-data-[spacing=0]/toggle-group:px-0"
      onPressedChange={activate}
    >
      {children ?? <Icon aria-hidden="true" />}
    </ToggleGroupItem>
  )
}
