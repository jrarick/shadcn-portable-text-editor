"use client"

import dynamic from "next/dynamic"
import { Component, useState, type ReactNode } from "react"
import type { PreviewProps } from "@/registry/examples/preview"
import { useLibrary } from "@/components/library"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { sample } from "@/lib/samples"

function Loading() {
  return (
    <Skeleton role="status" className="min-h-44 w-full rounded-xl">
      <span className="sr-only">Loading editor…</span>
    </Skeleton>
  )
}
const editors = {
  base: dynamic(() => import("@/registry/generated/base/examples/preview"), {
    ssr: false,
    loading: Loading,
  }),
  radix: dynamic(() => import("@/registry/generated/radix/examples/preview"), {
    ssr: false,
    loading: Loading,
  }),
  "react-aria": dynamic(
    () => import("@/registry/generated/react-aria/examples/preview"),
    { ssr: false, loading: Loading },
  ),
}

class Boundary extends Component<{ children: ReactNode; retry: () => void }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed)
      return (
        <Alert variant="destructive">
          <AlertTitle>The editor couldn’t start.</AlertTitle>
          <AlertDescription>
            Reload this example to try again.{" "}
            <Button variant="outline" size="sm" onClick={this.props.retry}>
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )
    return this.props.children
  }
}

export function EditorPreview({
  name,
  initialValue = sample(name),
  ...props
}: PreviewProps) {
  const { library } = useLibrary()
  const [attempt, setAttempt] = useState(0)
  const Editor = editors[library]
  return (
    <Boundary
      key={library + name + attempt}
      retry={() => setAttempt((a) => a + 1)}
    >
      <Editor name={name} initialValue={initialValue} {...props} />
    </Boundary>
  )
}
