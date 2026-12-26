"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { MenuIcon } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { navGroups } from "@/lib/catalog"
import { cn } from "@/lib/utils"

export function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const navigation = useRef<HTMLElement>(null)
  // Avoid preloading every editor example as soon as the sidebar is visible.
  const [prefetchHref, setPrefetchHref] = useState<string>()
  useEffect(() => {
    // Scroll only the sidebar. A deep link may already have scrolled the article.
    const container = navigation.current?.parentElement
    const active = navigation.current?.querySelector('[aria-current="page"]')
    if (!container || !active) return
    const bounds = container.getBoundingClientRect()
    const link = active.getBoundingClientRect()
    if (link.bottom > bounds.bottom)
      container.scrollTop += link.bottom - bounds.bottom + 16
    if (link.top < bounds.top) container.scrollTop -= bounds.top - link.top + 16
  }, [pathname])
  return (
    <nav
      ref={navigation}
      aria-label="Documentation"
      className="flex flex-col gap-6"
    >
      {navGroups.map((group) => (
        <div key={group.title}>
          <p className="mb-1.5 px-2.5 text-xs font-medium text-muted-foreground">
            {group.title}
          </p>
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  prefetch={prefetchHref === item.href ? null : false}
                  onPointerEnter={() => setPrefetchHref(item.href)}
                  onFocus={() => setPrefetchHref(item.href)}
                  aria-current={pathname === item.href ? "page" : undefined}
                  onClick={onNavigate}
                  className={cn(
                    "block w-fit rounded-lg px-2.5 py-1.5 text-sm transition-colors hover:bg-muted",
                    pathname === item.href && "bg-muted font-medium",
                  )}
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export function MobileMenu() {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="-ml-2 md:hidden"
            aria-label="Open navigation"
          />
        }
      >
        <MenuIcon />
      </SheetTrigger>
      <SheetContent side="left" className="gap-1">
        <SheetHeader>
          <SheetTitle>
            <Link onClick={() => setOpen(false)} href="/">
              Portable Text
            </Link>
          </SheetTitle>
        </SheetHeader>
        <div className="overflow-y-auto px-3 pb-8">
          <Navigation onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  )
}
