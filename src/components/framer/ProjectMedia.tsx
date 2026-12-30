import { forwardRef, useEffect, useRef, useState, type ComponentType, type CSSProperties } from "react"
import { createPortal } from "react-dom"
import { addPropertyControls, ControlType, RenderTarget, useMotionValue, useSpring } from "framer"
import { to } from "../../lib/paths"

const INK = "#202620"
const PAPER = "#F7F3E9"
const ACCENT = "#75532F"

const prefersReducedMotion = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

interface FilmProps {
    src: string
    poster?: { src?: string; alt?: string }
    mode: "Teaser" | "Film"
    autoStart: boolean
    label: string
    style?: CSSProperties
}

/**
 * Teaser plays muted only while on screen. Film stays unloaded until requested, to keep page weight and bandwidth low.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 960
 * @framerIntrinsicHeight 540
 */
export default function ProjectFilm({ src, poster, mode, autoStart, label, style }: FilmProps) {
    const ref = useRef<HTMLVideoElement>(null)
    const [started, setStarted] = useState(false)
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const teaser = mode === "Teaser"
    const posterSrc = poster?.src

    useEffect(() => {
        const video = ref.current
        if (!video || isCanvas || !teaser || prefersReducedMotion()) return
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) video.play().catch(() => {})
                else video.pause()
            },
            { threshold: 0.25 }
        )
        observer.observe(video)
        return () => observer.disconnect()
    }, [isCanvas, teaser, src])

    const start = () => {
        const video = ref.current
        if (!video) return
        setStarted(true)
        video.play().catch(() => setStarted(false))
    }

    useEffect(() => {
        if (!isCanvas && !teaser && autoStart && !prefersReducedMotion()) start()
    }, [isCanvas, teaser, autoStart, src])

    const box: CSSProperties = { position: "relative", width: "100%", height: "100%", background: INK, overflow: "hidden", ...style }

    if (isCanvas || !src) {
        return (
            <div style={box}>
                {posterSrc ? <img src={posterSrc} alt={label} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /> : null}
            </div>
        )
    }

    return (
        <div style={box}>
            <video
                ref={ref}
                src={src}
                poster={posterSrc}
                aria-label={label}
                muted
                playsInline
                loop={teaser}
                preload="none"
                controls={!teaser && started}
                style={{ width: "100%", height: "100%", objectFit: teaser ? "cover" : "contain", display: "block" }}
            />
            {!teaser && !started ? (
                <button
                    type="button"
                    onClick={start}
                    aria-label={`Play film: ${label}`}
                    style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        border: 0,
                        padding: 0,
                        background: "rgba(32, 38, 32, 0.22)",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <span
                        style={{
                            padding: "16px 28px",
                            borderRadius: 999,
                            background: PAPER,
                            color: INK,
                            fontFamily: '"Alegreya Sans", sans-serif',
                            fontSize: 13,
                            fontWeight: 500,
                            letterSpacing: "0.2em",
                            textTransform: "uppercase",
                        }}
                    >
                        Play film
                    </span>
                </button>
            ) : null}
        </div>
    )
}

addPropertyControls(ProjectFilm, {
    src: { type: ControlType.String, title: "Video URL", defaultValue: "" },
    poster: { type: ControlType.ResponsiveImage, title: "Poster" },
    mode: { type: ControlType.Enum, title: "Mode", options: ["Teaser", "Film"], defaultValue: "Teaser" },
    autoStart: { type: ControlType.Boolean, title: "Auto Start", defaultValue: false, hidden: (p) => p.mode === "Teaser" },
    label: { type: ControlType.String, title: "Label", defaultValue: "Project film" },
})

const NAV_LINKS = [
    ["Research", "research"],
    ["Work", "work"],
    ["About", "about"],
    ["Contact", "contact"],
] as const

interface NavProps {
    showAfter: number
}

/**
 * Compact navigation that returns when scrolling up, with reading progress along its lower edge.
 * It renders into document.body so that transforms on page sections cannot move it.
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 40
 * @framerIntrinsicHeight 4
 */
export function FloatingNav({ showAfter }: NavProps) {
    const [mounted, setMounted] = useState(false)
    const [visible, setVisible] = useState(false)
    const bar = useRef<HTMLDivElement>(null)
    const isCanvas = RenderTarget.current() === RenderTarget.canvas

    useEffect(() => {
        if (isCanvas) return
        setMounted(true)
        let last = window.scrollY
        let frame = 0
        const update = () => {
            frame = 0
            const y = window.scrollY
            const max = document.documentElement.scrollHeight - window.innerHeight
            if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`
            if (y < window.innerHeight * showAfter) setVisible(false)
            else if (y < last - 2) setVisible(true)
            else if (y > last + 2) setVisible(false)
            last = y
        }
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update)
        }
        window.addEventListener("scroll", onScroll, { passive: true })
        update()
        return () => {
            window.removeEventListener("scroll", onScroll)
            if (frame) cancelAnimationFrame(frame)
        }
    }, [isCanvas, showAfter])

    if (isCanvas || !mounted) return null

    const go = (id: string) => (event: React.MouseEvent) => {
        const target = document.getElementById(id)
        if (!target) return
        event.preventDefault()
        target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" })
    }
    const linkStyle: CSSProperties = {
        color: INK,
        textDecoration: "none",
        fontFamily: '"Alegreya Sans", sans-serif',
        fontSize: "clamp(11px, 2.8vw, 13px)",
        fontWeight: 500,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        padding: "6px 2px",
        minHeight: 24,
        display: "inline-flex",
        alignItems: "center",
    }

    return createPortal(
        <nav
            aria-label="Site"
            style={{
                boxSizing: "border-box",
                position: "fixed",
                zIndex: 30,
                top: 14,
                left: "50%",
                width: "min(520px, calc(100vw - 28px))",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                padding: "8px clamp(12px, 4vw, 20px)",
                overflow: "hidden",
                borderRadius: 999,
                background: "rgba(247, 243, 233, 0.84)",
                backdropFilter: "blur(14px)",
                WebkitBackdropFilter: "blur(14px)",
                boxShadow: "0 0 0 1px rgba(32, 38, 32, 0.14), 0 16px 34px -20px rgba(32, 38, 32, 0.5)",
                transform: `translate(-50%, ${visible ? 0 : -84}px)`,
                opacity: visible ? 1 : 0,
                pointerEvents: visible ? "auto" : "none",
                transition: prefersReducedMotion() ? "none" : "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease",
            }}
        >
            <a href={to("/")} aria-label="Siinn, home" tabIndex={visible ? 0 : -1} style={{ color: INK, textDecoration: "none", fontFamily: "Marcellus, serif", fontSize: 18, letterSpacing: "0.08em", minHeight: 24, display: "inline-flex", alignItems: "center" }}>
                S<span style={{ color: ACCENT }}>II</span>NN
            </a>
            <span style={{ display: "flex", gap: "clamp(10px, 2.8vw, 18px)", alignItems: "center" }}>
                {NAV_LINKS.map(([text, id]) => (
                    <a key={id} href={to(`/#${id}`)} onClick={go(id)} tabIndex={visible ? 0 : -1} style={linkStyle}>
                        {text}
                    </a>
                ))}
            </span>
            <div ref={bar} aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 2, background: ACCENT, transform: "scaleX(0)", transformOrigin: "left" }} />
        </nav>,
        document.body
    )
}

addPropertyControls(FloatingNav, {
    showAfter: { type: ControlType.Number, title: "Show After", min: 0, max: 3, step: 0.1, defaultValue: 0.9, unit: " vh" },
})

/** Lets the row preview lean toward the pointer. Only runs on devices with a precise pointer. */
export function withPointerLean(Component: any): ComponentType {
    return forwardRef((props: any, ref) => {
        const rawX = useMotionValue(0)
        const rawY = useMotionValue(0)
        const x = useSpring(rawX, { stiffness: 140, damping: 22 })
        const y = useSpring(rawY, { stiffness: 140, damping: 22 })
        useEffect(() => {
            if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || prefersReducedMotion()) return
            const onMove = (event: PointerEvent) => {
                rawX.set((event.clientX - window.innerWidth * 0.72) * 0.22)
                rawY.set((event.clientY / window.innerHeight - 0.5) * 70)
            }
            window.addEventListener("pointermove", onMove, { passive: true })
            return () => window.removeEventListener("pointermove", onMove)
        }, [])
        return <Component {...props} ref={ref} style={{ ...props.style, x, y }} />
    })
}