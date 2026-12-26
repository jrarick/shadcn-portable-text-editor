import { Navigation } from "@/components/navigation"

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="site-container grid flex-1 items-start gap-8 md:grid-cols-[10.5rem_minmax(0,1fr)] lg:grid-cols-[13rem_minmax(0,1fr)] xl:gap-12">
      <aside className="sticky top-14 -ml-2.5 hidden h-[calc(100dvh-3.5rem)] overflow-y-auto py-9 [scrollbar-width:thin] md:block">
        <Navigation />
      </aside>
      <main id="main" className="min-w-0">
        {children}
      </main>
    </div>
  )
}
