"use client"
import { useId, useState } from "react"
import { AnchoredPopover, ImageDialog } from "./overlays"
import { ImageIcon } from "lucide-react"
import { useImages, type ImageSession, type ImageValue } from "../shared/images"
import { ImageDisplay } from "../shared/image-renderer"
import { validateImageSource } from "../shared/validation"
import { Button } from "@/components/preview-ui/radix/button"
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/preview-ui/radix/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/preview-ui/radix/field"
import { Input } from "@/components/preview-ui/radix/input"
import { PopoverTitle } from "@/components/preview-ui/radix/popover"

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
      <ImageDialog
        open={!!images.session}
        onClose={images.close}
        afterClose={() => images.afterDialogClose(false)}
        editorElement={() => images.editor.dom.getEditorElement()}
      >
        {images.session && (
          <ImageForm
            session={images.session}
            onSave={images.save}
            onCancel={images.close}
          />
        )}
      </ImageDialog>
      <AnchoredPopover
        open={images.preview}
        anchor={images.anchor}
        editing={false}
        onDismiss={images.dismiss}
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
      </AnchoredPopover>
    </>
  )
}
