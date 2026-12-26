import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { docPages } from "@/lib/catalog"
import { pageMetadata } from "@/lib/metadata"
import { ArticlePage } from "@/components/docs/article"
import { getArticle } from "@/components/docs/content"

type Props = { params: Promise<{ slug?: string[] }> }

export function generateStaticParams() {
  return docPages.map((page) => ({ slug: page.href.split("/").slice(2) }))
}

async function getPage({ params }: Props) {
  const { slug = [] } = await params
  const page = docPages.find((p) => p.href === ["", "docs", ...slug].join("/"))
  if (!page) notFound()
  return page
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = await getPage(props)
  return pageMetadata(page)
}

export default async function DocsPage(props: Props) {
  const page = await getPage(props)
  const article = getArticle(page)
  if (!article) notFound()
  return <ArticlePage page={page} article={article} />
}
