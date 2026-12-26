"use client"

import {
  PortableTextEditor,
  PortableTextContent,
  type PortableTextValue,
} from "../shared/editor"
import { PortableTextToolbar, PortableTextMarkToggle } from "../base/toolbar"

export default function ToolbarExample({
  initialValue,
}: {
  initialValue?: PortableTextValue
}) {
  return (
    <PortableTextEditor initialValue={initialValue}>
      <PortableTextToolbar>
        <PortableTextMarkToggle mark="strong" />
        <PortableTextMarkToggle mark="em" />
      </PortableTextToolbar>
      <PortableTextContent />
    </PortableTextEditor>
  )
}
