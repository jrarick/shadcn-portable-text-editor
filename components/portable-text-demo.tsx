"use client"

import dynamic from "next/dynamic"
import { Component, useState, type ReactNode } from "react"
import { CopyIcon, CheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { PortableTextValue } from "@/registry/shared/schema"

function LoadingEditor() {
  return (
    <p role="status" className="min-h-72 py-3 text-sm text-muted-foreground">
      Loading editor…
    </p>
  )
}
const BaseEditor = dynamic(
  () =>
    import("@/registry/base/document-editor").then(
      (module) => module.PortableTextDocumentEditor,
    ),
  { ssr: false, loading: LoadingEditor },
)
const RadixEditor = dynamic(
  () =>
    import("@/registry/radix/document-editor").then(
      (module) => module.PortableTextDocumentEditor,
    ),
  { ssr: false, loading: LoadingEditor },
)
const AriaEditor = dynamic(
  () =>
    import("@/registry/react-aria/document-editor").then(
      (module) => module.PortableTextDocumentEditor,
    ),
  { ssr: false, loading: LoadingEditor },
)
const libraries = [
  { value: "base", label: "Base UI" },
  { value: "radix", label: "Radix" },
  { value: "react-aria", label: "React Aria" },
] as const
type Library = (typeof libraries)[number]["value"]
const editors = {
  base: BaseEditor,
  radix: RadixEditor,
  "react-aria": AriaEditor,
}

class EditorBoundary extends Component<
  { children: ReactNode; retry: () => void },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed)
      return (
        <div
          role="alert"
          className="flex min-h-72 flex-col items-start gap-3 py-3"
        >
          <p>The editor could not be loaded.</p>
          <Button onClick={this.props.retry}>Retry</Button>
        </div>
      )
    return this.props.children
  }
}

export function PortableTextDemo() {
  const [library, setLibrary] = useState<Library>("base")
  const [session, setSession] = useState(0)
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  // This demo is loaded without SSR, so its installation URL follows the running server.
  const command = `pnpm dlx shadcn@latest add ${window.location.origin}/r/document-editor-${library}.json`
  function reset() {
    setSession((value) => value + 1)
  }
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <p id="library-label" className="text-sm font-medium">
          Primitive library
        </p>
        <ToggleGroup
          aria-labelledby="library-label"
          value={[library]}
          onValueChange={(values) => {
            const next = values[0] as Library | undefined
            if (!next || next === library) return
            setLibrary(next)
            reset()
            setCopied(false)
            setCopyError(false)
          }}
        >
          {libraries.map((item) => (
            <ToggleGroupItem key={item.value} value={item.value}>
              {item.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <p className="text-sm text-muted-foreground">
          Changing libraries resets the editor. Install into a shadcn project
          using the selected library.
        </p>
        <div className="flex min-w-0 items-center gap-2">
          <code className="min-w-0 flex-1 overflow-x-auto rounded-lg bg-muted/50 p-3 text-xs">
            {command}
          </code>
          <Button
            variant="outline"
            size="icon"
            aria-label={
              copied
                ? "Installation command copied"
                : "Copy installation command"
            }
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(command)
                setCopied(true)
                setCopyError(false)
              } catch {
                setCopyError(true)
              }
            }}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </Button>
        </div>
        {copyError ? (
          <p role="alert" className="text-sm text-muted-foreground">
            Could not copy. Select the command above to copy it manually.
          </p>
        ) : null}
      </div>
      <EditorPreview key={`${library}-${session}`} library={library} />
    </div>
  )
}

function EditorPreview({ library }: { library: Library }) {
  const [blocks, setBlocks] = useState<PortableTextValue>([])
  const Editor = editors[library]
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <Card className="min-w-0 focus-within:ring-2 focus-within:ring-ring/50">
        <CardContent>
          <EditorBoundary retry={() => window.location.reload()}>
            <Editor onChange={setBlocks} />
          </EditorBoundary>
        </CardContent>
      </Card>
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Portable Text JSON</CardTitle>
          <CardDescription>Live output from the editor.</CardDescription>
        </CardHeader>
        <CardContent>
          <pre
            data-testid="portable-text-json"
            className="max-h-112 min-h-72 overflow-auto rounded-lg bg-muted/50 p-4 font-mono text-xs leading-5 text-foreground"
          >
            <code>{JSON.stringify(blocks, null, 2)}</code>
          </pre>
        </CardContent>
        <CardFooter className="text-xs text-muted-foreground">
          {blocks.length} {blocks.length === 1 ? "block" : "blocks"}
        </CardFooter>
      </Card>
    </div>
  )
}
