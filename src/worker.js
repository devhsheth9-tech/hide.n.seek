import { DurableObject } from 'cloudflare:workers';
import * as R from '../public/rules.js';

const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ'; // no vowels, so a code never spells a word
const CODE = /^[BCDFGHJKLMNPQRSTVWXZ]{5}$/;
const MAX = 8;
const TICK = 125;
const EMPTY_FOR = 10 * 60_000; // an empty party is deleted after this
const AWAY_FOR = 20_000;       // a player who drops out can come back within this
const QUICK_WAIT = 20_000;     // a quick game waits this long for more people, then bots fill in
const QUICK_SIZE = 5;          // a quick game has at least this many players
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// Strangers never see typed names: quick games hand out made-up ones.
const FIRST = ['Sneaky', 'Quiet', 'Speedy', 'Sleepy', 'Brave', 'Wobbly', 'Lucky', 'Jolly', 'Tiny', 'Fuzzy'];
const FRUIT = ['Mango', 'Biscuit', 'Noodle', 'Pepper', 'Waffle', 'Peanut', 'Pickle', 'Muffin', 'Papaya', 'Radish', 'Dumpling', 'Coconut'];

const newCode = () => Array.from(crypto.getRandomValues(new Uint32Array(5)), (n) => LETTERS[n % LETTERS.length]).join('');
const text = (s, status) => new Response(s, { status, headers: { 'Cache-Control': 'no-store' } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (req.headers.get('Origin') !== url.origin) return text('Not allowed', 403);

    if (url.pathname === '/api/party' && req.method === 'POST') {
      for (let i = 0; i < 5; i++) {
        const code = newCode();
        if (await env.PARTY.getByName(code).open(code)) return Response.json({ code }, { headers: { 'Cache-Control': 'no-store' } });
      }
      return text('Try again', 503);
    }
    if (url.pathname === '/api/quick' && req.method === 'POST') {
      const code = await env.QUICK.getByName('quick').find();
      return code ? Response.json({ code }, { headers: { 'Cache-Control': 'no-store' } }) : text('Try again', 503);
    }
    const code = url.pathname.match(/^\/api\/party\/([A-Z]{5})$/)?.[1];
    if (code && CODE.test(code)) {
      if (req.headers.get('Upgrade') !== 'websocket') return text('Expected a WebSocket', 426);
      return env.PARTY.getByName(code).fetch(req);
    }
    return text('Not found', 404);
  },
};

/* Knows which quick games are still waiting for players. */
export class Quick extends DurableObject {
  async find() {
    const now = Date.now(), all = (await this.ctx.storage.get('open')) ?? {};
    for (const c in all) if (all[c].until < now + 1500) delete all[c];
    let code = Object.keys(all).filter((c) => all[c].n < MAX).sort((a, b) => all[b].n - all[a].n)[0];
    for (let i = 0; !code && i < 5; i++) { const c = newCode(); if (await this.env.PARTY.getByName(c).open(c, true)) { code = c; all[c] = { n: 0, until: now + 30_000 }; } }
    if (code) all[code].n++;
    await this.ctx.storage.put('open', all);
    return code ?? null;
  }
  async put(code, n, until) {
    const all = (await this.ctx.storage.get('open')) ?? {};
    if (until) all[code] = { n, until }; else delete all[code];
    await this.ctx.storage.put('open', all);
  }
}

/* One party. The players list and scores are stored; positions live in memory only while a round runs. */
export class Party extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.live = new Map(); // player id -> position and effects during a round
    this.timer = null;
    ctx.blockConcurrencyWhile(async () => {
      this.s = (await ctx.storage.get('s')) ?? null;
      // a restart in the middle of a game loses the positions, so send everyone back to the lobby
      if (this.s && this.s.ph !== 'lobby') { this.reset(); this.s.note = 'The party restarted. Scores were cleared.'; await this.save(); await this.plan(); }
    });
  }
  async open(code, pub = false) {
    if (this.s) return false;
    this.s = { code, ph: 'lobby', host: 0, next: 1, ps: [], set: 'jungle', order: [], rd: 0, note: '', pub, at: 0, drv: 0 };
    await this.save();
    await this.plan();
    return true;
  }
  save() { return this.ctx.storage.put('s', this.s); }
  reset() { Object.assign(this.s, { ph: 'lobby', order: [], rd: 0, sk: 0 }); for (const p of this.s.ps) { p.sc = 0; p.play = false; p.vote = null; p.log = ''; }
    if (this.s.pub) { this.s.ps = this.s.ps.filter((p) => !p.bot); this.s.at = this.people().length ? Date.now() + QUICK_WAIT : 0; } else this.s.at = 0; }
  people() { return this.s.ps.filter((p) => !p.bot && p.on); }
  /* bots think on one player's device, the driver: someone here with the game on screen */
  drive() { const s = this.s, ok = (p) => p && !p.bot && p.on && !p.hid; if (!ok(this.player(s.drv))) s.drv = (this.people().find(ok) ?? this.people()[0])?.id ?? 0; if (!this.people().some((p) => p.id === s.host)) s.host = this.people()[0]?.id ?? s.host; }
  addBot() { const s = this.s, used = s.ps.map((p) => p.n), n = pick(FRUIT.filter((f) => !used.includes(f))) ?? 'Bot'; s.ps.push({ id: s.next++, key: '', bot: true, n, sc: 0, on: true, play: false, vote: null, log: '' }); }

  fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    if (!this.s) { server.send('{"t":"no","why":"No party has that code."}'); server.close(4004, 'no party'); }
    return new Response(null, { status: 101, webSocket: client });
  }
  tell(ws, m) { try { ws.send(JSON.stringify(m)); } catch {} }
  socks(id) { return this.ctx.getWebSockets().filter((w) => { const a = w.deserializeAttachment(); return a && (id === undefined || a.id === id); }); }
  to(id, m) { for (const w of this.socks(id)) this.tell(w, m); }
  all(m) { const j = JSON.stringify(m); for (const w of this.socks()) try { w.send(j); } catch {} }
  player(id) { return this.s.ps.find((p) => p.id === id); }
  hiders() { return this.s.ps.filter((p) => p.play && p.id !== this.s.sk); }
  room() {
    const s = this.s;
    return { t: 'room', code: s.code, ph: s.ph, host: s.host, set: s.set, sk: s.sk, rd: s.rd, of: s.order.length, note: s.note, tie: !!s.tie, pub: !!s.pub, drv: s.drv, wait: s.at ? Math.max(0, s.at - Date.now()) : 0,
      ps: s.ps.map((p) => ({ id: p.id, n: p.n, sc: p.sc, on: p.on, bot: !!p.bot, play: p.play, vote: p.vote, log: p.log })) };
  }
  async share() {
    this.drive(); await this.save(); this.all(this.room()); await this.plan();
    const s = this.s; if (s.pub) this.ctx.waitUntil(this.env.QUICK.getByName('quick').put(s.code, this.people().length, s.ph === 'lobby' && this.people().length ? s.at : 0).catch(() => {}));
  }
  /* one alarm covers everything that is due: the next phase, people who dropped out, an empty party */
  async plan() {
    const s = this.s; if (!s) return;
    const t = s.ps.filter((p) => !p.on).map((p) => p.gone + AWAY_FOR); if (s.at) t.push(s.at);
    if (this.people().length) s.empty = 0; else t.push(s.empty ||= Date.now() + EMPTY_FOR);
    if (t.length) await this.ctx.storage.setAlarm(Math.max(Date.now() + 50, Math.min(...t))); else await this.ctx.storage.deleteAlarm();
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 900 || !this.s) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    const s = this.s, a = ws.deserializeAttachment();
    if (!a) return m.t === 'hi' ? this.join(ws, m) : undefined;
    const p = this.player(a.id); if (!p) return;
    const host = s.host === p.id, L = this.live.get(p.id);
    switch (m.t) {
      case 'pos':
        if (L && [m.x, m.z, m.y, m.m].every(Number.isFinite)) {
          L.x = Math.max(-R.HALF, Math.min(R.HALF, m.x)); L.z = Math.max(-R.HALF, Math.min(R.HALF, m.z)); L.y = m.y % 7; L.m = Math.max(0, Math.min(9, m.m)); L.d = !!m.d; L.h = Number.isFinite(m.h) ? Math.max(0, Math.min(8, m.h)) : 0;
        }
        return;
      case 'catch': { const by = m.by && p.id === s.drv ? this.player(m.by) : null; return this.grab(by?.bot ? by : p, m.id); }
      case 'bp':
        if (p.id === s.drv && Array.isArray(m.b)) for (const b of m.b.slice(0, MAX)) {
          if (!Array.isArray(b) || !b.every(Number.isFinite) || !this.player(b[0])?.bot) continue;
          const B = this.live.get(b[0]); if (B) { B.x = Math.max(-R.HALF, Math.min(R.HALF, b[1])); B.z = Math.max(-R.HALF, Math.min(R.HALF, b[2])); B.y = b[3] % 7; B.d = !!b[4]; B.m = Math.max(0, Math.min(9, b[5])); }
        }
        return;
      case 'hid': if (!!p.hid !== !!m.v) { p.hid = !!m.v; await this.share(); } return;
      case 'bot':
        if (!host || s.ph !== 'lobby' || s.pub) return;
        for (let i = 0; i < Math.min(7, Math.abs(m.n | 0)); i++) if (m.n > 0) { if (s.ps.length < MAX) this.addBot(); } else { const at = s.ps.findLastIndex((q) => q.bot); if (at >= 0) s.ps.splice(at, 1); }
        return this.share();
      case 'now': if (s.pub && s.ph === 'lobby' && this.people().length === 1) await this.begin(); return;
      case 'vote': if (s.ph === 'lobby' && R.SETTINGS.includes(m.set)) { p.vote = m.set; await this.share(); } return;
      case 'start': if (host && !s.pub && s.ph === 'lobby') await this.begin(); return;
      case 'next': if (host && !s.pub && s.ph === 'end') await this.nextRound(); return;
      case 'lobby': if (host && !s.pub && (s.ph === 'win' || s.ph === 'end')) { this.reset(); s.note = ''; await this.share(); } return;
      case 'bye': ws.serializeAttachment(null); ws.close(1000, 'bye'); await this.drop(p.id); return;
    }
  }
  async join(ws, m) {
    const s = this.s, key = String(m.key ?? '').slice(0, 64); let name = String(m.name ?? '').replace(/[\p{C}<>]/gu, '').trim().slice(0, 12) || 'Player';
    if (key.length < 16) return;
    if (s.pub) for (let i = 0; i < 20; i++) { name = `${pick(FIRST)} ${pick(FRUIT)}`; if (!s.ps.some((q) => q.n === name)) break; }
    let p = s.ps.find((q) => q.key === key);
    if (!p) {
      if (s.ps.length >= MAX && s.ph === 'lobby') { const at = s.ps.findLastIndex((q) => q.bot); if (at >= 0) s.ps.splice(at, 1); } // people come before bots
      if (s.ps.length >= MAX) { this.tell(ws, { t: 'no', why: 'This party is full. It holds 8 players.' }); return ws.close(4003, 'full'); }
      p = { id: s.next++, key, n: name, sc: 0, on: true, play: false, vote: null, log: '' };
      s.ps.push(p);
    } else for (const w of this.socks(p.id)) { w.serializeAttachment(null); w.close(4001, 'opened again'); }
    p.on = true; p.gone = 0; p.hid = false;
    if (!s.host) s.host = p.id;
    if (s.pub && s.ph === 'lobby') { if (!s.at) s.at = Date.now() + QUICK_WAIT; if (this.people().length >= MAX) s.at = Math.min(s.at, Date.now() + 3000); }
    ws.serializeAttachment({ id: p.id });
    this.tell(ws, { t: 'you', id: p.id });
    await this.share();
    if (this.timer && this.live.has(p.id)) this.tell(ws, this.snap(p));
  }
  async webSocketClose(ws) { try { ws.close(1000, 'bye'); } catch {} await this.left(ws); }
  async webSocketError(ws) { await this.left(ws); }
  async left(ws) {
    const a = ws.deserializeAttachment(); if (!a || !this.s) return;
    ws.serializeAttachment(null);
    const p = this.player(a.id);
    if (!p || this.socks(p.id).some((w) => w !== ws)) return;
    p.on = false; p.gone = Date.now();
    await this.share();
  }
  async drop(id) { // a player is gone for good
    const s = this.s, was = s.sk === id && (s.ph === 'hide' || s.ph === 'seek');
    const p = this.player(id); if (!p) return;
    s.ps = s.ps.filter((q) => q !== p); this.live.delete(id);
    const at = s.order.indexOf(id);
    if (at > s.rd) s.order.splice(at, 1);
    if (s.ph !== 'lobby' && !s.ps.some((q) => !q.bot)) { this.stop(); this.reset(); s.at = 0; }
    else if (s.ph !== 'lobby' && s.ps.filter((q) => q.play).length < 2) { this.stop(); this.reset(); s.note = 'Not enough players left, so the game stopped.'; }
    else if (was) return this.finish(`${p.n} was the seeker and left.`);
    else if (s.ph === 'seek' && this.hiders().every((q) => this.live.get(q.id)?.out)) return this.finish('');
    await this.share();
  }
  async alarm() {
    if (!this.s) return;
    const now = Date.now();
    for (const p of [...this.s.ps]) if (!p.on && now - p.gone >= AWAY_FOR - 500) await this.drop(p.id);
    const s = this.s;
    if (!this.people().length && s.empty && now >= s.empty - 500) { this.stop(); this.s = null; await this.ctx.storage.deleteAll(); return; }
    if (s.at && now >= s.at - 100) { // a quick game moves on by itself
      s.at = 0;
      if (s.ph === 'lobby') { if (this.people().length) return this.begin(); }
      else if (s.ph === 'end') return this.nextRound();
      else if (s.ph === 'win') { this.reset(); s.note = ''; return this.share(); }
    }
    await this.plan();
  }

  /* ---- a game: everyone is the seeker once ---- */
  async begin() {
    const s = this.s; s.at = 0;
    if (s.pub) while (s.ps.filter((p) => p.on).length < QUICK_SIZE && s.ps.length < MAX) this.addBot();
    const here = s.ps.filter((p) => p.on);
    if (here.length < 2) { s.note = 'You need at least 2 players.'; return this.share(); }
    const n = {}; for (const p of here) if (p.vote) n[p.vote] = (n[p.vote] ?? 0) + 1;
    const top = Math.max(0, ...Object.values(n)), won = top ? Object.keys(n).filter((k) => n[k] === top) : R.SETTINGS;
    s.set = won[Math.floor(Math.random() * won.length)]; s.tie = top > 0 && won.length > 1; s.note = '';
    for (const p of s.ps) { p.sc = 0; p.play = p.on; p.log = ''; }
    s.order = here.map((p) => p.id); for (let i = s.order.length; i > 1;) { const j = Math.floor(Math.random() * i--); [s.order[i], s.order[j]] = [s.order[j], s.order[i]]; }
    s.rd = 0; await this.round();
  }
  async nextRound() {
    const s = this.s; s.rd++;
    while (s.rd < s.order.length && !this.player(s.order[s.rd])) s.rd++;
    if (s.rd >= s.order.length) { s.ph = 'win'; s.at = s.pub ? Date.now() + 10_000 : 0; return this.share(); }
    await this.round();
  }
  async round() {
    const s = this.s; s.sk = s.order[s.rd]; s.ph = 'hide'; s.note = ''; s.at = 0;
    this.live.clear();
    const hs = this.hiders();
    hs.forEach((p, i) => { const a = i / hs.length * 6.283; this.live.set(p.id, { x: Math.sin(a) * 3.7, z: Math.cos(a) * 3.7, y: a + Math.PI, m: 0, d: false, out: false, a: {}, fx: {} }); });
    this.live.set(s.sk, { x: 0, z: 1.2, y: 0, m: 0, d: false, out: false, a: {}, fx: {} });
    this.left_ = R.COUNT; this.last = Date.now();
    await this.share();
    clearInterval(this.timer); this.timer = setInterval(() => this.tick(), TICK);
  }
  stop() { clearInterval(this.timer); this.timer = null; this.live.clear(); }
  give(id, k, t) { const L = this.live.get(id); if (!L) return; L.fx[k] = t; if (this.player(id)?.bot) this.to(this.s.drv, { t: 'bfx', id, k, s: t }); else this.to(id, { t: 'fx', k, s: t }); }
  tick() {
    const now = Date.now(), dt = Math.min(1, (now - this.last) / 1000), s = this.s; this.last = now;
    if (!s || (s.ph !== 'hide' && s.ph !== 'seek')) return this.stop();
    const before = this.left_; this.left_ -= dt;
    if (s.ph === 'hide' && this.left_ <= 0) { s.ph = 'seek'; this.left_ = R.SEEK_PARTY; this.ctx.waitUntil(this.share()); return; }
    for (const L of this.live.values()) for (const k in L.fx) if ((L.fx[k] -= dt) <= 0) delete L.fx[k];
    if (s.ph === 'seek') {
      if (this.left_ <= 0) { this.ctx.waitUntil(this.finish('')); return; }
      const T = R.SEEK_PARTY, crossed = (n) => Math.floor((T - this.left_) / n) > Math.floor((T - before) / n), S = this.live.get(s.sk);
      if (crossed(R.POWER_EVERY)) {
        const k = R.rollPower(); this.give(s.sk, k, R.POWERS[k].t); this.all({ t: 'power', k });
        if (k === 'freeze') for (const p of this.hiders()) { const L = this.live.get(p.id); if (L && !L.out && Math.hypot(L.x - S.x, L.z - S.z) < R.FREEZE_R) this.give(p.id, 'frozen', R.POWERS.freeze.t); }
      }
      if (crossed(R.CURSE_EVERY)) for (const p of this.hiders()) { const L = this.live.get(p.id); if (!L || L.out) continue; const k = R.rollCurse(); if (k) this.give(p.id, k, R.CURSES[k].t); else this.to(p.id, { t: 'fx', k: null }); }
      for (const p of this.hiders()) { const L = this.live.get(p.id); if (L && !L.out) L.mark = R.stay(L.a, L, dt, L.fx.frozen || L.fx.gum); }
    }
    for (const w of this.socks()) { const p = this.player(w.deserializeAttachment().id); if (p) this.tell(w, this.snap(p)); }
  }
  snap(to) {
    const s = this.s, F = R.FLAG, r = (n) => Math.round(n * 100) / 100, ps = [];
    for (const [id, L] of this.live) {
      if (s.ph === 'hide' && to.id === s.sk) break; // the seeker gets no positions while counting
      ps.push([id, r(L.x), r(L.z), r(L.y), L.d ? 1 : 0, r(L.m), (L.mark ? F.mark : 0) | (L.out ? F.out : 0) | (L.fx.glow || L.fx.squeak ? F.shine : 0) | (L.fx.head ? F.head : 0) | (L.fx.frozen ? F.frozen : 0) | (this.player(id)?.on ? 0 : F.away), r(L.h ?? 0)]);
    }
    return { t: 'tick', left: r(this.left_), ps };
  }
  grab(p, id) {
    const s = this.s, S = this.live.get(p.id), L = this.live.get(id);
    if (s.ph !== 'seek' || id === s.sk || !S || !L || L.out || S.fx.butter || S.fx.swap || (p.id !== s.sk && !S.out)) return;
    if (Math.hypot(S.x - L.x, S.z - L.z) > (S.fx.net ? R.NET_REACH : R.REACH) + 2) return; // 2 m of slack for lag
    L.out = true; L.mark = false; L.fx = { swap: R.SWAP }; // the caught player joins the seekers after a moment
    S.n = (S.n ?? 0) + 1;
    this.all({ t: 'found', id, by: p.id });
    if (this.hiders().every((q) => this.live.get(q.id)?.out)) this.ctx.waitUntil(this.finish(''));
  }
  async finish(note) {
    const s = this.s, hs = this.hiders(); let got = 0;
    if (s.ph !== 'seek' && s.ph !== 'hide') return;
    const counted = s.ph === 'seek' && !note;
    for (const p of hs) {
      const L = this.live.get(p.id), n = L?.n ?? 0;
      if (L?.out) { got++; p.sc += n; p.log = n ? `Found, then helped find ${n}, +${n}` : 'Found'; }
      else { if (counted) p.sc += 3; p.log = counted ? 'Never found, +3' : 'No points this round'; }
    }
    const sk = this.player(s.sk), n = this.live.get(s.sk)?.n ?? 0;
    if (sk) { const b = n + (hs.length && got === hs.length ? 2 : 0); sk.sc += b; sk.log = `Seeker, found ${n} of ${hs.length}, +${b}`; }
    this.stop(); s.ph = 'end'; s.note = note; s.at = s.pub ? Date.now() + 8000 : 0; await this.share();
  }
}
