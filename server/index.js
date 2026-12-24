import http from 'http'; import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { createHash } from 'crypto'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', mp3: 'audio/mpeg', woff2: 'font/woff2', webmanifest: 'application/manifest+json', txt: 'text/plain; charset=utf-8' };
const cache = new Map(); let maker = null;
if (process.env.OPENAI_API_KEY && fs.existsSync(path.join(ROOT, '../voice/make.mjs'))) import('../voice/make.mjs').then(m => { maker = m; m.make(); });
function load(f) { const st = fs.statSync(f); let c = cache.get(f); if (!c || c.m !== st.mtimeMs) { const raw = fs.readFileSync(f), ext = path.extname(f).slice(1), text = /^(html|js|css|json|svg|webmanifest|txt)$/.test(ext); c = { m: st.mtimeMs, raw, gz: text ? zlib.gzipSync(raw, { level: 9 }) : null, type: TYPES[ext] || 'application/octet-stream', tag: '"' + createHash('sha1').update(raw).digest('base64').slice(0, 16) + '"' }; cache.set(f, c); } return c; }
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'), base = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex, nofollow' };
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, base); return res.end(); }
  if (u.pathname === '/api/health') { res.writeHead(200, { ...base, 'content-type': TYPES.json, 'cache-control': 'no-store' }); return res.end(JSON.stringify({ ok: true, app: 'evenfall', maker: maker ? maker.state() : null })); }
  if (maker && u.pathname.startsWith('/draft/')) { const b = maker.get(u.pathname.slice(7)); res.writeHead(b ? 200 : 404, { ...base, 'content-type': b?.type || 'text/plain' }); return res.end(b?.body); }
  let p; try { p = decodeURIComponent(u.pathname); } catch { p = '/404'; } if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT + path.sep)) { res.writeHead(404, base); return res.end(); }
  let c; try { c = load(f); } catch { res.writeHead(404, { ...base, 'content-type': TYPES.txt }); return res.end('Not found'); }
  const long = /^\/(vendor|fonts)\//.test(p), h = { ...base, 'content-type': c.type, etag: c.tag, 'cache-control': long ? 'public, max-age=604800' : 'no-cache', vary: 'accept-encoding', 'accept-ranges': 'bytes' };
  if (req.headers['if-none-match'] === c.tag) { res.writeHead(304, h); return res.end(); }
  const r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''); // phones ask for audio in pieces
  if (r && !c.gz) { const a = +r[1], b = Math.min(r[2] ? +r[2] : c.raw.length - 1, c.raw.length - 1); if (a > b) { res.writeHead(416, { ...h, 'content-range': `bytes */${c.raw.length}` }); return res.end(); } res.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${c.raw.length}`, 'content-length': b - a + 1 }); return res.end(req.method === 'HEAD' ? undefined : c.raw.subarray(a, b + 1)); }
  const gz = c.gz && /gzip/.test(req.headers['accept-encoding'] || ''); if (gz) h['content-encoding'] = 'gzip'; const body = gz ? c.gz : c.raw; h['content-length'] = body.length; res.writeHead(200, h); res.end(req.method === 'HEAD' ? undefined : body);
}).listen(process.env.PORT || 3000, '0.0.0.0', () => console.log('[evenfall] listening'));
