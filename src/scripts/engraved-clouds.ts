/**
 * Banks of cumulus drawn like an old copperplate sky: scalloped outlines, strokes that curl along each
 * billow, and ruled lines that thin out towards the base. Rendered by engraving.ts.
 */
export const clouds = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float ratio;
uniform float time;
uniform float lean;
uniform float rise;
uniform vec3 ink;
uniform vec3 paper;
out vec4 result;

float hash(float n) { return fract(sin(n * 127.1 + 11.7) * 43758.5453); }
float noise(float x) {
    float i = floor(x), f = fract(x);
    return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f));
}
float stroke(float d, float half_width, float aa) { return 1.0 - smoothstep(half_width - aa, half_width + aa, abs(d)); }

// Share of ink at p for one bank, or -1 outside it. Units are CSS pixels, y pointing up.
float bank(vec2 p, float seed, float cell, float base, float height, float aa) {
    // A slight tremble keeps the strokes from looking mechanical.
    p += 1.1 * vec2(sin(p.y * 0.09 + seed), sin(p.x * 0.07 + seed * 2.0));
    vec2 centre = vec2(0.0);
    float radius = 0.0;
    float key = 0.0;
    float edge = 0.0;
    if (p.y > base + height * 1.1 + cell * 1.3) return -1.0;
    // Billows are laid down in rows. Searching from the front, the first one found hides all others.
    for (int row = 3; row >= 0 && radius == 0.0; row--) {
        float depth = float(row) / 3.0;
        float w = cell * mix(0.72, 1.18, depth);
        float column = floor(p.x / w);
        for (int k = 2; k >= -2 && radius == 0.0; k--) {
            float i = column + float(k);
            float id = i * 7.0 + float(row) * 131.0 + seed * 17.0;
            float x = (i + 0.5 + (hash(id) - 0.5) * 0.7) * w;
            // Tall heaps and low gaps follow a slow curve along the bank.
            float heap = smoothstep(0.3, 0.8, noise(x / (cell * 5.2) + seed * 3.1));
            float spread = hash(id + 3.0);
            float r = w * (0.5 + 0.62 * spread * spread) * (0.42 + 0.9 * heap);
            float y = base + height * heap * (1.0 - depth * 0.88) * (0.78 + 0.3 * hash(id + 5.0)) - r * 0.5;
            vec2 away = p - vec2(x, y);
            // Each billow is made of a few smaller lobes.
            float lobes = r * (0.9 + 0.13 * abs(sin(atan(away.y, away.x) * 2.5 + id)));
            float inside = lobes - length(away);
            if (inside > 0.0) { centre = vec2(x, y); radius = r; key = id; edge = inside; }
        }
    }
    if (radius == 0.0) return p.y < base ? 0.0 : -1.0;

    vec2 q = p - centre;
    float d = edge;
    float angle = atan(q.y, q.x);
    float side = hash(key + 9.0) > 0.45 ? 1.0 : -1.0;
    vec2 n = q / radius;
    // The billow as a dome, lit from the upper left.
    float lit = clamp(0.52 + 0.5 * dot(vec3(n, sqrt(max(0.0, 1.0 - dot(n, n)))), normalize(vec3(-0.6, 0.72, 0.15))), 0.0, 1.0);

    float outline = stroke(d - 0.7, mix(0.95, 0.5, lit), aa);
    // Strokes following the rim. They start on one side and die away, so the edge seems to curl under.
    float sweep = smoothstep(-0.15, 0.95, cos(angle - (side > 0.0 ? 0.35 : 2.8)));
    float gap = 3.6;
    float lane = floor(d / gap);
    float reach = sweep * 1.25 - lane * gap / radius * 2.6 - 0.18 * hash(lane + key);
    float curl = stroke(mod(d, gap) - gap * 0.5, 0.95 * clamp(reach, 0.0, 1.0), aa) * step(0.06, reach) * step(1.0, lane);
    // Ruled shading in the lower body.
    float row = floor(p.y / 3.4);
    float body = smoothstep(0.74, 0.2, lit + 0.3 * (noise(p.x * 0.03 + row * 3.7) - 0.5));
    float rule = stroke(mod(p.y, 3.4) - 1.7, 0.8 * body, aa) * step(0.08, body);
    return max(outline, max(curl, rule));
}

void main() {
    vec2 p = gl_FragCoord.xy / ratio;
    vec2 box = size / ratio;
    float aa = 0.62 / ratio;
    float unit = clamp(box.x / 1440.0, 0.52, 1.25);
    float tall = box.y * rise;
    vec3 color = vec3(0.0);
    float alpha = 0.0;
    // From the nearest bank to the farthest, each showing through what is left open in front of it.
    for (int i = 2; i >= 0 && alpha < 0.99; i--) {
        float f = float(i);
        float near = f / 2.0;
        vec2 q = p + vec2(time * mix(2.2, 7.0, near) + lean * mix(6.0, 34.0, near) + 900.0 * f, 0.0);
        float base = box.y * mix(0.3, 0.06, near);
        float cover = bank(q, 2.0 + f * 5.0, mix(64.0, 124.0, near) * unit, base, tall * mix(0.78, 0.5, near), aa);
        if (cover < 0.0) continue;
        // Distant banks are paler, and every bank dissolves into mist at its foot.
        float foot = smoothstep(0.0, 0.3, (p.y - base * 0.35) / box.y + 0.04);
        float strength = cover * mix(0.42, 0.95, near) * foot;
        float solid = foot + strength - foot * strength;
        color += (1.0 - alpha) * (mix(paper * foot, ink, strength));
        alpha += (1.0 - alpha) * solid;
    }
    // Premultiplied: every bank was added with its own weight.
    result = vec4(color, alpha);
}`
