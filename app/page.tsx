import Link from "next/link"
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { PortableTextDemo } from "@/components/portable-text-demo"
import { homePage } from "@/lib/catalog"
import { pageMetadata } from "@/lib/metadata"
import { StructuredData } from "@/components/structured-data"
import { cn } from "@/lib/utils"

export const metadata = pageMetadata(homePage)

export default function Home() {
  return (
    <main id="main" className="site-container flex flex-1 flex-col pb-16">
      <StructuredData page={homePage} />
      <header className="mx-auto flex max-w-4xl flex-col items-center gap-5 py-12 text-center sm:py-16 lg:py-20">
        <h1 className="text-4xl leading-[1.06] font-semibold tracking-[-0.05em] text-balance sm:text-6xl lg:text-[4.25rem]">
          Portable Text for shadcn/ui
        </h1>
        <p className="max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
          Install a complete rich text editor or build one control at a time.
          Use the React components you need and own the source.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link
            href="/docs/installation"
            className={cn(buttonVariants({ size: "lg" }))}
          >
            Get started <ArrowRightIcon data-icon="inline-end" />
          </Link>
          <Link
            href="/blocks"
            className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
          >
            Browse blocks
          </Link>
        </div>
      </header>
      <PortableTextDemo />
      <div className="mx-auto mt-5 flex w-full max-w-7xl flex-wrap justify-between gap-3 text-sm text-muted-foreground">
        <p>
          Edit the example to see how your content is stored as Portable Text.
        </p>
        <Link
          href="/docs/composition"
          className="inline-flex items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline"
        >
          Build your own editor{" "}
          <ArrowUpRightIcon className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </main>
  )
}
