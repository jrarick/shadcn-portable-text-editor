"use client"

import {
  PortableTextEditor,
  PortableTextContent,
  type PortableTextValue,
} from "../shared/editor"
import { PortableTextToolbar } from "../base/toolbar"
import { PortableTextImage } from "../base/images"

export default function ImagesExample({
  initialValue,
}: {
  initialValue?: PortableTextValue
}) {
  return (
    <PortableTextEditor initialValue={initialValue}>
      <PortableTextToolbar>
        <PortableTextImage />
      </PortableTextToolbar>
      <PortableTextContent />
    </PortableTextEditor>
  )
}
