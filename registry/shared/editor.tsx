"use client"
import {
  EditorProvider,
  PortableTextEditable,
  type EditorEmittedEvent,
  type PortableTextEditableProps,
} from "@portabletext/editor"
import { EventListenerPlugin, NodePlugin } from "@portabletext/editor/plugins"
import {
  useCallback,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react"
import { cn } from "cn"
import type { PortableTextValue } from "./schema"

export type DocumentEditorProps = {
  initialValue?: PortableTextValue
  onChange?: (value: PortableTextValue) => void
  className?: string
}

export function PortableTextEditor({
  schemaDefinition,
  nodes,
  initialValue = [],
  onChange,
  children,
}: DocumentEditorProps & {
  schemaDefinition: ComponentProps<
    typeof EditorProvider
  >["initialConfig"]["schemaDefinition"]
  nodes: ComponentProps<typeof NodePlugin>["nodes"]
  children: ReactNode
}) {
  const [initialConfig] = useState(() => ({ schemaDefinition, initialValue }))
  const handleEvent = useCallback(
    (event: EditorEmittedEvent) => {
      if (event.type === "mutation") onChange?.(event.value ?? [])
    },
    [onChange],
  )
  return (
    <EditorProvider initialConfig={initialConfig}>
      <EventListenerPlugin on={handleEvent} />
      <NodePlugin nodes={nodes} />
      {children}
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
