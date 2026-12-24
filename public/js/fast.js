// Runs the cloth in WebAssembly when the device has it; cloth.js alone does the same work, slower.
import { Cloth } from './cloth.js';
let mod = null; export async function ready(bytes) { try { mod = await WebAssembly.compile(bytes); return true; } catch { mod = null; return false; } }
export class FastCloth extends Cloth {
  constructor(...a) { super(...a); this.native = false; if (!mod) return; try {
      const x = new WebAssembly.Instance(mod, { m: { sin: Math.sin } }).exports, n = this.n, A = (T, len, src) => { const ptr = x.alloc(len * 4); return { ptr, T, len, src }; };
      const S = x.alloc(160), a = { p: A(Float32Array, 4 * n), q: A(Float32Array, 4 * n), v: A(Float32Array, 4 * n), nor: A(Float32Array, 4 * n), wt: A(Float32Array, n), tris: A(Int32Array, this.tris.length, this.tris), ei: A(Int32Array, this.ei.length, this.ei), el: A(Float32Array, this.el.length, this.el), hi: A(Int32Array, this.hi.length, this.hi), hk: A(Float32Array, this.hk.length, this.hk), pairs: A(Int32Array, 6 * n), gid: A(Int32Array, n), goff: A(Float32Array, 3 * n) };
      const M = x.memory.buffer; for (const k in a) { const b = a[k]; b.view = new b.T(M, b.ptr, b.len); if (b.src) b.view.set(b.src); } a.wt.view.set(this.w);
      this.x = x; this.a = a; this.S = S; this.I = new Int32Array(M, S, 40); this.F = new Float32Array(M, S, 40); this.I.set([n, this.el.length, this.hi.length / 4, this.tris.length / 3, 0, 10, 0, 0, a.p.ptr, a.q.ptr, a.v.ptr, a.nor.ptr, a.wt.ptr, a.tris.ptr, a.ei.ptr, a.el.ptr, a.hi.ptr, a.hk.ptr, a.pairs.ptr, a.gid.ptr, a.goff.ptr]); this.native = true;
    } catch (e) { this.native = false; } }
  setFabric(f) { super.setFabric(f); if (this.native) this.a.wt.view.set(this.w); }
  step(dt, sub) { if (!this.native) return super.step(dt, sub);
    const { p, v, nor, n, I, F, a, f, table: t } = this, h = dt / sub, P = a.p.view, V = a.v.view, N = a.nor.view, d = this.h * .75; this.guide(dt); this.findPairs(d); this.age += dt; this.time += dt;
    for (let i = 0, j = 0, k = 0; i < n; i++, j += 3, k += 4) { P[k] = p[j]; P[k + 1] = p[j + 1]; P[k + 2] = p[j + 2]; V[k] = v[j]; V[k + 1] = v[j + 1]; V[k + 2] = v[j + 2]; }
    a.pairs.view.set(this.pairs.subarray(0, this.np)); const g = this.grab; I[4] = this.np; I[5] = sub; I[6] = g ? g.ids.length : 0; if (g) { a.gid.view.set(g.ids); a.goff.view.set(g.off); F[33] = g.to[0]; F[34] = g.to[1]; F[35] = g.to[2]; }
    const late = Math.max(0, this.age - 2.2); F[21] = h; F[22] = f.bend; F[23] = .01966 * .65 / this.rho * h; F[24] = Math.exp(-h * (.25 + Math.min(5, late * 1.6) * (this.wind || g ? .15 : 1))); F[25] = f.mu; F[26] = t.R; F[27] = t.H; F[28] = t.T; F[29] = t.e; F[30] = d; F[31] = this.wind; F[32] = this.time;
    this.x.normals(this.S); this.x.run(this.S); this.x.normals(this.S);
    for (let i = 0, j = 0, k = 0; i < n; i++, j += 3, k += 4) { p[j] = P[k]; p[j + 1] = P[k + 1]; p[j + 2] = P[k + 2]; v[j] = V[k]; v[j + 1] = V[k + 1]; v[j + 2] = V[k + 2]; nor[j] = N[k]; nor[j + 1] = N[k + 1]; nor[j + 2] = N[k + 2]; }
    this.rms = F[36]; this.calm = this.rms < .35 && !this.wind && !g ? this.calm + dt : 0; }
}
