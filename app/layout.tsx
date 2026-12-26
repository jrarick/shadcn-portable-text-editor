import type { Metadata, Viewport } from "next"
import Link from "next/link"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { ThemeProvider } from "next-themes"
import { TooltipProvider } from "@/components/ui/tooltip"
import { LibraryProvider } from "@/components/library"
import { SiteHeader } from "@/components/site-header"
import { homePage, siteName } from "@/lib/catalog"
import { siteOrigin } from "@/lib/metadata"
import "./globals.css"

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(await siteOrigin()),
    applicationName: siteName,
    title: { default: siteName, template: `%s – ${siteName}` },
    description: homePage.description,
  }
}
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="describedby" type="text/plain" href="/llms.txt" />
        <link
          rel="describedby"
          type="application/json"
          href="/r/registry.json"
        />
      </head>
      <body className="flex min-h-full flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider delay={350}>
            <LibraryProvider origin={await siteOrigin()}>
              <a
                className="sr-only z-[60] rounded-md bg-background p-3 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
                href="#main"
              >
                Skip to content
              </a>
              <SiteHeader />
              {children}
              <footer className="mt-auto border-t">
                <div className="site-container flex flex-wrap items-center justify-between gap-4 py-6 text-sm text-muted-foreground">
                  <span>
                    Built with{" "}
                    <a
                      className="footer-link"
                      href="https://www.portabletext.org/editor/"
                    >
                      Portable Text Editor
                    </a>{" "}
                    and{" "}
                    <a className="footer-link" href="https://ui.shadcn.com/">
                      shadcn/ui
                    </a>
                    .
                  </span>
                  <nav aria-label="Footer" className="flex flex-wrap gap-5">
                    <Link className="hover:text-foreground" href="/docs">
                      Docs
                    </Link>
                    <Link className="hover:text-foreground" href="/blocks">
                      Blocks
                    </Link>
                    <Link className="hover:text-foreground" href="/docs/agents">
                      For agents
                    </Link>
                    <a
                      className="hover:text-foreground"
                      href="/r/registry.json"
                    >
                      Registry
                    </a>
                  </nav>
                </div>
              </footer>
            </LibraryProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
