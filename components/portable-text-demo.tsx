"use client"

import { Fragment, useState } from "react"
import { BracesIcon } from "lucide-react"
import { CopyButton } from "./copy-button"
import { EditorPreview } from "./editor-preview"
import { InstallCommand } from "./install-command"
import { LibraryTabs, useLibrary } from "./library"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import { documentSample } from "@/lib/samples"
import type { PortableTextValue } from "@/registry/shared/editor"

function Json({ value }: { value: string }) {
  const lines = useHighlightedCode(value, "json")
  return (
    <>
      {lines.map((line, index) => (
        <Fragment key={index}>
          {index > 0 && "\n"}
          {line}
        </Fragment>
      ))}
    </>
  )
}

function Showcase() {
  const [value, setValue] = useState<PortableTextValue>(documentSample)
  const json = JSON.stringify(value, null, 2)
  return (
    <div className="grid min-w-0 gap-3 lg:grid-cols-[1.7fr_1fr]">
      <div className="min-w-0">
        <EditorPreview
          name="document-editor"
          onChange={setValue}
          className="flex h-full flex-col"
          contentProps={{
            className: "min-h-80 flex-1 px-5 py-5 md:px-7 md:text-base",
          }}
        />
      </div>
      <section
        aria-label="Live Portable Text output"
        className="relative flex min-w-0 flex-col overflow-hidden rounded-xl border bg-muted/40"
      >
        <div className="flex min-h-12 items-center gap-2 border-b px-4 text-sm">
          <BracesIcon
            className="size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <h2 className="font-medium">Portable Text JSON</h2>
          <span className="ml-auto text-xs text-muted-foreground tabular-nums">
            {value.length} {value.length === 1 ? "block" : "blocks"}
          </span>
          <CopyButton value={json} label="Copy Portable Text JSON" />
        </div>
        <pre
          tabIndex={0}
          aria-label="Portable Text JSON"
          data-testid="portable-text-json"
          className="h-72 overflow-auto p-4 font-mono text-[13px] leading-[1.65] lg:absolute lg:inset-x-0 lg:top-12 lg:bottom-0 lg:h-auto"
        >
          <code>{json.length < 32000 ? <Json value={json} /> : json}</code>
        </pre>
      </section>
    </div>
  )
}

export function PortableTextDemo() {
  const { library } = useLibrary()
  return (
    <section
      aria-label="Document editor playground"
      className="mx-auto flex w-full max-w-7xl flex-col gap-3"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <LibraryTabs />
        <div className="min-w-0 lg:max-w-[66%]">
          <InstallCommand item="document-editor" compact />
        </div>
      </div>
      <Showcase key={library} />
    </section>
  )
}
