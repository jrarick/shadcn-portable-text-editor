import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main
      id="main"
      className="site-container flex flex-1 flex-col items-center justify-center gap-4 py-24 text-center"
    >
      <p className="font-mono text-sm text-muted-foreground">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="max-w-md text-pretty text-muted-foreground">
        Use the documentation search to find an editor component, guide, or
        block.
      </p>
      <Link href="/docs" className={buttonVariants()}>
        Back to the docs
      </Link>
    </main>
  )
}
