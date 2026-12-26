import { notFound } from "next/navigation"
import { ArticlePage } from "@/components/docs/article"
import { blockArticle } from "@/components/docs/blocks"
import { blockPages } from "@/lib/catalog"
import { pageMetadata } from "@/lib/metadata"

type Props = PageProps<"/blocks/[slug]">

export function generateStaticParams() {
  return blockPages.map(({ slug }) => ({ slug }))
}

async function getBlock({ params }: Props) {
  const { slug } = await params
  const block = blockPages.find((entry) => entry.slug === slug)
  if (!block) notFound()
  return block
}

export async function generateMetadata(props: Props) {
  return pageMetadata(await getBlock(props))
}

export default async function BlockPage(props: Props) {
  const block = await getBlock(props)
  return <ArticlePage page={block} article={blockArticle(block)} />
}
