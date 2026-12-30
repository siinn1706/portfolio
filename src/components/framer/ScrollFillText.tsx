import { useEffect, useMemo, useRef, type CSSProperties } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

interface Props { text: string; fontSize: string; litColor: string; dimColor: string; fadeWidth: number; start: number; end: number; font: CSSProperties; emphasisFont: CSSProperties; style?: CSSProperties }
interface Word { value: string; emphasis: boolean }
const LINE_SPAN = 120
const LINE_OFFSET = 60

function parseWords(text: string): Word[] {
    const words: Word[] = []
    text.split(/(\*[^*]+\*)/).forEach((chunk) => {
        const emphasis = chunk.startsWith("*") && chunk.endsWith("*") && chunk.length > 2
        const body = emphasis ? chunk.slice(1, -1) : chunk
        body.split(/\s+/).filter(Boolean).forEach((value) => words.push({ value, emphasis }))
    })
    return words
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function ScrollFillText(props: Props) {
    const { text, fontSize, litColor, dimColor, fadeWidth, start, end } = props
    const words = useMemo(() => parseWords(text), [text])
    const rootRef = useRef<HTMLParagraphElement>(null)
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    useEffect(() => {
        const root = rootRef.current
        if (!root || isCanvas) return
        const spans = Array.from(root.querySelectorAll<HTMLSpanElement>("[data-word]"))
        const paint = (span: HTMLSpanElement, pct: number) => { span.style.backgroundImage = `linear-gradient(90deg, ${litColor} ${pct}%, ${dimColor} ${pct + fadeWidth}%)` }
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { spans.forEach((s) => paint(s, 100)); return }
        let layout: { line: number; left: number; width: number; lineLeft: number; lineWidth: number }[] = []
        let lineCount = 1
        const measure = () => {
            const tops: number[] = []
            const raw = spans.map((s) => {
                let line = tops.findIndex((t) => Math.abs(t - s.offsetTop) < 4)
                if (line === -1) line = tops.push(s.offsetTop) - 1
                return { line, left: s.offsetLeft, width: s.offsetWidth }
            })
            lineCount = tops.length
            const bounds = tops.map((_, i) => {
                const inLine = raw.filter((r) => r.line === i)
                const left = Math.min(...inLine.map((r) => r.left))
                const right = Math.max(...inLine.map((r) => r.left + r.width))
                return { left, width: Math.max(1, right - left) }
            })
            layout = raw.map((r) => ({ ...r, lineLeft: bounds[r.line].left, lineWidth: bounds[r.line].width }))
        }
        let frame = 0
        let visible = false
        const update = () => {
            frame = 0
            const vh = window.innerHeight
            const top = root.getBoundingClientRect().top
            const progress = Math.min(1, Math.max(0, (start * vh - top) / ((start - end) * vh)))
            const total = LINE_SPAN + (lineCount - 1) * LINE_OFFSET
            spans.forEach((span, i) => {
                const w = layout[i]
                if (!w) return
                const lineFill = Math.min(100, Math.max(-fadeWidth, progress * total - fadeWidth - w.line * LINE_OFFSET))
                const fillPx = w.lineLeft + (lineFill / 100) * w.lineWidth
                paint(span, ((fillPx - w.left) / Math.max(1, w.width)) * 100)
            })
        }
        const schedule = () => { if (visible && !frame) frame = requestAnimationFrame(update) }
        measure(); update()
        const resize = new ResizeObserver(() => { measure(); schedule() })
        resize.observe(root)
        const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule() }, { rootMargin: "50% 0px" })
        io.observe(root)
        window.addEventListener("scroll", schedule, { passive: true })
        return () => { cancelAnimationFrame(frame); resize.disconnect(); io.disconnect(); window.removeEventListener("scroll", schedule) }
    }, [words, litColor, dimColor, fadeWidth, start, end, isCanvas])
    const wordStyle: CSSProperties = { backgroundImage: `linear-gradient(90deg, ${litColor} ${isCanvas ? 100 : -fadeWidth}%, ${dimColor} ${isCanvas ? 100 + fadeWidth : 0}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }
    return (
        <p ref={rootRef} style={{ margin: 0, width: "100%", color: dimColor, lineHeight: 1.12, letterSpacing: "-0.01em", ...props.font, fontSize, ...props.style }}>
            {words.map((w, i) => (
                <span key={i}><span data-word="" style={{ ...wordStyle, ...(w.emphasis ? { ...props.emphasisFont, fontSize: "inherit", lineHeight: "inherit" } : null) }}>{w.value}</span>{" "}</span>
            ))}
        </p>
    )
}

addPropertyControls(ScrollFillText, {
    text: { type: ControlType.String, displayTextArea: true, defaultValue: "I want to understand how data moves through a network and how the parts of a system connect. Projects help me put what I learn into practice. I still enjoy making an interface look good. I also want to know what happens after someone presses a button. *Anything but unfinished.*" },
    fontSize: { type: ControlType.String, defaultValue: "clamp(29.5px, calc(3.64vw + 7px), 80px)" },
    litColor: { type: ControlType.Color, defaultValue: "#F7F3E9" },
    dimColor: { type: ControlType.Color, defaultValue: "#6B6756" },
    fadeWidth: { type: ControlType.Number, defaultValue: 20, min: 0, max: 60, unit: "%" },
    start: { type: ControlType.Number, defaultValue: 0.76, min: 0, max: 1.5, step: 0.01, title: "Start (vh)" },
    end: { type: ControlType.Number, defaultValue: 0.08, min: -1, max: 1, step: 0.01, title: "End (vh)" },
    font: { type: ControlType.Font, controls: "extended", defaultFontType: "sans-serif" },
    emphasisFont: { type: ControlType.Font, controls: "extended", defaultFontType: "serif", defaultValue: { fontStyle: "italic" } as any },
})
