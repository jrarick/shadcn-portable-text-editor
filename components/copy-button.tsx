"use client"

import { useEffect, useState } from "react"
import { CheckIcon, CopyIcon, CircleAlertIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function CopyButton({
  value,
  label = "Copy code",
  disabled = false,
}: {
  value: string
  label?: string
  disabled?: boolean
}) {
  const [result, setResult] = useState<"copied" | "error">()
  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(undefined), 2500)
    return () => clearTimeout(timer)
  }, [result])
  const Icon =
    result === "copied"
      ? CheckIcon
      : result === "error"
        ? CircleAlertIcon
        : CopyIcon
  const message =
    result === "copied"
      ? "Copied"
      : result === "error"
        ? "Copy failed. Select the text to copy it manually."
        : label
  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              disabled={disabled}
              aria-label={label}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(value)
                  setResult("copied")
                } catch {
                  setResult("error")
                }
              }}
            />
          }
        >
          <Icon aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>{message}</TooltipContent>
      </Tooltip>
      <span role="status" className="sr-only">
        {result && message}
      </span>
    </>
  )
}
