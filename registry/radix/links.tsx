"use client"
import { useId, useState } from "react"
import { AnchoredPopover } from "./overlays"
import { LinkIcon, ExternalLinkIcon } from "lucide-react"
import { useLinks, type LinkTarget } from "../shared/links"
import { validateLinkDestination } from "../shared/validation"
import { Button } from "@/components/preview-ui/radix/button"
import { Checkbox } from "@/components/preview-ui/radix/checkbox"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/preview-ui/radix/field"
import { Input } from "@/components/preview-ui/radix/input"
import { PopoverTitle } from "@/components/preview-ui/radix/popover"

export function PortableTextLinkButton() {
  const { target, setButtonElement, session, disabled, startEdit } = useLinks()
  const label = target ? "Edit link" : "Add link"
  return (
    <Button
      ref={setButtonElement}
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      aria-haspopup="dialog"
      aria-expanded={!!session}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={startEdit}
    >
      <LinkIcon />
    </Button>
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
            onCheckedChange={(checked) => setNewTab(checked === true)}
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
    <AnchoredPopover
      open={links.open}
      anchor={links.anchor}
      editing={!!links.session}
      onDismiss={links.dismiss}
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
              <Button asChild variant="ghost" size="sm">
                <a href={href} target="_blank" rel="noopener noreferrer">
                  <ExternalLinkIcon data-icon="inline-start" />
                  Open
                </a>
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
    </AnchoredPopover>
  )
}
