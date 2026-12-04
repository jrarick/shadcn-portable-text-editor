"use client"

import { useEditor, useEditorSelector } from "@portabletext/editor"
import {
  getActiveListItem,
  getFirstBlock,
  getSelection,
  getSelectedTextBlocks,
} from "@portabletext/editor/selectors"
import { getBlockStartPoint } from "@portabletext/editor/utils"
import {
  useDecoratorButton,
  useHistoryButtons,
  useListButton,
  useStyleSelector,
  useToolbarSchema,
} from "@portabletext/toolbar"
import {
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  Heading4Icon,
  Heading5Icon,
  Heading6Icon,
  PilcrowIcon,
  QuoteIcon,
  type LucideIcon,
} from "lucide-react"
import {
  getBlockAlignment,
  type PortableTextAlignment,
  type PortableTextList,
  type PortableTextMark,
  type PortableTextStyle,
} from "./schema"

export const styleItems: {
  label: string
  value: PortableTextStyle
  icon: LucideIcon
}[] = [
  { label: "Normal", value: "normal", icon: PilcrowIcon },
  { label: "Heading 1", value: "h1", icon: Heading1Icon },
  { label: "Heading 2", value: "h2", icon: Heading2Icon },
  { label: "Heading 3", value: "h3", icon: Heading3Icon },
  { label: "Heading 4", value: "h4", icon: Heading4Icon },
  { label: "Heading 5", value: "h5", icon: Heading5Icon },
  { label: "Heading 6", value: "h6", icon: Heading6Icon },
  { label: "Blockquote", value: "blockquote", icon: QuoteIcon },
]

export function useHistoryControl(action: "undo" | "redo") {
  const history = useHistoryButtons()
  return {
    disabled: history.snapshot.matches("disabled"),
    activate: () => history.send({ type: `history.${action}` }),
  }
}

export function useStyleControl() {
  const editor = useEditor()
  const schema = useToolbarSchema({})
  const selector = useStyleSelector({ schemaTypes: schema.styles })
  const activeStyle = selector.snapshot.context.activeStyle ?? "normal"
  return {
    activeStyle,
    activeItem:
      styleItems.find((item) => item.value === activeStyle) ?? styleItems[0],
    disabled: selector.snapshot.matches("disabled"),
    selectStyle(style: string | null) {
      if (!style) return
      const snapshot = editor.getSnapshot()
      if (!getSelection(snapshot)) {
        const block = getFirstBlock(snapshot)
        if (!block) return
        const point = getBlockStartPoint({ context: snapshot.context, block })
        editor.send({ type: "select", at: { anchor: point, focus: point } })
      }
      selector.send({ type: "toggle", style })
    },
  }
}

export function useMarkControl(mark: PortableTextMark) {
  const schema = useToolbarSchema({})
  const schemaType = schema.decorators.find((item) => item.name === mark)
  if (!schemaType) throw new Error(`Missing decorator schema: ${mark}`)
  const control = useDecoratorButton({ schemaType })
  return {
    active: control.snapshot.matches({ enabled: "active" }),
    disabled: control.snapshot.matches("disabled"),
    activate: () => control.send({ type: "toggle" }),
  }
}

export function useListState() {
  const editor = useEditor()
  return useEditorSelector(editor, getActiveListItem)
}

export function useListControl(list: PortableTextList) {
  const schema = useToolbarSchema({})
  const schemaType = schema.lists.find((item) => item.name === list)
  if (!schemaType) throw new Error(`Missing list schema: ${list}`)
  const control = useListButton({ schemaType })
  return {
    disabled: control.snapshot.matches("disabled"),
    activate: () => control.send({ type: "toggle" }),
  }
}

export function useAlignmentState() {
  const editor = useEditor()
  const blocks = useEditorSelector(editor, getSelectedTextBlocks)
  const first = blocks[0] ? getBlockAlignment(blocks[0].node) : undefined
  return blocks.every(({ node }) => getBlockAlignment(node) === first)
    ? first
    : undefined
}

export function useAlignmentControl(alignment: PortableTextAlignment) {
  const editor = useEditor()
  return () => {
    for (const { path } of getSelectedTextBlocks(editor.getSnapshot())) {
      editor.send(
        alignment === "left"
          ? { type: "block.unset", at: path, props: ["textAlign"] }
          : { type: "block.set", at: path, props: { textAlign: alignment } },
      )
    }
    editor.send({ type: "focus" })
  }
}
