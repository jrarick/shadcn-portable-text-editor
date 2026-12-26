import { test, expect } from "@playwright/test"
import {
  libraries,
  libraryQuery,
  markdownPath,
  sitePages,
} from "../../lib/catalog"
import { socialImage } from "../../lib/brand"
import { configuredOrigin } from "../../lib/origin.mjs"

test("agent index, page Markdown and full text agree with the installed library", async ({
  request,
  baseURL,
}) => {
  const origin = configuredOrigin() ?? baseURL!
  for (const { value, label } of libraries) {
    const query = libraryQuery(value)
    const index = await request.get("/llms.txt" + query)
    const full = await request.get("/llms-full.txt" + query)
    for (const file of [index, full]) {
      expect(file.status()).toBe(200)
      expect(file.headers()["content-type"]).toContain("text/plain")
      expect(file.headers()["access-control-allow-origin"]).toBe("*")
      expect(file.headers()["x-content-type-options"]).toBe("nosniff")
    }
    const links = await index.text()
    const content = await full.text()
    expect(links).toContain(origin + "/r/registry.json")
    expect(links).toContain(origin + "/r/links-" + value + ".json")
    expect(content).toContain("@/components/portable-text/" + value + "/links")
    for (const page of sitePages) {
      const path = markdownPath(page.href, value)
      expect(links).toContain(origin + path)
      const response = await request.get(path)
      expect(response.status(), path).toBe(200)
      expect(response.headers()["content-type"]).toContain("text/markdown")
      expect(response.headers()["content-location"]).toBe(origin + path)
      const text = await response.text()
      expect(text).toContain("Examples use " + label)
      expect(content).toContain(text)
      if (page.href === "/docs/composition") {
        const block = await request.get("/r/document-editor-" + value + ".json")
        const item = await block.json()
        expect(block.headers()["access-control-allow-origin"]).toBe("*")
        expect(text).toContain(item.files[0].content.trimEnd())
        expect(item.meta.documentation).toBe(
          "/blocks/document-editor.md" + query,
        )
      }
    }
  }
})

test("content negotiation keeps HTML by default and handles unavailable Markdown", async ({
  request,
}) => {
  const markdown = { headers: { Accept: "text/markdown, text/html;q=0.8" } }
  for (const path of [
    "/",
    "/docs",
    "/docs/components/marks",
    "/blocks",
    "/blocks/form-editor",
  ]) {
    const direct = await request.get(markdownPath(path, "radix"))
    const negotiated = await request.get(path + "?library=radix", markdown)
    expect(negotiated.status()).toBe(200)
    expect(negotiated.headers()["content-type"]).toContain("text/markdown")
    expect(negotiated.headers().vary).toMatch(/\bAccept\b/i)
    expect(negotiated.headers().link).toContain('rel="canonical"')
    expect(await negotiated.text()).toBe(await direct.text())
    const html = await request.get(path)
    expect(html.headers()["content-type"]).toContain("text/html")
    expect(html.headers()["cache-control"]).toMatch(/no-cache|no-store/)
    expect(html.headers().link).toContain(
      "<" + markdownPath(path) + '>; rel="alternate"',
    )
  }
  expect(
    (
      await request.get("/docs/agents", {
        headers: { Accept: "text/html, text/markdown;q=0" },
      })
    ).headers()["content-type"],
  ).toContain("text/html")
  expect((await request.get("/docs/nonexistent.md")).status()).toBe(404)
  expect((await request.get("/blocks/missing.md")).status()).toBe(404)
  expect((await request.get("/llms-full.txt?library=unknown")).status()).toBe(
    400,
  )
  expect((await request.get("/blocks.md?library=unknown")).status()).toBe(400)
})

test("crawler metadata, canonical pages, share images, and sitemap are available without JavaScript", async ({
  request,
  baseURL,
}) => {
  const origin = configuredOrigin() ?? baseURL!
  const robots = await request.get("/robots.txt")
  expect(await robots.text()).toContain("Sitemap: " + origin + "/sitemap.xml")
  const sitemap = await request.get("/sitemap.xml")
  const xml = await sitemap.text()
  expect(xml.match(/<loc>/g)).toHaveLength(sitePages.length)
  for (const { href } of sitePages) {
    expect(xml).toContain("<loc>" + origin + href + "</loc>")
    const html = await request.get(href, {
      headers: { "User-Agent": "Twitterbot/1.0" },
    })
    const source = await html.text()
    const head = source.split("</head>")[0]
    const json = source.match(
      /<script type="application\/ld\+json">([^<]*)<\/script>/,
    )
    const data = JSON.parse(json![1])
    expect(data.url).toBe(origin + href)
    expect(
      data.encoding.map((item: { contentUrl: string }) => item.contentUrl),
    ).toEqual(libraries.map(({ value }) => origin + markdownPath(href, value)))
    if (href === "/blocks") expect(data.hasPart).toHaveLength(4)
    if (href === "/docs/components") expect(data.hasPart).toHaveLength(9)
    const url = href === "/" ? origin : origin + href
    expect(head).toContain('rel="canonical" href="' + url + '"')
    expect(head).toContain(
      'rel="alternate" type="text/markdown" href="' +
        origin +
        markdownPath(href) +
        '"',
    )
    expect(head).toContain(
      'rel="describedby" type="text/plain" href="/llms.txt"',
    )
    expect(head).toContain('property="og:url" content="' + url + '"')
    expect(head).toContain(
      'property="og:image" content="' + origin + socialImage.url + '"',
    )
    expect(head).toContain(
      'property="og:image:alt" content="' + socialImage.alt + '"',
    )
    expect(head).toContain('property="og:image:width" content="1200"')
    expect(head).toContain('property="og:image:height" content="630"')
    expect(head).toContain('name="twitter:card" content="summary_large_image"')
    expect(head).toContain(
      'name="twitter:image" content="' + origin + socialImage.url + '"',
    )
    expect(head).toContain('rel="apple-touch-icon"')
    if (href === "/docs/agents")
      expect(source).toContain(origin + "/r/simple-editor-base.json")
  }
  const missing = await request.get("/docs/missing", {
    headers: { "User-Agent": "Twitterbot" },
  })
  expect(missing.status()).toBe(404)
  expect(await missing.text()).toContain('name="robots" content="noindex"')
  for (const [path, width, height] of [
    [socialImage.url, 1200, 630],
    ["/apple-icon", 180, 180],
  ] as const) {
    const image = await request.get(path)
    expect(image.headers()["content-type"]).toContain("image/png")
    const bytes = await image.body()
    expect(bytes.toString("ascii", 1, 4)).toBe("PNG")
    expect(bytes.readUInt32BE(16)).toBe(width)
    expect(bytes.readUInt32BE(20)).toBe(height)
  }
})

test("agent guide and page actions follow the library and support manual copying", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
    })
    if (!localStorage.getItem("pte-library"))
      localStorage.setItem("pte-library", "radix")
  })
  await page.goto("/docs/agents")
  const article = page.locator("article")
  await expect(article).toContainText("This registry is agent-friendly")
  await expect(article).toContainText("@pte/simple-editor-radix")
  await expect(
    article.getByRole("link", { name: "llms.txt", exact: true }),
  ).toHaveAttribute("href", "/llms.txt?library=radix")
  await page.getByRole("combobox", { name: "UI library" }).click()
  await page.getByRole("option", { name: "React Aria" }).click()
  await expect(article).toContainText("@pte/simple-editor-react-aria")
  await expect(
    article.getByRole("link", { name: "llms-full.txt" }),
  ).toHaveAttribute("href", "/llms-full.txt?library=react-aria")
  await page.getByRole("button", { name: "Copy page as Markdown" }).click()
  await expect(
    page.getByRole("link", { name: "Open the Markdown" }),
  ).toHaveAttribute("href", "/docs/agents.md?library=react-aria")
  await page.goto("/blocks/simple-editor")
  await page.getByRole("button", { name: "More page options" }).click()
  const view = page.getByRole("menuitem", { name: "View as Markdown" })
  await expect(view).toHaveAttribute(
    "href",
    "/blocks/simple-editor.md?library=react-aria",
  )
  const [popup] = await Promise.all([page.waitForEvent("popup"), view.click()])
  await expect(popup.locator("body")).toContainText(
    "simple-editor-react-aria.json",
  )
  await popup.close()
  await page.getByRole("button", { name: "More page options" }).click()
  await page.getByRole("menuitem", { name: "Working with agents" }).click()
  await expect(page).toHaveURL(/\/docs\/agents$/)
})
