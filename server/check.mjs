// 檢查線上的伺服器：node check.mjs [網址]
import WebSocket from 'ws';import assert from 'node:assert';
const base = process.argv[2] || 'wss://game.yilu-design.com', room = Array.from(crypto.getRandomValues(new Uint8Array(6)), v => 'abcdefghjkmnpqrstuvwxyz23456789'[v % 31]).join('');
const open = (d, origin = 'https://curlymiemie.github.io') => new Promise((res, rej) => { const w = new WebSocket(`${base}/r/zz6-${room}?d=${d}`, { origin, handshakeTimeout: 10000 }); w.got = []; w.end = new Promise(r => w.on('close', r)); w.on('message', m => w.got.push(m.toString())); w.on('open', () => res(w)); w.on('error', rej); });
const wait = ms => new Promise(r => setTimeout(r, ms));
const a = await open('checka'), b = await open('checkb'); await wait(800); assert.equal(a.got[0], 'hi'); assert.equal(b.got[0], 'hi'); console.log('✓ 兩個人進得了同一間房');
const t = Date.now(); a.send(JSON.stringify({ id: 'a', n: 1, p: { nm: '測試' } })); while (b.got.length < 2 && Date.now() - t < 5000) await wait(5); assert.equal(JSON.parse(b.got[1]).p.nm, '測試'); console.log('✓ 訊息傳得到，花了', Date.now() - t, '毫秒');
const c = await open('checkc'); assert.equal(await c.end, 4003); console.log('✓ 第三個人進不來');
await assert.rejects(open('checkd', 'https://example.com')); console.log('✓ 擋掉別的網站');
a.close(); b.close(); console.log('線上正常'); setTimeout(() => process.exit(0), 300);
