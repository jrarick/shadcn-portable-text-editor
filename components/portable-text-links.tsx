"use client"

import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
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
import { LinkIcon, ExternalLinkIcon } from "lucide-react"
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Popover, PopoverTitle } from "@/components/ui/popover"

const linkDestinationSchema = z
  .string()
  .trim()
  .regex(/^https?:\/\//i)
  .regex(/^[^\s\u0000-\u001f\u007f\\]+$/u)
  .pipe(z.url({ protocol: /^https?$/ }))
  // Run this only after URL parsing succeeds, so malformed input never throws.
  .pipe(
    z.string().refine((href) => {
      const url = new URL(href)
      return !url.username && !url.password
    }),
  )

/** Returns the trimmed HTTP/HTTPS destination, or null if validation fails. */
function validateLinkDestination(input: string): string | null {
  const result = linkDestinationSchema.safeParse(input)
  return result.success ? result.data : null
}

type LinkTarget = {
  key: string
  at: AnnotationPath
  href: string
  openInNewTab: boolean
}
type LinkSession = {
  selection: NonNullable<EditorSelection>
  selectionKey: string
  target?: LinkTarget
}

function useLinkController() {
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
    setSession({ selection, selectionKey, target })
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

  function dismiss(
    event: PopoverPrimitive.Root.ChangeEventDetails["event"],
    reason: PopoverPrimitive.Root.ChangeEventReason,
  ) {
    const eventTarget =
      event instanceof FocusEvent ? event.relatedTarget : event.target
    if (
      (reason === "outside-press" || reason === "focus-out") &&
      eventTarget instanceof Node &&
      editor.dom.getEditorElement()?.contains(eventTarget)
    ) {
      // Selection changes decide whether to show the next link. Dismissing
      // here can otherwise suppress that link after the click moves the caret.
      setSession(null)
      button.send({ type: "close dialog" })
      return
    }
    close(reason === "escape-key")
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
      currentSession && !currentSession.target
        ? buttonElement
        : () => popover.snapshot.context.elementRef.current,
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

function useLinks() {
  const links = useContext(LinkContext)
  if (!links)
    throw new Error("Link controls must be inside PortableTextEditor.")
  return links
}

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
        if (!open) links.dismiss(details.event, details.reason)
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
