// 伺服器部署並檢查正常之後，把遊戲切換過來
import fs from 'node:fs';
const D = new URL('../', import.meta.url), URLW = 'wss://game.yilu-design.com';
const edit = (f, list) => { const u = new URL(f, D); let s = fs.readFileSync(u, 'utf8'); for (const [a, b] of list) { if (s.split(a).length !== 2) throw new Error(f + ' 找不到：' + a.slice(0, 40)); s = s.replace(a, () => b); } return () => fs.writeFileSync(u, s); };
const sw = fs.readFileSync(new URL('sw.js', D), 'utf8').match(/zz6-v(\d+)/);
const save = [
  edit('index.html', [["const RELAY='';", `const RELAY='${URLW}';`]]),
  edit('sw.js', [[sw[0], 'zz6-v' + (+sw[1] + 1)]]),
  edit('privacy.html', [
    ['會透過公用的訊息轉送服務（HiveMQ、EMQX、Eclipse Mosquitto）即時傳給對手。知道房間碼的人可能看得到這些資料，請不要用真實姓名或個人資料當暱稱。我們不會另外保存這些資料。轉送服務會看到你的網路位址，依它們自己的規定處理。',
     '會透過我們自己的連線伺服器即時傳給對手。每間房最多兩支手機，伺服器只負責轉送，不會保存這些資料，也不寫紀錄。暱稱會自動檢查，不適合的會換成「玩家」。請不要用真實姓名或個人資料當暱稱。伺服器架在 Cloudflare 上，Cloudflare 會看到你的網路位址，依它自己的隱私權政策處理。'],
    ['are sent to your opponent through public relay services (HiveMQ, EMQX, Eclipse Mosquitto). Anyone who knows the room code may be able to see them, so please do not use your real name. We do not keep this data. The relay services can see your IP address and handle it under their own policies.',
     'are sent to your opponent through our own relay server. A room holds two phones at most. The server only passes messages on; it does not store or log them. Nicknames are checked automatically and unsuitable ones are replaced. Please do not use your real name. The server runs on Cloudflare, which can see your IP address and handles it under its own privacy policy.'],
    ['公開の中継サービス（HiveMQ、EMQX、Eclipse Mosquitto）を通して相手に送ります。ルームコードを知っている人に見られる可能性があるので、本名は使わないでください。当方では保存しません。中継サービスにはIPアドレスが伝わり、各サービスの規定に従って扱われます。',
     '当方の中継サーバーを通して相手に送ります。1つのルームに入れるのは2台までです。サーバーは送り届けるだけで、保存も記録もしません。ニックネームは自動で確認し、ふさわしくないものは置きかえます。本名は使わないでください。サーバーはCloudflare上で動いており、CloudflareにはIPアドレスが伝わり、同社のプライバシーポリシーに従って扱われます。'],
  ]),
];
save.forEach(f => f()); console.log('切換好了：', URLW);
