// 把網頁版複製進 App。只有 App 需要的東西在這裡加，網頁版不動
import fs from 'node:fs';
fs.rmSync('www', { recursive: true, force: true });
fs.mkdirSync('www');
for (const f of fs.readdirSync('..')) if (/\.mp3$|^icon-.*\.png$|^(mqtt\.min\.js|mqtt-LICENSE\.md|manifest\.webmanifest)$/.test(f)) fs.copyFileSync('../' + f, 'www/' + f);
const put = (from, to, list) => {
  let s = fs.readFileSync('../' + from, 'utf8');
  for (const [a, b] of list) { if (s.split(a).length !== 2) throw new Error('找不到要改的地方：' + a.slice(0, 60)); s = s.replace(a, () => b); }
  fs.writeFileSync('www/' + to, s);
};
// 商店規定：App 裡要點得到隱私權說明
put('index.html', 'index.html', [
  ['<details>\n      <summary class="lbl sm">詳細規則</summary>', '<p class="note" style="margin:14px 0"><a href="privacy.html" style="color:inherit">隱私權說明</a></p>\n    <details>\n      <summary class="lbl sm">詳細規則</summary>'],
  ['const EN={', 'const EN={"隱私權說明":"Privacy policy",'],
  ['const JA={', 'const JA={"隱私權說明":"プライバシーポリシー",'],
]);
put('privacy.html', 'privacy.html', [
  ['padding:24px;', 'padding:calc(env(safe-area-inset-top) + 24px) 24px calc(env(safe-area-inset-bottom) + 24px);'],
  ['initial-scale=1"', 'initial-scale=1,viewport-fit=cover"'],
  ['<h1>六捲咩', '<p><a href="index.html">‹ 回到遊戲 ゲームにもどる</a></p>\n<h1>六捲咩'],
]);
