import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowLeftIcon, ArrowRightIcon, LinkIcon, InfoIcon } from "lucide-react"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { buttonVariants } from "@/components/ui/button"
import { pages, navGroups, type DocPage, type PageSection } from "@/lib/catalog"
import { Outline, SmallOutline } from "./outline"
import { PageActions } from "./page-actions"
import { StructuredData } from "@/components/structured-data"
import { cn } from "@/lib/utils"

export type ArticleSection = PageSection & { content: ReactNode }
export type Article = { intro?: ReactNode; sections: ArticleSection[] }

export function Note({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <Alert role="note" className="gap-y-1 p-4">
      <InfoIcon aria-hidden="true" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="docs-copy leading-6">
        {children}
      </AlertDescription>
    </Alert>
  )
}

export function ArticlePage({
  page,
  article,
}: {
  page: DocPage
  article: Article
}) {
  const index = pages.findIndex((p) => page.href === p.href)
  const previous = pages[index - 1]
  const next = pages[index + 1]
  const parent = navGroups.find((group) => group.title === page.section)!
    .items[0]
  const sections = article.sections.map(({ id, title }) => ({ id, title }))
  const hasOutline = sections.length > 0
  return (
    <div
      className={cn(
        "grid min-w-0 items-start gap-8",
        hasOutline && "xl:grid-cols-[minmax(0,1fr)_12rem] xl:gap-14 2xl:gap-20",
      )}
    >
      <article
        className={cn(
          "mx-auto flex w-full min-w-0 flex-col gap-8 pt-7 pb-16 sm:pt-10",
          hasOutline ? "max-w-[800px]" : "max-w-5xl",
        )}
      >
        <StructuredData page={page} />
        <header className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink render={<Link href={parent.href} />}>
                    {page.section}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden sm:block" />
                <BreadcrumbItem className="hidden sm:inline-flex">
                  <BreadcrumbPage>{page.title}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <div className="flex shrink-0 items-center gap-1">
              <PageActions href={page.href} compact />
              {hasOutline && <SmallOutline sections={sections} />}
            </div>
          </div>
          <h1 className="text-3xl font-semibold tracking-[-0.035em] text-balance sm:text-4xl">
            {page.title}
          </h1>
          <p className="text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
            {page.description}
          </p>
        </header>
        {article.intro}
        {article.sections.map(({ id, title, content }) => (
          <section
            key={id}
            className="article-section flex min-w-0 flex-col gap-4"
            aria-labelledby={id}
          >
            <h2 id={id} className="text-2xl font-semibold tracking-tight">
              <a
                href={`#${id}`}
                className="group inline-flex items-center gap-2"
              >
                {title}
                <LinkIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                />
              </a>
            </h2>
            {content}
          </section>
        ))}
        <nav
          aria-label="Previous and next"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-6"
        >
          {previous && (
            <Link
              className={cn(buttonVariants({ variant: "outline" }))}
              href={previous.href}
            >
              <ArrowLeftIcon data-icon="inline-start" />
              {previous.title}
            </Link>
          )}
          {next && (
            <Link
              className={cn(
                buttonVariants({
                  variant: "outline",
                  className: "ml-auto",
                }),
              )}
              href={next.href}
            >
              {next.title}
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          )}
        </nav>
      </article>
      {hasOutline && <Outline sections={sections} />}
    </div>
  )
}
