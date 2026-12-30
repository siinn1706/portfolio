/**
 * Stand-in for the "framer" module, so the code components exported from the
 * Framer project run unchanged outside of it. There is no editor canvas here,
 * so RenderTarget always reports the live preview.
 */
import type { ComponentType } from "react"

export { useMotionValue, useSpring } from "motion/react"

export const RenderTarget = {
    canvas: "CANVAS",
    export: "EXPORT",
    thumbnail: "THUMBNAIL",
    preview: "PREVIEW",
    current: (): string => "PREVIEW",
}

export const ControlType: Record<string, string> = new Proxy({}, { get: (_, key) => String(key) })

interface Control {
    hidden?: (props: any) => boolean
    [option: string]: any
}

export function addPropertyControls(_component: ComponentType<any>, _controls: Record<string, Control>): void {}
