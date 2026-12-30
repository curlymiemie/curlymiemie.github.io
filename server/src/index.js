// 六捲咩疊疊消的連線伺服器：把同一間房兩個人的訊息互相轉送。
// 不使用儲存空間，也不寫紀錄；人都離開後就什麼都不剩。
import { DurableObject } from 'cloudflare:workers';
import { badName, cleanName, BLANK } from './words.js';

const PEOPLE = 2;          // 一間房最多幾支手機
const MAX_BYTES = 4096;    // 一則訊息最大
const BURST = 20, PER_SEC = 8, MAX_DROP = 100; // 傳訊頻率：平均每秒 8 則，超過丟掉，一直洗就斷線
const STALE = 45000;       // 這麼久沒動靜的連線，房間滿時讓出位置（遊戲每 15 秒會報到一次）
const ROOM = /^\/r\/zz6-([a-z0-9]{6})$/, DEV = /^[a-z0-9]{1,12}$/, ID = /^[a-z0-9]{1,12}$/;
// 斷線代碼：4001 同一支手機開了新連線、4002 太久沒動靜、4003 房間滿了、4008 洗訊息

export default {
  async fetch(req, env) {
    const url = new URL(req.url), m = url.pathname.match(ROOM);
    if (!m) return url.pathname === '/' ? Response.redirect('https://curlymiemie.github.io/', 302) : new Response('not found', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('need websocket', { status: 426 });
    const allow = (env.ALLOW_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    if (!allow.includes(req.headers.get('Origin') || '')) return new Response('forbidden', { status: 403 });
    if (!DEV.test(url.searchParams.get('d') || '')) return new Response('bad request', { status: 400 });
    return env.ROOM.get(env.ROOM.idFromName(m[1])).fetch(req);
  },
};

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rate = new WeakMap();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); // 報到由平台直接回，不用叫醒程式
  }
  seen(ws) { return Math.max(ws.deserializeAttachment()?.t || 0, +(this.ctx.getWebSocketAutoResponseTimestamp(ws) || 0)); }
  async fetch(req) {
    const d = new URL(req.url).searchParams.get('d'), now = Date.now();
    const [client, server] = Object.values(new WebSocketPair());
    let others = this.ctx.getWebSockets().filter(w => w.readyState === 1);
    for (const w of others) if (w.deserializeAttachment()?.d === d) shut(w, 4001, 'replaced');
    others = others.filter(w => w.deserializeAttachment()?.d !== d);
    if (others.length >= PEOPLE) for (const w of others) if (now - this.seen(w) > STALE) shut(w, 4002, 'stale');
    if (others.filter(w => w.readyState === 1).length >= PEOPLE) { server.accept(); server.close(4003, 'full'); return new Response(null, { status: 101, webSocket: client }); }
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ d, t: now });
    server.send('hi');
    return new Response(null, { status: 101, webSocket: client });
  }
  allow(ws) {
    const now = Date.now(), r = this.rate.get(ws) || { t: now, left: BURST, drop: 0 };
    r.left = Math.min(BURST, r.left + (now - r.t) / 1000 * PER_SEC); r.t = now; this.rate.set(ws, r);
    if (r.left >= 1) { r.left--; return true; }
    if (++r.drop > MAX_DROP) shut(ws, 4008, 'too many');
    return false;
  }
  webSocketMessage(ws, msg) {
    if (ws.readyState !== 1) return;
    if (typeof msg !== 'string' || msg.length > MAX_BYTES) return shut(ws, 1009, 'too big');
    if (!this.allow(ws)) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    if (!m || typeof m !== 'object' || !ID.test(m.id || '') || !Number.isSafeInteger(m.n)) return;
    const a = ws.deserializeAttachment();
    if (!a.id) { a.id = m.id; ws.serializeAttachment(a); }
    if (a.id !== m.id) return;                       // 不能冒充別人
    const out = { id: a.id, n: m.n };
    if (m.bye) out.bye = 1;
    else {
      if (!m.p || typeof m.p !== 'object' || Array.isArray(m.p)) return;
      out.p = m.p; out.p.d = a.d;                    // 裝置代碼以連線時的為準
      if (out.p.nm !== undefined) {
        const nm = cleanName(out.p.nm); out.p.nm = badName(nm) ? BLANK : nm;
        if (out.p.nm !== nm && !this.rate.get(ws).told) { this.rate.get(ws).told = true; ws.send('name'); }
      }
    }
    const s = JSON.stringify(out);
    for (const o of this.ctx.getWebSockets()) if (o !== ws && o.readyState === 1) try { o.send(s); } catch {}
  }
  webSocketClose(ws, code) { shut(ws, code === 1000 || (code >= 3000 && code <= 4999) ? code : 1000); }
  webSocketError(ws) { shut(ws, 1011); }
}
function shut(ws, code, why) { try { ws.close(code, why); } catch {} }
