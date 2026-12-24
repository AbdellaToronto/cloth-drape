import { FastCloth, ready } from './fast.js'; import { FABRICS } from './cloth.js'; import { discMesh, polyMesh } from './mesh.js'; import { rng } from './rng.js';
let c = null, mode = 'hold', sub = 10, slow = 0, cost = 6, lift = null, seed = 1, from = null, y = 42, told = false, id = 0;
const spare = [];
const act = {
  async init(m) { try { const r = await fetch(m.wasm); await ready(await r.arrayBuffer()); } catch { } postMessage({ t: 'ready' }); },
  make(m) { id = m.id; seed = m.seed || 1; y = m.y; const mesh = m.r ? discMesh(m.r, m.h, seed) : polyMesh(m.poly, m.h, seed); c = new FastCloth(mesh, m.table, FABRICS[m.fabric]); c.flat(y, () => .5, 0); mode = 'hold'; told = false; spare.length = 0; postMessage({ t: 'mesh', id, mesh: { n: mesh.n, nb: mesh.nb, rest: mesh.rest, tris: mesh.tris } }); frame(true); },
  drop(m) { if (!c) return; if (m.fabric) c.setFabric(FABRICS[m.fabric]); c.flat(y, rng(m.seed || (Math.random() * 1e6 | 0)), m.tilt ?? 1); mode = 'fall'; told = false; },
  lift(m) { if (!c) return; from = c.p.slice(); lift = { t: 0, secs: m.secs || 1.1 }; mode = 'lift'; told = false; },
  wind(m) { if (c) { c.wind = m.v; if (m.v) { mode = 'fall'; told = false; c.calm = 0; } else c.age = Math.min(c.age, 2.4); } },
  fabric(m) { if (c) { c.setFabric(FABRICS[m.fabric]); if (mode === 'rest') mode = 'fall'; c.age = 0; told = false; } },
  grab(m) { if (!c || mode === 'hold' || mode === 'lift') return; c.pick(m.i, 3.2); mode = 'fall'; told = false; }, pull(m) { if (c?.grab) c.grab.to = m.to; }, free() { if (c) { c.grab = null; c.age = Math.min(c.age, 2.4); } },
  tick(m) { if (m.buf) spare.push(m.buf); if (!c) return postMessage({ t: 'idle', id, cost }); const dt = Math.min(m.dt, 1 / 24) * (m.speed || 1), t0 = performance.now(); let busy = true;
    if (mode === 'fall') { c.step(dt, Math.max(4, Math.round(sub * dt * 60))); if (c.calm > .5) { mode = 'rest'; } cost = cost * .9 + (performance.now() - t0) * .1; if (cost > 15 && sub > 7) { if (++slow > 20) { sub--; slow = 0; } } }
    else if (mode === 'lift') { lift.t += m.dt / lift.secs; const k = Math.min(1, lift.t), e = k * k * (3 - 2 * k); for (let i = 0; i < c.n; i++) { const X = c.rest[2 * i], Z = -c.rest[2 * i + 1], r = Math.min(1, e * 1.25), j = 3 * i; c.p[j] = from[j] + (X - from[j]) * e; c.p[j + 1] = from[j + 1] + (y - from[j + 1]) * r; c.p[j + 2] = from[j + 2] + (Z - from[j + 2]) * e; } c.normals(); if (k >= 1) { c.flat(y, () => .5, 0); c.normals(); mode = 'hold'; postMessage({ t: 'lifted', id }); } }
    else busy = false; frame(busy); },
};
function frame(busy) { if (!busy) return postMessage({ t: 'idle', id, cost }); if (c.age === 0 || mode === 'hold') c.normals(); c.cavity(); const n = c.n, buf = spare.pop(), F = buf && buf.byteLength === n * 28 ? new Float32Array(buf) : new Float32Array(n * 7); F.set(c.p, 0); F.set(c.nor, 3 * n); F.set(c.cav, 6 * n); const msg = { t: 'frame', id, n, buf: F.buffer, mode, cost, sub }; if (!told && (mode === 'rest' || (mode === 'fall' && c.age > 2 && !c.wind && !c.grab))) { told = true; const h = c.hem(); msg.rest = { folds: h.folds, r: h.r, y: h.y, stretch: c.stretch() }; } postMessage(msg, [F.buffer]); }
self.onmessage = e => act[e.data.t]?.(e.data);
