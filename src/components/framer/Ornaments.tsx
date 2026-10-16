/**
 * User request: Create decorative SVG/CSS Framer components as named exports:
 * EngravedCloud, OrnateInitial, SilkSurface, PixelMascot, ProjectMark, ConstellationSky.
 * Deterministic rendering, no external assets/deps, SSR-safe, style-spread roots,
 * fixed layout annotations, and property controls for each component.
 */
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

type CloudTone = "Paper" | "Ink"
type SilkVariant = "Wide Fold" | "Close Crop"
type ProjectType = "HealthOS" | "Warehouse"

type CloudMotif = "Wash" | "Route"

interface EngravedCloudProps {
    tone: CloudTone
    motif: CloudMotif
    opacity: number
    drift: boolean
    style?: CSSProperties
}

interface OrnateInitialProps {
    letter: string
    fontFamily: string
    fontWeight: number
    inkColor: string
    paperColor: string
    accentColor: string
    detail: number
    style?: CSSProperties
}

interface SilkSurfaceProps {
    variant: SilkVariant
    shadowColor: string
    midColor: string
    lightColor: string
    highlightColor: string
    grain: number
    angle: number
    animate: boolean
    style?: CSSProperties
}

type MascotAnchor = "Frame" | "Wordmark"

interface PixelMascotProps {
    bodyColor: string
    eyeColor: string
    anchor: MascotAnchor
    style?: CSSProperties
}

interface ProjectMarkProps {
    mark: ProjectType
    color: string
    showWordmark: boolean
    style?: CSSProperties
}

function seeded(seed: number): () => number {
    let s = seed >>> 0
    return () => {
        s += 0x6d2b79f5
        let t = s
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

function spiralPath(cx: number, cy: number, turns: number, step: number, start: number): string {
    const segments = Math.max(18, Math.round(turns * 28))
    let d = ""
    for (let i = 0; i <= segments; i++) {
        const t = i / segments
        const a = start + t * turns * Math.PI * 2
        const r = step * t * segments * 0.09
        const x = cx + Math.cos(a) * r
        const y = cy + Math.sin(a) * r
        d += i === 0 ? `M ${x.toFixed(2)} ${y.toFixed(2)}` : ` L ${x.toFixed(2)} ${y.toFixed(2)}`
    }
    return d
}

function inwardSpiralPath(cx: number, cy: number, outerRadius: number, innerRadius: number, turns: number, start: number, clockwise: boolean): string {
    const segments = Math.max(42, Math.round(turns * 46))
    let d = ""
    for (let i = 0; i <= segments; i++) {
        const t = i / segments
        const a = start + (clockwise ? 1 : -1) * t * turns * Math.PI * 2
        const r = outerRadius + (innerRadius - outerRadius) * t
        const x = cx + Math.cos(a) * r
        const y = cy + Math.sin(a) * r
        d += i === 0 ? `M ${x.toFixed(2)} ${y.toFixed(2)}` : ` L ${x.toFixed(2)} ${y.toFixed(2)}`
    }
    return d
}

const WASH_FILL =
    "M40 300 C70 250 120 210 190 214 C230 150 340 118 450 176 C500 96 680 72 800 168 C860 112 980 140 1060 200 C1140 160 1260 190 1340 250 L1380 310 C1100 292 700 330 360 318 C160 312 70 308 40 304 Z"
const WASH_CREST =
    "M40 300 C70 250 120 210 190 214 C230 150 340 118 450 176 C500 96 680 72 800 168 C860 112 980 140 1060 200 C1140 160 1260 190 1340 250"

function WashSky({ ink }: { ink: string }) {
    return (
        <g fill="none" stroke={ink} strokeLinecap="round">
            <path d={WASH_FILL} fill={ink} stroke="none" opacity={0.16} />
            <path d="M190 214 C250 168 340 150 430 186" strokeWidth={2.4} opacity={0.82} />
            <path d="M230 236 C300 196 380 188 450 214" strokeWidth={1.5} opacity={0.45} />
            <path d="M450 176 C540 112 680 100 790 172" strokeWidth={2.8} opacity={0.95} />
            <path d="M500 208 C590 156 700 148 790 196" strokeWidth={1.8} opacity={0.55} />
            <path d="M540 232 C630 190 730 184 810 214" strokeWidth={1.3} opacity={0.36} />
            <path d="M800 168 C900 128 1020 150 1100 206" strokeWidth={2.3} opacity={0.75} />
            <path d="M860 200 C950 170 1060 184 1140 224" strokeWidth={1.5} opacity={0.42} />
            <path d={WASH_CREST} strokeWidth={3} opacity={0.92} />
            <path d="M1320 246 C1400 270 1480 292 1580 318" strokeWidth={2.1} opacity={0.48} />
            <path d="M1348 272 C1420 290 1500 308 1600 332" strokeWidth={1.5} opacity={0.28} />
            <path d="M1370 296 C1440 310 1520 324 1610 346" strokeWidth={1.1} opacity={0.16} />
        </g>
    )
}

function RouteSky({ ink, move }: { ink: string; move: boolean }) {
    const spine = "M40 250 C200 250 240 168 400 168 C560 168 600 236 760 214 C920 192 980 132 1140 156 C1300 180 1380 248 1640 220"
    const lower = "M80 312 C260 318 320 268 500 276 C680 284 760 332 960 300 C1160 268 1280 236 1600 292"
    return (
        <g fill="none" stroke={ink} strokeLinecap="round">
            <path d={spine} strokeWidth={1.25} opacity={0.34} />
            <path d={spine} strokeWidth={1.35} opacity={0.9} strokeDasharray="16 260" style={move ? { animation: "routePacket 28s linear infinite" } : undefined} />
            <path d={lower} strokeWidth={0.85} opacity={0.4} />
            <path d="M960 300 C1040 250 1080 210 1140 156" strokeWidth={0.7} opacity={0.45} strokeDasharray="2 7" />
            <g fill={ink} stroke="none">
                <circle cx={400} cy={168} r={3.4} opacity={0.85} />
                <circle cx={760} cy={214} r={2.6} opacity={0.7} />
                <circle cx={1140} cy={156} r={3.6} opacity={0.9} />
                <circle cx={500} cy={276} r={2.2} opacity={0.45} />
                <circle cx={960} cy={300} r={2.2} opacity={0.45} />
            </g>
            <g strokeWidth={0.75} opacity={0.5}>
                <path d="M400 154 V182" />
                <path d="M390 168 H410" />
                <path d="M1140 142 V170" />
                <path d="M1130 156 H1150" />
                <path d="M760 202 V226" />
            </g>
            {move ? <style>{"@keyframes routePacket{to{stroke-dashoffset:-1600}}"}</style> : null}
        </g>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 740
 * @framerIntrinsicHeight 200
 */
export function EngravedCloud(props: EngravedCloudProps) {
    const { tone = "Paper", motif = "Wash", opacity = 0.85, drift = true } = props
    const id = useId().replace(/:/g, "_")
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const [canDrift, setCanDrift] = useState(false)

    useEffect(() => {
        if (typeof window === "undefined") return
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        setCanDrift(Boolean(drift) && !reduce && !isCanvas)
    }, [drift, isCanvas])

    const ink = tone === "Ink" ? "#F7F3E9" : "#202620"
    const veil = Math.max(0, Math.min(1, opacity))
    const drifting = canDrift && motif === "Wash"

    return (
        <div aria-hidden="true" style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", pointerEvents: "none", ...props.style }}>
            <svg width="100%" height="100%" viewBox="0 0 1680 420" preserveAspectRatio="xMidYMax slice" style={drifting ? { animation: `cloudDrift_${id} 32s ease-in-out infinite alternate` } : undefined}>
                <g opacity={veil}>
                    {motif === "Route" ? <RouteSky ink={ink} move={canDrift} /> : <WashSky ink={ink} />}
                </g>
                {drifting ? <style>{`@keyframes cloudDrift_${id}{from{transform:translate3d(-3%,0,0)}to{transform:translate3d(3%,0,0)}}`}</style> : null}
            </svg>
        </div>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 200
 * @framerIntrinsicHeight 200
 */
export function OrnateInitial(props: OrnateInitialProps) {
    const { letter, fontFamily, fontWeight, inkColor, paperColor, accentColor, detail } = props
    const id = useId().replace(/:/g, "_")
    const foliage = useMemo(() => {
        const rng = seeded(1013 + detail * 77)
        const leafCount = 7 + detail * 2
        const tendrils: Array<{ d: string; points: Array<{ x: number; y: number; a: number }>; berries: Array<{ x: number; y: number }> }> = []
        const defs = [
            { sx: 24, sy: 24, c1x: 42, c1y: 16, c2x: 66, c2y: 18, ex: 88, ey: 40, swirl: -Math.PI * 0.35, ax: 64, ay: 20 },
            { sx: 24, sy: 24, c1x: 16, c1y: 44, c2x: 18, c2y: 66, ex: 40, ey: 88, swirl: Math.PI * 1.14, ax: 20, ay: 64 },
            { sx: 28, sy: 28, c1x: 52, c1y: 40, c2x: 68, c2y: 60, ex: 82, ey: 82, swirl: Math.PI * 0.15, ax: 52, ay: 52 },
        ] as const
        for (let i = 0; i < defs.length; i++) {
            const k = defs[i]
            const jitter = detail * 0.8
            const sx = k.sx + rng() * jitter
            const sy = k.sy + rng() * jitter
            const c1x = k.c1x + (rng() - 0.5) * jitter * 2
            const c1y = k.c1y + (rng() - 0.5) * jitter * 2
            const c2x = k.c2x + (rng() - 0.5) * jitter * 2
            const c2y = k.c2y + (rng() - 0.5) * jitter * 2
            const ex = k.ex + (rng() - 0.5) * jitter
            const ey = k.ey + (rng() - 0.5) * jitter
            const spiral = inwardSpiralPath(ex, ey, 8 + i * 1.5, 1.6, 1.5, k.swirl, i !== 1)
            const d = `M ${sx.toFixed(2)} ${sy.toFixed(2)} C ${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${ex.toFixed(2)} ${ey.toFixed(2)} ${spiral.replace(/^M [^L]+/, "")}`
            const points: Array<{ x: number; y: number; a: number }> = []
            for (let leafIndex = 0; leafIndex < leafCount; leafIndex++) {
                const t = (leafIndex + 1) / (leafCount + 1)
                const omt = 1 - t
                const x = omt * omt * omt * sx + 3 * omt * omt * t * c1x + 3 * omt * t * t * c2x + t * t * t * ex
                const y = omt * omt * omt * sy + 3 * omt * omt * t * c1y + 3 * omt * t * t * c2y + t * t * t * ey
                const tx = 3 * omt * omt * (c1x - sx) + 6 * omt * t * (c2x - c1x) + 3 * t * t * (ex - c2x)
                const ty = 3 * omt * omt * (c1y - sy) + 6 * omt * t * (c2y - c1y) + 3 * t * t * (ey - c2y)
                const a = Math.atan2(ty, tx) + (leafIndex % 2 === 0 ? 1 : -1) * (0.7 + rng() * 0.2)
                points.push({ x, y, a: Number.isFinite(a) ? a : Math.atan2(k.ay - k.sy, k.ax - k.sx) })
            }
            const berries = Array.from({ length: 2 + (i % 2) }, (_, b) => ({ x: ex - 2 - b * 3.4, y: ey - 2 + b * 2.4 }))
            tendrils.push({ d, points, berries })
        }
        return tendrils
    }, [detail])

    return (
        <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", ...props.style }}>
            <svg width="100%" height="100%" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Ornate initial ornament">
                <defs>
                    <radialGradient id={`paper_${id}`} cx="50%" cy="45%" r="68%">
                        <stop offset="0%" stopColor={paperColor} />
                        <stop offset="100%" stopColor={paperColor} stopOpacity={0.9} />
                    </radialGradient>
                    <clipPath id={`clip_${id}`}>
                        <rect x="20" y="20" width="160" height="160" />
                    </clipPath>
                </defs>
                <rect x="0" y="0" width="200" height="200" fill={`url(#paper_${id})`} />
                <rect x="8" y="8" width="184" height="184" fill="none" stroke={inkColor} strokeWidth="2.4" />
                <rect x="14" y="14" width="172" height="172" fill="none" stroke={inkColor} strokeWidth="0.9" />
                {Array.from({ length: 44 }).map((_, i) => {
                    const x = 11 + i * 4
                    return (
                        <g key={`dots_top_${i}`}>
                            <circle cx={x} cy={11} r="0.8" fill={inkColor} />
                            <circle cx={x} cy={189} r="0.8" fill={inkColor} />
                            <circle cx={11} cy={x} r="0.8" fill={inkColor} />
                            <circle cx={189} cy={x} r="0.8" fill={inkColor} />
                        </g>
                    )
                })}
                <g clipPath={`url(#clip_${id})`} fill={inkColor} stroke={inkColor} strokeLinecap="round">
                    {[undefined, "translate(200 0) scale(-1 1)", "translate(0 200) scale(1 -1)", "translate(200 200) scale(-1 -1)"].map((tr, q) => (
                        <g key={`quad_${q}`} transform={tr}>
                            {foliage.map((t, i) => (
                                <g key={`t_${i}`}>
                                    <path d={t.d} fill="none" strokeWidth={1.1 + i * 0.12} opacity={0.82} />
                                    {t.points.map((p, j) => {
                                        const len = 5 + (j % 3)
                                        const wid = 1.7 + (j % 2) * 0.55
                                        const lx = Math.cos(p.a)
                                        const ly = Math.sin(p.a)
                                        const nx = -ly
                                        const ny = lx
                                        const sx = p.x - lx * len * 0.5
                                        const sy = p.y - ly * len * 0.5
                                        const ex = p.x + lx * len * 0.5
                                        const ey = p.y + ly * len * 0.5
                                        const cx1 = p.x + nx * wid
                                        const cy1 = p.y + ny * wid
                                        const cx2 = p.x - nx * wid
                                        const cy2 = p.y - ny * wid
                                        return <path key={`l_${j}`} d={`M ${sx.toFixed(2)} ${sy.toFixed(2)} Q ${cx1.toFixed(2)} ${cy1.toFixed(2)} ${ex.toFixed(2)} ${ey.toFixed(2)} Q ${cx2.toFixed(2)} ${cy2.toFixed(2)} ${sx.toFixed(2)} ${sy.toFixed(2)} Z`} opacity={0.94} />
                                    })}
                                    {t.berries.map((b, j) => <circle key={`b_${j}`} cx={b.x} cy={b.y} r="1.2" />)}
                                </g>
                            ))}
                        </g>
                    ))}
                </g>
                <circle cx="100" cy="100" r="58" fill={paperColor} stroke={inkColor} strokeWidth="0.9" />
                <circle cx="100" cy="100" r="52" fill="none" stroke={inkColor} strokeWidth="0.8" strokeDasharray="1.2 3" opacity="0.66" />
                {[{ x: 25, y: 25 }, { x: 175, y: 25 }, { x: 25, y: 175 }, { x: 175, y: 175 }].map((p, i) => (
                    <g key={`r_${i}`} transform={`translate(${p.x} ${p.y})`}>
                        {Array.from({ length: 8 }).map((__, petal) => {
                            const a = (petal / 8) * Math.PI * 2
                            const x = Math.cos(a) * 3.6
                            const y = Math.sin(a) * 3.6
                            return <ellipse key={`p_${petal}`} cx={x} cy={y} rx="1.25" ry="2.2" transform={`rotate(${(a * 180) / Math.PI} ${x} ${y})`} fill="none" stroke={inkColor} strokeWidth="0.7" />
                        })}
                        <circle r="1.2" fill={inkColor} />
                    </g>
                ))}
                <text
                    x="100"
                    y="106"
                    dominantBaseline="central"
                    textAnchor="middle"
                    fontFamily={fontFamily}
                    fontSize="96"
                    fontWeight={fontWeight}
                    fill={accentColor}
                    stroke={paperColor}
                    strokeWidth="6"
                    paintOrder="stroke fill"
                >
                    {letter}
                </text>
                <text
                    x="100"
                    y="106"
                    dominantBaseline="central"
                    textAnchor="middle"
                    fontFamily={fontFamily}
                    fontSize="96"
                    fontWeight={fontWeight}
                    fill={accentColor}
                    stroke={inkColor}
                    strokeWidth="0.6"
                    paintOrder="stroke fill"
                >
                    {letter}
                </text>
            </svg>
        </div>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 400
 * @framerIntrinsicHeight 500
 */
export function SilkSurface(props: SilkSurfaceProps) {
    const {
        variant = "Wide Fold",
        shadowColor = "#1A1712",
        midColor = "#75532F",
        lightColor = "#F2E6CF",
        highlightColor = "#FFFDF7",
        grain = 0.25,
        angle = 0,
        animate = false,
    } = props
    const id = useId().replace(/:/g, "_")
    const [canAnimate, setCanAnimate] = useState(false)
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const wide = variant !== "Close Crop"

    useEffect(() => {
        if (typeof window === "undefined") return
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        setCanAnimate(!reduce && !isCanvas && animate)
    }, [animate, isCanvas])

    const columns = []
    const rows = []
    const stepX = wide ? 28 : 42
    const stepY = wide ? 34 : 48
    for (let x = 22; x <= 230; x += stepX) columns.push(x)
    for (let y = 26; y <= 596; y += stepY) rows.push(y)

    const marks = useMemo(() => {
        const rng = seeded(wide ? 42 : 77)
        const count = Math.round((wide ? 96 : 64) * (0.55 + Math.max(0, Math.min(1, grain))))
        const list: Array<{ x1: number; y1: number; x2: number; y2: number; op: number }> = []
        for (let i = 0; i < count; i++) {
            const x = 214 + rng() * 268
            const y = 18 + rng() * 584
            const len = 5 + rng() * (wide ? 22 : 12)
            const a = rng() * Math.PI * 2
            list.push({
                x1: x,
                y1: y,
                x2: x + Math.cos(a) * len,
                y2: y + Math.sin(a) * len,
                op: 0.35 + rng() * 0.5,
            })
        }
        return list
    }, [grain, wide])

    const signal = "M 34 512 C 88 456 64 392 126 358 C 188 324 154 246 224 206 C 286 170 248 112 318 78"

    return (
        <div aria-hidden="true" style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", ...props.style }}>
            <svg width="100%" height="100%" viewBox="0 0 500 620" preserveAspectRatio="xMidYMid slice">
                <rect width="500" height="620" fill={shadowColor} />
                <g transform={`rotate(${angle} 250 310)`}>
                    <g stroke={lightColor} strokeWidth="0.7" opacity="0.34">
                        {columns.map((x) => (
                            <line key={`v${x}`} x1={x} y1={12} x2={x} y2={608} />
                        ))}
                        {rows.map((y) => (
                            <line key={`h${y}`} x1={12} y1={y} x2={230} y2={y} />
                        ))}
                    </g>
                    <path d={signal} fill="none" stroke={midColor} strokeWidth="7" strokeLinecap="round" opacity="0.22" />
                    <path
                        d={signal}
                        fill="none"
                        stroke={highlightColor}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeDasharray={canAnimate ? "12 168" : undefined}
                        style={canAnimate ? { animation: `signalRun_${id} 22s linear infinite` } : undefined}
                    />
                    <g stroke={highlightColor} strokeLinecap="round">
                        {marks.map((mark, index) => (
                            <line key={index} x1={mark.x1} y1={mark.y1} x2={mark.x2} y2={mark.y2} strokeWidth="1.35" opacity={mark.op} />
                        ))}
                    </g>
                </g>
                {canAnimate ? <style>{`@keyframes signalRun_${id}{to{stroke-dashoffset:-720}}`}</style> : null}
            </svg>
        </div>
    )
}

export function PixelMascot(props: PixelMascotProps) {
    const { bodyColor = "#d97757", eyeColor = "#191919", anchor = "Frame" } = props
    const id = useId().replace(/:/g, "_")
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const [canWalk, setCanWalk] = useState(false)

    useEffect(() => {
        if (typeof window === "undefined") return
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        setCanWalk(!reduce && !isCanvas)
    }, [isCanvas])

    const sprite = (
            <svg width="100%" height="100%" viewBox="0 0 24 16" preserveAspectRatio="xMidYMid meet" shapeRendering="crispEdges">
                <rect x="0" y="4" width="4" height="4" fill={bodyColor} />
                <rect x="4" y="0" width="16" height="12" fill={bodyColor} />
                <rect x="20" y="4" width="4" height="4" fill={bodyColor} />
                <g style={canWalk ? { animation: `petLook_${id} 1.6s steps(1, end) infinite` } : undefined}>
                    <rect x="6" y="2" width="2" height="2" fill={eyeColor} />
                    <rect x="16" y="2" width="2" height="2" fill={eyeColor} />
                </g>
                <g style={canWalk ? { animation: `petStepA_${id} 0.6s steps(1, end) infinite` } : undefined}>
                    <rect x="4" y="12" width="2" height="4" fill={bodyColor} />
                    <rect x="8" y="12" width="2" height="4" fill={bodyColor} />
                    <rect x="14" y="12" width="2" height="4" fill={bodyColor} />
                    <rect x="18" y="12" width="2" height="4" fill={bodyColor} />
                </g>
                <g style={canWalk ? { animation: `petStepB_${id} 0.6s steps(1, end) infinite` } : { opacity: 0 }}>
                    <rect x="6" y="12" width="2" height="4" fill={bodyColor} />
                    <rect x="9" y="12" width="2" height="4" fill={bodyColor} />
                    <rect x="13" y="12" width="2" height="4" fill={bodyColor} />
                    <rect x="16" y="12" width="2" height="4" fill={bodyColor} />
                </g>
                {canWalk ? (
                    <style>{`@keyframes petStepA_${id}{0%,49%{opacity:1}50%,100%{opacity:0}}@keyframes petStepB_${id}{0%,49%{opacity:0}50%,100%{opacity:1}}@keyframes petLook_${id}{0%,40%{transform:translateX(-1px)}50%,90%{transform:translateX(1px)}100%{transform:translateX(-1px)}}`}</style>
                ) : null}
            </svg>
    )

    if (anchor === "Wordmark") {
        return (
            <div aria-hidden="true" style={{ position: "relative", width: "100%", height: "100%", ...props.style, pointerEvents: "none" }}>
                <div style={{ position: "absolute", left: "27.2%", top: "22%", width: "7.8%", aspectRatio: "24 / 16" }}>{sprite}</div>
            </div>
        )
    }

    return (
        <div aria-hidden="true" style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", ...props.style, pointerEvents: "none" }}>
            {sprite}
        </div>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 160
 * @framerIntrinsicHeight 40
 */
export function ProjectMark(props: ProjectMarkProps) {
    const { mark, color, showWordmark } = props
    const wide = showWordmark
    const vb = wide ? "0 0 160 40" : "0 0 40 40"

    return (
        <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", ...props.style }}>
            <svg width="100%" height="100%" viewBox={vb} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${mark} project mark`}>
                {mark === "HealthOS" ? (
                    <g fill="none" stroke={color} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="20" cy="20" r="14.2" />
                        <path d="M 10 20 H 15 L 17.5 14 L 21 25.5 L 23.5 18 H 30" />
                        {showWordmark ? <text x="42" y="25" fill={color} stroke="none" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="17">HealthOS</text> : null}
                    </g>
                ) : (
                    <g fill="none" stroke={color} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M 8 14 L 20 8 L 32 14 L 20 20 Z" />
                        <path d="M 8 14 V 27 L 20 33 L 20 20" />
                        <path d="M 32 14 V 27 L 20 33" />
                        <path d="M 20 20 L 32 14" />
                        {showWordmark ? <text x="42" y="25" fill={color} stroke="none" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="16.5">Warehouse</text> : null}
                    </g>
                )}
            </svg>
        </div>
    )
}

addPropertyControls(EngravedCloud, {
    motif: { type: ControlType.Enum, options: ["Wash", "Route"], optionTitles: ["Wash", "Route"], defaultValue: "Wash" },
    tone: { type: ControlType.Enum, options: ["Paper", "Ink"], optionTitles: ["Paper", "Ink"], defaultValue: "Paper" },
    opacity: { type: ControlType.Number, defaultValue: 0.85, min: 0, max: 1, step: 0.01 },
    drift: { type: ControlType.Boolean, defaultValue: true },
})

addPropertyControls(OrnateInitial, {
    letter: { type: ControlType.String, defaultValue: "Ă" },
    fontFamily: { type: ControlType.String, defaultValue: "Cormorant Garamond, Georgia, serif" },
    fontWeight: { type: ControlType.Number, defaultValue: 600, min: 300, max: 900, step: 50 },
    inkColor: { type: ControlType.Color, defaultValue: "#202620" },
    paperColor: { type: ControlType.Color, defaultValue: "#F7F3E9" },
    accentColor: { type: ControlType.Color, defaultValue: "#75532F" },
    detail: { type: ControlType.Number, defaultValue: 3, min: 1, max: 3, step: 1 },
})

addPropertyControls(SilkSurface, {
    variant: { type: ControlType.Enum, options: ["Wide Fold", "Close Crop"], optionTitles: ["Wide Fold", "Close Crop"], defaultValue: "Wide Fold" },
    shadowColor: { type: ControlType.Color, defaultValue: "#1A1712" },
    midColor: { type: ControlType.Color, defaultValue: "#75532F" },
    lightColor: { type: ControlType.Color, defaultValue: "#F2E6CF" },
    highlightColor: { type: ControlType.Color, defaultValue: "#FFFDF7" },
    grain: { type: ControlType.Number, defaultValue: 0.25, min: 0, max: 1, step: 0.05 },
    angle: { type: ControlType.Number, defaultValue: 0, min: -45, max: 45, step: 1, unit: "deg" },
    animate: { type: ControlType.Boolean, defaultValue: false },
})

addPropertyControls(PixelMascot, {
    bodyColor: { type: ControlType.Color, defaultValue: "#d97757" },
    eyeColor: { type: ControlType.Color, defaultValue: "#191919" },
    anchor: { type: ControlType.Enum, options: ["Frame", "Wordmark"], optionTitles: ["Frame", "Wordmark"], defaultValue: "Frame" },
})

addPropertyControls(ProjectMark, {
    mark: { type: ControlType.Enum, options: ["HealthOS", "Warehouse"], optionTitles: ["HealthOS", "Warehouse"], defaultValue: "HealthOS" },
    color: { type: ControlType.Color, defaultValue: "#202620" },
    showWordmark: { type: ControlType.Boolean, defaultValue: true },
})

// Real stars: [right ascension (hours), declination (deg), visual magnitude, warm tint]
type Star = [number, number, number, boolean?]
interface Constellation { name: string; stars: Record<string, Star>; lines: Array<[string, string]> }

const CONSTELLATIONS: Constellation[] = [
    {
        name: "Orion",
        stars: {
            betelgeuse: [5.919, 7.407, 0.5, true], rigel: [5.242, -8.202, 0.13], bellatrix: [5.419, 6.35, 1.64], saiph: [5.796, -9.67, 2.06],
            alnitak: [5.679, -1.943, 1.77], alnilam: [5.604, -1.202, 1.69], mintaka: [5.533, -0.299, 2.23], meissa: [5.585, 9.934, 3.39],
            hatysa: [5.59, -5.91, 2.77], pi1: [4.909, 10.151, 4.65], pi2: [4.844, 8.9, 4.35], pi3: [4.83, 6.961, 3.19], pi4: [4.853, 5.605, 3.68],
            pi5: [4.904, 2.44, 3.71], mu: [6.04, 9.648, 4.12], xi: [6.198, 14.209, 4.48], nu: [6.126, 14.768, 4.42], chi1: [5.906, 20.276, 4.39],
        },
        lines: [["bellatrix", "meissa"], ["meissa", "betelgeuse"], ["betelgeuse", "alnitak"], ["bellatrix", "mintaka"], ["mintaka", "alnilam"], ["alnilam", "alnitak"],
            ["alnitak", "saiph"], ["mintaka", "rigel"], ["alnilam", "hatysa"], ["bellatrix", "pi3"], ["pi1", "pi2"], ["pi2", "pi3"], ["pi3", "pi4"], ["pi4", "pi5"],
            ["betelgeuse", "mu"], ["mu", "xi"], ["xi", "nu"], ["nu", "chi1"]],
    },
    {
        name: "Taurus",
        stars: {
            aldebaran: [4.599, 16.509, 0.86, true], elnath: [5.438, 28.608, 1.65], zeta: [5.627, 21.143, 3.0], ain: [4.477, 19.18, 3.53], theta2: [4.478, 15.871, 3.4],
            gamma: [4.33, 15.628, 3.65], delta1: [4.382, 17.543, 3.76], lambda: [4.011, 12.49, 3.47], omicron: [3.414, 9.029, 3.6],
            alcyone: [3.791, 24.105, 2.87], atlas: [3.819, 24.053, 3.62], electra: [3.747, 24.113, 3.7], maia: [3.763, 24.368, 3.87], merope: [3.772, 23.948, 4.18], taygeta: [3.754, 24.467, 4.29],
        },
        lines: [["elnath", "ain"], ["ain", "delta1"], ["delta1", "gamma"], ["zeta", "aldebaran"], ["aldebaran", "theta2"], ["theta2", "gamma"], ["gamma", "lambda"], ["lambda", "omicron"]],
    },
    {
        name: "Gemini",
        stars: {
            castor: [7.577, 31.888, 1.58], pollux: [7.755, 28.026, 1.14, true], alhena: [6.629, 16.399, 1.93], tejat: [6.383, 22.514, 2.87], propus: [6.248, 22.507, 3.3],
            mebsuta: [6.732, 25.131, 3.06], wasat: [7.335, 21.982, 3.53], mekbuda: [7.068, 20.57, 3.79], alzirr: [6.755, 12.896, 3.35], kappa: [7.741, 24.398, 3.57],
            tau: [7.186, 30.245, 4.41], theta: [6.88, 33.961, 3.6], iota: [7.429, 27.798, 3.79], upsilon: [7.598, 26.896, 4.06], lambda: [7.301, 16.54, 3.58],
        },
        lines: [["castor", "tau"], ["tau", "theta"], ["tau", "mebsuta"], ["mebsuta", "tejat"], ["tejat", "propus"], ["tau", "iota"], ["iota", "upsilon"], ["upsilon", "pollux"],
            ["pollux", "kappa"], ["upsilon", "wasat"], ["wasat", "mekbuda"], ["mekbuda", "alhena"], ["wasat", "lambda"], ["lambda", "alzirr"]],
    },
    {
        name: "Canis Major",
        stars: {
            sirius: [6.752, -16.716, -1.46], mirzam: [6.378, -17.956, 1.98], adhara: [6.977, -28.972, 1.5], wezen: [7.14, -26.393, 1.83], aludra: [7.402, -29.303, 2.45],
            muliphein: [7.062, -15.633, 4.1], iota: [6.936, -17.054, 4.37], furud: [6.338, -30.063, 3.02], omicron2: [7.05, -23.833, 3.02], theta: [6.903, -12.039, 4.07],
        },
        lines: [["mirzam", "sirius"], ["sirius", "iota"], ["iota", "muliphein"], ["iota", "theta"], ["sirius", "omicron2"], ["omicron2", "wezen"], ["wezen", "adhara"], ["adhara", "furud"], ["wezen", "aludra"]],
    },
    {
        name: "Canis Minor",
        stars: { procyon: [7.655, 5.225, 0.34], gomeisa: [7.453, 8.289, 2.89] },
        lines: [["procyon", "gomeisa"]],
    },
    {
        name: "Auriga",
        stars: { capella: [5.278, 45.998, 0.08, true], menkalinan: [5.992, 44.947, 1.9], mahasim: [5.995, 37.213, 2.62], hassaleh: [4.95, 33.166, 2.69], almaaz: [5.033, 43.823, 2.99], elnath: [5.438, 28.608, 1.65] },
        lines: [["capella", "menkalinan"], ["menkalinan", "mahasim"], ["mahasim", "elnath"], ["elnath", "hassaleh"], ["hassaleh", "almaaz"], ["almaaz", "capella"]],
    },
    {
        name: "Lepus",
        stars: { arneb: [5.546, -17.822, 2.58], nihal: [5.471, -20.759, 2.81], epsilon: [5.091, -22.371, 3.19], mu: [5.216, -16.205, 3.29], delta: [5.94, -20.879, 3.81], gamma: [5.741, -22.448, 3.6], zeta: [5.783, -14.822, 3.55], eta: [5.94, -14.168, 3.71] },
        lines: [["mu", "arneb"], ["arneb", "zeta"], ["zeta", "eta"], ["arneb", "nihal"], ["nihal", "epsilon"], ["nihal", "gamma"], ["gamma", "delta"], ["delta", "eta"]],
    },
    {
        name: "Leo",
        stars: {
            regulus: [10.139, 11.967, 1.35], denebola: [11.818, 14.572, 2.14], algieba: [10.333, 19.842, 2.08, true], zosma: [11.235, 20.524, 2.56], chertan: [11.237, 15.43, 3.33],
            epsilon: [9.764, 23.774, 2.98], rasalas: [9.879, 26.007, 3.88], adhafera: [10.278, 23.417, 3.43], eta: [10.122, 16.763, 3.48],
        },
        lines: [["epsilon", "rasalas"], ["rasalas", "adhafera"], ["adhafera", "algieba"], ["algieba", "eta"], ["eta", "regulus"], ["algieba", "zosma"], ["zosma", "denebola"], ["denebola", "chertan"], ["chertan", "regulus"]],
    },
    {
        name: "Cancer",
        stars: { tarf: [8.275, 9.186, 3.52, true], asellusAustralis: [8.745, 18.154, 3.94], asellusBorealis: [8.721, 21.469, 4.66], acubens: [8.975, 11.858, 4.26], iota: [8.778, 28.76, 4.02] },
        lines: [["tarf", "asellusAustralis"], ["asellusAustralis", "asellusBorealis"], ["asellusBorealis", "iota"], ["asellusAustralis", "acubens"]],
    },
    {
        name: "Aries",
        stars: { hamal: [2.12, 23.463, 2.0, true], sheratan: [1.911, 20.808, 2.64], mesarthim: [1.892, 19.294, 3.86], bharani: [2.833, 27.26, 3.63] },
        lines: [["bharani", "hamal"], ["hamal", "sheratan"], ["sheratan", "mesarthim"]],
    },
]

const SKY_CENTER: [number, number] = [6.85, 10] // RA hours, Dec degrees

interface SkyPoint { x: number; y: number; mag: number; warm: boolean; phase: number }
interface SkyFigure { name: string; points: SkyPoint[]; lines: Array<[number, number]>; cx: number; cy: number }

// Stereographic projection around SKY_CENTER; east is drawn to the left, as seen looking up.
function projectSky(): SkyFigure[] {
    const rad = Math.PI / 180
    const ra0 = SKY_CENTER[0] * 15 * rad
    const de0 = SKY_CENTER[1] * rad
    const rng = seeded(4242)
    return CONSTELLATIONS.map((c) => {
        const keys = Object.keys(c.stars)
        const points = keys.map((k) => {
            const [ra, dec, mag, warm] = c.stars[k]
            const a = ra * 15 * rad - ra0
            const d = dec * rad
            const k2 = 2 / (1 + Math.sin(de0) * Math.sin(d) + Math.cos(de0) * Math.cos(d) * Math.cos(a))
            return { x: -k2 * Math.cos(d) * Math.sin(a), y: -k2 * (Math.cos(de0) * Math.sin(d) - Math.sin(de0) * Math.cos(d) * Math.cos(a)), mag, warm: Boolean(warm), phase: rng() * Math.PI * 2 }
        })
        const lines = c.lines.map(([a, b]) => [keys.indexOf(a), keys.indexOf(b)] as [number, number])
        const cx = points.reduce((s, p) => s + p.x, 0) / points.length
        const cy = points.reduce((s, p) => s + p.y, 0) / points.length
        return { name: c.name, points, lines, cx, cy }
    })
}

interface ConstellationSkyProps {
    starColor: string
    warmColor: string
    lineColor: string
    labelColor: string
    background: string
    lineOpacity: number
    showLabels: boolean
    fieldStars: number
    centerOn: string
    centerSize: number
    ringScale: number
    drift: boolean
    milkyWay: boolean
    meteors: boolean
    cursorLinks: boolean
    cursorDist: number
    cursorColor: string
    cursorWidth: number
    cursorOpacity: number
    activeColor: string
    pull: number
    style?: CSSProperties
}

/** Stipples a band of star dust across the sky, with a darker rift along its middle. */
function paintGalaxy(target: HTMLCanvasElement, w: number, h: number, dpr: number, color: string, warm: string): void {
    target.width = Math.max(1, Math.round(w * dpr))
    target.height = Math.max(1, Math.round(h * dpr))
    const ctx = target.getContext("2d")
    if (!ctx) return
    ctx.scale(dpr, dpr)
    const rng = seeded(1917)
    const bell = () => (rng() + rng() + rng() + rng() - 2) / 2
    const spread = Math.min(h * 0.34, 260)
    const middle = (u: number) => h * (0.86 - u * 0.74) + Math.sin(u * 7) * h * 0.035
    for (let i = 0; i < 26; i++) {
        const u = (i + 0.5) / 26
        const r = spread * (0.75 + rng() * 0.5)
        const glow = ctx.createRadialGradient(u * w, middle(u), 0, u * w, middle(u), r)
        glow.addColorStop(0, i % 3 ? color : warm)
        glow.addColorStop(1, "transparent")
        ctx.globalAlpha = 0.016
        ctx.fillStyle = glow
        ctx.fillRect(u * w - r, middle(u) - r, r * 2, r * 2)
    }
    const count = Math.round(Math.min(5200, (w * h) / 230))
    for (let i = 0; i < count; i++) {
        const u = rng() * 1.1 - 0.05
        const v = bell()
        const rift = Math.abs(v - 0.05 - Math.sin(u * 15) * 0.06)
        if (rift < 0.06 && rng() < 0.75) continue
        ctx.globalAlpha = (0.1 + rng() * 0.4) * (1 - Math.abs(v) * 0.7)
        ctx.fillStyle = rng() < 0.18 ? warm : color
        const r = rng() < 0.03 ? 1 : 0.3 + rng() * 0.38
        ctx.beginPath()
        ctx.arc(u * w, middle(u) + v * spread * 1.25, r, 0, Math.PI * 2)
        ctx.fill()
    }
}

interface PlacedFigure { name: string; points: Array<SkyPoint & { px: number; py: number }>; lines: Array<[number, number]> }

/**
 * Lays the figures out in pixels around the screen centre. The chosen figure is drawn large in the middle;
 * the others keep their true shapes, shrink, and sit around it in the direction they lie on the real sky.
 */
function layoutSky(figures: SkyFigure[], w: number, h: number, centerOn: string, centerSize: number, ringScale: number): PlacedFigure[] {
    const rot = (x: number, y: number): [number, number] => [x, y]
    const shapes = figures.map((f) => {
        const rel = f.points.map((p) => rot(p.x - f.cx, p.y - f.cy))
        const xs = rel.map(([x]) => x), ys = rel.map(([, y]) => y)
        return { f, rel, c: rot(f.cx, f.cy), bw: Math.max(...xs) - Math.min(...xs), bh: Math.max(...ys) - Math.min(...ys), ox: (Math.max(...xs) + Math.min(...xs)) / 2, oy: (Math.max(...ys) + Math.min(...ys)) / 2 }
    })
    const hub = shapes.find((s) => s.f.name === centerOn) ?? shapes[0]
    // Narrow portrait screens give the centre figure more of the width.
    const sHub = Math.min(((w < h ? Math.max(centerSize, 0.75) : centerSize) * w) / hub.bw, (centerSize * h) / hub.bh)
    const hubDim = Math.max(hub.bw, hub.bh) * sHub
    const pad = 28
    const label = 12 // extra room under each box for the constellation name

    // Boxes in pixels, relative to the screen centre: [x, y, halfW, halfH, scale].
    const boxes = shapes.map((s) => {
        if (s === hub) return { x: s.ox * sHub, y: s.oy * sHub + label, hw: (s.bw * sHub) / 2, hh: (s.bh * sHub) / 2 + label, scale: sHub }
        const scale = Math.min(sHub * ringScale, (hubDim * 0.8) / Math.max(s.bw, s.bh))
        const hw = (s.bw * scale) / 2, hh = (s.bh * scale) / 2 + label
        let dx = s.c[0] - hub.c[0], dy = s.c[1] - hub.c[1]
        const len = Math.hypot(dx, dy) || 1
        dx /= len
        dy /= len
        const t = 0.82 / Math.hypot(dx / (w / 2), dy / (h / 2))
        return { x: dx * t, y: dy * t, hw, hh, scale }
    })

    // Push overlapping figures apart; the centre figure stays put.
    const hubIndex = shapes.indexOf(hub)
    const clamp = (b: (typeof boxes)[number]) => {
        // Surrounding figures may be cut by the edge, but at least half of each stays in frame.
        b.x = Math.max(-w / 2, Math.min(w / 2, b.x))
        b.y = Math.max(-h / 2, Math.min(h / 2, b.y))
    }
    for (let pass = 0; pass < 120; pass++) {
        let moved = false
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i], b = boxes[j]
            const px = a.hw + b.hw + pad - Math.abs(a.x - b.x)
            const py = a.hh + b.hh + pad - Math.abs(a.y - b.y)
            if (px <= 0 || py <= 0) continue
            moved = true
            // Prefer the axis with more room; if the edge blocks that push, slide along the other axis instead.
            const share = i === hubIndex || j === hubIndex ? 1 : 0.5
            const alongX = px * h < py * w
            const side = { x: a.x >= b.x ? 1 : -1, y: a.y >= b.y ? 1 : -1 }
            for (const [box, dir, idx] of [[a, 1, i], [b, -1, j]] as const) {
                if (idx === hubIndex) continue
                const k = alongX ? "x" : "y", k2 = alongX ? "y" : "x"
                const push = (alongX ? px : py) * share
                const before = box[k]
                box[k] += push * side[k] * dir
                clamp(box)
                if (Math.abs(box[k] - before) < push * 0.5) {
                    box[k2] += (alongX ? py : px) * share * side[k2] * dir
                    clamp(box)
                }
            }
        }
        if (!moved) break
    }

    return shapes.map((s, i) => {
        const b = boxes[i]
        const cx = i === hubIndex ? 0 : b.x - s.ox * b.scale
        const cy = i === hubIndex ? 0 : b.y - label - s.oy * b.scale
        return { name: s.f.name, lines: s.f.lines, points: s.f.points.map((p, j) => ({ ...p, px: cx + s.rel[j][0] * b.scale, py: cy + s.rel[j][1] * b.scale })) }
    })
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 700
 */
export function ConstellationSky(props: ConstellationSkyProps) {
    const {
        starColor = "#F7F3E9", warmColor = "#E8B98A", lineColor = "#F7F3E9", labelColor = "#D9B98A", background = "#202620", lineOpacity = 0.32, showLabels = true,
        fieldStars = 260, centerOn = "Gemini", centerSize = 0.5, ringScale = 0.6, drift = true, milkyWay = true, meteors = true,
        cursorLinks = true, cursorDist = 230, cursorColor = "#D9B98A", cursorWidth = 1.4, cursorOpacity = 0.85, activeColor = "#F2E2C2", pull = 14,
    } = props
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const figures = useMemo(projectSky, [])
    const field = useMemo(() => {
        const rng = seeded(97)
        return Array.from({ length: Math.max(0, Math.round(fieldStars)) }, () => ({ x: rng(), y: rng(), r: 0.35 + rng() * 0.55, a: 0.12 + rng() * 0.3, phase: rng() * Math.PI * 2 }))
    }, [fieldStars])
    const renderTarget = RenderTarget.current()
    const isStatic = renderTarget === RenderTarget.canvas || renderTarget === RenderTarget.thumbnail || renderTarget === RenderTarget.export

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas || typeof window === "undefined") return
        const ctx = canvas.getContext("2d")
        if (!ctx) return
        const moving = drift && !isStatic && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        let w = 0, h = 0, raf = 0
        let placed: PlacedFigure[] = []
        // The galaxy never changes, so it is painted once per size and then copied.
        const galaxy = document.createElement("canvas")
        const meteor = { start: 0, life: 0, x: 0, y: 0, dx: 0, dy: 0, next: 0 }
        const chance = seeded(311)
        const pointer = { x: -1e4, y: -1e4 }
        const focus = figures.map(() => 0)
        // Eased cursor pull per star: constellation stars first, then field stars.
        const starCount = figures.reduce((n, f) => n + f.points.length, 0)
        const offX = new Float32Array(starCount + field.length)
        const offY = new Float32Array(starCount + field.length)
        const heat = new Float32Array(starCount + field.length)

        const resize = () => {
            const rect = canvas.getBoundingClientRect()
            const dpr = Math.min(2, window.devicePixelRatio || 1)
            w = rect.width
            h = rect.height
            canvas.width = Math.max(1, Math.round(w * dpr))
            canvas.height = Math.max(1, Math.round(h * dpr))
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            placed = layoutSky(figures, w, h, centerOn, Math.min(0.8, Math.max(0.2, centerSize)), Math.max(0.1, ringScale))
            if (milkyWay) paintGalaxy(galaxy, w, h, dpr, starColor, warmColor)
        }

        // One streak at a time, every few seconds, always falling to the lower left.
        const drawMeteor = (t: number) => {
            if (!meteor.next) meteor.next = t + 1.5
            if (t > meteor.next) {
                const angle = Math.PI * (0.78 + chance() * 0.1)
                const speed = Math.max(w, 700) * (0.5 + chance() * 0.25)
                Object.assign(meteor, { start: t, life: 0.9 + chance() * 0.6, x: w * (0.35 + chance() * 0.65), y: h * chance() * 0.4, dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed })
                meteor.next = t + meteor.life + 3 + chance() * 5
            }
            const age = (t - meteor.start) / meteor.life
            if (!meteor.life || age >= 1) return
            const travel = (t - meteor.start) * (1.15 - age * 0.3)
            const x = meteor.x + meteor.dx * travel, y = meteor.y + meteor.dy * travel
            const tail = 0.24 * Math.min(1, age * 4)
            const trail = ctx.createLinearGradient(x, y, x - meteor.dx * tail, y - meteor.dy * tail)
            trail.addColorStop(0, activeColor)
            trail.addColorStop(1, "transparent")
            ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, age * 1.1)) * 0.9
            ctx.strokeStyle = trail
            ctx.lineWidth = 1.6
            ctx.beginPath()
            ctx.moveTo(x, y)
            ctx.lineTo(x - meteor.dx * tail, y - meteor.dy * tail)
            ctx.stroke()
            ctx.fillStyle = activeColor
            ctx.beginPath()
            ctx.arc(x, y, 1.9, 0, Math.PI * 2)
            ctx.fill()
        }

        // Moves star k toward the pointer and returns its position plus how close it is (0–1).
        const attract = (k: number, x: number, y: number): [number, number, number] => {
            const d = Math.hypot(pointer.x - x, pointer.y - y)
            const near = cursorLinks && d < cursorDist ? 1 - d / cursorDist : 0
            const tx = near ? ((pointer.x - x) / (d || 1)) * pull * near : 0
            const ty = near ? ((pointer.y - y) / (d || 1)) * pull * near : 0
            offX[k] += (tx - offX[k]) * 0.12
            offY[k] += (ty - offY[k]) * 0.12
            heat[k] += (near - heat[k]) * 0.15
            return [x + offX[k], y + offY[k], heat[k]]
        }

        const draw = (time: number) => {
            const t = time / 1000
            ctx.clearRect(0, 0, w, h)
            const angle = moving ? Math.sin((t / 140) * Math.PI * 2) * 0.03 : 0
            const cos = Math.cos(angle), sin = Math.sin(angle)
            const ox = w / 2 + (moving ? Math.sin((t / 90) * Math.PI * 2) * 10 : 0)
            const oy = h / 2 + (moving ? Math.cos((t / 110) * Math.PI * 2) * 6 : 0)

            const links: Array<[number, number, number]> = []
            const sway = moving ? Math.sin((t / 90) * Math.PI * 2) * 4 : 0
            if (milkyWay && galaxy.width) {
                ctx.globalAlpha = 1
                ctx.drawImage(galaxy, sway * 2, 0, w, h)
            }
            field.forEach((s, j) => {
                const [x, y, near] = attract(starCount + j, s.x * w + sway, s.y * h)
                if (near > 0.01) links.push([x, y, near])
                ctx.globalAlpha = Math.min(1, s.a * (moving ? 0.75 + 0.25 * Math.sin(t * 0.9 + s.phase) : 1) + near * 0.5)
                ctx.fillStyle = near > 0.05 ? activeColor : starColor
                ctx.beginPath()
                ctx.arc(x, y, s.r + near * 1.2, 0, Math.PI * 2)
                ctx.fill()
            })

            let k = 0
            placed.forEach((f, i) => {
                const pts = f.points.map((p) => attract(k++, ox + p.px * cos - p.py * sin, oy + p.px * sin + p.py * cos))
                const cx = pts.reduce((s, [x]) => s + x, 0) / pts.length
                const cy = pts.reduce((s, [, y]) => s + y, 0) / pts.length
                const reach = Math.max(...pts.map(([x, y]) => Math.hypot(x - cx, y - cy))) + 40
                focus[i] += ((Math.hypot(pointer.x - cx, pointer.y - cy) < reach ? 1 : 0) - focus[i]) * 0.08

                ctx.strokeStyle = lineColor
                ctx.lineWidth = 0.8 + focus[i] * 0.4
                ctx.globalAlpha = Math.min(1, lineOpacity * (moving ? 0.85 + 0.15 * Math.sin(t * 0.4 + i) : 1) + focus[i] * 0.4)
                ctx.beginPath()
                for (const [a, b] of f.lines) {
                    const [ax, ay] = pts[a], [bx, by] = pts[b]
                    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1
                    const gap = Math.min(6, len * 0.2)
                    ctx.moveTo(ax + (dx / len) * gap, ay + (dy / len) * gap)
                    ctx.lineTo(bx - (dx / len) * gap, by - (dy / len) * gap)
                }
                ctx.stroke()

                f.points.forEach((p, j) => {
                    const [x, y, near] = pts[j]
                    if (near > 0.01) links.push([x, y, near])
                    const r = Math.max(0.7, (4.6 - p.mag) * 0.62) + near * 1.6
                    const tw = moving ? 1 + 0.18 * Math.sin(t * (1.4 + p.mag * 0.25) + p.phase) : 1
                    const color = near > 0.05 ? activeColor : p.warm ? warmColor : starColor
                    if (p.mag < 2 || near > 0.05) {
                        const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 5)
                        halo.addColorStop(0, color)
                        halo.addColorStop(1, "transparent")
                        ctx.globalAlpha = Math.min(0.6, (p.mag < 2 ? 0.22 : 0) + near * 0.35) * tw
                        ctx.fillStyle = halo
                        ctx.beginPath()
                        ctx.arc(x, y, r * 5, 0, Math.PI * 2)
                        ctx.fill()
                    }
                    ctx.globalAlpha = Math.min(1, (0.55 + (4.6 - p.mag) * 0.1) * tw + near * 0.4)
                    ctx.fillStyle = color
                    ctx.beginPath()
                    ctx.arc(x, y, r * tw, 0, Math.PI * 2)
                    ctx.fill()
                })

                if (showLabels) {
                    ctx.globalAlpha = 0.3 + focus[i] * 0.55
                    ctx.fillStyle = labelColor
                    ctx.font = "500 10px Cinzel, Georgia, serif"
                    ctx.textAlign = "center"
                    const lowest = Math.max(...pts.map(([, y]) => y))
                    ctx.fillText(f.name.toUpperCase().split("").join(" "), cx, Math.min(h - 12, lowest + 22))
                }
            })

            // Threads from the pointer to the nearest stars it is pulling.
            if (links.length) {
                links.sort((a, b) => b[2] - a[2])
                ctx.strokeStyle = cursorColor
                ctx.lineWidth = cursorWidth
                for (const [x, y, near] of links.slice(0, 8)) {
                    ctx.globalAlpha = cursorOpacity * near
                    ctx.beginPath()
                    ctx.moveTo(pointer.x, pointer.y)
                    ctx.lineTo(x, y)
                    ctx.stroke()
                }
            }
            if (moving && meteors) drawMeteor(t)
            ctx.globalAlpha = 1
        }

        const loop = (time: number) => {
            draw(time)
            raf = requestAnimationFrame(loop)
        }

        resize()
        draw(0)
        const ro = new ResizeObserver(() => { resize(); if (!moving) draw(0) })
        ro.observe(canvas)
        // Off screen the loop stops completely instead of idling.
        const io = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(raf)
            if (entry.isIntersecting && !isStatic) raf = requestAnimationFrame(loop)
        })
        io.observe(canvas)
        const onMove = (e: PointerEvent) => {
            const rect = canvas.getBoundingClientRect()
            pointer.x = e.clientX - rect.left
            pointer.y = e.clientY - rect.top
        }
        const onLeave = () => { pointer.x = -1e4; pointer.y = -1e4 }
        if (!isStatic) {
            window.addEventListener("pointermove", onMove, { passive: true })
            document.documentElement.addEventListener("pointerleave", onLeave)
        }
        return () => {
            cancelAnimationFrame(raf)
            ro.disconnect()
            io.disconnect()
            window.removeEventListener("pointermove", onMove)
            document.documentElement.removeEventListener("pointerleave", onLeave)
        }
    }, [figures, field, centerOn, centerSize, ringScale, starColor, warmColor, lineColor, labelColor, lineOpacity, showLabels, drift, milkyWay, meteors, isStatic, cursorLinks, cursorDist, cursorColor, cursorWidth, cursorOpacity, activeColor, pull])

    return (
        <div aria-hidden="true" style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background, pointerEvents: "none", ...props.style }}>
            <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
        </div>
    )
}

addPropertyControls(ConstellationSky, {
    background: { type: ControlType.Color, defaultValue: "#202620" },
    starColor: { type: ControlType.Color, defaultValue: "#F7F3E9" },
    warmColor: { type: ControlType.Color, defaultValue: "#E8B98A", title: "Warm Stars" },
    lineColor: { type: ControlType.Color, defaultValue: "#F7F3E9" },
    labelColor: { type: ControlType.Color, defaultValue: "#D9B98A" },
    lineOpacity: { type: ControlType.Number, defaultValue: 0.32, min: 0, max: 1, step: 0.01 },
    showLabels: { type: ControlType.Boolean, defaultValue: true },
    fieldStars: { type: ControlType.Number, defaultValue: 260, min: 0, max: 800, step: 10 },
    centerOn: { type: ControlType.Enum, options: CONSTELLATIONS.map((c) => c.name), defaultValue: "Gemini", title: "Center" },
    centerSize: { type: ControlType.Number, defaultValue: 0.5, min: 0.2, max: 0.8, step: 0.05, title: "Center Size" },
    ringScale: { type: ControlType.Number, defaultValue: 0.6, min: 0.1, max: 1, step: 0.02, title: "Others Size" },
    drift: { type: ControlType.Boolean, defaultValue: true },
    milkyWay: { type: ControlType.Boolean, defaultValue: true, title: "Milky Way" },
    meteors: { type: ControlType.Boolean, defaultValue: true },
    cursorLinks: { type: ControlType.Boolean, defaultValue: true, title: "Cursor Links" },
    cursorDist: { type: ControlType.Number, defaultValue: 230, min: 40, max: 500, step: 10, title: "Cursor Reach" },
    cursorColor: { type: ControlType.Color, defaultValue: "#D9B98A", title: "Cursor Line" },
    cursorWidth: { type: ControlType.Number, defaultValue: 1.4, min: 0.5, max: 4, step: 0.1, title: "Cursor Width" },
    cursorOpacity: { type: ControlType.Number, defaultValue: 0.85, min: 0, max: 1, step: 0.05, title: "Cursor Opacity" },
    activeColor: { type: ControlType.Color, defaultValue: "#F2E2C2", title: "Active Star" },
    pull: { type: ControlType.Number, defaultValue: 14, min: 0, max: 60, step: 1, unit: "px", title: "Pull" },
})
