"use client"

import {
  autoUpdate,
  flip,
  hide,
  offset,
  shift,
  useFloating,
} from "@floating-ui/react-dom"
import { useEditor, useEditorSelector } from "@portabletext/editor"
import { getSelection } from "@portabletext/editor/selectors"
import { useLayoutEffect, type ReactNode } from "react"
import { cn } from "cn"

/** Position against the editor's selection, even when focus moves into a popover. */
export function PortableTextFloatingToolbar({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const editor = useEditor()
  const selection = useEditorSelector(editor, getSelection)
  const {
    refs: { setReference, setFloating },
    floatingStyles,
    isPositioned,
    middlewareData,
  } = useFloating({
    placement: "top",
    strategy: "fixed",
    middleware: [
      offset(8),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      hide(),
    ],
    whileElementsMounted: autoUpdate,
  })

  useLayoutEffect(() => {
    const contextElement = editor.dom.getEditorElement()
    if (!contextElement || !selection) return
    const snapshot = editor.getSnapshot()
    setReference({
      contextElement,
      getBoundingClientRect: () =>
        editor.dom.getSelectionRect(snapshot) ?? new DOMRect(),
    })
    return () => setReference(null)
  }, [editor, selection, setReference])

  return (
    <div
      ref={setFloating}
      style={floatingStyles}
      // The editor can ignore a native blur while synchronizing its selection.
      // Keep its focus state in sync so Escape can return to the editable.
      onFocus={() => editor.send({ type: "blur" })}
      className={cn(
        "z-40 w-max max-w-[calc(100vw-1rem)] rounded-xl border bg-popover text-popover-foreground shadow-md",
        // Keep Alt+F10 working while the first position is calculated. Buttons
        // with transition-all can inherit hidden visibility for an extra frame.
        !isPositioned && "pointer-events-none opacity-0",
        middlewareData.hide?.referenceHidden && "invisible",
        className,
      )}
    >
      {children}
    </div>
  )
}
