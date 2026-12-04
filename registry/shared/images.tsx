"use client"
import {
  useEditor,
  useEditorSelector,
  type BlockPath,
  type EditorSelection,
} from "@portabletext/editor"
import {
  getFirstBlock,
  getFocusBlockObject,
  getSelection,
  getSelectionEndBlock,
} from "@portabletext/editor/selectors"
import { defineBehavior, effect } from "@portabletext/editor/behaviors"
import {
  getBlockEndPoint,
  getBlockStartPoint,
} from "@portabletext/editor/utils"
import {
  useBlockObjectButton,
  useBlockObjectPopover,
  useToolbarSchema,
} from "@portabletext/toolbar"
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { isEditorInteraction, type Dismissal } from "./dismissal"
export type ImageValue = { src: string; alt: string; caption: string }
type ImageTarget = ImageValue & { at: BlockPath; key: string }
export type ImageSession = { selection: EditorSelection; target?: ImageTarget }

function readImage(value: Record<string, unknown>): ImageValue {
  return {
    src: typeof value.src === "string" ? value.src : "",
    alt: typeof value.alt === "string" ? value.alt : "",
    caption: typeof value.caption === "string" ? value.caption : "",
  }
}

export function useImageController() {
  const editor = useEditor()
  const toolbar = useToolbarSchema({})
  const schemaType = useMemo(() => {
    const schemaType = toolbar.blockObjects.find(
      (type) => type.name === "image",
    )
    if (!schemaType) {
      throw new Error('PortableTextEditor requires the "image" schema type.')
    }
    return schemaType
  }, [toolbar.blockObjects])
  const schemaTypes = useMemo(() => [schemaType], [schemaType])
  const button = useBlockObjectButton({ schemaType })
  const popover = useBlockObjectPopover({ schemaTypes })
  const selection = useEditorSelector(editor, getSelection)
  const candidate = popover.snapshot.context.blockObjects[0]
  const target: ImageTarget | undefined = candidate
    ? {
        ...readImage(candidate.value),
        at: candidate.at,
        key: JSON.stringify(candidate.at),
      }
    : undefined
  const [session, setSession] = useState<ImageSession | null>(null)
  const [dismissed, setDismissed] = useState<{
    identity: string
    selectionKey: string
  } | null>(null)
  const selectionKey = JSON.stringify(selection)
  const identity = `${target?.key ?? ""}:${selectionKey}`
  const restoreAfterClose = useRef(false)
  const editButton = useRef<HTMLButtonElement>(null)
  useEffect(
    () =>
      editor.registerBehavior({
        behavior: defineBehavior({
          on: "keyboard.keydown",
          guard: ({ snapshot, event }) => {
            const key = event.originEvent
            return (
              key.key === "Tab" &&
              !key.shiftKey &&
              !key.altKey &&
              !key.ctrlKey &&
              !key.metaKey &&
              !!document.activeElement &&
              !!editor.dom
                .getEditorElement()
                ?.contains(document.activeElement) &&
              !!editButton.current &&
              getFocusBlockObject(snapshot)?.node._type === "image"
            )
          },
          actions: [
            () => [
              effect(() => {
                // Move focus after the editor finishes reconciling its DOM selection.
                requestAnimationFrame(() => editButton.current?.focus())
              }),
            ],
          ],
        }),
      }),
    [editor],
  )
  useEffect(() => {
    const listener = editor.on("selection", (event) => {
      const key = JSON.stringify(event.selection)
      setDismissed((previous) =>
        previous?.selectionKey === key ? previous : null,
      )
    })
    return () => listener.unsubscribe()
  }, [editor])

  function startEdit() {
    setSession({ selection: getSelection(editor.getSnapshot()), target })
    setDismissed(null)
    button.send({ type: "open dialog" })
  }

  function close() {
    if (session?.selection)
      editor.send({ type: "select", at: session.selection })
    finish()
  }

  function finish() {
    restoreAfterClose.current = true
    setSession(null)
    setDismissed({ identity, selectionKey })
    button.send({ type: "close dialog" })
  }

  function save(value: ImageValue) {
    if (!session) return
    if (session.selection)
      editor.send({ type: "select", at: session.selection })
    if (session.target) {
      popover.send({ type: "edit", at: session.target.at, props: value })
    } else {
      const snapshot = editor.getSnapshot()
      const block = session.selection
        ? getSelectionEndBlock(snapshot)
        : getFirstBlock(snapshot)
      if (block) {
        const point = session.selection
          ? getBlockEndPoint({ context: snapshot.context, block })
          : getBlockStartPoint({ context: snapshot.context, block })
        editor.send({ type: "select", at: { anchor: point, focus: point } })
      }
      button.send({
        type: "insert",
        value,
        placement: session.selection ? "after" : "before",
      })
    }
    finish()
  }

  function remove() {
    if (!target) return
    setDismissed({ identity, selectionKey })
    popover.send({ type: "remove", at: target.at })
  }

  return {
    editor,
    setEditButton(element: HTMLButtonElement | null) {
      editButton.current = element
    },
    target,
    session,
    startEdit,
    close,
    save,
    remove,
    disabled: button.snapshot.matches("disabled"),
    preview: !!target && !session && dismissed?.identity !== identity,
    anchor: () => popover.snapshot.context.elementRef.current,
    dismiss(dismissal: Dismissal) {
      if (isEditorInteraction(editor.dom.getEditorElement(), dismissal)) return
      setDismissed({ identity, selectionKey })
      if (dismissal.reason === "escape") editor.send({ type: "focus" })
    },
    afterDialogClose(open: boolean) {
      if (!open && restoreAfterClose.current) {
        restoreAfterClose.current = false
        editor.send({ type: "focus" })
      }
    },
  }
}

const ImageContext = createContext<ReturnType<
  typeof useImageController
> | null>(null)

export function PortableTextImageProvider({
  children,
}: {
  children: ReactNode
}) {
  const controller = useImageController()
  return (
    <ImageContext.Provider value={controller}>{children}</ImageContext.Provider>
  )
}

export function useImages() {
  const images = useContext(ImageContext)
  if (!images)
    throw new Error("Image controls must be inside PortableTextEditor.")
  return images
}
