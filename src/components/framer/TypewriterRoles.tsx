import { useEffect, useState, type CSSProperties } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const DEFAULT_ROLES = [
    "an AIOps / MLOps intern",
    "a systems explorer",
    "a networks student",
]

const SR_ONLY: CSSProperties = {
    position: "absolute",
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    whiteSpace: "nowrap",
    border: 0,
}

interface Props { roles: string[]; typeSpeed: number; deleteSpeed: number; hold: number; caret: boolean; color: string; font: CSSProperties; style?: CSSProperties }

/**
 * @framerSupportedLayoutWidth auto
 * @framerSupportedLayoutHeight auto
 */
export default function TypewriterRoles(props: Props) {
    const { roles, typeSpeed, deleteSpeed, hold, caret, color } = props
    const list = roles?.length ? roles : DEFAULT_ROLES
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const [index, setIndex] = useState(0)
    const [text, setText] = useState(list[0])
    const [deleting, setDeleting] = useState(false)
    const [animate, setAnimate] = useState(false)
    useEffect(() => {
        if (isCanvas) return
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        setAnimate(!reduce && list.length > 1)
    }, [isCanvas, list.length])
    useEffect(() => {
        if (!animate) return
        const target = list[index % list.length]
        let delay = deleting ? deleteSpeed : typeSpeed
        let next: () => void
        if (!deleting && text === target) { delay = hold; next = () => setDeleting(true) }
        else if (deleting && text === "") { next = () => { setDeleting(false); setIndex((i) => (i + 1) % list.length) } }
        else { next = () => setText(deleting ? text.slice(0, -1) : target.slice(0, text.length + 1)) }
        const timer = window.setTimeout(next, delay)
        return () => window.clearTimeout(timer)
    }, [animate, text, deleting, index, list, typeSpeed, deleteSpeed, hold])
    return (
        <span style={{ ...props.font, color, whiteSpace: "nowrap", position: "relative", ...props.style }}>
            <span style={SR_ONLY}>{list[0]}</span>
            <span aria-hidden="true">{animate ? (text || "\u200B") : list[0]}</span>
            {caret && (<span aria-hidden="true" style={{ display: "inline-block", width: "0.06em", height: "1em", marginLeft: "0.08em", verticalAlign: "-0.12em", background: "currentColor", animation: animate ? "typewriter-caret 1s steps(1) infinite" : undefined }} />)}
            <style>{`@keyframes typewriter-caret{50%{opacity:0}}`}</style>
        </span>
    )
}

addPropertyControls(TypewriterRoles, {
    roles: { type: ControlType.Array, control: { type: ControlType.String }, defaultValue: DEFAULT_ROLES },
    typeSpeed: { type: ControlType.Number, defaultValue: 90, min: 20, max: 300, unit: "ms" },
    deleteSpeed: { type: ControlType.Number, defaultValue: 45, min: 10, max: 300, unit: "ms" },
    hold: { type: ControlType.Number, defaultValue: 1600, min: 200, max: 6000, step: 100, unit: "ms" },
    caret: { type: ControlType.Boolean, defaultValue: true },
    color: { type: ControlType.Color, defaultValue: "#75532F" },
    font: { type: ControlType.Font, controls: "extended", defaultFontType: "serif", defaultValue: { fontSize: 16, lineHeight: "24px" } },
})
