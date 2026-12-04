"use client"
import {
  AlignCenterIcon,
  AlignJustifyIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ItalicIcon,
  HighlighterIcon,
  StrikethroughIcon,
  ListIcon,
  ListOrderedIcon,
  Redo2Icon,
  UnderlineIcon,
  Undo2Icon,
} from "lucide-react"
import {
  PortableTextAlignmentGroup,
  PortableTextAlignmentToggle,
  PortableTextHistoryButton,
  PortableTextListGroup,
  PortableTextListToggle,
  PortableTextMarkToggle,
  PortableTextStyleSelect,
  PortableTextToolbar,
  PortableTextToolbarSeparator,
} from "./controls"

import { ListIndexProvider } from "@portabletext/plugin-list-index"
import { cn } from "cn"
import { schemaDefinition } from "../shared/schema"
import { nodes } from "../shared/renderers"
import {
  PortableTextEditor,
  PortableTextContent,
  type DocumentEditorProps,
} from "../shared/editor"
import { PortableTextLinkProvider } from "../shared/links"
import { PortableTextImageProvider } from "../shared/images"
import { PortableTextLinkButton, PortableTextLinkPopover } from "./links"
import { PortableTextImageButton, PortableTextImagePopover } from "./images"
import { Separator } from "@/components/preview-ui/radix/separator"
export type { PortableTextValue } from "../shared/schema"
export function PortableTextDocumentEditor({
  initialValue,
  onChange,
  className,
}: DocumentEditorProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <PortableTextEditor
        schemaDefinition={schemaDefinition}
        nodes={nodes}
        initialValue={initialValue}
        onChange={onChange}
      >
        <ListIndexProvider>
          <PortableTextLinkProvider>
            <PortableTextImageProvider>
              <PortableTextToolbar className="pb-3">
                <div
                  role="group"
                  aria-label="History"
                  className="flex items-center gap-0"
                >
                  <PortableTextHistoryButton action="undo" label="Undo">
                    <Undo2Icon />
                  </PortableTextHistoryButton>
                  <PortableTextHistoryButton action="redo" label="Redo">
                    <Redo2Icon />
                  </PortableTextHistoryButton>
                </div>
                <PortableTextStyleSelect />
                <div
                  role="group"
                  aria-label="Text marks"
                  className="flex items-center gap-0"
                >
                  <PortableTextMarkToggle mark="strong" label="Bold">
                    <BoldIcon />
                  </PortableTextMarkToggle>
                  <PortableTextMarkToggle mark="em" label="Italic">
                    <ItalicIcon />
                  </PortableTextMarkToggle>
                  <PortableTextMarkToggle mark="underline" label="Underline">
                    <UnderlineIcon />
                  </PortableTextMarkToggle>
                  <PortableTextMarkToggle
                    mark="strike-through"
                    label="Strikethrough"
                  >
                    <StrikethroughIcon />
                  </PortableTextMarkToggle>
                  <PortableTextMarkToggle mark="highlight" label="Highlight">
                    <HighlighterIcon />
                  </PortableTextMarkToggle>
                </div>
                <PortableTextToolbarSeparator />
                <PortableTextLinkButton />
                <PortableTextImageButton />
                <PortableTextToolbarSeparator />
                <PortableTextListGroup>
                  <PortableTextListToggle list="bullet" label="Bulleted list">
                    <ListIcon />
                  </PortableTextListToggle>
                  <PortableTextListToggle list="number" label="Numbered list">
                    <ListOrderedIcon />
                  </PortableTextListToggle>
                </PortableTextListGroup>
                <PortableTextToolbarSeparator className="hidden sm:block" />
                <PortableTextAlignmentGroup>
                  <PortableTextAlignmentToggle
                    alignment="left"
                    label="Align left"
                  >
                    <AlignLeftIcon />
                  </PortableTextAlignmentToggle>
                  <PortableTextAlignmentToggle
                    alignment="center"
                    label="Align center"
                  >
                    <AlignCenterIcon />
                  </PortableTextAlignmentToggle>
                  <PortableTextAlignmentToggle
                    alignment="right"
                    label="Align right"
                  >
                    <AlignRightIcon />
                  </PortableTextAlignmentToggle>
                  <PortableTextAlignmentToggle
                    alignment="justify"
                    label="Justify"
                  >
                    <AlignJustifyIcon />
                  </PortableTextAlignmentToggle>
                </PortableTextAlignmentGroup>
              </PortableTextToolbar>
              <Separator />
              <PortableTextContent />
              <PortableTextLinkPopover />
              <PortableTextImagePopover />
            </PortableTextImageProvider>
          </PortableTextLinkProvider>
        </ListIndexProvider>
      </PortableTextEditor>
    </div>
  )
}
