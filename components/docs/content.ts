import { blockPages, blocksPage, components, type DocPage } from "@/lib/catalog"
import { blockArticle, blocksOverview } from "./blocks"
import { guideArticles } from "./guides"
import { componentArticle } from "./reference"

export function getArticle(page: DocPage) {
  if (page.href === blocksPage.href) return blocksOverview
  const block = blockPages.find((entry) => entry.href === page.href)
  if (block) return blockArticle(block)
  const component = components.find((entry) => entry.slug === page.slug)
  return component
    ? componentArticle(component)
    : guideArticles[page.slug as keyof typeof guideArticles]
}
