// Turns a flat outline (inches, centred on the table) into an irregular triangle mesh, so folds don't line up with a grid.
import Delaunator from '../vendor/delaunator.js';
import { rng } from './rng.js';
export function discMesh(R, h, seed = 1) { const n = Math.max(24, Math.round(2 * Math.PI * R / h)), ring = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; ring.push([R * Math.cos(a), R * Math.sin(a)]); } return build(ring, h, seed, (x, y) => R - Math.hypot(x, y)); }
export function polyMesh(poly, h, seed = 1) { // convex, anticlockwise
  const ring = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / h)); for (let k = 0; k < n; k++) ring.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); });
  const E = poly.map((p, i) => { const q = poly[(i + 1) % poly.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / L, (q[0] - p[0]) / L, p[0], p[1]]; });
  return build(ring, h, seed, (x, y) => { let d = 1e9; for (const e of E) d = Math.min(d, (x - e[2]) * e[0] + (y - e[3]) * e[1]); return d; }); }
function build(ring, h, seed, inside) {
  const r = rng(seed), pts = ring.map(p => p.slice()); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of ring) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const dy = h * Math.sqrt(3) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, ny = Math.ceil((y1 - y0) / 2 / dy), nx = Math.ceil((x1 - x0) / 2 / h) + 1;
  for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) { const x = cx + (i + (j & 1) / 2) * h + (r() - .5) * h * .42, y = cy + j * dy + (r() - .5) * h * .42; if (inside(x, y) > h * .62) pts.push([x, y]); }
  const nb = ring.length, n = pts.length; let c = new Float64Array(n * 2); pts.forEach((p, i) => { c[2 * i] = p[0]; c[2 * i + 1] = p[1]; });
  for (let it = 0; it < 3; it++) { const t = new Delaunator(c).triangles, s = new Float64Array(n * 2), k = new Float64Array(n); for (let i = 0; i < t.length; i += 3) for (let a = 0; a < 3; a++) { const u = t[i + a]; for (let b = 1; b < 3; b++) { const v = t[i + (a + b) % 3]; s[2 * u] += c[2 * v]; s[2 * u + 1] += c[2 * v + 1]; k[u]++; } } for (let i = nb; i < n; i++) { c[2 * i] += .5 * (s[2 * i] / k[i] - c[2 * i]); c[2 * i + 1] += .5 * (s[2 * i + 1] / k[i] - c[2 * i + 1]); } }
  const t = new Delaunator(c).triangles, tris = []; for (let i = 0; i < t.length; i += 3) { let [a, b, d] = [t[i], t[i + 1], t[i + 2]]; const A = (c[2 * b] - c[2 * a]) * (c[2 * d + 1] - c[2 * a + 1]) - (c[2 * d] - c[2 * a]) * (c[2 * b + 1] - c[2 * a + 1]); if (Math.abs(A) < h * h * .02) continue; tris.push(...(A > 0 ? [a, b, d] : [a, d, b])); }
  return { n, nb, rest: Float32Array.from(c), tris: Uint32Array.from(tris) };
}
