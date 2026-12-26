"use client"

import {
  PortableTextEditor,
  PortableTextContent,
  type PortableTextValue,
} from "../shared/editor"
import {
  PortableTextToolbar,
  PortableTextToolbarSeparator,
  PortableTextMarkToggle,
} from "../base/toolbar"
import {
  PortableTextStyleSelect,
  PortableTextListGroup,
  PortableTextListToggle,
} from "../base/formatting"
import { PortableTextLink } from "../base/links"

export default function ParagraphsExample({
  initialValue,
}: {
  initialValue?: PortableTextValue
}) {
  return (
    <PortableTextEditor initialValue={initialValue}>
      <PortableTextToolbar>
        <PortableTextStyleSelect />
        <PortableTextToolbarSeparator />
        <PortableTextMarkToggle mark="strong" />
        <PortableTextMarkToggle mark="em" />
        <PortableTextLink />
        <PortableTextToolbarSeparator />
        <PortableTextListGroup>
          <PortableTextListToggle list="bullet" />
          <PortableTextListToggle list="number" />
        </PortableTextListGroup>
      </PortableTextToolbar>
      <PortableTextContent />
    </PortableTextEditor>
  )
}
