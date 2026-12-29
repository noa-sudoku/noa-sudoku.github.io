import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { defineConfig, normalizePath } from "vite"
import { renderPage } from "./src/pages"
import { origin, renderHead, routes } from "./src/site"

const entry = normalizePath(resolve(__dirname, "index.html"))
const inputs = new Map(routes.map(route => [
  normalizePath(resolve(__dirname, route.path.slice(1), "index.html")), route
]))
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(({path}) => `  <url><loc>${origin}${path}</loc></url>`).join("\n")}
</urlset>
`

export default defineConfig({
  appType: "mpa",
  plugins: [{
    name: "noa-static-pages",
    // All localized entries use the same HTML shell in dev and production.
    resolveId(id) { if (inputs.has(id)) return id },
    load(id) { if (inputs.has(id)) return readFileSync(entry, "utf8") },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split("?")[0]
        if (path === "/sitemap.xml") {
          res.setHeader("Content-Type", "application/xml")
          return res.end(sitemap)
        }
        if (path && routes.some(route => path + "/" === route.path)) {
          res.writeHead(301, { Location: req.url!.replace(path, path + "/") })
          return res.end()
        }
        if (routes.some(route => path === route.path || path === route.path + "index.html")) req.url = "/index.html"
        next()
      })
    },
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const path = ctx.originalUrl?.split("?")[0].replace(/index\.html$/, "")
        const route = ctx.server ? routes.find(route => route.path === path) : inputs.get(normalizePath(ctx.filename))
        if (!route) throw new Error(`Unknown site route ${ctx.originalUrl ?? ctx.filename}`)
        return html.replace("__LANG__", route.lang)
          .replace("<!--meta-->", () => renderHead(route))
          .replace("<!--content-->", () => renderPage(route))
      }
    },
    generateBundle() { this.emitFile({type: "asset", fileName: "sitemap.xml", source: sitemap}) }
  }],
  build: {
    modulePreload: false,
    rollupOptions: { input: [...inputs.keys()] }
  }
})
