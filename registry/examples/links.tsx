"use client"

import {
  PortableTextEditor,
  PortableTextContent,
  type PortableTextValue,
} from "../shared/editor"
import { PortableTextToolbar, PortableTextMarkToggle } from "../base/toolbar"
import { PortableTextLink } from "../base/links"

export default function LinksExample({
  initialValue,
}: {
  initialValue?: PortableTextValue
}) {
  return (
    <PortableTextEditor initialValue={initialValue}>
      <PortableTextToolbar>
        <PortableTextMarkToggle mark="strong" />
        <PortableTextMarkToggle mark="em" />
        <PortableTextLink />
      </PortableTextToolbar>
      <PortableTextContent />
    </PortableTextEditor>
  )
}
