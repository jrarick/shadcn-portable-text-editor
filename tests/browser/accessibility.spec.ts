import { test, expect } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

for (const { path, theme, width, library } of [
  { path: "/", theme: "light", width: 1440, library: "base" },
  { path: "/", theme: "dark", width: 390, library: "react-aria" },
  { path: "/blocks", theme: "light", width: 1280, library: "base" },
  { path: "/blocks", theme: "dark", width: 1080, library: "react-aria" },
  {
    path: "/blocks/simple-editor",
    theme: "dark",
    width: 320,
    library: "radix",
  },
  {
    path: "/blocks/document-editor",
    theme: "light",
    width: 1440,
    library: "base",
  },
  {
    path: "/blocks/floating-editor",
    theme: "light",
    width: 768,
    library: "radix",
  },
  {
    path: "/blocks/form-editor",
    theme: "dark",
    width: 390,
    library: "react-aria",
  },
  {
    path: "/docs/components/links",
    theme: "light",
    width: 1440,
    library: "base",
  },
  {
    path: "/docs/components/links",
    theme: "dark",
    width: 390,
    library: "radix",
  },
  { path: "/docs/composition", theme: "dark", width: 320, library: "base" },
  { path: "/docs/agents", theme: "light", width: 1366, library: "base" },
  { path: "/docs/agents", theme: "dark", width: 320, library: "react-aria" },
] as const) {
  test(`${path} accessibility in ${theme} at ${width}px with ${library}`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem("pte-library", value),
      library,
    )
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" })
    await page.setViewportSize({ width, height: 850 })
    await page.goto(path)
    if (path === "/blocks") {
      await expect(page.locator("article h2")).toHaveCount(4)
    } else if (path === "/docs/agents") {
      await expect(page.locator("article")).toContainText(
        `@pte/simple-editor-${library}`,
      )
    } else {
      await expect(
        page.locator('[contenteditable="true"]').first(),
      ).toBeVisible()
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze()
    const issues = violations.map(({ id, nodes }) => ({
      id,
      nodes: nodes.slice(0, 4).map((n) => [n.target, n.failureSummary]),
    }))
    expect(issues).toEqual([])
  })
}
test("keyboard focus is visible, search returns focus, and the skip link reaches the article", async ({
  page,
  browserName,
}) => {
  await page.goto("/docs/components/marks")
  await expect(page.getByRole("textbox")).toBeVisible()
  const focus = page.locator(":focus")
  // The default macOS WebKit setting includes links with Option+Tab.
  const tab =
    browserName === "webkit" && process.platform === "darwin"
      ? "Alt+Tab"
      : "Tab"
  await page.keyboard.press(tab)
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/#main$/)
  await page.keyboard.press(tab)
  await expect
    .poll(() => focus.evaluate((el) => el.closest("main") !== null))
    .toBe(true)
  const search = page.getByRole("button", { name: /Search docs/ })
  await search.focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog").getByRole("combobox")).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(search).toBeFocused()
  for (let index = 0; index < 10; index++) {
    const accessible = await focus.ariaSnapshot()
    expect(accessible).toMatch(/(button|link|combobox|tab|textbox) "/)
    const info = await focus.evaluate((el) => {
      const style = getComputedStyle(el)
      const r = el.getBoundingClientRect()
      return {
        visible: r.bottom > 0 && r.top < innerHeight,
        indicator: style.outlineStyle !== "none" || style.boxShadow !== "none",
      }
    })
    expect(info, accessible).toEqual({ visible: true, indicator: true })
    await page.keyboard.press(tab)
  }
})
