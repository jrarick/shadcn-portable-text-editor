"use client"

import {
  PortableTextEditor,
  PortableTextContent,
  type PortableTextValue,
} from "../shared/editor"
import { PortableTextToolbar, PortableTextMarkToggle } from "../base/toolbar"

export default function MarksExample({
  initialValue,
}: {
  initialValue?: PortableTextValue
}) {
  return (
    <PortableTextEditor initialValue={initialValue}>
      <PortableTextToolbar>
        <PortableTextMarkToggle mark="strong" />
        <PortableTextMarkToggle mark="em" />
        <PortableTextMarkToggle mark="underline" />
        <PortableTextMarkToggle mark="strike-through" />
        <PortableTextMarkToggle mark="highlight" />
      </PortableTextToolbar>
      <PortableTextContent />
    </PortableTextEditor>
  )
}
