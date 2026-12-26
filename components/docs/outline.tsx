"use client"

import { useEffect, useState } from "react"
import { ArrowUpRightIcon, ListIcon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import type { PageSection } from "@/lib/catalog"

export function Outline({ sections }: { sections: PageSection[] }) {
  const [current, setCurrent] = useState<string | undefined>(sections[0]?.id)
  useEffect(() => {
    const headings = sections
      .map((s) => document.getElementById(s.id))
      .filter(Boolean)
    function update() {
      const active = headings.findLast(
        (node) => node && node.getBoundingClientRect().top < 135,
      )
      const atEnd =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2
      setCurrent(atEnd ? sections.at(-1)?.id : (active?.id ?? sections[0]?.id))
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [sections])
  return (
    <aside className="sticky top-14 hidden max-h-[calc(100vh-3.5rem)] overflow-y-auto py-10 xl:block">
      <nav aria-label="On this page" className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">On this page</h2>
        <ul className="flex flex-col gap-2.5">
          {sections.map(({ title, id }) => (
            <li key={id} className="text-sm">
              <a
                className="text-muted-foreground transition-colors hover:text-foreground aria-[current=location]:text-foreground"
                href={`#${id}`}
                aria-current={id === current ? "location" : undefined}
              >
                {title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a
        href="https://www.portabletext.org/editor/"
        className="mt-6 flex items-center gap-1.5 border-t pt-5 text-sm text-muted-foreground hover:text-foreground"
      >
        Portable Text docs{" "}
        <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
      </a>
    </aside>
  )
}

export function SmallOutline({ sections }: { sections: PageSection[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            size="sm"
            variant="ghost"
            className="shrink-0 xl:hidden"
            aria-label="On this page"
          />
        }
      >
        <ListIcon aria-hidden="true" />
        <span className="hidden sm:inline">On this page</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          {sections.map(({ title, id }) => (
            <DropdownMenuItem key={id} render={<a href={`#${id}`} />}>
              {title}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
