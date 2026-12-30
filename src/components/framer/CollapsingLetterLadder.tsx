import {
    useEffect,
    useId,
    useRef,
    useState,
    type CSSProperties,
    type PointerEvent,
} from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

type RevealKind = "none" | "code" | "plan" | "pet"

interface Reveal {
    kind: RevealKind
    lines: string
    note: string
}

interface Props {
    words: string[]
    accentIndex: number
    color: string
    accentColor: string
    fontSize: string
    spreadEm: number
    stagger: number
    start: number
    end: number
    showSelection: boolean
    cursorLabel: string
    selectionColor: string
    dwellMs: number
    reveals: Reveal[]
    font: CSSProperties
    labelFont: CSSProperties
    monoFont: CSSProperties
    style?: CSSProperties
}

interface Rect {
    x: number
    y: number
    w: number
    h: number
}

interface Hover {
    row: number
    box: Rect
    pointer: { x: number; y: number } | null
    stage: "frame" | "reveal"
    letters: Rect[]
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
const titleCase = (w: string) =>
    w.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase())

const parseLines = (text: string) =>
    text.split("\n").map((line) =>
        line
            .split("*")
            .map((t, i) => ({ text: t, accent: i % 2 === 1 }))
            .filter((s) => s.text)
    )
const lineLength = (line: { text: string }[]) =>
    line.reduce((n, s) => n + s.text.length, 0)

function ClaudePet({ walk }: { walk: boolean }) {
    const id = useId().replace(/:/g, "_")
    return (
        <span
            aria-hidden="true"
            style={{
                width: "1.2em",
                height: "0.8em",
                display: "inline-block",
                pointerEvents: "none",
                flex: "0 0 auto",
            }}
        >
            <svg
                width="100%"
                height="100%"
                viewBox="0 0 24 16"
                preserveAspectRatio="xMidYMid meet"
                shapeRendering="crispEdges"
            >
                <rect x="0" y="4" width="4" height="4" fill="#d97757" />
                <rect x="4" y="0" width="16" height="12" fill="#d97757" />
                <rect x="20" y="4" width="4" height="4" fill="#d97757" />
                <g
                    style={
                        walk
                            ? {
                                  animation: `petLook_${id} 1.6s steps(1, end) infinite`,
                              }
                            : undefined
                    }
                >
                    <rect x="6" y="2" width="2" height="2" fill="#191919" />
                    <rect x="16" y="2" width="2" height="2" fill="#191919" />
                </g>
                <g
                    style={
                        walk
                            ? {
                                  animation: `petStepA_${id} 0.6s steps(1, end) infinite`,
                              }
                            : undefined
                    }
                >
                    <rect x="4" y="12" width="2" height="4" fill="#d97757" />
                    <rect x="8" y="12" width="2" height="4" fill="#d97757" />
                    <rect x="14" y="12" width="2" height="4" fill="#d97757" />
                    <rect x="18" y="12" width="2" height="4" fill="#d97757" />
                </g>
                <g
                    style={
                        walk
                            ? {
                                  animation: `petStepB_${id} 0.6s steps(1, end) infinite`,
                              }
                            : { opacity: 0 }
                    }
                >
                    <rect x="6" y="12" width="2" height="4" fill="#d97757" />
                    <rect x="9" y="12" width="2" height="4" fill="#d97757" />
                    <rect x="13" y="12" width="2" height="4" fill="#d97757" />
                    <rect x="16" y="12" width="2" height="4" fill="#d97757" />
                </g>
                {walk ? (
                    <style>{`@keyframes petStepA_${id}{0%,49%{opacity:1}50%,100%{opacity:0}}@keyframes petStepB_${id}{0%,49%{opacity:0}50%,100%{opacity:1}}@keyframes petLook_${id}{0%,40%{transform:translateX(-1px)}50%,90%{transform:translateX(1px)}100%{transform:translateX(-1px)}}`}</style>
                ) : null}
            </svg>
        </span>
    )
}

function TypedLines({
    text,
    animate,
    color,
    accentColor,
    numbered,
    style,
}: {
    text: string
    animate: boolean
    color: string
    accentColor: string
    numbered: boolean
    style: CSSProperties
}) {
    const lines = parseLines(text)
    const total = lines.reduce((n, l) => n + lineLength(l) + 1, 0)
    const [typed, setTyped] = useState(animate ? 0 : total)

    useEffect(() => {
        if (!animate) {
            setTyped(total)
            return
        }
        setTyped(0)
        let n = 0
        const timer = setInterval(() => {
            n += 1
            setTyped(n)
            if (n >= total) clearInterval(timer)
        }, 16)
        return () => clearInterval(timer)
    }, [text, animate, total])

    let budget = typed
    let caretPlaced = false
    return (
        <div
            style={{
                display: "grid",
                gap: "0.35em",
                whiteSpace: "pre",
                color,
                ...style,
            }}
        >
            {lines.map((line, li) => {
                const len = lineLength(line)
                let left = Math.max(0, budget)
                budget -= len + 1
                const showCaret =
                    !caretPlaced && (left <= len || li === lines.length - 1)
                if (showCaret) caretPlaced = true
                return (
                    <div key={li} style={{ display: "flex", gap: "1.4em" }}>
                        {numbered ? (
                            <span
                                style={{
                                    opacity: 0.38,
                                    minWidth: "1ch",
                                    textAlign: "right",
                                }}
                            >
                                {li + 1}
                            </span>
                        ) : null}
                        <span>
                            {line.map((seg, si) => {
                                const shown = seg.text.slice(
                                    0,
                                    Math.max(0, left)
                                )
                                left -= seg.text.length
                                return shown ? (
                                    <span
                                        key={si}
                                        style={
                                            seg.accent
                                                ? { color: accentColor }
                                                : undefined
                                        }
                                    >
                                        {shown}
                                    </span>
                                ) : null
                            })}
                            {showCaret ? (
                                <span
                                    data-caret="true"
                                    style={{
                                        display: "inline-block",
                                        width: "0.55em",
                                        height: "1.05em",
                                        marginLeft: 1,
                                        verticalAlign: "-0.15em",
                                        background: color,
                                        opacity: 0.85,
                                    }}
                                />
                            ) : null}
                        </span>
                    </div>
                )
            })}
        </div>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function CollapsingLetterLadder(props: Props) {
    const {
        words,
        accentIndex,
        color,
        accentColor,
        fontSize,
        spreadEm,
        stagger,
        start,
        end,
        selectionColor,
        dwellMs,
    } = props
    const reveals = props.reveals ?? []
    const rootRef = useRef<HTMLDivElement>(null)
    const rowRefs = useRef<(HTMLSpanElement | null)[]>([])
    const dwellTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const [hover, setHover] = useState<Hover | null>(null)
    const [finePointer, setFinePointer] = useState(false)
    const [canWalk, setCanWalk] = useState(false)

    useEffect(() => {
        if (isCanvas) return
        setFinePointer(
            window.matchMedia("(hover: hover) and (pointer: fine)").matches
        )
        const reduce = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
        setCanWalk(!reduce)
        const rows = rowRefs.current.filter(Boolean) as HTMLSpanElement[]
        const apply = (row: HTMLSpanElement, progress: number) => {
            const letters = Array.from(
                row.querySelectorAll("[data-letter]")
            ) as HTMLElement[]
            const center = (letters.length - 1) / 2
            const maxDist = Math.max(1, center)
            letters.forEach((letter, i) => {
                const delay = (Math.abs(i - center) / maxDist) * stagger
                const local = easeOutCubic(
                    Math.min(1, Math.max(0, (progress - delay) / (1 - stagger)))
                )
                letter.style.transform = `translate3d(${(i - center) * spreadEm * (1 - local)}em,0,0)`
            })
            const pet = row.querySelector("[data-pet]") as HTMLElement | null
            const last = letters[letters.length - 1]
            if (pet && last) pet.style.transform = last.style.transform
        }
        if (reduce) {
            rows.forEach((r) => apply(r, 1))
            return
        }
        let frame = 0
        const update = () => {
            frame = 0
            const vh = window.innerHeight
            rows.forEach((row) => {
                const top = row.getBoundingClientRect().top
                apply(
                    row,
                    Math.min(
                        1,
                        Math.max(0, (start * vh - top) / ((start - end) * vh))
                    )
                )
            })
        }
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(update)
        }
        schedule()
        window.addEventListener("scroll", schedule, { passive: true })
        window.addEventListener("resize", schedule)
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener("scroll", schedule)
            window.removeEventListener("resize", schedule)
        }
    }, [words, spreadEm, stagger, start, end, isCanvas])

    useEffect(
        () => () => {
            if (dwellTimer.current) clearTimeout(dwellTimer.current)
        },
        []
    )

    const measure = (row: number) => {
        const root = rootRef.current
        const el = rowRefs.current[row]
        if (!root || !el) return null
        const r = root.getBoundingClientRect()
        const rel = (b: DOMRect): Rect => ({
            x: b.left - r.left,
            y: b.top - r.top,
            w: b.width,
            h: b.height,
        })
        const letters = Array.from(el.querySelectorAll("[data-letter]")).map(
            (l) => rel(l.getBoundingClientRect())
        )
        return { origin: r, box: rel(el.getBoundingClientRect()), letters }
    }

    const reveal = (row: number) => {
        const m = measure(row)
        setHover((h) =>
            h && h.row === row && m
                ? { ...h, box: m.box, letters: m.letters, stage: "reveal" }
                : h
        )
    }

    const clear = () => {
        if (dwellTimer.current) clearTimeout(dwellTimer.current)
        setHover(null)
    }

    const onMove = (row: number) => (e: PointerEvent<HTMLSpanElement>) => {
        if (!finePointer) return
        const m = measure(row)
        if (!m) return
        const pointer = {
            x: e.clientX - m.origin.left,
            y: e.clientY - m.origin.top,
        }
        if (hover?.row !== row) {
            if (dwellTimer.current) clearTimeout(dwellTimer.current)
            if ((reveals[row]?.kind ?? "none") !== "none")
                dwellTimer.current = setTimeout(() => reveal(row), dwellMs)
        }
        setHover((h) =>
            h && h.row === row
                ? { ...h, box: m.box, letters: m.letters, pointer }
                : {
                      row,
                      box: m.box,
                      letters: m.letters,
                      pointer,
                      stage: "frame",
                  }
        )
    }

    const onTap = (row: number) => () => {
        if (finePointer || (reveals[row]?.kind ?? "none") === "none") return
        if (hover?.row === row) {
            clear()
            return
        }
        const m = measure(row)
        if (m)
            setHover({
                row,
                box: m.box,
                letters: m.letters,
                pointer: null,
                stage: "reveal",
            })
    }

    const active =
        hover && hover.stage === "reveal" ? reveals[hover.row] : undefined
    const activeKind: RevealKind = active?.kind ?? "none"
    const showFrame =
        !!hover &&
        finePointer &&
        props.showSelection &&
        (hover.stage === "frame" || activeKind === "plan")
    const mono: CSSProperties = {
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        ...props.monoFont,
        textTransform: "none",
        letterSpacing: 0,
        lineHeight: 1.25,
    }
    const tag: CSSProperties = {
        position: "absolute",
        padding: "1px 4px",
        borderRadius: 2,
        background: selectionColor,
        color: "#FFFFFF",
        fontSize: 10,
        lineHeight: "14px",
        whiteSpace: "nowrap",
        ...props.labelFont,
    }
    const handle = (pos: CSSProperties): CSSProperties => ({
        position: "absolute",
        width: 8,
        height: 8,
        background: "#FFFFFF",
        border: `1px solid ${selectionColor}`,
        ...pos,
    })

    const codeFontSize = (text: string, box: Rect) => {
        const longest = Math.max(
            1,
            ...parseLines(text).map((l) => lineLength(l) + 4)
        )
        return Math.max(8, Math.min(13, (box.w * 0.96) / (longest * 0.62)))
    }

    return (
        <div
            ref={rootRef}
            onPointerLeave={() => {
                if (finePointer) clear()
            }}
            style={{
                position: "relative",
                width: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                overflowX: "clip",
                lineHeight: 0.92,
                letterSpacing: "-0.4px",
                textTransform: "uppercase",
                ...props.font,
                fontSize,
                ...props.style,
            }}
        >
            {words.map((word, row) => {
                const isActive = hover?.row === row && hover.stage === "reveal"
                const kind = isActive ? activeKind : "none"
                return (
                    <span
                        key={row}
                        ref={(el) => {
                            rowRefs.current[row] = el
                        }}
                        onPointerMove={onMove(row)}
                        onClick={onTap(row)}
                        style={{
                            display: "inline-flex",
                            alignItems: "flex-end",
                            gap: "0.2em",
                            whiteSpace: "nowrap",
                            color: row === accentIndex ? accentColor : color,
                        }}
                    >
                        <span style={{ position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", border: 0 }}>{word}</span>
                        <span
                            style={{
                                display: "inline-flex",
                                gap: "0.2em",
                                opacity: kind === "code" ? 0 : 1,
                                transition: "opacity 180ms ease",
                            }}
                        >
                            {Array.from(word.replace(/\s+/g, " ")).map(
                                (ch, i) => (
                                    <span
                                        key={i}
                                        data-letter="true"
                                        aria-hidden="true"
                                        style={{
                                            display: "inline-block",
                                            willChange: "transform",
                                        }}
                                    >
                                        {ch === " " ? "\u00A0" : ch}
                                    </span>
                                )
                            )}
                        </span>
                        {word.replace(/\s+/g, "").toLowerCase() === "aiops" ? (
                            <span
                                data-pet="true"
                                style={{
                                    display: "inline-block",
                                    flex: "0 0 auto",
                                }}
                            >
                                <span
                                    style={{
                                        display: "inline-block",
                                        animation:
                                            kind === "pet" && canWalk
                                                ? "ladderPetPatrol 3.6s ease-in-out infinite"
                                                : undefined,
                                    }}
                                >
                                    <ClaudePet walk={canWalk} />
                                </span>
                            </span>
                        ) : null}
                    </span>
                )
            })}
            <style>{`@keyframes ladderPetPatrol{0%{transform:translateX(0)}45%{transform:translateX(1.1em)}55%{transform:translateX(1.1em)}100%{transform:translateX(0)}}@keyframes ladderCaret{0%,49%{opacity:.85}50%,100%{opacity:0}}[data-caret]{animation:ladderCaret 1s steps(1,end) infinite}`}</style>
            {hover && (
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        inset: 0,
                        pointerEvents: "none",
                        lineHeight: 1,
                        textTransform: "none",
                        letterSpacing: 0,
                    }}
                >
                    <div
                        style={{
                            position: "absolute",
                            left: hover.box.x,
                            top: hover.box.y,
                            width: hover.box.w,
                            height: hover.box.h,
                            border: `2px solid ${selectionColor}`,
                            boxSizing: "border-box",
                            opacity: showFrame ? 1 : 0,
                            transition: "opacity 200ms ease",
                        }}
                    >
                        <span style={handle({ left: -5, top: -5 })} />
                        <span style={handle({ right: -5, top: -5 })} />
                        <span style={handle({ left: -5, bottom: -5 })} />
                        <span style={handle({ right: -5, bottom: -5 })} />
                        <span
                            style={{
                                ...tag,
                                left: -2,
                                bottom: "100%",
                                marginBottom: 6,
                            }}
                        >
                            {titleCase(words[hover.row])}
                        </span>
                        <span
                            style={{
                                ...tag,
                                right: -2,
                                top: "100%",
                                marginTop: 6,
                            }}
                        >
                            {Math.round(hover.box.w)} ×{" "}
                            {Math.round(hover.box.h)}
                        </span>
                    </div>
                    {activeKind === "code" && active ? (
                        <div
                            style={{
                                position: "absolute",
                                left: hover.box.x + hover.box.w / 2,
                                top: hover.box.y + hover.box.h / 2,
                                transform: "translate(-50%, -50%)",
                            }}
                        >
                            <TypedLines
                                key={hover.row}
                                text={active.lines}
                                animate={canWalk}
                                numbered
                                color={color}
                                accentColor={accentColor}
                                style={{
                                    ...mono,
                                    fontSize: codeFontSize(
                                        active.lines,
                                        hover.box
                                    ),
                                }}
                            />
                        </div>
                    ) : null}
                    {activeKind === "plan" && active ? (
                        <>
                            {hover.letters
                                .filter((l) => l.w > 0)
                                .map((l, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            position: "absolute",
                                            left: l.x - 4,
                                            top: hover.box.y + 6,
                                            width: l.w + 8,
                                            height: hover.box.h - 12,
                                            border: `1px dashed ${selectionColor}`,
                                            boxSizing: "border-box",
                                            opacity: 0.55,
                                        }}
                                    >
                                        <span
                                            style={{
                                                ...mono,
                                                position: "absolute",
                                                left: 3,
                                                top: 1,
                                                fontSize: 11,
                                                color: selectionColor,
                                            }}
                                        >
                                            +
                                        </span>
                                    </div>
                                ))}
                            <div
                                style={{
                                    position: "absolute",
                                    left:
                                        Math.max(
                                            hover.box.x + hover.box.w,
                                            ...hover.letters.map(
                                                (l) => l.x + l.w + 4
                                            )
                                        ) + 20,
                                    top: hover.box.y + hover.box.h / 2,
                                    transform: "translateY(-50%)",
                                }}
                            >
                                <TypedLines
                                    key={hover.row}
                                    text={active.note || active.lines}
                                    animate={canWalk}
                                    numbered={false}
                                    color={color}
                                    accentColor={selectionColor}
                                    style={{
                                        ...mono,
                                        fontSize: 11,
                                        opacity: 0.8,
                                    }}
                                />
                            </div>
                        </>
                    ) : null}
                    {activeKind === "pet" && active?.note ? (
                        <div
                            style={{
                                position: "absolute",
                                left: hover.box.x,
                                width: hover.box.w,
                                top: hover.box.y + hover.box.h + 10,
                                display: "flex",
                                justifyContent: "flex-end",
                            }}
                        >
                            <TypedLines
                                key={hover.row}
                                text={active.note}
                                animate={canWalk}
                                numbered={false}
                                color={color}
                                accentColor={accentColor}
                                style={{ ...mono, fontSize: 11, opacity: 0.8 }}
                            />
                        </div>
                    ) : null}
                    {hover.pointer && finePointer ? (
                        <div
                            style={{
                                position: "absolute",
                                left: hover.pointer.x,
                                top: hover.pointer.y,
                            }}
                        >
                            <svg
                                width="14"
                                height="16"
                                viewBox="0 0 14 16"
                                style={{ display: "block" }}
                            >
                                <path
                                    d="M1 1l12 6.5-5.5 1.6L5 14.5z"
                                    fill={selectionColor}
                                    stroke="#FFFFFF"
                                    strokeWidth="1"
                                />
                            </svg>
                            {props.cursorLabel && (
                                <span
                                    style={{
                                        ...tag,
                                        left: 12,
                                        top: 14,
                                        borderRadius: 8,
                                        padding: "1px 6px",
                                    }}
                                >
                                    {props.cursorLabel}
                                </span>
                            )}
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    )
}

const defaultReveals: Reveal[] = [
    {
        kind: "code",
        lines: "$ traceroute api.healthos.vn\n 1  10.0.0.1      0.42 ms\n 2  *edge-hcm*      3.10 ms",
        note: "",
    },
    {
        kind: "code",
        lines: '@app.*get*("/patients/{pid}")\nasync def read(pid: int, db=*Depends*(get_db)):\n    return await db.*get*(Patient, pid)',
        note: "",
    },
    {
        kind: "code",
        lines: 'hits = *hybrid_rag*(bm25, dense, k=5)\n*mlflow*.log_param("retriever", "bm25+dense")\nreturn *diagnose*(metrics, hits)',
        note: "",
    },
    {
        kind: "plan",
        lines: "",
        note: "$ docker compose up\n6 *started*, 0 failed",
    },
    { kind: "pet", lines: "", note: "p95 ↑ 3.1σ → *rollback*" },
]

addPropertyControls(CollapsingLetterLadder, {
    words: {
        type: ControlType.Array,
        control: { type: ControlType.String },
        defaultValue: ["Networks", "Backend", "MLOps", "DevOps", "AIOps"],
    },
    accentIndex: {
        type: ControlType.Number,
        defaultValue: 1,
        min: -1,
        max: 10,
        step: 1,
    },
    color: { type: ControlType.Color, defaultValue: "#202620" },
    accentColor: { type: ControlType.Color, defaultValue: "#75532F" },
    fontSize: {
        type: ControlType.String,
        defaultValue: "clamp(32px, 10.2vw, 208px)",
    },
    spreadEm: {
        type: ControlType.Number,
        defaultValue: 1,
        min: 0,
        max: 3,
        step: 0.1,
        unit: "em",
    },
    stagger: {
        type: ControlType.Number,
        defaultValue: 0.35,
        min: 0,
        max: 0.9,
        step: 0.05,
    },
    start: {
        type: ControlType.Number,
        defaultValue: 1.05,
        min: 0,
        max: 1.5,
        step: 0.01,
        title: "Start (vh)",
    },
    end: {
        type: ControlType.Number,
        defaultValue: 0.4,
        min: -1,
        max: 1,
        step: 0.01,
        title: "End (vh)",
    },
    showSelection: { type: ControlType.Boolean, defaultValue: true },
    cursorLabel: { type: ControlType.String, defaultValue: "Siinn" },
    selectionColor: { type: ControlType.Color, defaultValue: "#3A645A" },
    dwellMs: {
        type: ControlType.Number,
        defaultValue: 650,
        min: 0,
        max: 3000,
        step: 50,
        unit: "ms",
        title: "Dwell",
    },
    reveals: {
        type: ControlType.Array,
        title: "Reveals",
        defaultValue: defaultReveals,
        control: {
            type: ControlType.Object,
            controls: {
                kind: {
                    type: ControlType.Enum,
                    options: ["none", "code", "plan", "pet"],
                    optionTitles: ["None", "Code", "Plan", "Pet"],
                    defaultValue: "code",
                },
                lines: {
                    type: ControlType.String,
                    displayTextArea: true,
                    defaultValue: "",
                },
                note: {
                    type: ControlType.String,
                    displayTextArea: true,
                    defaultValue: "",
                },
            },
        },
    },
    font: {
        type: ControlType.Font,
        controls: "extended",
        defaultFontType: "sans-serif",
    },
    labelFont: {
        type: ControlType.Font,
        controls: "extended",
        defaultFontType: "sans-serif",
        defaultValue: { fontSize: 10 },
    },
    monoFont: {
        type: ControlType.Font,
        controls: "basic",
        defaultFontType: "monospace",
    },
})
