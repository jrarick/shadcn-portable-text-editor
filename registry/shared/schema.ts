import {
  defineSchema,
  type PortableTextTextBlock,
  type PortableTextBlock,
} from "@portabletext/editor"
export type PortableTextValue = PortableTextBlock[]
export type ImageValue = { src: string; alt: string; caption: string }
export type PortableTextStyle =
  "normal" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "blockquote"
export type PortableTextMark =
  "strong" | "em" | "underline" | "strike-through" | "highlight"
export type PortableTextList = "bullet" | "number"
export type PortableTextAlignment = "left" | "center" | "right" | "justify"

export const schemaDefinition = defineSchema({
  block: { fields: [{ name: "textAlign", type: "string" }] },
  decorators: [
    { name: "strong" },
    { name: "em" },
    { name: "underline" },
    { name: "strike-through" },
    { name: "highlight" },
  ],
  styles: [
    { name: "normal" },
    { name: "h1" },
    { name: "h2" },
    { name: "h3" },
    { name: "h4" },
    { name: "h5" },
    { name: "h6" },
    { name: "blockquote" },
  ],
  lists: [{ name: "bullet" }, { name: "number" }],
  annotations: [
    {
      name: "link",
      fields: [
        { name: "href", type: "string" },
        { name: "openInNewTab", type: "boolean" },
      ],
    },
  ],
  inlineObjects: [],
  blockObjects: [
    {
      name: "image",
      fields: [
        { name: "src", type: "string" },
        { name: "alt", type: "string" },
        { name: "caption", type: "string" },
      ],
    },
  ],
})

export function getBlockAlignment(
  node: PortableTextTextBlock,
): PortableTextAlignment {
  const alignment = "textAlign" in node ? node.textAlign : undefined

  return alignment === "center" ||
    alignment === "right" ||
    alignment === "justify"
    ? alignment
    : "left"
}
