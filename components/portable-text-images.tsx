"use client"

import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import {
  useEditor,
  useEditorSelector,
  type BlockObjectRenderProps,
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
import { ImageIcon } from "lucide-react"
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Popover, PopoverTitle } from "@/components/ui/popover"

const imageSourceSchema = z
  .string()
  .trim()
  .regex(/^https?:\/\//i)
  .regex(/^[^\s\u0000-\u001f\u007f\\]+$/u)
  .pipe(z.url({ protocol: /^https?$/ }))
  .pipe(
    z.string().refine((src) => {
      const url = new URL(src)
      return !url.username && !url.password
    }),
  )

function validateImageSource(input: string): string | null {
  const result = imageSourceSchema.safeParse(input)
  return result.success ? result.data : null
}

type ImageValue = { src: string; alt: string; caption: string }
type ImageTarget = ImageValue & { at: BlockPath; key: string }
type ImageSession = { selection: EditorSelection; target?: ImageTarget }

function readImage(value: Record<string, unknown>): ImageValue {
  return {
    src: typeof value.src === "string" ? value.src : "",
    alt: typeof value.alt === "string" ? value.alt : "",
    caption: typeof value.caption === "string" ? value.caption : "",
  }
}

function ImageDisplay({
  src,
  alt,
  preview = false,
}: {
  src: string
  alt: string
  preview?: boolean
}) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  )
  const valid = validateImageSource(src)
  return (
    <div
      className={
        preview
          ? "flex h-48 items-center justify-center overflow-hidden rounded-md bg-muted/50"
          : "overflow-hidden rounded-md bg-muted/50"
      }
    >
      {(!valid || status !== "loaded") && (
        <div
          className="flex min-h-24 items-center justify-center gap-2 p-4 text-sm text-muted-foreground"
          role="status"
        >
          <ImageIcon aria-hidden="true" />
          {preview && !src
            ? "Image preview"
            : !valid || status === "error"
              ? "Image could not be loaded"
              : "Loading image…"}
        </div>
      )}
      {valid && status !== "error" && (
        // Arbitrary hosted URLs load directly; no Next.js image proxy is needed.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={valid}
          alt={alt}
          className={
            preview
              ? "block max-h-48 w-full object-contain"
              : "block h-auto w-full"
          }
          hidden={status !== "loaded"}
          draggable={false}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
        />
      )}
    </div>
  )
}

export function PortableTextImageBlock({
  attributes,
  children,
  node,
  selected,
}: BlockObjectRenderProps) {
  const image = readImage(node)
  return (
    <div {...attributes} className="my-3 first:mt-0">
      {children}
      <figure
        contentEditable={false}
        className="rounded-lg p-1 data-selected:ring-2 data-selected:ring-ring"
        data-selected={selected || undefined}
      >
        <ImageDisplay key={image.src} src={image.src} alt={image.alt} />
        {image.caption && (
          <figcaption className="mt-2 text-center text-sm text-muted-foreground">
            {image.caption}
          </figcaption>
        )}
      </figure>
    </div>
  )
}

function useImageController() {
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
    dismiss(
      event: PopoverPrimitive.Root.ChangeEventDetails["event"],
      reason: PopoverPrimitive.Root.ChangeEventReason,
    ) {
      const destination =
        event instanceof FocusEvent ? event.relatedTarget : event.target
      if (
        destination instanceof Node &&
        editor.dom.getEditorElement()?.contains(destination)
      )
        return
      setDismissed({ identity, selectionKey })
      if (reason === "escape-key") editor.send({ type: "focus" })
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

function useImages() {
  const images = useContext(ImageContext)
  if (!images)
    throw new Error("Image controls must be inside PortableTextEditor.")
  return images
}

export function PortableTextImageButton() {
  const images = useImages()
  const label = images.target ? "Edit image" : "Add image"
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      aria-haspopup="dialog"
      aria-expanded={!!images.session}
      disabled={images.disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={images.startEdit}
    >
      <ImageIcon />
    </Button>
  )
}

function ImageForm({
  session,
  onSave,
  onCancel,
}: {
  session: ImageSession
  onSave: (value: ImageValue) => void
  onCancel: () => void
}) {
  const id = useId()
  const [draft, setDraft] = useState<ImageValue>(
    session.target ?? { src: "", alt: "", caption: "" },
  )
  const [preview, setPreview] = useState(session.target?.src ?? "")
  const [error, setError] = useState(false)
  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        const src = validateImageSource(draft.src)
        if (!src) {
          setError(true)
          return
        }
        onSave({ src, alt: draft.alt.trim(), caption: draft.caption.trim() })
      }}
    >
      <DialogHeader>
        <DialogTitle>{session.target ? "Edit image" : "Add image"}</DialogTitle>
        <DialogDescription>Embed a hosted image by URL.</DialogDescription>
      </DialogHeader>
      <FieldGroup>
        <Field data-invalid={error || undefined}>
          <FieldLabel htmlFor={`${id}-src`}>Image URL</FieldLabel>
          <Input
            id={`${id}-src`}
            autoFocus
            value={draft.src}
            placeholder="https://example.com/image.jpg"
            aria-invalid={error}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => {
              setDraft({ ...draft, src: event.target.value })
              setError(false)
            }}
            onBlur={() => setPreview(validateImageSource(draft.src) ?? "")}
          />
          {error && (
            <FieldError id={`${id}-error`}>Enter a valid URL</FieldError>
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-alt`}>Alt text (optional)</FieldLabel>
          <Input
            id={`${id}-alt`}
            value={draft.alt}
            placeholder="Describe the image"
            onChange={(event) =>
              setDraft({ ...draft, alt: event.target.value })
            }
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-caption`}>Caption (optional)</FieldLabel>
          <Input
            id={`${id}-caption`}
            value={draft.caption}
            onChange={(event) =>
              setDraft({ ...draft, caption: event.target.value })
            }
          />
        </Field>
      </FieldGroup>
      <ImageDisplay key={preview} src={preview} alt={draft.alt} preview />
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </DialogFooter>
    </form>
  )
}

export function PortableTextImagePopover() {
  const { setEditButton, ...images } = useImages()
  return (
    <>
      <Dialog
        open={!!images.session}
        onOpenChange={(open) => {
          if (!open) images.close()
        }}
        onOpenChangeComplete={images.afterDialogClose}
      >
        <DialogContent
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
          finalFocus={() => {
            const element = images.editor.dom.getEditorElement()
            return element instanceof HTMLElement ? element : false
          }}
        >
          {images.session && (
            <ImageForm
              session={images.session}
              onSave={images.save}
              onCancel={images.close}
            />
          )}
        </DialogContent>
      </Dialog>
      <Popover
        open={images.preview}
        modal={false}
        onOpenChange={(open, details) => {
          if (!open) images.dismiss(details.event, details.reason)
        }}
      >
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Positioner
            anchor={images.anchor}
            side="bottom"
            align="start"
            sideOffset={8}
            className="isolate"
          >
            <PopoverPrimitive.Popup
              initialFocus={false}
              finalFocus={false}
              className="flex max-w-[calc(100vw-2rem)] flex-col gap-3 rounded-lg bg-popover p-3 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none"
            >
              <PopoverTitle>Image</PopoverTitle>
              <div className="flex gap-2">
                <Button
                  ref={setEditButton}
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={images.startEdit}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={images.remove}
                >
                  Remove
                </Button>
              </div>
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </Popover>
    </>
  )
}
