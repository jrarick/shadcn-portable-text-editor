"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import type { Editor } from "@portabletext/editor"
import { isTextBlock } from "@portabletext/editor/utils"
import { getValue } from "@portabletext/editor/selectors"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/preview-ui/base/field"
import {
  PortableTextContent,
  PortableTextEditor,
  type EditorBlockProps,
} from "../shared/editor"
import { PortableTextMarkToggle, PortableTextToolbar } from "../base/toolbar"
import { PortableTextLink } from "../base/links"

export type FormEditorProps = Omit<EditorBlockProps, "editorRef"> & {
  name: string
  label: ReactNode
  description?: ReactNode
  required?: boolean
  requiredMessage?: string
}

function hasContent(editor: Editor) {
  const snapshot = editor.getSnapshot()
  return getValue(snapshot).some(
    (block) =>
      !isTextBlock(snapshot.context, block) ||
      block.children.some(
        (child) =>
          child._type !== "span" ||
          (typeof child.text === "string" && child.text.trim() !== ""),
      ),
  )
}

/** Place this field inside a form. FormData contains the serialized block array. */
export function PortableTextFormEditor({
  name,
  label,
  description,
  required = false,
  requiredMessage = "Enter some content to continue.",
  contentProps,
  onChange,
  onInvalidValue,
  ...props
}: FormEditorProps) {
  const id = useId()
  const field = useRef<HTMLDivElement>(null)
  const editor = useRef<Editor | null>(null)
  const [attempted, setAttempted] = useState(false)
  const [session, setSession] = useState(0)
  const [invalid, setInvalid] = useState(false)
  const error = required && attempted

  useEffect(() => {
    const form = field.current?.closest("form")
    if (!form) return

    // A mutation callback may still be pending when the submit button is pressed.
    function value() {
      return editor.current ? getValue(editor.current.getSnapshot()) : []
    }
    function serialize(event: FormDataEvent) {
      if (editor.current && !invalid)
        event.formData.append(name, JSON.stringify(value()))
    }
    function validate(event: SubmitEvent) {
      if (
        !invalid &&
        editor.current &&
        (!required || hasContent(editor.current))
      )
        return
      const firstError = !event.defaultPrevented
      event.preventDefault()
      event.stopPropagation()
      setAttempted(true)
      if (firstError) editor.current?.send({ type: "focus" })
    }
    function reset() {
      setAttempted(false)
      setInvalid(false)
      setSession((previous) => previous + 1)
    }
    form.addEventListener("formdata", serialize)
    form.addEventListener("submit", validate)
    form.addEventListener("reset", reset)
    return () => {
      form.removeEventListener("formdata", serialize)
      form.removeEventListener("submit", validate)
      form.removeEventListener("reset", reset)
    }
  }, [name, required, invalid])

  return (
    <Field ref={field} data-invalid={error || invalid || undefined}>
      <FieldLabel
        id={id + "-label"}
        onClick={() => editor.current?.send({ type: "focus" })}
      >
        {label}
        {required && <span aria-hidden="true">*</span>}
      </FieldLabel>
      <PortableTextEditor
        key={session}
        {...props}
        editorRef={editor}
        onChange={(value) => {
          if (editor.current && hasContent(editor.current)) setAttempted(false)
          onChange?.(value)
        }}
        onInvalidValue={(event) => {
          setInvalid(true)
          onInvalidValue?.(event)
        }}
      >
        <PortableTextToolbar>
          <PortableTextMarkToggle mark="strong" />
          <PortableTextMarkToggle mark="em" />
          <PortableTextLink />
        </PortableTextToolbar>
        <PortableTextContent
          {...contentProps}
          aria-labelledby={id + "-label"}
          aria-required={required}
          aria-invalid={error}
          aria-describedby={
            [description && id + "-description", error && id + "-error"]
              .filter(Boolean)
              .join(" ") || undefined
          }
        />
      </PortableTextEditor>
      {description && (
        <FieldDescription id={id + "-description"}>
          {description}
        </FieldDescription>
      )}
      {error && !invalid && (
        <FieldError id={id + "-error"}>{requiredMessage}</FieldError>
      )}
    </Field>
  )
}
