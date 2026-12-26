"use client"

import type { Block, Example } from "@/lib/catalog"
import type { EditorBlockProps } from "../shared/editor"
import { PortableTextDocumentEditor } from "../blocks/document-editor"
import { PortableTextSimpleEditor } from "../blocks/simple-editor"
import { PortableTextFloatingEditor } from "../blocks/floating-editor"
import FeedbackForm from "./form"
import Editor from "./editor"
import Toolbar from "./toolbar"
import History from "./history"
import Marks from "./marks"
import Styles from "./styles"
import Lists from "./lists"
import Alignment from "./alignment"
import Links from "./links"
import Images from "./images"
import Schema from "./schema"
import Paragraphs from "./paragraphs"

const examples = {
  "simple-editor": PortableTextSimpleEditor,
  "document-editor": PortableTextDocumentEditor,
  "floating-editor": PortableTextFloatingEditor,
  "form-editor": FeedbackForm,
  form: FeedbackForm,
  editor: Editor,
  toolbar: Toolbar,
  history: History,
  marks: Marks,
  styles: Styles,
  lists: Lists,
  alignment: Alignment,
  links: Links,
  images: Images,
  schema: Schema,
  paragraphs: Paragraphs,
}

export type PreviewProps = EditorBlockProps & { name: Block | Example }

export default function Preview({ name, ...props }: PreviewProps) {
  const Component = examples[name]
  return <Component {...props} />
}
