"use client"

import {
  PortableTextContent,
  PortableTextEditor,
  type EditorBlockProps,
} from "../shared/editor"
import { PortableTextMarkToggle, PortableTextToolbar } from "../base/toolbar"
import { PortableTextLink } from "../base/links"

export function PortableTextSimpleEditor({
  contentProps,
  ...props
}: EditorBlockProps) {
  return (
    <PortableTextEditor {...props}>
      <PortableTextToolbar>
        <PortableTextMarkToggle mark="strong" />
        <PortableTextMarkToggle mark="em" />
        <PortableTextLink />
      </PortableTextToolbar>
      <PortableTextContent {...contentProps} />
    </PortableTextEditor>
  )
}
