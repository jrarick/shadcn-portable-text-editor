"use client"

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
} from "react"
import { validateLinkDestination } from "./validation"

/** Keep link and image URL behavior identical, including inside a parent form. */
export function useUrlField(initialUrl: string, onSave: (url: string) => void) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState(false)
  const [value, setValue] = useState(initialUrl)

  const submit: ComponentProps<"form">["onSubmit"] = (event) => {
    event.preventDefault()
    // Popover events also bubble through the React tree.
    event.stopPropagation()
    const url = validateLinkDestination(value)
    if (!url) {
      setError(true)
      input.current?.focus()
      return
    }
    onSave(url)
  }
  const field = {
    id: id + "-url",
    name: "url",
    type: "url",
    inputMode: "url",
    autoFocus: true,
    autoCapitalize: "none",
    spellCheck: false,
    required: true,
    ref: input,
    value,
    "aria-invalid": error,
    "aria-describedby": error ? id + "-error" : undefined,
    onChange(event: ChangeEvent<HTMLInputElement>) {
      setValue(event.target.value)
      setError(false)
    },
  } as const

  return { id, field, error, submit }
}
