const base = import.meta.env.BASE_URL.replace(/\/$/, "")

/** Prefixes a root-relative path with the folder the site is hosted under, e.g. "/portfolio". */
export const to = (path: `/${string}`) => base + path

/** Public address of the home page. */
export const homeUrl = new URL(to("/"), import.meta.env.SITE).href
