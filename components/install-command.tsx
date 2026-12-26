"use client"

import { useState } from "react"
import { ChevronDownIcon, TerminalIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLibrary } from "@/components/library"
import { CopyButton } from "@/components/copy-button"
import { installCommand, type Item } from "@/lib/catalog"
import { cn } from "@/lib/utils"

const managers = { pnpm: "pnpm dlx", npm: "npx", yarn: "yarn dlx", bun: "bunx" }

export function InstallCommand({
  item,
  compact = false,
}: {
  item: Item
  compact?: boolean
}) {
  const { library, origin } = useLibrary()
  const [manager, setManager] = useState<keyof typeof managers>("pnpm")
  const command = installCommand(item, library, origin, managers[manager])
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-2 rounded-lg border bg-muted/35 p-1.5",
        compact && "bg-background p-1",
      )}
    >
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
          <TerminalIcon aria-hidden="true" />
          <span className={compact ? "sr-only" : undefined}>{manager}</span>
          <span className="sr-only">Package manager</span>
          <ChevronDownIcon
            aria-hidden="true"
            className="size-3 text-muted-foreground"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup
            value={manager}
            onValueChange={(value) =>
              setManager(value as keyof typeof managers)
            }
          >
            {Object.keys(managers).map((name) => (
              <DropdownMenuRadioItem closeOnClick key={name} value={name}>
                {name}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <code
        dir="ltr"
        className="min-w-0 flex-1 py-1 font-mono text-xs leading-5 wrap-anywhere select-all sm:text-[13px]"
      >
        {command}
      </code>
      <CopyButton
        key={command}
        label="Copy installation command"
        value={command}
      />
    </div>
  )
}
