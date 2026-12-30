import { defineConfig } from "astro/config"
import react from "@astrojs/react"
import sitemap from "@astrojs/sitemap"

// The public address may include a folder, e.g. https://example.com/portfolio.
const address = new URL(process.env.SITE_URL ?? "https://siinn.framer.ai")

export default defineConfig({
    site: address.origin,
    base: address.pathname,
    trailingSlash: "never",
    integrations: [react(), sitemap()],
    build: { format: "file", inlineStylesheets: "auto" },
})
