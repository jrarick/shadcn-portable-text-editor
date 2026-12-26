"use client"

import { cn } from "cn"
import {
  PortableTextContent,
  PortableTextEditor,
  type EditorBlockProps,
} from "../shared/editor"
import {
  PortableTextToolbar,
  PortableTextToolbarSeparator,
  PortableTextMarkToggle,
  PortableTextHistoryButton,
} from "../base/toolbar"
import {
  PortableTextStyleSelect,
  PortableTextListGroup,
  PortableTextListToggle,
  PortableTextAlignmentGroup,
  PortableTextAlignmentToggle,
} from "../base/formatting"
import { PortableTextLink } from "../base/links"
import { PortableTextImage } from "../base/images"

export function PortableTextDocumentEditor({
  contentProps,
  ...props
}: EditorBlockProps) {
  return (
    <PortableTextEditor {...props}>
      <PortableTextToolbar>
        <PortableTextHistoryButton action="undo" />
        <PortableTextHistoryButton action="redo" />
        <PortableTextStyleSelect />
        <PortableTextToolbarSeparator />
        <PortableTextMarkToggle mark="strong" />
        <PortableTextMarkToggle mark="em" />
        <PortableTextMarkToggle mark="underline" />
        <PortableTextMarkToggle mark="strike-through" />
        <PortableTextMarkToggle mark="highlight" />
        <PortableTextToolbarSeparator />
        <PortableTextLink />
        <PortableTextImage />
        <PortableTextToolbarSeparator />
        <PortableTextListGroup>
          <PortableTextListToggle list="bullet" />
          <PortableTextListToggle list="number" />
        </PortableTextListGroup>
        <PortableTextToolbarSeparator />
        <PortableTextAlignmentGroup>
          <PortableTextAlignmentToggle alignment="left" />
          <PortableTextAlignmentToggle alignment="center" />
          <PortableTextAlignmentToggle alignment="right" />
          <PortableTextAlignmentToggle alignment="justify" />
        </PortableTextAlignmentGroup>
      </PortableTextToolbar>
      <PortableTextContent
        {...contentProps}
        className={cn("min-h-64", contentProps?.className)}
      />
    </PortableTextEditor>
  )
}
