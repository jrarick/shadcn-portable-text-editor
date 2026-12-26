import { defaultFilter } from "cmdk"
import { navGroups } from "./catalog"

const index = navGroups.map(({ title, items }) => ({
  title,
  items: items.map((item) => ({
    title: item.title,
    href: item.href,
    names: [item.title, item.slug, ...("keywords" in item ? item.keywords : [])]
      .filter(Boolean)
      .map((name) => name.toLowerCase()),
    context: (title + " " + item.description).toLowerCase(),
  })),
}))

function relevance(
  item: (typeof index)[number]["items"][number],
  query: string,
) {
  if (!query || item.names.includes(query)) return 1
  if (item.names.some((name) => name.startsWith(query))) return 0.95
  if (item.names.some((name) => name.includes(query))) return 0.9
  if (item.context.includes(query)) return 0.8
  return defaultFilter(item.title, query) * 0.7
}

// Keep the first keyboard selection and the first visible result in sync,
// including when a later section has the best match.
export function searchDocs(input: string) {
  const query = input.trim().toLowerCase()
  return index
    .map(({ title, items }) => ({
      title,
      items: items
        .map((item) => ({ ...item, score: relevance(item, query) }))
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score),
    }))
    .filter((group) => group.items.length)
    .sort((a, b) => b.items[0].score - a.items[0].score)
}
