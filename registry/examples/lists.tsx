"use client"

import {
  PortableTextEditor,
  PortableTextContent,
  type PortableTextValue,
} from "../shared/editor"
import { PortableTextToolbar } from "../base/toolbar"
import {
  PortableTextListGroup,
  PortableTextListToggle,
} from "../base/formatting"

export default function ListsExample({
  initialValue,
}: {
  initialValue?: PortableTextValue
}) {
  return (
    <PortableTextEditor initialValue={initialValue}>
      <PortableTextToolbar>
        <PortableTextListGroup>
          <PortableTextListToggle list="bullet" />
          <PortableTextListToggle list="number" />
        </PortableTextListGroup>
      </PortableTextToolbar>
      <PortableTextContent />
    </PortableTextEditor>
  )
}
