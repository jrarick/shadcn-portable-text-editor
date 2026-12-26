"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import {
  BlocksIcon,
  FileTextIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
  ComponentIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Kbd } from "@/components/ui/kbd"
import { Separator } from "@/components/ui/separator"
import { searchDocs } from "@/lib/search"
import { SiteLogo } from "./site-logo"
import { MobileMenu } from "./navigation"
import { LibrarySelect } from "./library"

function ThemeMenu() {
  const { theme, setTheme } = useTheme()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon" aria-label="Choose theme" />
        }
      >
        <SunIcon className="dark:hidden" />
        <MoonIcon className="hidden dark:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
          <DropdownMenuRadioItem closeOnClick value="light">
            Light
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem closeOnClick value="dark">
            Dark
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem closeOnClick value="system">
            System
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SearchResults({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState("")
  const groups = searchDocs(query)
  return (
    <Command
      loop
      shouldFilter={false}
      value={selected || groups[0]?.items[0].href || ""}
      onValueChange={setSelected}
    >
      <CommandInput
        placeholder="Search documentation…"
        value={query}
        onValueChange={(value) => {
          setQuery(value)
          setSelected("")
        }}
      />
      <CommandList>
        <CommandEmpty>No documentation found.</CommandEmpty>
        {groups.map((group) => {
          const Icon =
            group.title === "Blocks"
              ? BlocksIcon
              : group.title === "Components"
                ? ComponentIcon
                : FileTextIcon
          return (
            <CommandGroup heading={group.title} key={group.title}>
              {group.items.map((item) => (
                <CommandItem
                  key={item.href}
                  value={item.href}
                  onSelect={() => {
                    onClose()
                    router.push(item.href)
                  }}
                >
                  <Icon aria-hidden="true" />
                  {item.title}
                </CommandItem>
              ))}
            </CommandGroup>
          )
        })}
      </CommandList>
    </Command>
  )
}

function Search() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    function keyDown(event: KeyboardEvent) {
      if (
        event.key.toLowerCase() === "k" &&
        (event.metaKey || event.ctrlKey) &&
        !event.defaultPrevented
      ) {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener("keydown", keyDown)
    return () => window.removeEventListener("keydown", keyDown)
  }, [])
  return (
    <>
      <Button
        variant="ghost"
        aria-keyshortcuts="Meta+k Control+k"
        className="size-8 transition-colors sm:h-8 sm:w-48 sm:justify-between sm:bg-muted/70 sm:px-2.5 sm:text-foreground/70 md:max-lg:w-44 xl:w-60"
        onClick={() => setOpen(true)}
      >
        <SearchIcon aria-hidden="true" />
        <span className="sr-only flex-1 text-left text-[13px] font-normal sm:not-sr-only">
          Search docs…
        </span>
        <Kbd className="hidden border bg-background sm:inline-flex">⌘ K</Kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search documentation"
        description="Find a guide, component, or editor block."
      >
        <SearchResults onClose={() => setOpen(false)} />
      </CommandDialog>
    </>
  )
}

export function SiteHeader() {
  const path = usePathname()
  const current = path.startsWith("/docs/components")
    ? "/docs/components"
    : path.startsWith("/blocks")
      ? "/blocks"
      : path.startsWith("/docs")
        ? "/docs"
        : path
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="site-container flex h-14 items-center gap-2 sm:gap-3 lg:gap-7">
        <MobileMenu />
        <SiteLogo />
        <nav
          aria-label="Main"
          className="hidden items-center gap-3 text-sm md:flex lg:gap-5"
        >
          {[
            { href: "/docs", title: "Docs" },
            { href: "/docs/components", title: "Components" },
            { href: "/blocks", title: "Blocks" },
          ].map(({ href, title }) => (
            <Link
              key={href}
              href={href}
              aria-current={current === href ? "page" : undefined}
              className="font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground"
            >
              {title}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5 lg:gap-3">
          <Search />
          {path !== "/" && <LibrarySelect />}
          <Separator
            orientation="vertical"
            className="mx-0.5 h-4 self-center!"
          />
          <ThemeMenu />
        </div>
      </div>
    </header>
  )
}
