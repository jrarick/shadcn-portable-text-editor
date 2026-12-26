import { ArticlePage } from "@/components/docs/article"
import { blocksOverview } from "@/components/docs/blocks"
import { blocksPage } from "@/lib/catalog"
import { pageMetadata } from "@/lib/metadata"

export const metadata = pageMetadata(blocksPage)

export default function Blocks() {
  return <ArticlePage page={blocksPage} article={blocksOverview} />
}
