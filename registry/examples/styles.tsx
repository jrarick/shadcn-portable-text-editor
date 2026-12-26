"use client"

import {
  PortableTextEditor,
  PortableTextContent,
  type PortableTextValue,
} from "../shared/editor"
import { PortableTextToolbar } from "../base/toolbar"
import { PortableTextStyleSelect } from "../base/formatting"

export default function StylesExample({
  initialValue,
}: {
  initialValue?: PortableTextValue
}) {
  return (
    <PortableTextEditor initialValue={initialValue}>
      <PortableTextToolbar>
        <PortableTextStyleSelect />
      </PortableTextToolbar>
      <PortableTextContent />
    </PortableTextEditor>
  )
}
