"use client"
import { Toolbar } from "@base-ui/react/toolbar"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { useId, useState } from "react"
import { baseDismissal } from "./overlays"
import { LinkIcon, ExternalLinkIcon } from "lucide-react"
import { useLinks, type LinkTarget } from "../shared/links"
import { validateLinkDestination } from "../shared/validation"
import { Button } from "@/components/preview-ui/base/button"
import { Checkbox } from "@/components/preview-ui/base/checkbox"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/preview-ui/base/field"
import { Input } from "@/components/preview-ui/base/input"
import { Popover, PopoverTitle } from "@/components/preview-ui/base/popover"

export function PortableTextLinkButton() {
  const { target, setButtonElement, session, disabled, startEdit } = useLinks()
  const label = target ? "Edit link" : "Add link"
  return (
    <Toolbar.Button
      render={<Button variant="ghost" size="icon-sm" />}
      focusableWhenDisabled={false}
      ref={setButtonElement}
      type="button"
      aria-label={label}
      title={label}
      aria-haspopup="dialog"
      aria-expanded={!!session}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={startEdit}
    >
      <LinkIcon />
    </Toolbar.Button>
  )
}

function LinkForm({
  target,
  onSave,
  onCancel,
}: {
  target?: LinkTarget
  onSave: (href: string, openInNewTab: boolean) => void
  onCancel: () => void
}) {
  const id = useId()
  const [href, setHref] = useState(target?.href ?? "")
  const [newTab, setNewTab] = useState(target?.openInNewTab ?? false)
  const [error, setError] = useState(false)
  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        const valid = validateLinkDestination(href)
        if (!valid) {
          setError(true)
          return
        }
        onSave(valid, newTab)
      }}
    >
      <PopoverTitle>{target ? "Edit link" : "Add link"}</PopoverTitle>
      <FieldGroup>
        <Field data-invalid={error || undefined}>
          <FieldLabel htmlFor={`${id}-url`}>URL</FieldLabel>
          <Input
            id={`${id}-url`}
            autoFocus
            value={href}
            placeholder="https://example.com"
            aria-invalid={error}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => {
              setHref(event.target.value)
              setError(false)
            }}
          />
          {error && (
            <FieldError id={`${id}-error`}>Enter a valid URL</FieldError>
          )}
        </Field>
        <Field orientation="horizontal">
          <Checkbox
            id={`${id}-new-tab`}
            checked={newTab}
            onCheckedChange={setNewTab}
          />
          <FieldLabel htmlFor={`${id}-new-tab`}>Open in new tab</FieldLabel>
        </Field>
      </FieldGroup>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm">
          Save
        </Button>
      </div>
    </form>
  )
}

export function PortableTextLinkPopover() {
  const links = useLinks()
  const href = validateLinkDestination(links.target?.href ?? "")
  return (
    <Popover
      open={links.open}
      modal={false}
      onOpenChange={(open, details) => {
        if (!open) links.dismiss(baseDismissal(details.event, details.reason))
      }}
    >
      <PopoverPrimitive.Portal>
        {/* The registry's PopoverContent does not expose an external anchor.
            Compose the Base UI positioner here rather than editing a primitive. */}
        <PopoverPrimitive.Positioner
          anchor={links.anchor}
          side="bottom"
          align="start"
          sideOffset={8}
          className="isolate"
        >
          <PopoverPrimitive.Popup
            initialFocus={links.session ? undefined : false}
            finalFocus={false}
            className="flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-3 rounded-lg bg-popover p-3 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none"
          >
            {links.session ? (
              <LinkForm
                key={`${links.session.target?.key ?? "new"}:${links.session.selectionKey}`}
                target={links.session.target}
                onSave={links.save}
                onCancel={() => links.close(true)}
              />
            ) : links.target ? (
              <>
                <PopoverTitle>Link</PopoverTitle>
                <p
                  className="truncate text-muted-foreground"
                  title={links.target.href}
                >
                  {links.target.href || "Missing URL"}
                </p>
                <div className="flex items-center gap-2">
                  {href && (
                    <Button
                      nativeButton={false}
                      render={
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                      variant="ghost"
                      size="sm"
                    >
                      <ExternalLinkIcon data-icon="inline-start" />
                      Open
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={links.startEdit}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={links.remove}
                  >
                    Remove
                  </Button>
                </div>
              </>
            ) : null}
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </Popover>
  )
}
