import assert from "node:assert/strict";
import { test } from "node:test";
import { validateLinkDestination } from "./portable-text-link.ts";

test("accepts HTTP/HTTPS destinations and trims surrounding whitespace", () => {
  for (const href of [
    "https://example.com/a?q=1#part",
    "http://localhost:3000",
    "HTTP://EXAMPLE.COM/path",
    "https://example.com",
    "http://127.0.0.1:3000/path",
    "https://example.com/a%20b",
  ]) {
    assert.equal(validateLinkDestination(`  ${href}  `), href);
  }
});

test("rejects unsafe schemes and malformed destinations", () => {
  for (const href of [
    "",
    "  ",
    "javascript:alert(1)",
    "data:text/html,test",
    "ftp://example.com",
    "/docs",
    "/",
    "#heading",
    "mailto:hello@example.com?subject=Hello",
    "tel:+1-555-123-4567",
    "//example.com",
    "/\\example.com",
    "https://",
    "https:example.com",
    "https://name:password@example.com",
    "https://exam ple.com",
    "https://example.com/path with spaces",
    "https://example.com/\\path",
    "https://example.com/path\nnext",
    "https://example.com/path\u0000next",
    "https://user@example.com",
    "https://[invalid",
    "#",
    "mailto:",
    "mailto:invalid",
    "tel:",
    "tel:invalid",
    "/path\nnext",
  ]) {
    assert.equal(validateLinkDestination(href), null, href);
  }
});
