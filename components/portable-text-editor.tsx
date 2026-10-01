"use client"

import {
  defineAnnotation,
  defineBlockObject,
  defineDecorator,
  defineSchema,
  defineTextBlock,
  EditorProvider,
  PortableTextEditable,
  useEditor,
  useEditorSelector,
  type DecoratorSchemaType,
  type EditorEmittedEvent,
  type ListSchemaType,
  type PortableTextBlock,
  type PortableTextEditableProps,
  type PortableTextTextBlock,
  type TextBlockRenderProps,
} from "@portabletext/editor"
import { getBlockStartPoint } from "@portabletext/editor/utils"
import { EventListenerPlugin, NodePlugin } from "@portabletext/editor/plugins"
import {
  getActiveListItem,
  getFirstBlock,
  getSelection,
  getSelectedTextBlocks,
} from "@portabletext/editor/selectors"
import {
  useDecoratorButton,
  useHistoryButtons,
  useListButton,
  useStyleSelector,
  useToolbarSchema,
} from "@portabletext/toolbar"
import {
  ListIndexProvider,
  useListIndex,
} from "@portabletext/plugin-list-index"
import { useCallback, useMemo, type CSSProperties, type ReactNode } from "react"
import {
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  Heading4Icon,
  Heading5Icon,
  Heading6Icon,
  PilcrowIcon,
  QuoteIcon,
  type LucideIcon,
} from "lucide-react"

import { PortableTextLinkProvider } from "@/components/portable-text-links"
import {
  PortableTextImageBlock,
  PortableTextImageProvider,
} from "@/components/portable-text-images"
export {
  PortableTextImageButton,
  PortableTextImagePopover,
} from "@/components/portable-text-images"
export {
  PortableTextLinkButton,
  PortableTextLinkPopover,
} from "@/components/portable-text-links"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

export type PortableTextValue = PortableTextBlock[]
export type PortableTextStyle =
  "normal" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "blockquote"
export type PortableTextMark =
  "strong" | "em" | "underline" | "strike-through" | "highlight"
export type PortableTextList = "bullet" | "number"
export type PortableTextAlignment = "left" | "center" | "right" | "justify"

type HeadingStyle = Extract<PortableTextStyle, `h${number}`>
type ListMarkerStyle = NonNullable<CSSProperties["listStyleType"]>
type ListBlockStyle = CSSProperties & { "--list-marker": string }

const emptyValue: PortableTextValue = []

const schemaDefinition = defineSchema({
  block: { fields: [{ name: "textAlign", type: "string" }] },
  decorators: [
    { name: "strong" },
    { name: "em" },
    { name: "underline" },
    { name: "strike-through" },
    { name: "highlight" },
  ],
  styles: [
    { name: "normal" },
    { name: "h1" },
    { name: "h2" },
    { name: "h3" },
    { name: "h4" },
    { name: "h5" },
    { name: "h6" },
    { name: "blockquote" },
  ],
  lists: [{ name: "bullet" }, { name: "number" }],
  annotations: [
    {
      name: "link",
      fields: [
        { name: "href", type: "string" },
        { name: "openInNewTab", type: "boolean" },
      ],
    },
  ],
  inlineObjects: [],
  blockObjects: [
    {
      name: "image",
      fields: [
        { name: "src", type: "string" },
        { name: "alt", type: "string" },
        { name: "caption", type: "string" },
      ],
    },
  ],
})

function getBlockAlignment(node: PortableTextTextBlock): PortableTextAlignment {
  const alignment = "textAlign" in node ? node.textAlign : undefined

  return alignment === "center" ||
    alignment === "right" ||
    alignment === "justify"
    ? alignment
    : "left"
}

const headingStyles: Readonly<Record<HeadingStyle, string>> = {
  h1: "mt-6 mb-2 text-3xl",
  h2: "mt-5 mb-2 text-2xl",
  h3: "mt-4 mb-2 text-xl",
  h4: "mt-4 mb-2 text-lg",
  h5: "mt-3 mb-2 text-base",
  h6: "mt-3 mb-2 text-sm",
}

const numberedListStyles: readonly ListMarkerStyle[] = [
  "decimal",
  "lower-alpha",
  "lower-roman",
]
const bulletedListStyles: readonly ListMarkerStyle[] = [
  "disc",
  "circle",
  "square",
]

function isHeadingStyle(style: string | undefined): style is HeadingStyle {
  return style !== undefined && Object.hasOwn(headingStyles, style)
}

function TextBlock(props: TextBlockRenderProps) {
  const listIndex = useListIndex(props.path)
  const { attributes, children, node } = props
  const textAlign = getBlockAlignment(node)

  if (node.listItem) {
    const inlineMarker = textAlign === "center" || textAlign === "right"
    const level = Math.max(1, node.level ?? 1)
    const markerStyles =
      node.listItem === "number" ? numberedListStyles : bulletedListStyles
    const markerStyle = markerStyles[(level - 1) % markerStyles.length]
    const listStyle: ListBlockStyle = {
      "--list-marker": `counter(list-marker, ${markerStyle})${node.listItem === "number" ? ' "."' : ""}`,
      counterReset: `list-marker ${listIndex ?? 1}`,
      marginInlineStart: `${(level - 1) * 1.5}rem`,
      textAlign,
    }

    return (
      <div
        {...attributes}
        className={cn(
          "relative my-1 min-h-6 leading-6 first:mt-0 before:w-5 before:select-none before:text-right before:text-muted-foreground before:content-[var(--list-marker)]",
          inlineMarker
            ? "before:mr-2 before:inline-block"
            : "pl-7 before:absolute before:left-0",
        )}
        style={listStyle}
      >
        {children}
      </div>
    )
  }

  if (isHeadingStyle(node.style)) {
    const Heading = node.style
    return (
      <Heading
        {...attributes}
        className={cn(
          "min-h-6 font-semibold tracking-tight first:mt-0",
          headingStyles[Heading],
        )}
        style={{ textAlign }}
      >
        {children}
      </Heading>
    )
  }

  if (node.style === "blockquote") {
    return (
      <blockquote
        {...attributes}
        className="my-3 min-h-6 border-l-2 border-border pl-4 leading-6 text-muted-foreground italic first:mt-0"
        style={{ textAlign }}
      >
        {children}
      </blockquote>
    )
  }

  return (
    <p
      {...attributes}
      className="my-2 min-h-6 leading-6 first:mt-0"
      style={{ textAlign }}
    >
      {children}
    </p>
  )
}

// Keep node registrations stable so the editor does not remount them on each edit.
const nodes = [
  defineBlockObject({
    type: "image",
    render: (props) => <PortableTextImageBlock {...props} />,
  }),
  defineAnnotation({
    type: "link",
    render: ({ children }) => (
      <span className="text-primary underline decoration-primary/50 underline-offset-2">
        {children}
      </span>
    ),
  }),
  defineTextBlock({
    type: "block",
    render: (props) => <TextBlock {...props} />,
  }),
  defineDecorator({
    type: "strong",
    render: ({ children }) => (
      <strong className="font-semibold">{children}</strong>
    ),
  }),
  defineDecorator({
    type: "em",
    render: ({ children }) => <em>{children}</em>,
  }),
  defineDecorator({
    type: "underline",
    render: ({ children }) => <u>{children}</u>,
  }),
  defineDecorator({
    type: "strike-through",
    render: ({ children }) => <s>{children}</s>,
  }),
  defineDecorator({
    type: "highlight",
    render: ({ children }) => (
      <mark className="rounded-sm bg-highlight text-highlight-foreground">
        {children}
      </mark>
    ),
  }),
]

export function PortableTextEditor({
  initialValue = emptyValue,
  onChange,
  children,
}: {
  initialValue?: PortableTextValue
  onChange?: (blocks: PortableTextValue) => void
  children: ReactNode
}) {
  const initialConfig = useMemo(
    () => ({ schemaDefinition, initialValue }),
    [initialValue],
  )
  const handleEvent = useCallback(
    (event: EditorEmittedEvent) => {
      if (event.type === "mutation") onChange?.(event.value ?? [])
    },
    [onChange],
  )

  return (
    <EditorProvider initialConfig={initialConfig}>
      <ListIndexProvider>
        <EventListenerPlugin on={handleEvent} />
        <NodePlugin nodes={nodes} />
        <PortableTextLinkProvider>
          <PortableTextImageProvider>{children}</PortableTextImageProvider>
        </PortableTextLinkProvider>
      </ListIndexProvider>
    </EditorProvider>
  )
}

export function PortableTextToolbar({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      role="toolbar"
      aria-label="Text formatting"
      className={cn("flex flex-wrap items-center gap-1", className)}
    >
      {children}
    </div>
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
  const history = useHistoryButtons()

  return (
    <Button
      type="button"
      aria-label={label}
      title={label}
      variant="ghost"
      size="icon-sm"
      disabled={history.snapshot.matches("disabled")}
      onClick={() => history.send({ type: `history.${action}` })}
    >
      {children}
    </Button>
  )
}

const styleItems: {
  label: string
  value: PortableTextStyle
  icon: LucideIcon
}[] = [
  { label: "Normal", value: "normal", icon: PilcrowIcon },
  { label: "Heading 1", value: "h1", icon: Heading1Icon },
  { label: "Heading 2", value: "h2", icon: Heading2Icon },
  { label: "Heading 3", value: "h3", icon: Heading3Icon },
  { label: "Heading 4", value: "h4", icon: Heading4Icon },
  { label: "Heading 5", value: "h5", icon: Heading5Icon },
  { label: "Heading 6", value: "h6", icon: Heading6Icon },
  { label: "Blockquote", value: "blockquote", icon: QuoteIcon },
]

export function PortableTextStyleSelect() {
  const editor = useEditor()
  const toolbarSchema = useToolbarSchema({})
  const styleSelector = useStyleSelector({ schemaTypes: toolbarSchema.styles })
  const activeStyle = styleSelector.snapshot.context.activeStyle ?? "normal"
  const activeItem =
    styleItems.find((item) => item.value === activeStyle) ?? styleItems[0]
  const ActiveIcon = activeItem.icon

  return (
    <Select
      items={styleItems}
      value={activeStyle}
      onValueChange={(style) => {
        if (!style) return
        const snapshot = editor.getSnapshot()
        if (!getSelection(snapshot)) {
          const block = getFirstBlock(snapshot)
          if (!block) return
          const point = getBlockStartPoint({ context: snapshot.context, block })
          editor.send({ type: "select", at: { anchor: point, focus: point } })
        }
        styleSelector.send({ type: "toggle", style })
      }}
    >
      <SelectTrigger
        aria-label="Text style"
        disabled={styleSelector.snapshot.matches("disabled")}
        size="sm"
        className="w-36"
      >
        <SelectValue>
          <ActiveIcon aria-hidden="true" />
          {activeItem.label}
        </SelectValue>
      </SelectTrigger>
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
  const toolbarSchema = useToolbarSchema({})
  const schemaType = toolbarSchema.decorators.find((item) => item.name === mark)

  if (!schemaType) return null

  return (
    <MarkToggle schemaType={schemaType} label={label}>
      {children}
    </MarkToggle>
  )
}

function MarkToggle({
  schemaType,
  label,
  children,
}: {
  schemaType: DecoratorSchemaType
  label: string
  children: ReactNode
}) {
  const control = useDecoratorButton({ schemaType })

  return (
    <Toggle
      type="button"
      aria-label={label}
      title={label}
      size="sm"
      className="size-7 p-0"
      pressed={control.snapshot.matches({ enabled: "active" })}
      disabled={control.snapshot.matches("disabled")}
      onPressedChange={() => control.send({ type: "toggle" })}
    >
      {children}
    </Toggle>
  )
}

export function PortableTextListGroup({ children }: { children: ReactNode }) {
  const editor = useEditor()
  const activeList = useEditorSelector(editor, getActiveListItem)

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
  const toolbarSchema = useToolbarSchema({})
  const schemaType = toolbarSchema.lists.find((item) => item.name === list)

  if (!schemaType) return null

  return (
    <ListToggle schemaType={schemaType} label={label}>
      {children}
    </ListToggle>
  )
}

function ListToggle({
  schemaType,
  label,
  children,
}: {
  schemaType: ListSchemaType
  label: string
  children: ReactNode
}) {
  const control = useListButton({ schemaType })

  return (
    <ToggleGroupItem
      type="button"
      value={schemaType.name}
      aria-label={label}
      title={label}
      className="size-7 group-data-[spacing=0]/toggle-group:px-0"
      disabled={control.snapshot.matches("disabled")}
      onPressedChange={() => control.send({ type: "toggle" })}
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
  const editor = useEditor()
  const selectedBlocks = useEditorSelector(editor, getSelectedTextBlocks)
  const firstAlignment = selectedBlocks[0]
    ? getBlockAlignment(selectedBlocks[0].node)
    : undefined
  const activeAlignment = selectedBlocks.every(
    ({ node }) => getBlockAlignment(node) === firstAlignment,
  )
    ? firstAlignment
    : undefined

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
  const editor = useEditor()

  return (
    <ToggleGroupItem
      type="button"
      value={alignment}
      aria-label={label}
      title={label}
      className="size-7 group-data-[spacing=0]/toggle-group:px-0"
      onPressedChange={() => {
        const selectedBlocks = getSelectedTextBlocks(editor.getSnapshot())

        for (const { path } of selectedBlocks) {
          editor.send(
            alignment === "left"
              ? { type: "block.unset", at: path, props: ["textAlign"] }
              : {
                  type: "block.set",
                  at: path,
                  props: { textAlign: alignment },
                },
          )
        }

        editor.send({ type: "focus" })
      }}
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

export function PortableTextContent({
  className,
  placeholder = "Start writing...",
  ...props
}: PortableTextEditableProps) {
  return (
    <PortableTextEditable
      aria-label="Portable Text editor"
      spellCheck
      className={cn(
        "min-h-72 w-full px-1 py-3 text-sm outline-none",
        className,
      )}
      renderPlaceholder={() => (
        <span className="px-1 text-muted-foreground">{placeholder}</span>
      )}
      {...props}
    />
  )
}
