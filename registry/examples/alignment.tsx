"use client"

import {
  PortableTextEditor,
  PortableTextContent,
  type PortableTextValue,
} from "../shared/editor"
import { PortableTextToolbar } from "../base/toolbar"
import {
  PortableTextAlignmentGroup,
  PortableTextAlignmentToggle,
} from "../base/formatting"

export default function AlignmentExample({
  initialValue,
}: {
  initialValue?: PortableTextValue
}) {
  return (
    <PortableTextEditor initialValue={initialValue}>
      <PortableTextToolbar>
        <PortableTextAlignmentGroup>
          <PortableTextAlignmentToggle alignment="left" />
          <PortableTextAlignmentToggle alignment="center" />
          <PortableTextAlignmentToggle alignment="right" />
          <PortableTextAlignmentToggle alignment="justify" />
        </PortableTextAlignmentGroup>
      </PortableTextToolbar>
      <PortableTextContent />
    </PortableTextEditor>
  )
}
