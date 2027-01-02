import type { ImageMetadata } from "astro"
import type { Shape } from "../scripts/engraving-shapes"
import data from "./projects.json"
import { to } from "../lib/paths"

const files = import.meta.glob<{ default: ImageMetadata }>("../assets/{posters,gallery}/**/*.webp", { eager: true })

export function asset(path: string): ImageMetadata {
    const file = files[`../assets/${path}`]
    if (!file) throw new Error(`Missing project image: ${path}`)
    return file.default
}

/** Engraved object that stands for each project, the same one as on its timeline entry. */
const emblems: Record<string, Shape> = {
    "kubernetes-rca": "telescope",
    healthos: "heart",
    "aws-cloud-labs": "cloud",
    warehouse: "crates",
}

export const projects = data.map((project) => ({
    ...project,
    emblem: emblems[project.slug],
    href: to(`/work/${project.slug}`),
    film: project.film && to(project.film as `/${string}`),
    poster: { ...project.poster, image: asset(project.poster.image) },
    /** Screens of the phone app, for projects that have one. */
    android: project.android?.map((item) => ({ ...item, image: asset(item.image) })),
    gallery: project.gallery.map((item) => ({ ...item, image: asset(item.image) })),
}))

export type Project = (typeof projects)[number]
