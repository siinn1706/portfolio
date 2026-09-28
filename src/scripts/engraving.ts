/**
 * Draws small 3D objects the way a copperplate engraver would: contour lines that wrap the form and
 * swell in the shadows, with cross-hatching in the darkest parts.
 *
 * All objects share one hidden WebGL context and are copied onto their own 2D canvas, so a page can
 * show many of them without running into the browser's limit on live contexts.
 */
import { clouds } from "./engraved-clouds"
import { shapes, type Shape, type ShapeSource } from "./engraving-shapes"

const VERTEX = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`

const HEAD = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
uniform vec2 tilt;
uniform vec3 ink;
uniform vec3 paper;
uniform float density;
uniform float glow;
out vec4 result;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / k;
    return min(a, b) - h * h * k * 0.25;
}
float box(vec3 p, vec3 b, float r) {
    vec3 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
float extrude(float d, float z, float h, float r) {
    vec2 w = vec2(d, abs(z) - h) + r;
    return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - r;
}
float segment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
}
float capsule(vec3 p, vec3 a, vec3 b, float r) {
    vec3 pa = p - a, ba = b - a;
    return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r;
}
float cylinder(vec3 p, float r, float h, float round) { return extrude(length(p.xz) - r, p.y, h, round); }
`

const TAIL = `
const float REACH = 1.42;
const float DISTANCE = 6.0;

vec2 lines(vec3 p) { return LINES; }

vec3 normalAt(vec3 p, float e) {
    vec3 n = vec3(0.0);
    for (int i = min(0, int(time)); i < 4; i++) {
        vec3 k = 0.5773 * (2.0 * vec3((((i + 3) >> 1) & 1), ((i >> 1) & 1), (i & 1)) - 1.0);
        n += k * map(p + k * e);
    }
    return normalize(n);
}

// Ink laid down by evenly spaced lines, each covering the given share of its spacing.
float hatch(float field, float cover) {
    float v = abs(fract(field) - 0.5) * 2.0;
    float w = clamp(fwidth(field) * 1.4, 0.02, 2.0);
    float line = 1.0 - smoothstep(cover - w, cover + w, v);
    return mix(line * step(0.001, cover), cover, smoothstep(0.7, 1.6, w));
}

void main() {
    float shortest = min(size.x, size.y);
    vec2 uv = (2.0 * gl_FragCoord.xy - size) / shortest;
    float pixel = 2.0 * REACH / shortest;

    vec3 origin = vec3(0.0, 0.0, DISTANCE);
    vec3 ray = normalize(vec3(uv * REACH, -DISTANCE));
    mat2 pitch = rot(PITCH + tilt.y);
    mat2 yaw = rot(YAW + SWAY * sin(time * 0.55) + tilt.x);
    mat2 roll = rot(ROLL);
    // Work in the object's own space, so the engraved lines stay attached to it.
    origin.yz *= pitch; ray.yz *= pitch;
    origin.xz *= yaw; ray.xz *= yaw;
    origin.xy *= roll; ray.xy *= roll;
    vec3 light = normalize(LIGHT);
    light.yz *= pitch; light.xz *= yaw; light.xy *= roll;

    float t = DISTANCE - 2.2;
    float last = 1e3;
    float nearest = 1e3;
    float grazed = 0.0;
    bool hit = false;
    for (int i = 0; i < 96; i++) {
        float d = map(origin + ray * t);
        if (d < 0.0008) { hit = true; break; }
        // A ray that only brushes past an edge marks the outline of the part in front.
        if (d > last) grazed = max(grazed, 1.0 - smoothstep(0.6, 1.7, last / pixel));
        nearest = min(nearest, d);
        last = d;
        t += d * STEP;
        if (t > DISTANCE + 2.4) break;
    }

    vec3 p = origin + ray * t;
    vec2 field = lines(p) * density;
    float line = 0.0;
    if (hit) {
        vec3 n = normalAt(p, 0.0015);
        float lit = clamp(dot(n, light) * 0.62 + 0.42, 0.0, 1.0);
        float cavity = clamp(map(p + n * 0.16) / 0.16, 0.0, 1.0);
        float shadow = 1.0;
        float reach = 0.05;
        for (int i = 0; i < 18; i++) {
            float d = map(p + n * 0.01 + light * reach);
            shadow = min(shadow, clamp(d * 14.0 / reach, 0.0, 1.0));
            reach += clamp(d, 0.03, 0.2);
        }
        float tone = lit * mix(0.35, 1.0, cavity) * mix(0.4, 1.0, shadow);
        float gloss = pow(max(dot(reflect(ray, n), light), 0.0), 18.0);
        tone = clamp(tone + gloss * 0.5, 0.0, 1.0);
        float crease = smoothstep(0.25, 0.7, length(n - normalAt(p, pixel * 1.7)));
        if (glow > 0.5) {
            line = hatch(field.x, mix(0.04, 0.62, tone * tone));
            line = max(line, hatch(field.y, smoothstep(0.72, 1.0, tone) * 0.4));
        } else {
            line = hatch(field.x, mix(0.78, 0.05, smoothstep(0.02, 0.98, tone)));
            line = max(line, hatch(field.y, smoothstep(0.42, 0.05, tone) * 0.5));
        }
        line = max(line, max(crease, grazed) * 0.92);
        result = vec4(mix(paper, ink, line), 1.0);
        return;
    }

    float outline = 1.0 - smoothstep(0.5, 1.8, nearest / pixel);
    result = vec4(ink * outline, outline);
}`

/** Level lines that cross every face of an upright object at an angle. */
const SLANTED = "vec2(dot(p, vec3(0.26, 0.93, 0.27)), dot(p, vec3(0.78, -0.42, 0.46)))"

type Subject = Shape | "clouds"

interface Program {
    handle: WebGLProgram
    uniforms: Record<string, WebGLUniformLocation | null>
}

interface Plate {
    canvas: HTMLCanvasElement
    context: CanvasRenderingContext2D
    subject: Subject
    ink: [number, number, number]
    paper: [number, number, number]
    glow: boolean
    spacing: number
    rise: number
    /** Device pixels per CSS pixel. */
    ratio: number
    visible: boolean
    /** Starting phase, so that neighbouring objects do not sway in step. */
    phase: number
    tilt: { x: number; y: number }
}

const surface = document.createElement("canvas")
const gl = surface.getContext("webgl2", { antialias: false, premultipliedAlpha: true, alpha: true })
const programs = new Map<Subject, Program | null>()

function fragmentFor(shape: Shape): string {
    const source: ShapeSource = shapes[shape]
    const { body, pitch = 0.32, yaw = -0.45, roll = 0, sway = 0.42, step = 0.9 } = source
    const { lines = SLANTED, light = [-0.55, 0.75, 0.62] } = source
    const number = (value: number) => value.toFixed(4)
    const defines = [
        `#define PITCH ${number(pitch)}`,
        `#define YAW ${number(yaw)}`,
        `#define ROLL ${number(roll)}`,
        `#define SWAY ${number(sway)}`,
        `#define STEP ${number(step)}`,
        `#define LIGHT vec3(${light.map(number).join(", ")})`,
        `#define LINES (${lines})`,
    ].join("\n")
    return `${HEAD}\n${defines}\n${body}\n${TAIL}`
}

function compile(subject: Subject): Program | null {
    if (!gl) return null
    const handle = gl.createProgram()
    for (const [type, source] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, subject === "clouds" ? clouds : fragmentFor(subject)],
    ] as const) {
        const shader = gl.createShader(type)
        if (!shader) return null
        gl.shaderSource(shader, source)
        gl.compileShader(shader)
        gl.attachShader(handle, shader)
    }
    gl.bindAttribLocation(handle, 0, "position")
    gl.linkProgram(handle)
    if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
        const logs = (gl.getAttachedShaders(handle) ?? []).map((shader) => gl.getShaderInfoLog(shader))
        console.error(`The "${subject}" engraving failed to compile`, gl.getProgramInfoLog(handle), ...logs)
        return null
    }
    const names = ["size", "time", "tilt", "ink", "paper", "density", "glow", "ratio", "lean", "rise"]
    return { handle, uniforms: Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(handle, name)])) }
}

function programFor(subject: Subject): Program | null {
    let program = programs.get(subject)
    if (program === undefined) programs.set(subject, (program = compile(subject)))
    return program
}

function draw(plate: Plate, seconds: number): void {
    const { canvas, context, tilt } = plate
    const { width, height } = canvas
    if (!gl || !width || !height) return
    const program = programFor(plate.subject)
    if (!program) return
    // Resizing clears the surface and is slow, so it only ever grows.
    if (surface.width < width) surface.width = width
    if (surface.height < height) surface.height = height
    gl.viewport(0, 0, width, height)
    gl.useProgram(program.handle)
    const { uniforms } = program
    gl.uniform2f(uniforms.size, width, height)
    gl.uniform1f(uniforms.time, seconds + plate.phase)
    gl.uniform2f(uniforms.tilt, tilt.x, tilt.y)
    gl.uniform3fv(uniforms.ink, plate.ink)
    gl.uniform3fv(uniforms.paper, plate.paper)
    gl.uniform1f(uniforms.density, Math.min(width, height) / plate.ratio / 2.84 / plate.spacing)
    gl.uniform1f(uniforms.glow, plate.glow ? 1 : 0)
    gl.uniform1f(uniforms.ratio, plate.ratio)
    gl.uniform1f(uniforms.lean, tilt.x)
    gl.uniform1f(uniforms.rise, plate.rise)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    context.clearRect(0, 0, width, height)
    context.drawImage(surface, 0, surface.height - height, width, height, 0, 0, width, height)
}

const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255) as [number, number, number]

function start(canvases: HTMLCanvasElement[]): void {
    if (!gl) {
        canvases.forEach((canvas) => (canvas.hidden = true))
        return
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.disable(gl.BLEND)

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const plates = canvases.flatMap((canvas, i): Plate[] => {
        const context = canvas.getContext("2d")
        const { engraving, ink = "#202620", paper = "#f7f3e9", spacing = "3.4", rise = "0.62" } = canvas.dataset
        if (!context || !engraving || !(engraving === "clouds" || engraving in shapes)) return []
        return [
            {
                canvas,
                context,
                subject: engraving as Subject,
                ink: channels(ink),
                paper: channels(paper),
                glow: canvas.dataset.glow !== undefined,
                spacing: Number(spacing),
                rise: Number(rise),
                ratio: 1,
                visible: false,
                phase: engraving === "clouds" ? 0 : i * 1.7,
                tilt: { x: 0, y: 0 },
            },
        ]
    })
    const byCanvas = new Map<Element, Plate>(plates.map((plate) => [plate.canvas, plate]))

    const pointer = { x: 0, y: 0, active: false }
    let frame = 0
    let previous = 0
    let turn = 0
    const tick = (now: number) => {
        frame = requestAnimationFrame(tick)
        // The sway is slow enough that half the usual frame rate looks the same.
        if (now - previous < 30) return
        previous = now
        turn++
        for (const plate of plates) {
            if (!plate.visible) continue
            // Clouds cover far more pixels and barely move, so they skip every other turn.
            if (plate.subject === "clouds" && turn % 2) continue
            let x = 0
            let y = 0
            if (pointer.active) {
                const box = plate.canvas.getBoundingClientRect()
                const dx = (pointer.x - box.left - box.width / 2) / innerWidth
                const dy = (pointer.y - box.top - box.height / 2) / innerHeight
                // Objects turn to face the pointer, most of all when it is close.
                const pull = 1 / (1 + 3 * Math.hypot(dx, dy))
                x = -dx * 1.9 * pull
                y = dy * 1.1 * pull
            }
            plate.tilt.x += (x - plate.tilt.x) * 0.09
            plate.tilt.y += (y - plate.tilt.y) * 0.09
            draw(plate, now / 1000)
        }
    }
    const resume = () => {
        cancelAnimationFrame(frame)
        if (!still && plates.some((plate) => plate.visible)) frame = requestAnimationFrame(tick)
    }

    const resized = new ResizeObserver((entries) => {
        for (const { target, contentRect } of entries) {
            const plate = byCanvas.get(target)
            if (!plate || !contentRect.width) continue
            // Small plates get extra pixels, because their lines are thinner.
            // Low banks of clouds are cheap enough to draw with smooth edges.
            const [least, most] = plate.subject === "clouds" ? [contentRect.height < 300 ? 1.5 : 1, 1.5] : [1.5, contentRect.width > 260 ? 1.5 : 2]
            const ratio = Math.min(Math.max(devicePixelRatio, least), most)
            plate.ratio = ratio
            plate.canvas.width = Math.round(contentRect.width * ratio)
            plate.canvas.height = Math.round(contentRect.height * ratio)
            if (plate.visible) draw(plate, still ? 0 : performance.now() / 1000)
        }
    })
    const seen = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                const plate = byCanvas.get(entry.target)
                if (!plate) continue
                plate.visible = entry.isIntersecting && entry.boundingClientRect.width > 0
                if (plate.visible) draw(plate, still ? 0 : performance.now() / 1000)
            }
            resume()
        },
        { rootMargin: "80px" }
    )
    for (const { canvas } of plates) {
        resized.observe(canvas)
        seen.observe(canvas)
    }
    if (still) return
    addEventListener(
        "pointermove",
        (event) => {
            if (event.pointerType === "touch") return
            pointer.x = event.clientX
            pointer.y = event.clientY
            pointer.active = true
        },
        { passive: true }
    )
    document.documentElement.addEventListener("pointerleave", () => (pointer.active = false))
}

const canvases = [...document.querySelectorAll<HTMLCanvasElement>("[data-engraving]")]
if (canvases.length) start(canvases)
