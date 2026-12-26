"use client"

import {
  EditorProvider,
  PortableTextEditable,
  type Editor,
  type EditorEmittedEvent,
  type PortableTextEditableProps,
  type SchemaDefinition,
} from "@portabletext/editor"
import {
  EditorRefPlugin,
  EventListenerPlugin,
  NodePlugin,
} from "@portabletext/editor/plugins"
import { ListIndexProvider } from "@portabletext/plugin-list-index"
import {
  useCallback,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type Ref,
} from "react"
import { cn } from "cn"

import {
  schemaDefinition as defaultSchema,
  type PortableTextValue,
} from "./schema"
import { nodes as defaultNodes } from "./renderers"

export type { PortableTextValue } from "./schema"
export type InvalidValueEvent = Extract<
  EditorEmittedEvent,
  { type: "invalid value" }
>

export type PortableTextEditorProps = {
  /** Initial document for this session. To open another document, change the React key. */
  initialValue?: PortableTextValue
  onChange?: (value: PortableTextValue) => void
  onInvalidValue?: (event: InvalidValueEvent) => void
  editorRef?: Ref<Editor | null>
  schemaDefinition?: SchemaDefinition
  nodes?: ComponentProps<typeof NodePlugin>["nodes"]
  className?: string
  children: ReactNode
}

export type EditorBlockProps = Omit<PortableTextEditorProps, "children"> & {
  contentProps?: PortableTextEditableProps
}

export function PortableTextEditor({
  schemaDefinition = defaultSchema,
  nodes = defaultNodes,
  initialValue,
  onChange,
  onInvalidValue,
  editorRef,
  className,
  children,
}: PortableTextEditorProps) {
  const [invalid, setInvalid] = useState(false)
  const blocked = useRef(false)
  const handleEvent = useCallback(
    (event: EditorEmittedEvent) => {
      if (blocked.current) return
      if (event.type === "invalid value") {
        // Loading can stop partway through a document. Never emit a truncated value.
        blocked.current = true
        setInvalid(true)
        onInvalidValue?.(event)
      } else if (event.type === "mutation") {
        onChange?.(event.value ?? [])
      }
    },
    [onChange, onInvalidValue],
  )

  if (invalid) {
    return (
      <p
        role="alert"
        className="rounded-lg border border-destructive/40 p-4 text-sm text-destructive"
      >
        This document contains content the editor cannot load. Check the schema
        before editing.
      </p>
    )
  }
  return (
    <EditorProvider initialConfig={{ schemaDefinition, initialValue }}>
      <EventListenerPlugin on={handleEvent} />
      {editorRef && <EditorRefPlugin ref={editorRef} />}
      <NodePlugin nodes={nodes} />
      <ListIndexProvider>
        <div
          data-slot="portable-text-editor"
          className={cn(
            "min-w-0 rounded-xl border bg-background shadow-xs transition-[box-shadow,border-color] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30 has-aria-invalid:border-destructive has-aria-invalid:ring-destructive/20",
            className,
          )}
        >
          {children}
        </div>
      </ListIndexProvider>
    </EditorProvider>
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
      aria-multiline="true"
      spellCheck
      data-slot="portable-text-content"
      className={cn(
        "min-h-32 w-full rounded-[inherit] px-4 py-3 text-base leading-6 wrap-anywhere outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground/75 md:text-sm",
        // Position the editor's absolute placeholder inside the text column.
        "[&>[data-pt-block=text]]:relative",
        className,
      )}
      renderPlaceholder={() => (
        <span className="text-muted-foreground">{placeholder}</span>
      )}
      {...props}
    />
  )
}
