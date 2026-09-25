import { PortableTextDemoClient } from "@/components/portable-text-demo-client";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 sm:py-16">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-medium text-muted-foreground">
          Portable Text · shadcn/ui
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          A simple Portable Text editor
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Write and format content on the left. The Portable Text blocks update
          as you type.
        </p>
      </header>

      <PortableTextDemoClient />
    </main>
  );
}
