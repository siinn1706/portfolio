/**
 * The objects drawn by engraving.ts, each described by a signed distance function in GLSL.
 * They fit inside a sphere of radius 1.3 around the origin, with y pointing up and z towards the viewer.
 */
export interface ShapeSource {
    /** Must define `float map(vec3 p)`. May read `time`. */
    body: string
    /** GLSL expression in `p` for the field whose level lines are engraved, when the default slant does not suit. */
    lines?: string
    /** Resting pose in radians. */
    pitch?: number
    yaw?: number
    roll?: number
    /** How far the object swings left and right, in radians. */
    sway?: number
    /** March step. Lower it for shapes whose distance is only approximate. */
    step?: number
    /** Direction towards the light, as seen by the viewer. */
    light?: [number, number, number]
}

const ORBIT = `
float band(vec3 p, float r, float h) {
    vec2 q = abs(vec2(length(p.xz) - r, p.y)) - vec2(0.022, h);
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.006;
}
float ring(vec3 p, float r, float w) { return length(vec2(length(p.xz) - r, p.y)) - w; }`

export const shapes = {
    saturn: {
        pitch: 0.3,
        yaw: 0.2,
        roll: 0.38,
        sway: 0.12,
        lines: "p.y < 0.03 && p.y > -0.03 && length(p.xz) > 0.66 ? vec2(length(p.xz) * 1.5, atan(p.z, p.x) * 1.2) : vec2(p.y + 0.02 * sin(p.x * 5.0 + time * 0.3), dot(p, vec3(0.78, -0.3, 0.5)))",
        body: `
float map(vec3 p) {
    float globe = length(p) - 0.62;
    float r = length(p.xz);
    float h = abs(p.y) - 0.008;
    float rings = max(abs(r - 0.9) - 0.1, h);
    rings = min(rings, max(abs(r - 1.125) - 0.085, h));
    rings = min(rings, max(abs(r - 1.255) - 0.012, h));
    return min(globe, rings);
}`,
        step: 0.8,
    },
    moon: {
        pitch: 0.1,
        yaw: 0.3,
        sway: 0.18,
        light: [-0.85, 0.4, 0.28],
        step: 0.7,
        body: `
float crater(vec3 n, vec3 c, float r) {
    float d = length(n - normalize(c)) / r;
    return 0.16 * r * (exp(-pow(d - 1.0, 2.0) * 22.0) - 1.3 * (1.0 - smoothstep(0.1, 0.95, d)));
}
float map(vec3 p) {
    float l = length(p);
    vec3 n = p / max(l, 0.001);
    float h = crater(n, vec3(-0.5, 0.35, 0.8), 0.34) + crater(n, vec3(0.1, -0.5, 0.9), 0.26) + crater(n, vec3(-0.75, -0.25, 0.6), 0.22);
    h += crater(n, vec3(0.25, 0.3, 0.95), 0.2) + crater(n, vec3(-0.15, 0.8, 0.55), 0.24) + crater(n, vec3(-0.3, -0.05, 1.0), 0.12);
    h += crater(n, vec3(-0.45, -0.75, 0.5), 0.2) + crater(n, vec3(0.6, -0.1, 0.8), 0.24) + crater(n, vec3(-0.95, 0.15, 0.3), 0.18);
    h += crater(n, vec3(0.55, 0.65, 0.5), 0.16) + crater(n, vec3(-0.15, 0.25, 0.95), 0.09) + crater(n, vec3(-0.6, 0.02, 0.8), 0.08);
    return l - 1.06 - h;
}`,
    },
    armillary: {
        pitch: 0.46,
        yaw: 0.35,
        sway: 0.22,
        body: `${ORBIT}
float map(vec3 p) {
    p.y -= 0.12;
    vec3 q = p;
    q.xy *= rot(0.41);
    float d = length(q) - 0.3;
    d = min(d, capsule(q, vec3(0.0, -1.12, 0.0), vec3(0.0, 1.12, 0.0), 0.018));
    d = min(d, length(vec3(q.x, abs(q.y) - 1.12, q.z)) - 0.05);
    // Two meridians, the equator, the tropics and the tilted path of the sun.
    vec3 a = q;
    a.xz *= rot(0.5 + 0.25 * sin(time * 0.2));
    d = min(d, band(a.xzy, 1.02, 0.035));
    d = min(d, band(a.zxy, 1.02, 0.035));
    d = min(d, band(q, 0.95, 0.04));
    d = min(d, band(vec3(q.x, abs(q.y) - 0.42, q.z), 0.86, 0.022));
    vec3 e = q;
    e.yz *= rot(0.42);
    d = min(d, band(e, 1.1, 0.07));
    float o = time * 0.35;
    d = min(d, length(q - 0.6 * vec3(cos(o), 0.0, sin(o))) - 0.075);
    // Turned foot.
    d = min(d, cylinder(p + vec3(0.0, 1.2, 0.0), 0.07, 0.14, 0.02));
    return min(d, cylinder(p + vec3(0.0, 1.34, 0.0), 0.36, 0.045, 0.03));
}`,
        step: 0.8,
    },
    telescope: {
        pitch: 0.2,
        yaw: 0.62,
        sway: 0.3,
        body: `
float map(vec3 p) {
    vec3 q = p - vec3(0.0, 0.22, 0.0);
    q.xy *= rot(-0.52);
    q = q.yxz;
    float tube = cylinder(q - vec3(0.0, 0.3, 0.0), 0.235, 0.52, 0.02);
    tube = min(tube, cylinder(q - vec3(0.0, 0.84, 0.0), 0.275, 0.09, 0.02));
    tube = max(tube, -cylinder(q - vec3(0.0, 1.0, 0.0), 0.2, 0.22, 0.0));
    tube = min(tube, cylinder(q - vec3(0.0, -0.42, 0.0), 0.175, 0.26, 0.02));
    tube = min(tube, cylinder(q - vec3(0.0, -0.2, 0.0), 0.255, 0.05, 0.02));
    tube = min(tube, cylinder(q - vec3(0.0, -0.78, 0.0), 0.115, 0.14, 0.02));
    tube = min(tube, cylinder(q - vec3(0.0, -0.94, 0.0), 0.15, 0.045, 0.02));
    float finder = cylinder(q - vec3(-0.33, 0.02, 0.0), 0.06, 0.26, 0.02);
    float mount = cylinder(p - vec3(0.0, -0.1, 0.0), 0.11, 0.14, 0.03);
    vec3 leg = p;
    float a = atan(leg.x, leg.z);
    a = mod(a + 1.0472, 2.0944) - 1.0472;
    float r = length(leg.xz);
    leg = vec3(sin(a) * r, p.y, cos(a) * r);
    float legs = capsule(leg, vec3(0.0, -0.16, 0.05), vec3(0.0, -1.14, 0.56), 0.042);
    legs = min(legs, capsule(leg, vec3(0.0, -0.7, 0.0), vec3(0.0, -0.7, 0.32), 0.02));
    return min(min(tube, finder), min(mount, legs));
}`,
        step: 0.85,
    },
    probe: {
        pitch: 0.25,
        yaw: -0.5,
        roll: -0.35,
        sway: 0.5,
        body: `${ORBIT}
float map(vec3 p) {
    p.y -= 0.04 * sin(time * 0.9);
    float d = length(p - vec3(0.42, 0.0, 0.0)) - 0.5;
    d = min(d, ring((p - vec3(0.42, 0.0, 0.0)).yxz, 0.51, 0.03));
    d = min(d, length(vec3(p.x - 0.42, p.y, abs(p.z) - 0.47)) - 0.1);
    // Four whip antennas swept back from the front half of the shell.
    vec3 q = vec3(p.x, abs(p.y), abs(p.z));
    return min(d, capsule(q, vec3(0.3, 0.32, 0.32), vec3(-1.2, 0.62, 0.62), 0.016));
}`,
    },
    heart: {
        pitch: 0.16,
        sway: 0.55,
        body: `${ORBIT}
float heart(vec2 p) {
    p.x = abs(p.x);
    if (p.y + p.x > 1.0) return length(p - vec2(0.25, 0.75)) - 0.35355;
    vec2 a = p - vec2(0.0, 1.0);
    vec2 b = p - 0.5 * max(p.x + p.y, 0.0);
    return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y);
}
float map(vec3 p) {
    float beat = pow(abs(sin(time * 1.5)), 12.0) + 0.6 * pow(abs(sin(time * 1.5 - 0.42)), 18.0);
    float s = 1.36 * (1.0 + 0.035 * beat);
    vec3 q = p / s;
    float d = (length(vec2(max(heart(q.xy + vec2(0.0, 0.58)) + 0.27, 0.0), q.z * 1.05)) - 0.27) * s;
    vec3 o = p;
    o.xy *= rot(-0.4);
    d = min(d, ring(o, 1.16, 0.016));
    float a = time * 0.6;
    return min(d, length(o - 1.16 * vec3(cos(a), 0.0, sin(a))) - 0.085);
}`,
        step: 0.72,
    },
    cloud: {
        pitch: 0.2,
        sway: 0.4,
        step: 0.85,
        body: `
float map(vec3 p) {
    vec3 m = p - vec3(0.44, 0.58, -0.42);
    m.xy *= rot(0.4);
    float moon = min(length(m) - 0.34, max(abs(length(m.xz) - 0.54) - 0.07, abs(m.y) - 0.01));
    p.y += 0.26 - 0.04 * sin(time * 0.9);
    float d = length(p - vec3(-0.08, 0.18, 0.0)) - 0.52;
    d = smin(d, length(p - vec3(-0.62, -0.06, 0.08)) - 0.38, 0.06);
    d = smin(d, length(p - vec3(0.55, -0.02, 0.0)) - 0.42, 0.06);
    d = smin(d, length(p - vec3(-0.34, 0.06, 0.36)) - 0.32, 0.06);
    d = smin(d, length(p - vec3(0.24, -0.02, 0.4)) - 0.34, 0.06);
    d = smin(d, length(p - vec3(-0.99, -0.24, 0.0)) - 0.22, 0.06);
    d = smin(d, length(p - vec3(0.95, -0.22, 0.05)) - 0.24, 0.06);
    return min(moon, -smin(-d, p.y + 0.42, 0.06));
}`,
    },
    crates: {
        pitch: 0.42,
        yaw: -0.6,
        body: `
float crate(vec3 p, float s) {
    vec3 q = abs(p);
    float core = box(p, vec3(s - 0.05), 0.01);
    float rim = s - 0.11;
    float shell = box(p, vec3(s), 0.02);
    float frame = max(shell, rim - max(max(min(q.x, q.y), min(q.y, q.z)), min(q.x, q.z)));
    float brace = max(box(p, vec3(s - 0.02), 0.01), min(abs(p.x + p.y), abs(p.z - p.y)) * 0.707 - 0.065);
    return min(core, min(frame, brace));
}
float map(vec3 p) {
    vec3 a = p - vec3(-0.5, -0.42, 0.1 + 0.02 * sin(time));
    a.xy *= rot(0.12 * sin(time * 0.5));
    vec3 b = p - vec3(0.56, -0.5, -0.1);
    b.xz *= rot(0.3);
    b.xy *= rot(-0.22 + 0.1 * sin(time * 0.4 + 2.0));
    vec3 c = p - vec3(0.02, 0.56 + 0.05 * sin(time * 0.7), 0.0);
    c.xz *= rot(0.5 + 0.2 * sin(time * 0.3));
    c.yz *= rot(0.28);
    return min(crate(a, 0.43), min(crate(b, 0.38), crate(c, 0.35)));
}`,
        step: 0.8,
    },
    rocket: {
        pitch: 0.12,
        yaw: 0.5,
        roll: 0.5,
        sway: 0.7,
        body: `
float map(vec3 p) {
    p.y -= 0.1 + 0.05 * sin(time * 1.1);
    float r = length(p.xz);
    // Hull: a spindle that is widest just below the window.
    float y = clamp(p.y, -0.62, 1.05);
    float width = 0.36 * sqrt(max(0.0, 1.0 - pow((y + 0.1) / (y > -0.1 ? 1.16 : 1.1), 2.0)));
    float hull = max((r - width) * 0.8, max(-p.y - 0.62, p.y - 1.05));
    float rim = length(vec2(r - 0.318, p.y + 0.38)) - 0.03;
    float window = length(vec3(p.x, p.y - 0.3, p.z - 0.32)) - 0.14;
    float d = max(hull, -window);
    d = min(d, length(vec2(length(p.xy - vec2(0.0, 0.3)) - 0.15, p.z - 0.315)) - 0.032);
    d = min(d, rim);
    d = min(d, max(abs(r - 0.18 - 0.16 * (-0.6 - p.y)) - 0.02, abs(p.y + 0.72) - 0.1));
    float a = atan(p.x, p.z) + 0.52;
    a = mod(a + 1.0472, 2.0944) - 1.0472;
    vec3 q = vec3(sin(a) * r, p.y, cos(a) * r);
    vec2 f = q.zy;
    float fin = max(max(f.x + 0.72 * f.y - 0.44, -f.y - 0.98), max(0.22 - f.x, f.y + 0.1 - 0.0));
    fin = max(fin, -(f.y + 1.34 - 0.62 * f.x) + 0.02) * 0.8;
    d = min(d, max(fin, abs(q.x) - 0.03));
    // Exhaust: a flickering teardrop below the nozzle.
    float flame = 0.13 * (1.0 + 0.1 * sin(time * 17.0));
    float e = clamp((-0.84 - p.y) / 0.42, 0.0, 1.0);
    return min(d, max(r - flame * (1.0 - e) * (0.6 + 1.4 * e), abs(p.y + 1.04) - 0.2) * 0.7);
}`,
        step: 0.75,
    },
    mind: {
        pitch: 0.24,
        step: 0.5,
        yaw: 0.5,
        body: `${ORBIT}
float map(vec3 p) {
    vec3 w = p * 8.4 + 1.1 * sin(p.yzx * 4.0 + time * 0.12);
    float folds = abs(dot(sin(w), cos(w.zxy)));
    float d = length(p) - 0.78 + 0.1 * (1.0 - smoothstep(0.0, 0.7, folds));
    vec3 o = p;
    o.xy *= rot(0.5);
    d = min(d, ring(o, 1.08, 0.016));
    float a = time * 0.5;
    d = min(d, length(o - 1.08 * vec3(cos(a), 0.0, sin(a))) - 0.08);
    o = p;
    o.xy *= rot(-0.75);
    d = min(d, ring(o, 1.22, 0.016));
    a = 2.4 - time * 0.4;
    return min(d, length(o - 1.22 * vec3(cos(a), 0.0, sin(a))) - 0.06);
}`,
    },
    satellite: {
        pitch: 0.34,
        yaw: 0.45,
        roll: -0.3,
        sway: 0.5,
        body: `
float map(vec3 p) {
    p = (p + vec3(0.0, 0.12, 0.0)) / 1.02;
    float d = box(p, vec3(0.26, 0.34, 0.26), 0.03);
    d = min(d, box(vec3(p.x, abs(p.y) - 0.2, p.z), vec3(0.28, 0.02, 0.28), 0.01));
    d = min(d, capsule(p, vec3(-0.5, 0.0, 0.0), vec3(0.5, 0.0, 0.0), 0.03));
    // Solar panels, split into cells.
    vec3 q = vec3(abs(p.x) - 0.86, p.y, p.z);
    q.yz *= rot(0.35);
    float panel = box(q, vec3(0.38, 0.3, 0.018), 0.006);
    vec2 cell = abs(fract(vec2(q.x / 0.19, q.y / 0.2) + vec2(0.0, 0.5)) - 0.5);
    float grid = (0.5 - max(cell.x, cell.y)) * 0.19 - 0.012;
    panel = min(panel, max(box(q, vec3(0.38, 0.3, 0.034), 0.004), grid));
    d = min(d, panel);
    // Dish on a short mast.
    vec3 s = p - vec3(0.0, 0.52, 0.0);
    d = min(d, capsule(p, vec3(0.0, 0.3, 0.0), vec3(0.0, 0.84, 0.0), 0.022));
    float bowl = abs(length(s - vec3(0.0, 0.42, 0.0)) - 0.45) - 0.014;
    d = min(d, max(bowl, s.y - 0.16));
    return min(d, length(s - vec3(0.0, 0.34, 0.0)) - 0.045) * 1.02;
}`,
        step: 0.75,
    },
    station: {
        pitch: 0.42,
        yaw: 0.3,
        sway: 0.5,
        body: `
float map(vec3 p) {
    // Three stacked drums, the usual sign for a database, turned into an orbiting platform.
    float y = p.y - 0.46 * clamp(floor(p.y / 0.46 + 0.5), -1.0, 1.0);
    vec3 q = vec3(p.x, y, p.z);
    float r = length(p.xz);
    float d = cylinder(q, 0.6, 0.17, 0.05);
    float a = atan(p.x, p.z) + time * 0.1;
    a = (mod(a + 0.1309, 0.2618) - 0.1309) * r;
    d = max(d, -(length(vec3(a, y, r - 0.61)) - 0.042));
    d = min(d, cylinder(p, 0.46, 0.66, 0.02));
    d = min(d, cylinder(p - vec3(0.0, 0.7, 0.0), 0.16, 0.1, 0.03));
    d = min(d, capsule(p, vec3(0.0, 0.7, 0.0), vec3(0.0, 1.2, 0.0), 0.02));
    d = min(d, length(p - vec3(0.0, 1.2, 0.0)) - 0.05);
    d = min(d, length(vec2(r - 1.1, p.y)) - 0.06);
    float s = atan(p.x, p.z);
    s = mod(s + 0.7854, 1.5708) - 0.7854;
    return min(d, max(length(vec2(sin(s) * r, p.y)) - 0.028, abs(r - 0.8) - 0.3));
}`,
        step: 0.75,
    },
    helmet: {
        pitch: 0.14,
        yaw: -0.5,
        sway: 0.5,
        body: `
float map(vec3 p) {
    p.y -= 0.12;
    float shell = length(p * vec3(1.0, 0.98, 1.0)) - 0.86;
    vec3 v = p - vec3(0.0, 0.04, 0.42);
    float opening = (length(v / vec3(0.68, 0.5, 0.7)) - 1.0) * 0.5;
    float d = max(shell, -opening);
    d = min(d, max(abs(shell) - 0.045, abs(opening) - 0.045));
    float visor = length(p - vec3(0.0, 0.02, 0.02)) - 0.79;
    d = min(d, visor);
    vec3 ear = vec3(abs(p.x) - 0.88, p.y + 0.06, p.z + 0.05);
    d = min(d, cylinder(ear.yxz, 0.2, 0.08, 0.03));
    d = min(d, capsule(p, vec3(0.9, 0.0, -0.05), vec3(1.0, 0.72, -0.12), 0.02));
    d = min(d, length(p - vec3(1.0, 0.74, -0.12)) - 0.045);
    vec3 c = p + vec3(0.0, 0.86, 0.0);
    d = min(d, cylinder(c, 0.66, 0.075, 0.03));
    return min(d, cylinder(c + vec3(0.0, 0.16, 0.0), 0.78, 0.07, 0.03));
}`,
        step: 0.75,
    },
    record: {
        pitch: 0.14,
        yaw: 0.3,
        sway: 0.3,
        light: [-0.62, 0.55, 0.42],
        lines: "abs(p.z) > 0.03 && length(p.xy) > 0.4 && length(p.xy) < 1.12 ? vec2(length(p.xy) * 1.25, atan(p.y, p.x)) : vec2(dot(p, vec3(0.26, 0.93, 0.27)), dot(p, vec3(0.78, -0.42, 0.46)))",
        body: `
float map(vec3 p) {
    float r = length(p.xy);
    float d = extrude(r - 1.14, p.z, 0.045, 0.015);
    // Two smooth gaps between tracks, a raised label and the spindle hole.
    d = max(d, -(length(vec2(min(abs(r - 0.66), abs(r - 0.93)), abs(p.z) - 0.05)) - 0.018));
    d = min(d, extrude(r - 0.36, p.z, 0.062, 0.01));
    d = max(d, 0.045 - r);
    // The pulsar map from the cover: rays leaving one point on the label.
    vec2 q = p.xy;
    q *= rot(time * 0.12);
    float rays = min(segment(q, vec2(0.08, 0.0), vec2(0.3, 0.06)), segment(q, vec2(-0.05, 0.07), vec2(-0.13, 0.27)));
    rays = min(rays, min(segment(q, vec2(-0.08, 0.0), vec2(-0.27, -0.06)), segment(q, vec2(0.03, -0.08), vec2(0.12, -0.25))));
    rays = min(rays, segment(q, vec2(0.05, 0.06), vec2(0.16, 0.2)));
    return min(d, extrude(rays - 0.012, p.z, 0.078, 0.004));
}`,
        step: 0.8,
    },
    plane: {
        pitch: 0.5,
        yaw: 1.1,
        roll: 0.3,
        sway: 0.2,
        light: [-0.7, 0.3, 0.6],
        lines: "vec2(p.z * 0.55 + abs(p.x) * 0.95 + p.y * 0.4, p.z * 0.9 - abs(p.x) * 0.5)",
        body: `
float facet(vec3 p, vec3 a, vec3 b, vec3 c) {
    vec3 ba = b - a, pa = p - a, cb = c - b, pb = p - b, ac = a - c, pc = p - c;
    vec3 n = cross(ba, ac);
    bool inside = sign(dot(cross(ba, n), pa)) + sign(dot(cross(cb, n), pb)) + sign(dot(cross(ac, n), pc)) >= 2.0;
    vec3 x = ba * clamp(dot(ba, pa) / dot(ba, ba), 0.0, 1.0) - pa;
    vec3 y = cb * clamp(dot(cb, pb) / dot(cb, cb), 0.0, 1.0) - pb;
    vec3 z = ac * clamp(dot(ac, pc) / dot(ac, ac), 0.0, 1.0) - pc;
    return sqrt(inside ? dot(n, pa) * dot(n, pa) / dot(n, n) : min(min(dot(x, x), dot(y, y)), dot(z, z)));
}
float map(vec3 p) {
    p.y -= 0.05 * sin(time * 1.1);
    // The two halves mirror each other across the fold.
    p.x = abs(p.x);
    vec3 nose = vec3(0.0, 0.02, 1.25);
    vec3 fold = vec3(0.13, 0.16, -0.85);
    float wing = facet(p, nose, vec3(0.98, 0.34 + 0.03 * sin(time * 2.0), -0.78), fold);
    float keel = facet(p, nose, fold, vec3(0.0, -0.34, -0.72));
    return min(wing, keel) - 0.012;
}`,
    },
    hole: {
        pitch: 0.2,
        yaw: 0.0,
        roll: 0.22,
        sway: 0.1,
        light: [-0.3, 0.9, 0.4],
        lines: "length(p) < 0.445 ? vec2(0.5 / density) : vec2(length(p) * 1.5 + 0.06 * sin(atan(p.z, p.x) * 3.0 - time), atan(p.z, p.x) * 1.4)",
        body: `
float map(vec3 p) {
    float r = length(p.xz);
    // The disk swirls inwards and thickens towards the shadow in the middle.
    float disk = max(abs(p.y + 0.02 * sin(atan(p.z, p.x) * 2.0 + r * 6.0 - time * 0.8)) - 0.05 * (1.3 - r), abs(r - 0.9) - 0.38) * 0.7;
    // Light bent over the top, seen as an arc around the shadow.
    float arc = length(vec2(length(p.xy) - 0.56, p.z + 0.1)) - 0.045;
    float core = length(p) - 0.44;
    return min(min(disk, arc), core);
}`,
        step: 0.7,
    },
    dish: {
        pitch: 0.16,
        yaw: 0.35,
        sway: 0.3,
        body: `
float map(vec3 p) {
    vec3 q = p - vec3(0.0, 0.02, 0.0);
    q.yz *= rot(-0.62);
    q.xy *= rot(-0.5 + 0.06 * sin(time * 0.4));
    // A shallow bowl with a receiver held over its middle by three struts.
    float bowl = max(abs(length(q - vec3(0.0, 1.06, 0.0)) - 1.05) - 0.022, q.y - 0.42);
    float r = length(q.xz);
    float d = min(bowl, length(vec2(r - 0.84, q.y - 0.42)) - 0.035);
    float a = atan(q.x, q.z);
    a = mod(a + 1.0472, 2.0944) - 1.0472;
    vec3 s = vec3(sin(a) * r, q.y, cos(a) * r);
    d = min(d, capsule(s, vec3(0.0, 0.3, 0.7), vec3(0.0, 0.98, 0.04), 0.018));
    d = min(d, cylinder(q - vec3(0.0, 0.98, 0.0), 0.085, 0.09, 0.02));
    d = min(d, cylinder(q + vec3(0.0, 0.1, 0.0), 0.2, 0.12, 0.03));
    // Tapered tower on a round footing.
    float w = length(p.xz);
    d = min(d, max(w - 0.13 - 0.16 * (-p.y - 0.1), max(p.y + 0.1, -p.y - 1.06)) * 0.95);
    d = min(d, cylinder(p + vec3(0.0, 1.1, 0.0), 0.5, 0.06, 0.02));
    return min(d, length(vec2(w - 0.2, p.y + 0.56)) - 0.03);
}`,
        step: 0.8,
    },
    orrery: {
        pitch: 0.36,
        yaw: 0.2,
        sway: 0.2,
        body: `
float arm(vec3 p, float a, float y, float r, float top, float size) {
    p.xz *= rot(a);
    float d = capsule(p, vec3(0.0, y, 0.0), vec3(r, y, 0.0), 0.022);
    d = min(d, capsule(p, vec3(r, y, 0.0), vec3(r, top, 0.0), 0.022));
    return min(d, length(p - vec3(r, top, 0.0)) - size);
}
float map(vec3 p) {
    float d = length(p - vec3(0.0, 0.42, 0.0)) - 0.32;
    d = min(d, cylinder(p + vec3(0.0, 0.4, 0.0), 0.045, 0.62, 0.01));
    d = min(d, cylinder(p + vec3(0.0, 0.14, 0.0), 0.11, 0.045, 0.01));
    d = min(d, cylinder(p + vec3(0.0, 0.34, 0.0), 0.15, 0.045, 0.01));
    d = min(d, cylinder(p + vec3(0.0, 0.54, 0.0), 0.19, 0.045, 0.01));
    d = min(d, arm(p, time * 0.5, -0.14, 0.56, 0.3, 0.1));
    d = min(d, arm(p, 2.2 + time * 0.32, -0.34, 0.84, 0.16, 0.15));
    float a = 4.1 + time * 0.2;
    d = min(d, arm(p, a, -0.54, 1.12, 0.02, 0.12));
    vec3 o = p;
    o.xz *= rot(a);
    o -= vec3(1.12, 0.02, 0.0);
    o.xy *= rot(0.4);
    d = min(d, max(abs(length(o.xz) - 0.2) - 0.035, abs(o.y) - 0.008));
    d = min(d, cylinder(p + vec3(0.0, 0.98, 0.0), 0.34, 0.05, 0.03));
    return min(d, cylinder(p + vec3(0.0, 1.08, 0.0), 0.48, 0.05, 0.03));
}`,
        step: 0.8,
    },
    books: {
        pitch: 0.36,
        yaw: -0.55,
        sway: 0.3,
        body: `
float book(vec3 p, vec3 b) {
    float cover = max(box(p, b, 0.02), -box(p - vec3(0.1, 0.0, 0.0), vec3(b.x, b.y - 0.045, b.z + 0.2), 0.0));
    float pages = box(p - vec3(-0.01, 0.0, 0.0), b - vec3(0.06, 0.04, 0.06), 0.0);
    return min(cover, pages);
}
float map(vec3 p) {
    vec3 a = p + vec3(0.0, 0.86, 0.0);
    a.xz *= rot(0.1);
    vec3 b = p + vec3(0.04, 0.5, 0.0);
    b.xz *= rot(-0.28);
    vec3 c = p + vec3(-0.02, 0.17, 0.0);
    c.xz *= rot(0.34);
    float d = min(book(a, vec3(0.9, 0.19, 0.64)), min(book(b, vec3(0.8, 0.165, 0.58)), book(c, vec3(0.7, 0.155, 0.5))));
    // A ringed planet floats above the top cover.
    vec3 m = p - vec3(0.0, 0.58 + 0.04 * sin(time * 0.9), 0.0);
    m.xy *= rot(0.38);
    return min(d, min(length(m) - 0.34, max(abs(length(m.xz) - 0.54) - 0.075, abs(m.y) - 0.01)));
}`,
        step: 0.85,
    },
    rover: {
        pitch: 0.3,
        yaw: -0.6,
        sway: 0.35,
        body: `
float map(vec3 p) {
    p.y += 0.1;
    float d = box(p - vec3(0.0, -0.18, 0.0), vec3(0.64, 0.15, 0.36), 0.04);
    d = min(d, box(p - vec3(-0.1, 0.03, 0.0), vec3(0.78, 0.025, 0.5), 0.01));
    vec3 w = vec3(p.x - 0.68 * clamp(floor(p.x / 0.68 + 0.5), -1.0, 1.0), p.y + 0.66, abs(p.z) - 0.56);
    float r = length(w.xy);
    float a = atan(w.y, w.x) - time * 0.5;
    float tread = 0.02 * smoothstep(0.1, 0.5, cos(a * 14.0));
    float wheel = extrude(r - 0.27 - tread, w.z, 0.11, 0.02);
    d = min(d, max(wheel, -extrude(r - 0.17, w.z - 0.11, 0.05, 0.0)));
    d = min(d, extrude(r - 0.06, w.z, 0.13, 0.01));
    vec3 q = vec3(p.x, p.y, abs(p.z) - 0.42);
    d = min(d, capsule(q, vec3(-0.68, -0.62, 0.0), vec3(-0.3, -0.24, 0.0), 0.035));
    d = min(d, capsule(q, vec3(-0.3, -0.24, 0.0), vec3(0.68, -0.6, 0.0), 0.035));
    d = min(d, capsule(q, vec3(0.0, -0.62, 0.0), vec3(-0.08, -0.32, 0.0), 0.035));
    // Mast with a camera that looks around, and a small dish at the back.
    d = min(d, capsule(p, vec3(0.46, 0.0, 0.1), vec3(0.46, 0.72, 0.1), 0.04));
    vec3 h = p - vec3(0.46, 0.8, 0.1);
    h.xz *= rot(0.7 * sin(time * 0.6));
    d = min(d, box(h, vec3(0.13, 0.11, 0.24), 0.03));
    d = min(d, cylinder((h - vec3(0.14, 0.0, 0.12)).yxz, 0.065, 0.05, 0.01));
    d = min(d, cylinder((h - vec3(0.14, 0.0, -0.12)).yxz, 0.065, 0.05, 0.01));
    vec3 s = p - vec3(-0.5, 0.3, -0.15);
    d = min(d, capsule(s, vec3(0.0, -0.28, 0.0), vec3(0.0), 0.03));
    s.xy *= rot(-0.5);
    return min(d, max(abs(length(s - vec3(0.0, 0.34, 0.0)) - 0.34) - 0.015, s.y - 0.14));
}`,
        step: 0.75,
    },
    compass: {
        pitch: 0.24,
        yaw: 0.1,
        sway: 0.3,
        light: [-0.35, 0.45, 0.9],
        body: `
float spike(vec2 p, float a, float b) { return (abs(p.x) / a + abs(p.y) / b - 1.0) * min(a, b) * 0.95; }
float map(vec3 p) {
    p.y += 0.12;
    float r = length(p.xy);
    float d = extrude(r - 1.0, p.z, 0.16, 0.04);
    d = max(d, -extrude(r - 0.84, p.z - 0.2, 0.16, 0.0));
    // Marks around the dial.
    float a = atan(p.y, p.x);
    a = (mod(a + 0.1309, 0.2618) - 0.1309) * r;
    d = min(d, max(max(abs(a) - 0.016, abs(r - 0.74) - 0.06), abs(p.z - 0.05) - 0.03));
    vec2 q = p.xy;
    float rose = min(spike(q, 0.11, 0.6), spike(q, 0.6, 0.11));
    q *= rot(0.7854);
    rose = min(rose, min(spike(q, 0.09, 0.36), spike(q, 0.36, 0.09)));
    d = min(d, extrude(rose, p.z - 0.06, 0.03, 0.0));
    vec2 n = p.xy * rot(0.7 + 0.35 * sin(time * 0.8) * sin(time * 0.23));
    d = min(d, extrude(spike(n, 0.1, 0.72), p.z - 0.17, 0.018, 0.0));
    d = min(d, length(p - vec3(0.0, 0.0, 0.17)) - 0.07);
    // Crown and loop.
    d = min(d, cylinder(p - vec3(0.0, 1.06, 0.0), 0.09, 0.08, 0.02));
    return min(d, length(vec2(length(p.xy - vec2(0.0, 1.27)) - 0.14, p.z)) - 0.035);
}`,
        step: 0.75,
    },
    key: {
        pitch: 0.2,
        yaw: 0.45,
        roll: 0.62,
        sway: 0.5,
        body: `
float map(vec3 p) {
    vec2 b = p.xy - vec2(0.0, 0.74);
    float r = length(b);
    float d = length(vec2(r - 0.4, p.z)) - 0.075;
    // A small star is set into the bow.
    float a = atan(b.x, b.y);
    a = mod(a + 0.7854, 1.5708) - 0.7854;
    vec2 s = vec2(abs(sin(a)), cos(a)) * r;
    d = min(d, extrude((s.x / 0.1 + s.y / 0.36 - 1.0) * 0.09, p.z, 0.04, 0.0));
    d = min(d, cylinder(p + vec3(0.0, 0.42, 0.0), 0.085, 0.76, 0.03));
    d = min(d, cylinder(p - vec3(0.0, 0.26, 0.0), 0.15, 0.05, 0.03));
    d = min(d, cylinder(p - vec3(0.0, 0.12, 0.0), 0.12, 0.035, 0.02));
    d = min(d, length(p + vec3(0.0, 1.2, 0.0)) - 0.11);
    // Teeth.
    float bit = box(p - vec3(0.27, -0.86, 0.0), vec3(0.22, 0.24, 0.05), 0.01);
    bit = max(bit, -box(p - vec3(0.4, -0.86, 0.0), vec3(0.14, 0.05, 0.2), 0.0));
    return min(d, max(bit, -box(p - vec3(0.24, -1.06, 0.0), vec3(0.045, 0.1, 0.2), 0.0)));
}`,
        step: 0.75,
    },
    container: {
        pitch: 0.4,
        yaw: -0.65,
        sway: 0.3,
        body: `
float unit(vec3 p, vec3 b) {
    vec3 q = abs(p);
    // Corrugated walls inside a plain frame.
    float wave = 0.022 * smoothstep(-0.4, 0.4, cos(p.x * 21.0));
    float core = box(p, b - vec3(0.03, 0.03, 0.03 + wave), 0.0);
    float shell = box(p, b, 0.015);
    vec3 e = q - b + 0.06;
    float frame = max(shell, -max(max(min(e.x, e.y), min(e.y, e.z)), min(e.x, e.z)));
    // Doors at one end, closed by four upright rods.
    float rods = max(length(vec2(p.x - b.x, abs(abs(p.z) - 0.2) - 0.09)) - 0.02, q.y - b.y + 0.05);
    float seam = max(abs(p.z) - 0.012, max(abs(p.x - b.x) - 0.06, q.y - b.y));
    return min(max(core, -seam), min(frame, rods));
}
float map(vec3 p) {
    vec3 a = p + vec3(0.0, 0.5, 0.0);
    vec3 b = p - vec3(-0.06, 0.2 + 0.03 * sin(time * 0.8), 0.0);
    b.xz *= rot(0.3 + 0.05 * sin(time * 0.5));
    return min(unit(a, vec3(0.98, 0.33, 0.42)), unit(b, vec3(0.86, 0.3, 0.38)));
}`,
        step: 0.75,
    },
    tower: {
        pitch: 0.3,
        yaw: 0.3,
        sway: 0.5,
        body: `
float map(vec3 p) {
    float r = length(p.xz);
    float d = max(r - 0.48 - 0.07 * smoothstep(-0.2, -1.0, p.y), abs(p.y + 0.2) - 0.82) * 0.95;
    d = min(d, cylinder(p - vec3(0.0, 0.58, 0.0), 0.62, 0.08, 0.02));
    // Battlements.
    float a = atan(p.x, p.z);
    a = (mod(a + 0.3927, 0.7854) - 0.3927) * r;
    float wall = max(abs(r - 0.56) - 0.06, abs(p.y - 0.78) - 0.16);
    d = min(d, max(wall, -max(0.1 - abs(a), 0.7 - p.y)));
    d = min(d, length(vec2(r - 0.5, p.y - 0.06)) - 0.03);
    // Gate and two slits.
    vec3 g = p - vec3(0.0, -0.74, 0.5);
    float gate = max(g.y > 0.0 ? length(g.xy) - 0.2 : abs(g.x) - 0.2, abs(g.z) - 0.2);
    d = max(d, -gate);
    vec3 s = vec3(abs(p.x) - 0.2, p.y - 0.28, p.z - 0.44);
    d = max(d, -box(s, vec3(0.035, 0.12, 0.14), 0.0));
    d = min(d, cylinder(p + vec3(0.0, 1.06, 0.0), 0.82, 0.05, 0.03));
    d = min(d, capsule(p, vec3(0.0, 0.6, 0.0), vec3(0.0, 1.3, 0.0), 0.02));
    vec3 f = p - vec3(0.2, 1.16, 0.03 * sin(p.x * 14.0 - time * 3.0));
    return min(d, max(box(f, vec3(0.2, 0.11, 0.012), 0.0), abs(f.y) * 0.9 - 0.11 + 0.25 * (f.x + 0.2)));
}`,
        step: 0.7,
    },
    shield: {
        pitch: 0.14,
        yaw: 0.45,
        sway: 0.5,
        body: `
float map(vec3 p) {
    p.y -= 0.02;
    vec2 q = vec2(abs(p.x), p.y * 0.9);
    float d2 = max(length(q - vec2(-0.72, 0.42)) - 1.6, q.y - 0.84 - 0.1 * cos(q.x * 3.4)) * 0.95;
    // The face bulges towards the viewer.
    float z = p.z - 0.2 * (1.0 - dot(q, q) * 0.6);
    float d = extrude(d2, z, 0.06, 0.02);
    d = min(d, extrude(abs(d2 + 0.05) - 0.05, z, 0.11, 0.02));
    float mark = min(segment(p.xy, vec2(-0.34, 0.06), vec2(-0.08, -0.22)), segment(p.xy, vec2(-0.08, -0.22), vec2(0.38, 0.36)));
    return min(d, extrude(mark - 0.075, z - 0.06, 0.07, 0.015));
}`,
        step: 0.65,
    },
    microscope: {
        pitch: 0.16,
        yaw: -0.5,
        sway: 0.3,
        body: `
float map(vec3 p) {
    vec3 q = p - vec3(0.11, 0.39, 0.0);
    q.xy *= rot(0.57);
    float tube = cylinder(q, 0.19, 0.4, 0.02);
    tube = min(tube, cylinder(q - vec3(0.0, 0.42, 0.0), 0.235, 0.05, 0.02));
    tube = min(tube, cylinder(q - vec3(0.0, 0.62, 0.0), 0.14, 0.18, 0.02));
    tube = min(tube, cylinder(q - vec3(0.0, 0.8, 0.0), 0.185, 0.06, 0.02));
    tube = min(tube, cylinder(q + vec3(0.0, 0.43, 0.0), 0.235, 0.06, 0.02));
    tube = min(tube, cylinder(q + vec3(0.0, 0.6, 0.0), 0.11, 0.14, 0.02));
    vec2 c = p.xy - vec2(0.02, -0.2);
    float arm = max(extrude(abs(length(c) - 0.72) - 0.1, p.z, 0.12, 0.03), 0.28 - c.x);
    arm = min(arm, box(p - vec3(0.36, -0.9, 0.0), vec3(0.12, 0.12, 0.12), 0.03));
    float stage = box(p - vec3(-0.14, -0.46, 0.0), vec3(0.54, 0.05, 0.36), 0.02);
    float lamp = cylinder(p - vec3(-0.3, -0.84, 0.0), 0.17, 0.09, 0.03);
    float knob = cylinder(vec3(p.x - 0.72, p.z, p.y + 0.12), 0.15, 0.25, 0.03);
    float foot = box(p - vec3(0.02, -1.04, 0.0), vec3(0.68, 0.09, 0.42), 0.06);
    return min(min(tube, arm), min(min(stage, lamp), min(knob, foot)));
}`,
        step: 0.85,
    },
    atom: {
        sway: 0.12,
        body: `
float shell(vec3 p, float turn, float speed) {
    p.xy *= rot(turn);
    p.yz *= rot(0.36);
    float a = time * speed + turn;
    float d = length(vec2(length(p.xz) - 1.16, p.y)) - 0.05;
    return min(d, length(p - vec3(cos(a), 0.0, sin(a)) * 1.16) - 0.13);
}
float map(vec3 p) {
    vec3 n = p;
    n.xz *= rot(time * 0.3);
    n.xy *= rot(0.4);
    vec3 q = abs(n) - 0.145;
    float core = length(q) - 0.17;
    core = min(core, length(n - vec3(0.0, 0.27, 0.0)) - 0.17);
    core = min(core, length(n + vec3(0.0, 0.27, 0.0)) - 0.17);
    return min(core, min(shell(p, 0.0, 0.9), min(shell(p, 1.0472, 0.7), shell(p, 2.0944, 0.8))));
}`,
        step: 0.8,
    },
} satisfies Record<string, ShapeSource>

export type Shape = keyof typeof shapes
