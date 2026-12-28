import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { defineConfig, normalizePath } from "vite"
import { pages, renderPage } from "./src/pages"

const routes = new Map(pages.map(page => [
  normalizePath(resolve(__dirname, page === "home" ? "." : page, "index.html")), page
]))

export default defineConfig({
  plugins: [{
    name: "noa-static-pages",
    transformIndexHtml: {
      order: "pre",
      handler(meta, { filename }) {
        const page = routes.get(normalizePath(filename))
        if (!page) return
        const layout = readFileSync(resolve(__dirname, "src/document.html"), "utf8")
        return layout.replace("<!--meta-->", () => meta).replace("<!--content-->", () => renderPage(page))
      }
    }
  }],
  build: {
    modulePreload: false,
    rollupOptions: { input: [...routes.keys()] }
  }
})
