"use client"
import {
  useEditor,
  useEditorSelector,
  type AnnotationPath,
  type EditorSelection,
} from "@portabletext/editor"
import {
  getActiveAnnotations,
  getSelectedTextBlocks,
  getSelection,
  getSelectionText,
} from "@portabletext/editor/selectors"
import {
  useAnnotationButton,
  useAnnotationPopover,
  useToolbarSchema,
} from "@portabletext/toolbar"
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import { isEditorInteraction, type Dismissal } from "./dismissal"
export type LinkTarget = {
  key: string
  at: AnnotationPath
  href: string
  openInNewTab: boolean
}
type LinkSession = {
  selection: NonNullable<EditorSelection>
  selectionKey: string
  anchor: HTMLElement | null
  target?: LinkTarget
}

function linkAnchor(button: HTMLButtonElement | null) {
  const toolbar = button?.closest<HTMLElement>('[role="toolbar"]')
  // Leave every row accessible when the link form flips above a wrapped toolbar.
  if (button && toolbar && toolbar.offsetHeight >= 2 * button.offsetHeight)
    return toolbar
  return button
}

export function useLinkController() {
  const editor = useEditor()
  const toolbar = useToolbarSchema({})
  const schemaType = useMemo(() => {
    const schemaType = toolbar.annotations.find((type) => type.name === "link")
    if (!schemaType) {
      throw new Error('PortableTextEditor requires the "link" schema type.')
    }
    return schemaType
  }, [toolbar.annotations])
  const schemaTypes = useMemo(() => [schemaType], [schemaType])
  const button = useAnnotationButton({ schemaType })
  const popover = useAnnotationPopover({ schemaTypes })
  const selection = useEditorSelector(editor, getSelection)
  const text = useEditorSelector(editor, getSelectionText)
  const blocks = useEditorSelector(editor, getSelectedTextBlocks)
  const annotations = useEditorSelector(editor, getActiveAnnotations)
  const selectionKey = JSON.stringify(selection)
  const [session, setSession] = useState<LinkSession | null>(null)
  const [dismissed, setDismissed] = useState<{
    identity: string
    selectionKey: string
  } | null>(null)
  useEffect(() => {
    const listener = editor.on("selection", (event) => {
      const key = JSON.stringify(event.selection)
      setSession((previous) =>
        previous && previous.selectionKey !== key ? null : previous,
      )
      setDismissed((previous) =>
        previous && previous.selectionKey !== key ? null : previous,
      )
    })
    return () => listener.unsubscribe()
  }, [editor])
  const [buttonElement, setButtonElement] = useState<HTMLButtonElement | null>(
    null,
  )
  const active = popover.snapshot.context.annotations
  const candidate =
    blocks.length === 1 && annotations.length === 1 && active.length === 1
      ? active[0]
      : undefined
  const target: LinkTarget | undefined = candidate
    ? {
        key: JSON.stringify(candidate.at),
        at: candidate.at,
        href:
          typeof candidate.value.href === "string" ? candidate.value.href : "",
        openInNewTab: candidate.value.openInNewTab === true,
      }
    : undefined
  // A selection change invalidates a draft. Blur into the popover retains it.
  const currentSession =
    session && session.selectionKey === selectionKey ? session : null
  const identity = `${target?.key ?? ""}:${selectionKey}`
  const preview =
    !!target && dismissed?.identity !== identity && !currentSession

  function restore(saved: NonNullable<EditorSelection>) {
    editor.send({ type: "select", at: saved })
    editor.send({ type: "focus" })
  }

  function startEdit() {
    if (!selection) return
    setSession({
      selection,
      selectionKey,
      target,
      anchor: target ? null : linkAnchor(buttonElement),
    })
    setDismissed(null)
    if (!target) button.send({ type: "open dialog" })
  }

  function close(restoreFocus: boolean) {
    const saved = currentSession?.selection ?? selection
    setSession(null)
    setDismissed({ identity, selectionKey })
    button.send({ type: "close dialog" })
    if (restoreFocus && saved) restore(saved)
  }

  function dismiss(dismissal: Dismissal) {
    // A preview may dispatch its outside event after the toolbar opens the form.
    if (
      dismissal.target instanceof Node &&
      buttonElement?.contains(dismissal.target)
    )
      return

    if (isEditorInteraction(editor.dom.getEditorElement(), dismissal)) {
      // Selection changes decide whether to show the next link. Dismissing
      // here can otherwise suppress that link after the click moves the caret.
      setSession(null)
      button.send({ type: "close dialog" })
      return
    }
    close(dismissal.reason === "escape" || dismissal.reason === "cancel")
  }

  function save(href: string, openInNewTab: boolean) {
    if (!currentSession) return
    restore(currentSession.selection)
    if (currentSession.target) {
      popover.send({
        type: "edit",
        at: currentSession.target.at,
        props: { href, openInNewTab },
      })
    } else {
      const value = { href, openInNewTab }
      // The toolbar hook's active state only supports removing. Mixed linked
      // selections still need to support replacing their destination.
      if (button.snapshot.matches({ enabled: "active" })) {
        editor.send({
          type: "annotation.add",
          annotation: { name: "link", value },
        })
      } else {
        button.send({ type: "add", annotation: { value } })
      }
    }
    close(true)
  }

  function remove() {
    if (!target || !selection) return
    restore(selection)
    popover.send({ type: "remove", schemaType })
    close(true)
  }

  return {
    setButtonElement,
    target,
    session: currentSession,
    preview,
    open: !!currentSession || preview,
    disabled: button.snapshot.matches("disabled") || (!target && !text),
    anchor:
      currentSession?.anchor ??
      (() => popover.snapshot.context.elementRef.current),
    startEdit,
    close,
    dismiss,
    save,
    remove,
  }
}

const LinkContext = createContext<ReturnType<typeof useLinkController> | null>(
  null,
)

export function PortableTextLinkProvider({
  children,
}: {
  children: ReactNode
}) {
  const controller = useLinkController()
  return (
    <LinkContext.Provider value={controller}>{children}</LinkContext.Provider>
  )
}

export function useLinks() {
  const links = useContext(LinkContext)
  if (!links)
    throw new Error("Link controls must be inside PortableTextLinkProvider.")
  return links
}
