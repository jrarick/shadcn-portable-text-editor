"use client"
import {
  defineAnnotation,
  defineBlockObject,
  defineDecorator,
  defineTextBlock,
  type TextBlockRenderProps,
} from "@portabletext/editor"
import { useListIndex } from "@portabletext/plugin-list-index"
import type { CSSProperties } from "react"
import { cn } from "cn"
import { getBlockAlignment, type PortableTextStyle } from "./schema"
import { PortableTextImageBlock } from "./image-renderer"
type HeadingStyle = Extract<PortableTextStyle, `h${number}`>
type ListMarkerStyle = NonNullable<CSSProperties["listStyleType"]>
type ListBlockStyle = CSSProperties & { "--list-marker": string }
const headingStyles: Readonly<Record<HeadingStyle, string>> = {
  h1: "mt-6 mb-2 text-3xl",
  h2: "mt-5 mb-2 text-2xl",
  h3: "mt-4 mb-2 text-xl",
  h4: "mt-4 mb-2 text-lg",
  h5: "mt-3 mb-2 text-base",
  h6: "mt-3 mb-2 text-sm",
}

const numberedListStyles: readonly ListMarkerStyle[] = [
  "decimal",
  "lower-alpha",
  "lower-roman",
]
const bulletedListStyles: readonly ListMarkerStyle[] = [
  "disc",
  "circle",
  "square",
]

function isHeadingStyle(style: string | undefined): style is HeadingStyle {
  return style !== undefined && Object.hasOwn(headingStyles, style)
}

function TextBlock(props: TextBlockRenderProps) {
  const listIndex = useListIndex(props.path)
  const { attributes, children, node } = props
  const textAlign = getBlockAlignment(node)

  if (node.listItem) {
    const inlineMarker = textAlign === "center" || textAlign === "right"
    const level = Math.max(1, node.level ?? 1)
    const markerStyles =
      node.listItem === "number" ? numberedListStyles : bulletedListStyles
    const markerStyle = markerStyles[(level - 1) % markerStyles.length]
    const listStyle: ListBlockStyle = {
      "--list-marker": `counter(list-marker, ${markerStyle})${node.listItem === "number" ? ' "."' : ""}`,
      counterReset: `list-marker ${listIndex ?? 1}`,
      marginInlineStart: `${(level - 1) * 1.5}rem`,
      textAlign,
    }

    return (
      <div
        {...attributes}
        className={cn(
          "relative my-1 min-h-6 leading-6 first:mt-0 before:w-5 before:select-none before:text-right before:text-muted-foreground before:content-[var(--list-marker)]",
          inlineMarker
            ? "before:mr-2 before:inline-block"
            : "pl-7 before:absolute before:left-0",
        )}
        style={listStyle}
      >
        {children}
      </div>
    )
  }

  if (isHeadingStyle(node.style)) {
    const Heading = node.style
    return (
      <Heading
        {...attributes}
        className={cn(
          "min-h-6 font-semibold tracking-tight first:mt-0",
          headingStyles[Heading],
        )}
        style={{ textAlign }}
      >
        {children}
      </Heading>
    )
  }

  if (node.style === "blockquote") {
    return (
      <blockquote
        {...attributes}
        className="my-3 min-h-6 border-l-2 border-border pl-4 leading-6 text-muted-foreground italic first:mt-0"
        style={{ textAlign }}
      >
        {children}
      </blockquote>
    )
  }

  return (
    <p
      {...attributes}
      className="my-2 min-h-6 leading-6 first:mt-0"
      style={{ textAlign }}
    >
      {children}
    </p>
  )
}

// Keep node registrations stable so the editor does not remount them on each edit.
export const nodes = [
  defineBlockObject({
    type: "image",
    render: (props) => <PortableTextImageBlock {...props} />,
  }),
  defineAnnotation({
    type: "link",
    render: ({ children }) => (
      <span className="text-primary underline decoration-primary/50 underline-offset-2">
        {children}
      </span>
    ),
  }),
  defineTextBlock({
    type: "block",
    render: (props) => <TextBlock {...props} />,
  }),
  defineDecorator({
    type: "strong",
    render: ({ children }) => (
      <strong className="font-semibold">{children}</strong>
    ),
  }),
  defineDecorator({
    type: "em",
    render: ({ children }) => <em>{children}</em>,
  }),
  defineDecorator({
    type: "underline",
    render: ({ children }) => <u>{children}</u>,
  }),
  defineDecorator({
    type: "strike-through",
    render: ({ children }) => <s>{children}</s>,
  }),
  defineDecorator({
    type: "highlight",
    render: ({ children }) => (
      <mark className="rounded-sm bg-highlight text-highlight-foreground">
        {children}
      </mark>
    ),
  }),
]
