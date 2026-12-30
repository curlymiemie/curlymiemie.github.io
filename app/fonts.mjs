// 把遊戲會用到的字型抓下來放進 App，沒網路也一樣好看。只拿畫面用得到的字
import fs from 'node:fs';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const get = async (u, bin) => {
  for (let i = 0; ; i++) {
    try { const r = await fetch(u, { headers: { 'user-agent': UA } }); if (!r.ok) throw new Error(r.status + ' ' + u); return bin ? Buffer.from(await r.arrayBuffer()) : await r.text(); }
    catch (e) { if (i > 3) throw e; await new Promise(r => setTimeout(r, 1500 * (i + 1))); }
  }
};
export async function fonts(used) {
  const css = await get('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Huninn&family=M+PLUS+Rounded+1c:wght@700;800&display=swap');
  const has = r => r.split(',').some(x => { const [a, b] = x.trim().slice(2).split('-').map(h => parseInt(h, 16)); for (const c of used) if (c >= a && c <= (b || a)) return true; return false; });
  const faces = [...css.matchAll(/@font-face\s*{[^}]*}/g)].map(m => m[0]).filter(f => { const r = f.match(/unicode-range:\s*([^;]+);/); return !r || has(r[1]); });
  fs.mkdirSync('www/fonts', { recursive: true });
  const seen = new Map(); let out = '', size = 0;
  const urls = [...new Set(faces.map(f => f.match(/url\((https:[^)]+)\)/)[1]))];
  for (let i = 0; i < urls.length; i += 12) await Promise.all(urls.slice(i, i + 12).map(async (u, k) => { const b = await get(u, true), n = `f${i + k}.woff2`; size += b.length; fs.writeFileSync('www/fonts/' + n, b); seen.set(u, n); }));
  for (const f of faces) out += f.replace(/url\((https:[^)]+)\)/, (_, u) => `url(${seen.get(u)})`) + '\n';
  if (urls.length < 10) throw new Error('字型太少：' + urls.length);
  fs.writeFileSync('www/fonts/fonts.css', out);
  // 字型授權要求一起附上
  const lic = [['Baloo 2', 'baloo2'], ['Huninn', 'huninn'], ['M PLUS Rounded 1c', 'roundedmplus1c']];
  let L = ''; for (const [n, d] of lic) L += `===== ${n} =====\n` + await get(`https://raw.githubusercontent.com/google/fonts/main/ofl/${d}/OFL.txt`) + '\n\n';
  fs.writeFileSync('www/fonts/OFL.txt', L);
  console.log(`字型 ${urls.length} 個檔，${(size / 1e6).toFixed(1)} MB`);
}
