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
import { useState } from "react"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  PortableTextAlignmentGroup,
  PortableTextAlignmentToggle,
  PortableTextContent,
  PortableTextEditor,
  PortableTextHistoryButton,
  PortableTextImageButton,
  PortableTextImagePopover,
  PortableTextLinkButton,
  PortableTextLinkPopover,
  PortableTextListGroup,
  PortableTextListToggle,
  PortableTextMarkToggle,
  PortableTextStyleSelect,
  PortableTextToolbar,
  PortableTextToolbarSeparator,
  type PortableTextValue,
} from "@/components/portable-text-editor"

const initialValue: PortableTextValue = []

export function PortableTextDemo() {
  const [blocks, setBlocks] = useState<PortableTextValue>(initialValue)

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <Card className="min-w-0 focus-within:ring-2 focus-within:ring-ring/50">
        <CardHeader>
          <CardTitle>Editor</CardTitle>
          <CardDescription>
            Select text to format it, or choose a style for the current block.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PortableTextEditor initialValue={initialValue} onChange={setBlocks}>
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
          </PortableTextEditor>
        </CardContent>
        <CardFooter className="text-xs text-muted-foreground">
          Formatting is saved as Portable Text blocks.
        </CardFooter>
      </Card>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Portable Text JSON</CardTitle>
          <CardDescription>Live output from the editor.</CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="max-h-112 min-h-72 overflow-auto rounded-lg bg-muted/50 p-4 font-mono text-xs leading-5 text-foreground">
            <code>{JSON.stringify(blocks, null, 2)}</code>
          </pre>
        </CardContent>
        <CardFooter className="text-xs text-muted-foreground">
          {blocks.length} {blocks.length === 1 ? "block" : "blocks"}
        </CardFooter>
      </Card>
    </div>
  )
}
