// 把網頁版複製進 App。只有 App 需要的東西在這裡加，網頁版不動
import fs from 'node:fs';
import { fonts } from './fonts.mjs';
fs.rmSync('www', { recursive: true, force: true });
fs.mkdirSync('www');
for (const f of fs.readdirSync('..')) if (/\.mp3$|^icon-.*\.png$|^(manifest\.webmanifest)$/.test(f)) fs.copyFileSync('../' + f, 'www/' + f);
const put = (from, to, list) => {
  let s = fs.readFileSync('../' + from, 'utf8');
  for (const [a, b] of list) { if (s.split(a).length !== 2) throw new Error('找不到要改的地方：' + a.slice(0, 60)); s = s.replace(a, () => b); }
  fs.writeFileSync('www/' + to, s);
};
// 商店規定：App 裡要點得到隱私權說明
put('index.html', 'index.html', [
  ['<details>\n      <summary class="lbl sm">詳細規則</summary>', '<p class="note" style="margin:14px 0"><a href="privacy.html" style="color:inherit">隱私權說明</a></p>\n    <details>\n      <summary class="lbl sm">詳細規則</summary>'],
  ['<link rel="preconnect" href="https://fonts.googleapis.com">\n', ''],
  ['https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Huninn&family=Noto+Sans+TC:wght@500;800&display=swap', 'fonts/fonts.css'],
  ["if(LANG==='ja'){const l=document.createElement('link')", "if(0){const l=document.createElement('link')"],
  // 從邀請連結（miemie6://join?r=房間碼）打開 App：直接到連線畫面
  ['requestAnimationFrame(frame);\n}\n</script>', `requestAnimationFrame(frame);
{const C=window.Capacitor;let was='',at=0;const go=x=>{const u=x&&x.url||'';if(!/^miemie6:/.test(u)||u===was&&Date.now()-at<4000)return;was=u;at=Date.now();openInvite(u.split('?')[1]||'')};
if(C&&C.addListener)try{C.addListener('App','appUrlOpen',go);C.nativePromise('App','getLaunchUrl',{}).then(go,()=>{});C.addListener('App','backButton',()=>{if(!goBack())C.nativePromise('App','minimizeApp',{}).catch(()=>{})})}catch(e){}}
}
</script>`],
  ['const EN={', 'const EN={"隱私權說明":"Privacy policy",'],
  ['const JA={', 'const JA={"隱私權說明":"プライバシーポリシー",'],
]);
put('privacy.html', 'privacy.html', [
  ['padding:24px;', 'padding:calc(env(safe-area-inset-top) + 24px) 24px calc(env(safe-area-inset-bottom) + 24px);'],
  ['initial-scale=1"', 'initial-scale=1,viewport-fit=cover"'],
  ['<h2>字型</h2><p>遊戲會從 Google Fonts 下載字型，Google 會收到你的網路位址。</p>', ''],
  ['<h2>Fonts</h2><p>Fonts are loaded from Google Fonts, which receives your IP address.</p>', ''],
  ['<h2>フォント</h2><p>Google Fontsからフォントを読み込むため、GoogleにIPアドレスが伝わります。</p>', ''],
  ['<h1>六捲咩', '<p><a href="index.html">‹ 回到遊戲 ゲームにもどる</a></p>\n<h1>六捲咩'],
]);
await fonts(new Set([...fs.readFileSync('www/index.html', 'utf8')].map(c => c.codePointAt(0))));
if (/fonts\.googleapis/.test(fs.readFileSync('www/index.html', 'utf8').replace(/if\(0\)\{[^}]*\}/, ''))) throw new Error('App 裡還有線上字型');
