"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  CheckIcon,
  ChevronDownIcon,
  CircleAlertIcon,
  CopyIcon,
  FileTextIcon,
  LinkIcon,
  BookOpenIcon,
  LoaderCircleIcon,
} from "lucide-react"
import { useLibrary } from "@/components/library"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { markdownPath } from "@/lib/catalog"

async function readPage(path: string) {
  const response = await fetch(path)
  if (
    !response.ok ||
    !response.headers.get("content-type")?.startsWith("text/markdown")
  )
    throw new Error("Markdown is unavailable")
  return response.text()
}

async function copyPage(path: string) {
  if (navigator.clipboard.write && typeof ClipboardItem !== "undefined") {
    // WebKit requires the write to start in the original click handler.
    const content = readPage(path).then(
      (text) => new Blob([text], { type: "text/plain" }),
    )
    await navigator.clipboard.write([
      new ClipboardItem({ "text/plain": content }),
    ])
  } else {
    await navigator.clipboard.writeText(await readPage(path))
  }
}

export function PageActions({
  href,
  compact = false,
}: {
  href: string
  compact?: boolean
}) {
  const { library } = useLibrary()
  const path = markdownPath(href, library)
  return <Actions key={path} path={path} compact={compact} />
}

function Actions({ path, compact }: { path: string; compact: boolean }) {
  const { origin } = useLibrary()
  const [status, setStatus] = useState<"copying" | "copied" | "error">()
  useEffect(() => {
    if (!status || status === "copying") return
    const timer = setTimeout(() => setStatus(undefined), 3000)
    return () => clearTimeout(timer)
  }, [status])
  async function copy(link = false) {
    try {
      setStatus("copying")
      if (link) await navigator.clipboard.writeText(origin + path)
      else await copyPage(path)
      setStatus("copied")
    } catch {
      setStatus("error")
    }
  }
  const Icon =
    status === "copying"
      ? LoaderCircleIcon
      : status === "copied"
        ? CheckIcon
        : status === "error"
          ? CircleAlertIcon
          : CopyIcon
  return (
    <div className="relative shrink-0">
      <ButtonGroup aria-label="Page actions">
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label="Copy page as Markdown"
          onClick={() => copy()}
          aria-busy={status === "copying"}
        >
          <Icon
            data-icon="inline-start"
            aria-hidden="true"
            className={status === "copying" ? "animate-spin" : undefined}
          />
          <span className={compact ? "hidden sm:inline" : undefined}>
            {status === "copied" ? "Copied" : "Copy page"}
          </span>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="More page options"
              />
            }
          >
            <ChevronDownIcon aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuGroup>
              <DropdownMenuItem
                render={<a href={path} target="_blank" rel="noopener" />}
              >
                <FileTextIcon aria-hidden="true" /> View as Markdown
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => copy(true)}>
                <LinkIcon aria-hidden="true" /> Copy Markdown link
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/docs/agents" />}>
                <BookOpenIcon aria-hidden="true" /> Working with agents
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
      <span
        role="status"
        className={
          status === "error"
            ? "absolute top-full right-0 z-10 mt-1 w-48 rounded-md border bg-popover p-2 text-sm text-popover-foreground shadow-sm"
            : "sr-only"
        }
      >
        {status === "copied" && "Copied to clipboard"}
        {status === "error" && (
          <>
            Copy failed.{" "}
            <a href={path} className="underline" target="_blank" rel="noopener">
              Open the Markdown
            </a>{" "}
            to copy it manually.
          </>
        )}
      </span>
    </div>
  )
}
