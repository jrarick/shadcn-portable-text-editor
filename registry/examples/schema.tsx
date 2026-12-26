"use client"

import { defineDecorator, defineSchema } from "@portabletext/editor"
import {
  PortableTextEditor,
  PortableTextContent,
  type PortableTextValue,
} from "../shared/editor"
import { PortableTextToolbar, PortableTextMarkToggle } from "../base/toolbar"

const schemaDefinition = defineSchema({
  styles: [{ name: "normal" }],
  decorators: [{ name: "strong" }],
  annotations: [],
  lists: [],
  blockObjects: [],
  inlineObjects: [],
})

const nodes = [
  defineDecorator({
    type: "strong",
    render: ({ children }) => <strong className="font-bold">{children}</strong>,
  }),
]

export default function SummaryEditor({
  initialValue,
}: {
  initialValue?: PortableTextValue
}) {
  return (
    <PortableTextEditor
      schemaDefinition={schemaDefinition}
      nodes={nodes}
      initialValue={initialValue}
    >
      <PortableTextToolbar>
        <PortableTextMarkToggle mark="strong" />
      </PortableTextToolbar>
      <PortableTextContent placeholder="Write a short summary..." />
    </PortableTextEditor>
  )
}
