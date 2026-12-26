"use client"

import { useState } from "react"
import { useEditor, useEditorSelector } from "@portabletext/editor"
import { getSelection, getSelectionText } from "@portabletext/editor/selectors"
import {
  PortableTextContent,
  PortableTextEditor,
  type EditorBlockProps,
} from "../shared/editor"
import { PortableTextFloatingToolbar } from "../shared/floating-toolbar"
import { PortableTextLinkProvider, useLinks } from "../shared/links"
import { PortableTextMarkToggle, PortableTextToolbar } from "../base/toolbar"
import { PortableTextLinkButton, PortableTextLinkPopover } from "../base/links"

function SelectionEditor({
  contentProps,
}: Pick<EditorBlockProps, "contentProps">) {
  const editor = useEditor()
  const selection = useEditorSelector(editor, getSelection)
  const text = useEditorSelector(editor, getSelectionText)
  const links = useLinks()
  const [dismissed, setDismissed] = useState<typeof selection>(null)
  const show = text && dismissed !== selection

  return (
    <div
      className="group/selection rounded-[inherit]"
      onKeyDownCapture={(event) => {
        if (!show || links.session) return
        if (event.altKey && event.key === "F10") {
          event.preventDefault()
          event.currentTarget
            .querySelector<HTMLElement>('[role="toolbar"] button:enabled')
            ?.focus()
        }
        if (event.key === "Escape") {
          event.preventDefault()
          setDismissed(selection)
          editor.send({ type: "focus" })
        }
      }}
    >
      <PortableTextContent aria-keyshortcuts="Alt+F10" {...contentProps} />
      {show && (
        <PortableTextFloatingToolbar
          className={
            links.session
              ? undefined
              : "hidden group-focus-within/selection:block"
          }
        >
          <PortableTextToolbar
            label="Selection formatting"
            className="border-b-0 p-1"
          >
            <PortableTextMarkToggle mark="strong" />
            <PortableTextMarkToggle mark="em" />
            <PortableTextMarkToggle mark="underline" />
            <PortableTextLinkButton />
          </PortableTextToolbar>
        </PortableTextFloatingToolbar>
      )}
      {(!text || links.session) && <PortableTextLinkPopover />}
    </div>
  )
}

export function PortableTextFloatingEditor({
  contentProps,
  ...props
}: EditorBlockProps) {
  return (
    <PortableTextEditor {...props}>
      <PortableTextLinkProvider>
        <SelectionEditor contentProps={contentProps} />
      </PortableTextLinkProvider>
    </PortableTextEditor>
  )
}
