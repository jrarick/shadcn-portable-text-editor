"use client"

import {
  createContext,
  useContext,
  useSyncExternalStore,
  useState,
  type ReactNode,
} from "react"
import { LibraryLogo } from "./library-logo"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { libraries, type Library } from "@/lib/catalog"

const key = "pte-library"
const LibraryContext = createContext<{
  library: Library
  origin: string
  select: (next: Library) => void
} | null>(null)

function storedLibrary(): Library {
  try {
    const value = window.localStorage.getItem(key)
    return libraries.find((l) => l.value === value)?.value ?? "base"
  } catch {
    return "base"
  }
}
const subscribe = (notify: () => void) => {
  window.addEventListener("storage", notify)
  return () => window.removeEventListener("storage", notify)
}

export function LibraryProvider({
  children,
  origin,
}: {
  children: ReactNode
  origin: string
}) {
  const saved = useSyncExternalStore(
    subscribe,
    storedLibrary,
    () => "base" as const,
  )
  const [choice, setChoice] = useState<Library>()
  function select(library: Library) {
    setChoice(library)
    try {
      localStorage.setItem(key, library)
    } catch {
      /* Session-only when storage is disabled. */
    }
  }
  return (
    <LibraryContext.Provider
      value={{ library: choice ?? saved, select, origin }}
    >
      {children}
    </LibraryContext.Provider>
  )
}

export function useLibrary() {
  const value = useContext(LibraryContext)
  if (!value) throw new Error("Missing LibraryProvider")
  return value
}

export function LibrarySelect() {
  const { library, select } = useLibrary()
  return (
    <Select
      items={libraries}
      value={library}
      onValueChange={(value) => {
        if (value) select(value)
      }}
    >
      <SelectTrigger aria-label="UI library" className="gap-2">
        <LibraryLogo library={library} />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end" alignItemWithTrigger={false}>
        <SelectGroup>
          {libraries.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              <LibraryLogo library={value} />
              {label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

export function LibraryTabs() {
  const { library, select } = useLibrary()
  return (
    <ToggleGroup
      aria-label="UI library"
      value={[library]}
      spacing={1}
      onValueChange={(values) => {
        const next = libraries.find((l) => l.value === values[0])
        if (next) select(next.value)
      }}
      className="rounded-lg bg-muted p-1"
      size="sm"
    >
      {libraries.map(({ value, label }) => (
        <ToggleGroupItem
          key={value}
          value={value}
          className="gap-1.5 rounded-md px-1.5 text-foreground/70 aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs sm:px-3"
        >
          <LibraryLogo library={value} />
          {label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

export function LibraryName({ styleName = false }: { styleName?: boolean }) {
  const { library } = useLibrary()
  const item = libraries.find((l) => l.value === library)!
  return <>{styleName ? item.style + "-nova" : item.label}</>
}
