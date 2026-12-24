// Runs only while the clips are being made: speaks each chapter once per voice, then writes it back down with word times to check it.
import { CHAPTERS, STYLE, spoken } from './script.mjs';
const out = new Map(), log = [], VOICES = ['marin', 'cedar'], KEY = process.env.OPENAI_API_KEY, H = { authorization: 'Bearer ' + KEY };
export const get = k => out.get(k), state = () => ({ done: [...out.keys()], log });
const clean = s => String(s).replace(/sk-[\w*-]+/g, '[key]').slice(0, 300);
export async function make() {
  await Promise.all(VOICES.map(async v => { for (const c of CHAPTERS) { try {
    const r = await fetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: { ...H, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'gpt-4o-mini-tts', voice: v, input: spoken(c.text), instructions: STYLE, response_format: 'wav' }) });
    if (!r.ok) { log.push(`${v}/${c.id} speech ${r.status} ${clean(await r.text())}`); continue; }
    const wav = Buffer.from(await r.arrayBuffer()); out.set(`${v}/${c.id}.wav`, { type: 'audio/wav', body: wav });
    const f = new FormData(); f.set('file', new Blob([wav], { type: 'audio/wav' }), c.id + '.wav'); f.set('model', 'whisper-1'); f.set('response_format', 'verbose_json'); f.append('timestamp_granularities[]', 'word'); f.set('language', 'en');
    const t = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: H, body: f }); const body = await t.text(); if (!t.ok) log.push(`${v}/${c.id} words ${t.status} ${clean(body)}`); else out.set(`${v}/${c.id}.json`, { type: 'application/json', body });
  } catch (e) { log.push(`${v}/${c.id} ${clean(e.message)}`); } } })); log.push('finished');
}
