"use client"
import type { ReactNode } from "react"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/preview-ui/aria/select"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/preview-ui/aria/toggle-group"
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
    <Select
      selectedKey={activeStyle}
      aria-label="Text style"
      isDisabled={disabled}
      onSelectionChange={(key) =>
        selectStyle(key === null ? null : String(key))
      }
    >
      <SelectTrigger isDisabled={disabled} size="sm" className="w-36">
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
          {items.map(({ value, label, icon: Icon }) => (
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
      id={list}
      aria-label={label}
      className="size-7 group-data-[spacing=0]/toggle-group:px-0"
      isDisabled={control.disabled}
      onPress={() => control.activate()}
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
      selectionMode="single"
      selectedKeys={activeAlignment ? [activeAlignment] : []}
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
      id={alignment}
      aria-label={label}
      className="size-7 group-data-[spacing=0]/toggle-group:px-0"
      onPress={activate}
    >
      {children ?? <Icon aria-hidden="true" />}
    </ToggleGroupItem>
  )
}
