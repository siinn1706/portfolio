import { memo, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

type Phase = "loading" | "ready" | "leaving" | "done"
interface Props {
    script: string
    wordmark: string
    buttonLabel: string
    minDuration: number
    storageKey: string
    background: string
    foreground: string
    scriptFont: CSSProperties
    wordmarkFont: CSSProperties
    buttonFont: CSSProperties
    showCloud: boolean
    canvasPreview: boolean
    /** Scenery drawn behind the words. It fades out as the cover parts. */
    children?: ReactNode
    style?: CSSProperties
}

const EASE_OUT = "cubic-bezier(.22,1,.36,1)"
const EASE_IN = "cubic-bezier(.55,0,1,.45)"
const EASE_IN_OUT = "cubic-bezier(.45,0,.55,1)"
const EASE_SPLIT = "cubic-bezier(.65,0,.35,1)"
const T = {
    button: 300,
    seamAt: 200,
    seam: 700,
    wordsAt: 1050,
    words: 450,
    splitAt: 1400,
    split: 1200,
}
const LEAVE_MS = T.splitAt + T.split
const SMOKE_MASK =
    "radial-gradient(ellipse 52% 46% at 50% 55%, #000 30%, rgba(0,0,0,.55) 62%, transparent 100%)"
const SCROLL_KEYS = new Set([
    " ",
    "PageUp",
    "PageDown",
    "End",
    "Home",
    "ArrowUp",
    "ArrowDown",
])

const CoverSmoke = memo(function CoverSmoke({ color, drift }: { color: string; drift: boolean }) {
    const id = useId().replace(/:/g, "_")
    return (
        <svg
            width="110%"
            height="100%"
            viewBox="0 0 1600 420"
            preserveAspectRatio="none"
            style={{
                marginLeft: "-5%",
                display: "block",
                opacity: 0.62,
                animation: drift
                    ? "preloader-cloud-drift 36s ease-in-out infinite alternate"
                    : undefined,
            }}
        >
            <defs>
                <filter
                    id={`noise_${id}`}
                    x="0"
                    y="0"
                    width="100%"
                    height="100%"
                    filterUnits="userSpaceOnUse"
                >
                    <feTurbulence
                        type="fractalNoise"
                        baseFrequency="0.0032 0.009"
                        numOctaves={5}
                        seed={11}
                    />
                    <feColorMatrix
                        type="matrix"
                        values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2 0 0 0 -0.85"
                    />
                    <feGaussianBlur stdDeviation="2" />
                </filter>
                <mask
                    id={`noiseMask_${id}`}
                    maskUnits="userSpaceOnUse"
                    x="0"
                    y="0"
                    width="1600"
                    height="420"
                >
                    <rect
                        width="1600"
                        height="420"
                        filter={`url(#noise_${id})`}
                    />
                </mask>
            </defs>
            <rect
                width="1600"
                height="420"
                mask={`url(#noiseMask_${id})`}
                style={{ fill: color }}
            />
        </svg>
    )
})

function shouldSkip(storageKey: string): boolean {
    if (typeof window === "undefined") return true
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        return true
    try {
        return window.sessionStorage.getItem(storageKey) === "1"
    } catch {
        return false
    }
}

function lockScroll(): () => void {
    const root = document.documentElement
    const previous = root.style.overflow
    const block = (event: Event) => event.preventDefault()
    const blockKeys = (event: KeyboardEvent) => {
        if (
            SCROLL_KEYS.has(event.key) &&
            !(event.target instanceof HTMLButtonElement && event.key === " ")
        )
            event.preventDefault()
    }
    root.style.overflow = "hidden"
    window.addEventListener("wheel", block, { passive: false })
    window.addEventListener("touchmove", block, { passive: false })
    window.addEventListener("keydown", blockKeys)
    return () => {
        root.style.overflow = previous
        window.removeEventListener("wheel", block)
        window.removeEventListener("touchmove", block)
        window.removeEventListener("keydown", blockKeys)
    }
}

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export default function SessionPreloader(props: Props) {
    const {
        script,
        wordmark,
        buttonLabel,
        minDuration,
        storageKey,
        background,
        foreground,
        showCloud,
        canvasPreview,
    } = props
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const [phase, setPhase] = useState<Phase>(isCanvas ? "ready" : "loading")
    const [percent, setPercent] = useState(isCanvas ? 100 : 0)
    const [mounted] = useState(true)
    const [entered] = useState(true)
    const buttonRef = useRef<HTMLButtonElement>(null)
    const unlockRef = useRef<(() => void) | null>(null)

    useEffect(() => {
        if (isCanvas) return
        if (shouldSkip(storageKey)) {
            setPhase("done")
            return
        }
        unlockRef.current = lockScroll()
        let loaded = document.readyState === "complete"
        const onLoad = () => (loaded = true)
        window.addEventListener("load", onLoad)
        const start = performance.now()
        let frame = 0
        let lastValue = -1
        const tick = (now: number) => {
            const t = Math.min(1, (now - start) / minDuration)
            const eased = 1 - Math.pow(1 - t, 3)
            const value = Math.round(eased * (loaded ? 100 : 90))
            if (value !== lastValue) {
                lastValue = value
                setPercent(value)
            }
            if (value >= 100) {
                setPhase("ready")
                return
            }
            frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener("load", onLoad)
            unlockRef.current?.()
            unlockRef.current = null
        }
    }, [isCanvas, minDuration, storageKey])

    useEffect(() => {
        if (isCanvas || !mounted || phase === "done" || phase === "leaving") return
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.preventDefault()
                setPhase("leaving")
            } else if (event.key === "Tab" && phase === "ready") {
                event.preventDefault()
                buttonRef.current?.focus({ preventScroll: true })
            }
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [isCanvas, mounted, phase])

    useEffect(() => {
        if (phase === "ready" && !isCanvas)
            buttonRef.current?.focus({ preventScroll: true })
        if (phase !== "leaving") return
        try {
            window.sessionStorage.setItem(storageKey, "1")
        } catch {}
        const timer = window.setTimeout(() => {
            unlockRef.current?.()
            unlockRef.current = null
            setPhase("done")
        }, LEAVE_MS)
        return () => window.clearTimeout(timer)
    }, [phase, isCanvas, storageKey])

    if (isCanvas && !canvasPreview) {
        return (
            <div
                style={{
                    ...props.style,
                    height: "auto",
                    padding: "6px 12px",
                    background,
                    color: foreground,
                    fontSize: 11,
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    fontFamily: "sans-serif",
                    whiteSpace: "nowrap",
                }}
            >
                Cover screen · shown on the live site
            </div>
        )
    }
    if (phase === "done" || !mounted) return null

    const leaving = phase === "leaving"
    const ready = phase !== "loading"
    const lines = wordmark.trim().split(/\s+/)
    const fit = (
        font: CSSProperties,
        fallback: number,
        vw: number
    ): CSSProperties => {
        const size = font?.fontSize ?? fallback
        return {
            ...font,
            fontSize: `min(${typeof size === "number" ? `${size}px` : size}, ${vw}vw)`,
        }
    }
    const scriptFont = fit(props.scriptFont, 56, 9)
    const wordmarkFont = fit(props.wordmarkFont, 120, 12.5)
    const fade = (
        visible: boolean,
        ms: number,
        delay: number,
        ease = EASE_IN
    ): CSSProperties => ({
        opacity: visible ? 1 : 0,
        transition: `opacity ${ms}ms ${ease} ${delay}ms`,
    })
    const panel = (side: "left" | "right"): CSSProperties => ({
        position: "absolute",
        top: 0,
        bottom: 0,
        [side]: 0,
        width: "50.5%",
        background,
        transform: leaving
            ? `translate3d(${side === "left" ? "-100%" : "100%"},0,0)`
            : "none",
        transition: `transform ${T.split}ms ${EASE_SPLIT} ${T.splitAt}ms`,
        willChange: "transform",
    })
    const rise = (index: number): CSSProperties => ({
        display: "block",
        transform: entered ? "none" : "translate3d(0,105%,0)",
        transition: `transform 1100ms ${EASE_OUT} ${180 + index * 110}ms`,
    })

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={wordmark}
            data-session-preloader="true"
            style={{
                ...props.style,
                position: isCanvas ? "relative" : "fixed",
                inset: 0,
                width: "100%",
                height: isCanvas ? "100%" : "100dvh",
                zIndex: 100,
                overflow: "hidden",
                color: foreground,
                pointerEvents: leaving ? "none" : "auto",
            }}
        >
            <div style={panel("left")} />
            <div style={panel("right")} />
            {showCloud ? (
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        bottom: "6vh",
                        height: "34vw",
                        minHeight: 200,
                        pointerEvents: "none",
                        maskImage: SMOKE_MASK,
                        WebkitMaskImage: SMOKE_MASK,
                        ...fade(
                            entered && !leaving,
                            leaving ? T.split : 1400,
                            leaving ? T.splitAt : 300,
                            EASE_IN_OUT
                        ),
                    }}
                >
                    <CoverSmoke color={foreground} drift={!isCanvas} />
                </div>
            ) : null}
            {props.children ? (
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        inset: 0,
                        pointerEvents: "none",
                        ...fade(!leaving, T.split * 0.6, T.seamAt + T.seam, EASE_IN_OUT),
                    }}
                >
                    {props.children}
                </div>
            ) : null}
            <div
                aria-hidden="true"
                style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: "50%",
                    width: 1,
                    marginLeft: -0.5,
                    overflow: "hidden",
                    ...fade(!leaving, T.split * 0.3, T.splitAt),
                }}
            >
                <div
                    style={{
                        width: "100%",
                        height: "100%",
                        background: `color-mix(in srgb, ${foreground} 28%, transparent)`,
                        transform: leaving ? "none" : "translate3d(0,-100%,0)",
                        transition: `transform ${T.seam}ms ${EASE_IN_OUT} ${T.seamAt}ms`,
                    }}
                />
            </div>
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0 24px",
                    textAlign: "center",
                    ...fade(!leaving, T.words, T.wordsAt),
                }}
            >
                <span
                    style={{
                        display: "block",
                        overflow: "hidden",
                        paddingBottom: "0.12em",
                    }}
                >
                    <span
                        style={{
                            ...rise(0),
                            ...scriptFont,
                            lineHeight: 1.1,
                            opacity: 0.9,
                        }}
                    >
                        {script}
                    </span>
                </span>
                <span
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        marginTop: "clamp(12px, 2vw, 24px)",
                    }}
                >
                    {lines.map((line, index) => (
                        <span
                            key={index}
                            style={{ display: "block", overflow: "hidden" }}
                        >
                            <span
                                style={{
                                    ...rise(index + 1),
                                    ...wordmarkFont,
                                    lineHeight: 1.02,
                                    textTransform: "uppercase",
                                }}
                            >
                                {line}
                            </span>
                        </span>
                    ))}
                </span>
            </div>
            <div
                aria-hidden={ready}
                style={{
                    position: "absolute",
                    left: "50%",
                    bottom: "clamp(40px, 7vh, 56px)",
                    width: "min(62vw, 320px)",
                    transform: "translateX(-50%)",
                    ...fade(entered && !ready, 300, 0),
                }}
            >
                <div
                    style={{
                        height: 1,
                        width: "100%",
                        overflow: "hidden",
                        background: `color-mix(in srgb, ${foreground} 20%, transparent)`,
                    }}
                >
                    <div
                        style={{
                            height: "100%",
                            width: "100%",
                            transformOrigin: "left",
                            transform: `scaleX(${percent / 100})`,
                            background: foreground,
                        }}
                    />
                </div>
                <div
                    aria-live="polite"
                    style={{
                        ...props.buttonFont,
                        marginTop: 12,
                        textAlign: "center",
                        opacity: 0.7,
                        letterSpacing: "0.2em",
                        fontVariantNumeric: "tabular-nums",
                    }}
                >
                    {percent}%
                </div>
            </div>
            {ready ? (
                <button
                    ref={buttonRef}
                    type="button"
                    className="preloader-visit"
                    onClick={() => setPhase("leaving")}
                    style={{
                        position: "absolute",
                        left: "50%",
                        bottom: "clamp(40px, 7vh, 56px)",
                        padding: "10px 28px",
                        borderRadius: 9999,
                        border: `1px solid color-mix(in srgb, ${foreground} 40%, transparent)`,
                        background: "transparent",
                        color: foreground,
                        textTransform: "uppercase",
                        letterSpacing: "0.2em",
                        cursor: "pointer",
                        animation: isCanvas
                            ? undefined
                            : `preloader-visit-in 650ms ${EASE_OUT} 300ms backwards`,
                        opacity: leaving ? 0 : 1,
                        ...props.buttonFont,
                        transform: "translateX(-50%)",
                    }}
                >
                    {buttonLabel}
                </button>
            ) : null}
            <style>{`@keyframes preloader-cloud-drift{from{transform:translate3d(-3%,0,0)}to{transform:translate3d(3%,0,0)}}@keyframes preloader-visit-in{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}.preloader-visit{transition:background-color .3s ease,color .3s ease,opacity ${T.button}ms ${EASE_IN}}.preloader-visit:hover{background:${foreground}!important;color:${background}!important}.preloader-visit:focus-visible{border-color:${foreground}!important;outline:none}@media (prefers-reduced-motion: reduce){[data-session-preloader="true"]{display:none!important}}`}</style>
        </div>
    )
}

addPropertyControls(SessionPreloader, {
    script: { type: ControlType.String, defaultValue: "Trace the request" },
    wordmark: { type: ControlType.String, defaultValue: "Siinn Portfolio" },
    buttonLabel: { type: ControlType.String, defaultValue: "Visit" },
    minDuration: {
        type: ControlType.Number,
        defaultValue: 2400,
        min: 600,
        max: 8000,
        step: 100,
        unit: "ms",
    },
    storageKey: { type: ControlType.String, defaultValue: "preloader_seen" },
    background: { type: ControlType.Color, defaultValue: "#202620" },
    foreground: { type: ControlType.Color, defaultValue: "#F7F3E9" },
    scriptFont: {
        type: ControlType.Font,
        controls: "extended",
        defaultFontType: "serif",
        defaultValue: { fontSize: 56 },
    },
    wordmarkFont: {
        type: ControlType.Font,
        controls: "extended",
        defaultFontType: "serif",
        defaultValue: { fontSize: 120, letterSpacing: "-0.01em" },
    },
    buttonFont: {
        type: ControlType.Font,
        controls: "extended",
        defaultFontType: "sans-serif",
        defaultValue: { fontSize: 13 },
    },
    showCloud: { type: ControlType.Boolean, defaultValue: true },
    canvasPreview: { type: ControlType.Boolean, defaultValue: false },
})
