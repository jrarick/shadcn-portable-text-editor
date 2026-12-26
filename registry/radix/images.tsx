"use client"
import { Toolbar } from "radix-ui"
import { useState } from "react"
import { useUrlField } from "../shared/url-field"
import { AnchoredPopover } from "./overlays"
import { ImageDialog } from "./image-dialog"
import { ImageIcon } from "lucide-react"
import {
  PortableTextImageProvider,
  useImages,
  type ImageSession,
  type ImageValue,
} from "../shared/images"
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
    <Toolbar.Button asChild disabled={images.disabled}>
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
    </Toolbar.Button>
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
  const [alt, setAlt] = useState(session.target?.alt ?? "")
  const [caption, setCaption] = useState(session.target?.caption ?? "")
  const [preview, setPreview] = useState(session.target?.src ?? "")
  const { id, field, error, submit } = useUrlField(
    session.target?.src ?? "",
    (src) => onSave({ src, alt: alt.trim(), caption: caption.trim() }),
  )
  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>{session.target ? "Edit image" : "Add image"}</DialogTitle>
        <DialogDescription>Embed a hosted image by URL.</DialogDescription>
      </DialogHeader>
      <FieldGroup>
        <Field data-invalid={error || undefined}>
          <FieldLabel htmlFor={field.id}>Image URL</FieldLabel>
          <Input
            {...field}
            placeholder="https://example.com/image.jpg"
            onBlur={() => setPreview(validateImageSource(field.value) ?? "")}
          />
          {error && (
            <FieldError id={`${id}-error`}>
              Enter a valid URL starting with http:// or https://.
            </FieldError>
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-alt`}>Alt text (optional)</FieldLabel>
          <Input
            id={`${id}-alt`}
            value={alt}
            placeholder="Describe the image"
            onChange={(event) => setAlt(event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-caption`}>Caption (optional)</FieldLabel>
          <Input
            id={`${id}-caption`}
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
          />
        </Field>
      </FieldGroup>
      <ImageDisplay key={preview} src={preview} alt={alt} preview />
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

export function PortableTextImage() {
  return (
    <PortableTextImageProvider>
      <PortableTextImageButton />
      <PortableTextImagePopover />
    </PortableTextImageProvider>
  )
}
