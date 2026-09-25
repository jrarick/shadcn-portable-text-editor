"use client";

import dynamic from "next/dynamic";

export const PortableTextDemoClient = dynamic(
  () =>
    import("./portable-text-demo").then((module) => module.PortableTextDemo),
  { ssr: false },
);
