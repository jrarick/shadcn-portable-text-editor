"use client"

import {
  PortableTextEditor,
  PortableTextContent,
  type PortableTextValue,
} from "../shared/editor"
import {
  PortableTextToolbar,
  PortableTextHistoryButton,
  PortableTextToolbarSeparator,
  PortableTextMarkToggle,
} from "../base/toolbar"

export default function HistoryExample({
  initialValue,
}: {
  initialValue?: PortableTextValue
}) {
  return (
    <PortableTextEditor initialValue={initialValue}>
      <PortableTextToolbar>
        <PortableTextHistoryButton action="undo" />
        <PortableTextHistoryButton action="redo" />
        <PortableTextToolbarSeparator />
        <PortableTextMarkToggle mark="strong" />
      </PortableTextToolbar>
      <PortableTextContent />
    </PortableTextEditor>
  )
}
