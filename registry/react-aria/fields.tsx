"use client"

import { Group, Label, Text } from "react-aria-components"
import type { ComponentProps } from "react"

// Compose React Aria's fields directly for strict Vite projects. The current
// aria-nova Field depends on a Label with an unused React import (TS6133).
export function FieldGroup({ children }: ComponentProps<typeof Group>) {
  return <Group className="flex w-full flex-col gap-5">{children}</Group>
}

export function Field({
  orientation,
  ...props
}: ComponentProps<typeof Group> & { orientation?: "vertical" | "horizontal" }) {
  return (
    <Group
      data-slot="field"
      className={
        orientation === "horizontal"
          ? "group/field flex items-center gap-2"
          : "group/field flex w-full flex-col gap-2 data-[invalid=true]:text-destructive"
      }
      {...props}
    />
  )
}

export function FieldLabel(props: ComponentProps<typeof Label>) {
  return (
    <Label
      className="flex items-center gap-2 text-sm leading-snug font-medium"
      {...props}
    />
  )
}

export function FieldDescription(props: ComponentProps<typeof Text>) {
  return (
    <Text
      slot="description"
      className="text-sm text-muted-foreground"
      {...props}
    />
  )
}

export function FieldError(props: ComponentProps<typeof Text>) {
  return <Text role="alert" className="text-sm text-destructive" {...props} />
}
