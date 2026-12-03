import { defineConfig } from "tsup";

// The React entry uses hooks, so it is marked as a client module for React Server
// Components (e.g. Next.js App Router). The diff and Shiki entries stay directive-free
// so they can be imported from server code.
export default defineConfig([
  {
    entry: { index: "src/index.ts" },
    format: ["cjs", "esm"],
    dts: true,
    banner: { js: '"use client";' },
  },
  {
    entry: {
      "diff/index": "src/diff/index.ts",
      "shiki/index": "src/shiki/index.ts",
    },
    format: ["cjs", "esm"],
    dts: true,
  },
]);
