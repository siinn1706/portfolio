import { defineConfig } from "astro/config"
import react from "@astrojs/react"
import sitemap from "@astrojs/sitemap"

export default defineConfig({
    site: process.env.SITE_URL ?? "https://siinn.framer.ai",
    trailingSlash: "never",
    integrations: [react(), sitemap()],
    build: { inlineStylesheets: "auto" },
})
