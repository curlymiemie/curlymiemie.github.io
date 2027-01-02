// 真的按手機返回鍵：地圖 → 首頁 → 縮到背景
import { execSync } from 'node:child_process';
const I = 'io.github.curlymiemie.six', sh = c => execSync(c, { encoding: 'utf8' }).trim(), wait = ms => new Promise(r => setTimeout(r, ms));
const T = await (await fetch('http://127.0.0.1:9222/json')).json(), ws = new WebSocket(T.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise((a, b) => { ws.onopen = a; ws.onerror = b; });
let n = 0; const w = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (w[m.id]) w[m.id](m); };
const ev = x => new Promise(r => { w[++n] = m => r(m.result?.exceptionDetails ? 'ERR ' + JSON.stringify(m.result.exceptionDetails).slice(0, 300) : m.result?.result?.value); ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression: x, awaitPromise: true, returnByValue: true } })); setTimeout(r, 6000, '沒有回應'); });
const S = () => ev(`[...document.querySelectorAll('.ov')].filter(e=>!e.hidden).map(e=>e.id).join('+')+' 收到返回 '+window.__bk`);
const top = () => sh(`adb shell dumpsys activity activities`).split('\n').find(l => /topResumedActivity/.test(l))?.trim() || '';
const back = async () => { sh('adb shell input keyevent 4'); await wait(2500); };
const out = (k, v) => console.log('檢查｜返回鍵 ' + k + '：' + v);
await ev(`window.__bk=0;Capacitor.addListener('App','backButton',()=>{window.__bk++});1`); await wait(500);
for (let i = 0; i < 4 && !(await ev(`!document.querySelector('#menu').hidden`)); i++) { out('目前', await S()); await back(); }
await ev(`document.querySelector('#bLadder').click()`); await wait(1000);
await ev(`{const g=document.querySelector('#itOv');if(!g.hidden)document.querySelector('#bItX').click()}1`);
out('地圖', await S()); out('焦點', sh('adb shell dumpsys window').split('\n').find(l => /mCurrentFocus/.test(l))); await back(); const a = await S(); out('按一次', a);
await back(); const t = top(); out('再按一次', t);
if (!a.startsWith('menu ') || t.includes(I)) { out('結果', '失敗'); console.log('檢查｜' + sh(`adb logcat -d | grep -iE "Capacitor|BackPress|WindowOnBack" | tail -40 || true`).replaceAll('\n', '\n檢查｜')); process.exit(1); }
out('結果', '通過'); process.exit(0);
