// @lovable.dev/vite-tanstack-config provides the TanStack Start, React,
// Tailwind, TypeScript path aliases and Nitro plugins used by this project.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  vite: {
    // GitHub Pages serves this repository below /<repository-name>/.
    base: "/bless-world-auto-zw/",
  },
  tanstackStart: {
    server: { entry: "server" },
  },
  nitro: {
    baseURL: "/bless-world-auto-zw/",
    prerender: {
      routes: ["/"],
      crawlLinks: true,
      failOnError: true,
      ignoreStatusCodes: [404],
      autoSubfolderIndex: false,
    },
  },
});
