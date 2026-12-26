"use client"
import { Toolbar } from "@base-ui/react/toolbar"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { useState } from "react"
import { useUrlField } from "../shared/url-field"
import { baseDismissal } from "./overlays"
import { ImageIcon } from "lucide-react"
import {
  PortableTextImageProvider,
  useImages,
  type ImageSession,
  type ImageValue,
} from "../shared/images"
import { ImageDisplay } from "../shared/image-renderer"
import { validateImageSource } from "../shared/validation"
import { Button } from "@/components/preview-ui/base/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/preview-ui/base/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/preview-ui/base/field"
import { Input } from "@/components/preview-ui/base/input"
import { Popover, PopoverTitle } from "@/components/preview-ui/base/popover"

export function PortableTextImageButton() {
  const images = useImages()
  const label = images.target ? "Edit image" : "Add image"
  return (
    <Toolbar.Button
      render={<Button variant="ghost" size="icon-sm" />}
      focusableWhenDisabled={false}
      type="button"
      aria-label={label}
      title={label}
      aria-haspopup="dialog"
      aria-expanded={!!images.session}
      disabled={images.disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={images.startEdit}
    >
      <ImageIcon />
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
          if (!open)
            images.dismiss(baseDismissal(details.event, details.reason))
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

export function PortableTextImage() {
  return (
    <PortableTextImageProvider>
      <PortableTextImageButton />
      <PortableTextImagePopover />
    </PortableTextImageProvider>
  )
}
