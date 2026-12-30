// 用法：node invite.mjs 房間碼。檢查 App 是不是停在連線畫面、房間碼有沒有填好
const T = await (await fetch('http://127.0.0.1:9222/json')).json(), ws = new WebSocket(T.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise((a, b) => { ws.onopen = a; ws.onerror = b; });
const r = await new Promise(a => { ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id === 1) a(m.result.result.value); }; ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { returnByValue: true, expression: `[document.querySelector('#lobby').hidden,document.querySelector('#inCode').value]` } })); });
console.log('檢查｜邀請連結打開 App：' + JSON.stringify(r)); process.exit(!r[0] && r[1] === process.argv[2] ? 0 : 1);
