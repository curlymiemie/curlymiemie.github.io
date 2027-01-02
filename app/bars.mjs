// 量遊戲畫面在螢幕上的位置：不能伸到上面的狀態列、下面的三個系統鍵底下
import { execSync } from 'node:child_process';
const sh = c => execSync(c, { encoding: 'utf8', maxBuffer: 1e8 });
const last = s => s.trim().match(/(\d+)(?:x(\d+))?\s*$/), d = +last(sh('adb shell wm density'))[1] / 160, H = +last(sh('adb shell wm size'))[2];
let top, hgt;
for (let i = 0; i < 10 && hgt === undefined; i++) {
  const st = [];
  for (const l of sh('adb shell dumpsys activity io.github.curlymiemie.six').split('\n')) {
    const m = l.match(/^(\s*)\S.*\{\S+ .*?(-?\d+),(-?\d+)-(-?\d+),(-?\d+)/); if (!m) continue;
    while (st.length && st.at(-1)[0] >= m[1].length) st.pop();
    st.push([m[1].length, +m[3]]);
    if (/WebView\{/.test(l)) { top = st.reduce((a, b) => a + b[1], 0); hgt = m[5] - m[3]; break; }
  }
  if (hgt === undefined) await new Promise(r => setTimeout(r, 2000));
}
if (hgt === undefined) { console.log('::error::量不到遊戲畫面'); process.exit(1); }
const a = Math.round(top / d), b = Math.round((H - top - hgt) / d);
console.log(`檢查｜系統列 螢幕高 ${Math.round(H / d)}，上面空 ${a}，下面空 ${b}（三個系統鍵要 48）`);
if (a < 23 || b < 47) { console.log('::error::遊戲畫面壓到系統列'); process.exit(1); }
