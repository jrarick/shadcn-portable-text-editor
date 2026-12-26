"use client"
import {
  useDecoratorButton,
  useHistoryButtons,
  useToolbarSchema,
} from "@portabletext/toolbar"
import {
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
  StrikethroughIcon,
  HighlighterIcon,
  Undo2Icon,
  Redo2Icon,
} from "lucide-react"
import type { PortableTextMark } from "./schema"

export const historyItems = {
  undo: { label: "Undo", icon: Undo2Icon },
  redo: { label: "Redo", icon: Redo2Icon },
}

export const markItems = {
  strong: { label: "Bold", icon: BoldIcon },
  em: { label: "Italic", icon: ItalicIcon },
  underline: { label: "Underline", icon: UnderlineIcon },
  "strike-through": { label: "Strikethrough", icon: StrikethroughIcon },
  highlight: { label: "Highlight", icon: HighlighterIcon },
}

export function useHistoryControl(action: "undo" | "redo") {
  const history = useHistoryButtons()
  return {
    disabled: history.snapshot.matches("disabled"),
    activate: () => history.send({ type: `history.${action}` }),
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
