import { readFile } from "node:fs/promises"
import { join } from "node:path"
import type { Example } from "@/lib/catalog"
import { ExamplePanel } from "./example"
import { Snippet } from "./code"

export function exampleSource(name: Example) {
  return readFile(
    join(process.cwd(), "registry/examples", name + ".tsx"),
    "utf8",
  )
}

export async function LiveExample({ name }: { name: Example }) {
  return <ExamplePanel name={name} source={await exampleSource(name)} />
}

export async function ExampleCode({ name }: { name: Example }) {
  return <Snippet source={await exampleSource(name)} fileName={name + ".tsx"} />
}
