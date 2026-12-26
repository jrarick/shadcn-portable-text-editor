"use client"

import { useEffect, useState } from "react"
import { CodeXmlIcon, EyeIcon, FileCode2Icon } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Snippet, SourceCode } from "./code"
import { EditorPreview } from "./editor-preview"
import { InstallCommand } from "./install-command"
import { useLibrary, LibraryName } from "./library"
import { LibraryLogo } from "./library-logo"
import { itemName, type Block, type Example } from "@/lib/catalog"
import { cn } from "@/lib/utils"

type File = { target: string; content: string }
function BlockFiles({ name }: { name: Block }) {
  const { library } = useLibrary()
  const url = `/r/${itemName(name, library)}.json`
  const [files, setFiles] = useState<File[]>()
  const [failed, setFailed] = useState(false)
  const [selected, setSelected] = useState("")
  const [attempt, retry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch(url, { signal: controller.signal })
        if (!response.ok) throw new Error()
        const data = await response.json()
        setFiles(data.files)
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    }
    void load()
    return () => controller.abort()
  }, [url, attempt])
  if (failed)
    return (
      <div className="flex items-center gap-3 p-4 text-sm" role="alert">
        Couldn’t load the installed files.
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setFailed(false)
            retry((n) => n + 1)
          }}
        >
          Retry
        </Button>
      </div>
    )
  if (!files?.length)
    return (
      <Skeleton className="h-80 w-full" role="status">
        <span className="sr-only">Loading source…</span>
      </Skeleton>
    )
  const current = files.find((file) => file.target === selected) ?? files[0]
  const options = files.map((file) => ({
    value: file.target,
    label: file.target.replace("@components/portable-text/", ""),
  }))
  return (
    <SourceCode
      code={current.content.trimEnd()}
      title={
        <Select
          items={options}
          value={current.target}
          onValueChange={(value) => {
            if (value) setSelected(value)
          }}
        >
          <SelectTrigger
            aria-label="Installed file"
            size="sm"
            className="min-w-0 font-mono text-xs text-foreground"
          >
            <FileCode2Icon aria-hidden="true" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="start" alignItemWithTrigger={false}>
            <SelectGroup>
              {options.map(({ value, label }) => (
                <SelectItem
                  className="font-mono text-xs"
                  key={value}
                  value={value}
                >
                  {label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      }
    />
  )
}

type ExampleProps =
  | { name: Example; source: string; block?: never }
  | { name: Block; block: true; source?: never }

export function ExamplePanel({ name, source, block }: ExampleProps) {
  const { library } = useLibrary()
  return (
    <Tabs defaultValue="preview" className="min-w-0 gap-3">
      <div
        className={cn(
          "flex min-w-0 gap-3",
          block
            ? "flex-col md:flex-row md:items-center md:justify-between"
            : "items-center justify-between",
        )}
      >
        <TabsList variant="line" aria-label="Example view" className="shrink-0">
          <TabsTrigger value="preview">
            <EyeIcon aria-hidden="true" />
            Preview
          </TabsTrigger>
          <TabsTrigger value="code">
            <CodeXmlIcon aria-hidden="true" />
            Code
          </TabsTrigger>
        </TabsList>
        {block ? (
          <div className="flex min-w-0 md:justify-end">
            <InstallCommand item={name} compact />
          </div>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <LibraryLogo library={library} />
            <LibraryName />
          </span>
        )}
      </div>
      <TabsContent
        value="preview"
        keepMounted
        className={cn(
          "rounded-xl border bg-muted/15 p-4 sm:p-8",
          block ? "lg:p-12" : "sm:py-12",
        )}
      >
        <div
          className={cn(
            "mx-auto min-w-0",
            block && (name === "document-editor" ? "max-w-4xl" : "max-w-xl"),
          )}
        >
          <EditorPreview name={name} />
        </div>
      </TabsContent>
      <TabsContent value="code" className="min-w-0">
        {block ? (
          <BlockFiles name={name} key={library} />
        ) : (
          <Snippet source={source} fileName={name + ".tsx"} />
        )}
      </TabsContent>
    </Tabs>
  )
}
