// Minimal CDP client using Node's built-in WebSocket
let seq = 0;
let ws;
let lastPort = 9222;
const pending = new Map();
const handlers = new Map();

export async function connect(port = 9222) {
  lastPort = port;
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  let target = list.find(t => t.type === 'page');
  if (!target) throw new Error('no page target');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result);
      return;
    }
    if (m.method) {
      const list = handlers.get(m.method) || handlers.get('*');
      if (list) list.forEach((cb) => { try { cb(m.params); } catch (e) {} });
    }
  };
  ws.onclose = () => { /* 下次 send 时按需重连 */ };
  return target;
}

async function ensureWs() {
  if (ws && ws.readyState === 1) return;
  await connect(lastPort);
}

export function on(method, cb) {
  const list = handlers.get(method) || [];
  list.push(cb);
  handlers.set(method, list);
}

export async function send(method, params = {}) {
  await ensureWs();
  const id = ++seq;
  return new Promise((res, rej) => {
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

export async function evalJS(expr, awaitPromise = true) {
  const r = await send('Runtime.evaluate', {
    expression: expr, returnByValue: true, awaitPromise, userGesture: true,
  });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500));
  return r.result.value;
}

export async function goto(url, waitMs = 4000) {
  await send('Page.enable');
  await send('Page.navigate', { url });
  await new Promise(r => setTimeout(r, waitMs));
}

export async function shot(path, clip) {
  const r = await send('Page.captureScreenshot', {
    format: 'png', captureBeyondViewport: false, ...(clip ? { clip: { ...clip, scale: 1 } } : {}),
  });
  const fs = await import('node:fs');
  fs.writeFileSync(path, Buffer.from(r.data, 'base64'));
  return path;
}

export async function close() { try { ws.close(); } catch {} }

// 拼 URL：兼容 Git Bash 在 Windows 上把以 / 开头的参数改写成 "D:/..." 的情况
export function toUrl(target, base) {
  let t = String(target || '').trim();
  if (!/^https?:\/\//i.test(t)) {
    const keys = ['clusters/', 'projects/', 'kapis/', 'dashboard', 'login'];
    const hits = keys.map((k) => t.indexOf(k)).filter((i) => i > 0).sort((a, b) => a - b);
    if (hits.length) t = '/' + t.slice(hits[0]);
    if (!t.startsWith('/')) t = '/' + t;
    t = String(base || '').replace(/\/$/, '') + t;
  }
  return t;
}
