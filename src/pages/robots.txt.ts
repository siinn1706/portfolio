import type { APIRoute } from "astro"
import { homeUrl } from "../lib/paths"

export const GET: APIRoute = () => new Response(`User-agent: *\nAllow: /\nSitemap: ${homeUrl}sitemap-index.xml\n`)
