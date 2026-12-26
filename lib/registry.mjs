// The site, preview generator, registry build, and installation tests all
// resolve the same imports from the single authored block or example.
export const libraries = /** @type {const} */ ([
  {
    value: "base",
    label: "Base UI",
    style: "base",
    dependency: "@base-ui/react",
  },
  { value: "radix", label: "Radix", style: "radix", dependency: "radix-ui" },
  {
    value: "react-aria",
    label: "React Aria",
    style: "aria",
    dependency: "react-aria-components",
  },
])
export const adapters = Object.fromEntries(
  libraries.map((library) => [library.value, library]),
)

/** @param {typeof libraries[number]["value"] | null} library */
export function libraryQuery(library) {
  return !library || library === "base" ? "" : `?library=${library}`
}

/**
 * @param {string} source
 * @param {typeof libraries[number]["value"]} library
 */
export function forLibrary(source, library) {
  const { style } = adapters[library]
  return source
    .replaceAll("{base}", style)
    .replaceAll("../base/", `../${library}/`)
    .replaceAll(
      "@/components/preview-ui/base/",
      `@/components/preview-ui/${style}/`,
    )
    .replaceAll("@/components/preview-ui/aria/field", "../react-aria/fields")
}

/**
 * Installed blocks sit beside their library controls, one level below shared/.
 * @param {string} source
 * @param {typeof libraries[number]["value"] | null} library
 * @param {boolean} block
 */
export function registrySource(source, library, block) {
  if (!library) return source
  return (block ? forLibrary(source, library) : source)
    .replace(
      /@\/components\/preview-ui\/(base|radix|aria)\//g,
      "@/components/ui/",
    )
    .replaceAll('from "../' + library + "/", 'from "./')
}

/**
 * @param {string} source
 * @param {typeof libraries[number]["value"]} library
 */
export function consumerCode(source, library) {
  const path = `@/components/portable-text/${library}/`
  return forLibrary(source.trimEnd(), library)
    .replaceAll("../shared/", "@/components/portable-text/shared/")
    .replaceAll(`../${library}/`, path)
    .replaceAll("../blocks/", path)
    .replaceAll(
      `@/components/preview-ui/${adapters[library].style}/`,
      "@/components/ui/",
    )
}
