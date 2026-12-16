// 自包含取证 runner：spawn headless Chrome → 登录 → 执行 actions → 截图 → 关闭 Chrome
// 用法：node tools/kse_probe/case_runner.mjs --actions .probe/act4.json --user qa-pm-proj-only [--fresh]
// 依赖：Node 20+（内置 fetch / WebSocket）、本机已装 Chrome/Chromium（KSE_CHROME 可指定路径）、能访问 KSE_BASE。
// 多账号隔离：
//   profile 按 --user 派生 <profile-root>/kse-acct-<账号>（KSE_PROFILE 可覆盖），每账号独立 cookie/localStorage；
//   端口默认 --remote-debugging-port=0，读 <profile>/DevToolsActivePort 取系统分配端口（KSE_CDP_PORT 可固定）；
//   同账号并发按 profile 加锁排队（KSE_LOCK_TIMEOUT 可调，默认 15 分钟），后到者等前一个跑完再用。
// 不 detach 进程，脚本退出即关闭浏览器；避免跨调用保持 headless 实例被环境清理。
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

// Chrome 路径：环境变量 KSE_CHROME > 各平台常见安装路径 > PATH 里的命令名
function resolveChrome() {
  const env = process.env.KSE_CHROME;
  if (env) return env;
  const cands = process.platform === 'win32'
    ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', path.join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe')]
    : process.platform === 'darwin'
      ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium']
      : ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  for (const c of cands) { try { if (c && fs.existsSync(c)) return c; } catch {} }
  return process.platform === 'win32' ? cands[0] : (process.platform === 'darwin' ? cands[0] : 'google-chrome');
}
const CHROME = resolveChrome();
const BASE = (process.env.KSE_BASE || 'http://172.31.18.4:31880').replace(/\/$/, '');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const has = (n) => argv.includes('--' + n);

const ACTIONS = arg('actions', null);
const USER = arg('user', null);
const PASS = arg('pass', 'P@88w0rd');
const FRESH = has('fresh');

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const safeName = (s) => String(s).replace(/[^A-Za-z0-9._-]/g, '_');
// profile 根目录：KSE_PROFILE_ROOT > Windows 有 D:/tmp 用 D:/tmp（沿用历史路径）> 系统临时目录
const PROFILE_ROOT = process.env.KSE_PROFILE_ROOT
  || (process.platform === 'win32' && fs.existsSync('D:/tmp') ? 'D:/tmp' : path.join(os.tmpdir(), 'kse-probe'));
const PROFILE = process.env.KSE_PROFILE
  || (USER ? path.join(PROFILE_ROOT, `kse-acct-${safeName(USER)}`) : path.join(PROFILE_ROOT, 'kse-nexus-run'));
const FIXED_PORT = process.env.KSE_CDP_PORT ? Number(process.env.KSE_CDP_PORT) : null;
const LOCK_FILE = PROFILE + '.lock';
const LOCK_TIMEOUT = Number(process.env.KSE_LOCK_TIMEOUT || 900000);
const LOCK_STALE_MS = 30 * 60 * 1000;
let child = null;

// ---------- 同账号排队锁（同 profile 串行） ----------
const pidAlive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
function tryLock() {
  fs.mkdirSync(PROFILE, { recursive: true });
  try {
    const fd = fs.openSync(LOCK_FILE, 'wx');
    fs.writeSync(fd, JSON.stringify({ pid: process.pid, user: USER || '', ts: Date.now() }));
    fs.closeSync(fd);
    return true;
  } catch (e) { if (e.code !== 'EEXIST') throw e; }
  // 陈旧锁回收：持有进程已死或超过陈旧阈值
  try {
    const info = JSON.parse(fs.readFileSync(LOCK_FILE, 'utf8'));
    if (!info.pid || !pidAlive(info.pid) || Date.now() - info.ts > LOCK_STALE_MS) { fs.unlinkSync(LOCK_FILE); return 'retry'; }
  } catch { try { fs.unlinkSync(LOCK_FILE); return 'retry'; } catch {} }
  return false;
}
let lockHeld = false;
{
  const t0 = Date.now();
  let announced = false;
  while (true) {
    const r = tryLock();
    if (r === true) { lockHeld = true; break; }
    if (r === 'retry') continue;
    if (!announced) {
      let owner = '';
      try { owner = JSON.parse(fs.readFileSync(LOCK_FILE, 'utf8')).user || ''; } catch {}
      console.log(`等待同账号任务释放浏览器（账号 ${USER || '-'}${owner ? '，持有者 ' + owner : ''}），排队中…`);
      announced = true;
    }
    if (Date.now() - t0 > LOCK_TIMEOUT) { console.log('等待同账号浏览器超时（' + Math.round(LOCK_TIMEOUT / 1000) + 's），退出'); process.exit(4); }
    await sleep(1000);
  }
}
const cleanup = () => {
  if (child) {
    try {
      if (process.platform === 'win32') spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
      else child.kill('SIGKILL');
    } catch {}
  }
  if (lockHeld) { try { fs.unlinkSync(LOCK_FILE); } catch {} lockHeld = false; }
};
process.on('exit', cleanup);
process.on('SIGINT', () => { cleanup(); process.exit(130); });
process.on('SIGTERM', () => { cleanup(); process.exit(143); });

// ---------- 启动 / 复用 Chrome（每账号 profile 独立，端口动态分配） ----------
const DEVTOOLS_FILE = `${PROFILE}/DevToolsActivePort`;
const portUp = async (p) => { try { const r = await fetch(`http://127.0.0.1:${p}/json/version`); return r.ok; } catch { return false; } };
const readDevtoolsPort = () => {
  try { const p = Number(fs.readFileSync(DEVTOOLS_FILE, 'utf8').split(/\r?\n/)[0].trim()); return p > 0 ? p : null; } catch { return null; }
};
function launch(portArg) {
  const args = [
    '--headless=new', `--remote-debugging-port=${portArg}`, `--user-data-dir=${PROFILE}`,
    '--window-size=1600,1500', '--no-first-run', '--disable-gpu', '--lang=zh-CN',
  ];
  // Linux root（容器/云服务器）下 Chrome 沙箱起不来，自动加 --no-sandbox；其它平台或 KSE_NO_SANDBOX=1 也可显式开
  if (process.env.KSE_NO_SANDBOX === '1' || (process.platform === 'linux' && typeof process.getuid === 'function' && process.getuid() === 0)) args.push('--no-sandbox');
  args.push('about:blank');
  child = spawn(CHROME, args, { stdio: 'ignore' });
}
let PORT = null;
if (FIXED_PORT) {
  PORT = FIXED_PORT;
  if (!(await portUp(PORT))) {
    launch(PORT);
    const t0 = Date.now();
    while (Date.now() - t0 < 30000) { if (await portUp(PORT)) break; await sleep(600); }
    if (!(await portUp(PORT))) { console.log('Chrome 启动失败'); process.exit(3); }
  }
} else {
  // 复用同账号残留实例（若存活）；否则清掉旧 DevToolsActivePort 后新起，动态端口由系统分配
  const existing = readDevtoolsPort();
  if (existing && await portUp(existing)) {
    PORT = existing;
    console.log('复用同账号已存活无头 Chrome，端口', PORT);
  } else {
    try { fs.unlinkSync(DEVTOOLS_FILE); } catch {}
    launch(0);
    const t0 = Date.now();
    while (Date.now() - t0 < 30000) {
      const p = readDevtoolsPort();
      if (p && await portUp(p)) { PORT = p; break; }
      await sleep(400);
    }
    if (!PORT) { console.log('Chrome 启动失败'); process.exit(3); }
    console.log(`无头 Chrome 已启动：账号 ${USER || '-'} · profile ${PROFILE} · 端口 ${PORT}`);
  }
}

const { connect, evalJS, send, shot, close, wait } = await import('./drv.mjs');
const { HELPERS } = await import('./drv.mjs');

await connect(PORT);
await send('Page.enable');
await send('Runtime.enable');
try { await send('Emulation.setFocusEmulationEnabled', { enabled: true }); } catch {}
try { await send('Page.bringToFront'); } catch {}

async function inject() { await evalJS(HELPERS); }
async function gotoUrl(u, ms = 8000) { await send('Page.navigate', { url: u }); await wait(ms); await inject(); }

// ---------- 登录 ----------
if (FRESH) {
  await gotoUrl(BASE + '/logout', 4000);
}
if (USER) {
  await gotoUrl(BASE + '/logout', 4000);
  await gotoUrl(BASE + '/login', 5000);
  let ready = false;
  for (let i = 0; i < 20; i++) { ready = await evalJS(`!!document.querySelector('input[type=password]')`); if (ready) break; await wait(700); }
  if (!ready) { console.log('登录表单未出现'); }
  else {
    await evalJS(`(() => {
      const set = (el, v) => { const d = Object.getOwnPropertyDescriptor(el.constructor.prototype, 'value'); d.set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
      const u = [...document.querySelectorAll('input')].find(i => i.type !== 'password');
      const p = document.querySelector('input[type=password]');
      set(u, ${JSON.stringify(USER)}); set(p, ${JSON.stringify(PASS)});
      const btn = [...document.querySelectorAll('button')].find(b => /登/.test(b.innerText || ''));
      if (btn) btn.click(); else p.form.requestSubmit();
      return 'ok';
    })()`);
    for (let i = 0; i < 25; i++) { await wait(700); if (await evalJS(`!document.querySelector('input[type=password]')`)) break; }
    await wait(2500);
    console.log('登录：', USER, '→', await evalJS('location.href'));
  }
}

// ---------- actions ----------
const DUMP = `(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const txt = (e) => (e.innerText || e.textContent || '').trim().replace(/\\s+/g, ' ');
  const q = (sel) => window.__deep.find((e) => e.matches(sel)).filter(vis);
  const dialogs = window.__deep.find((e) => e.getAttribute && (e.getAttribute('role') === 'dialog' || /modal|dialog|drawer/i.test(String(e.className))) && vis(e) && e.getBoundingClientRect().width > 180);
  return {
    url: location.href,
    dialogs: dialogs.map((d) => txt(d)).filter((t) => t.length > 15 && t.length < 3000).sort((a, b) => a.length - b.length).slice(0, 2),
    inputs: q('input,textarea,select').map((e) => ({ tag: e.tagName, type: e.type || '', ph: e.placeholder || '', val: (e.value || '').slice(0, 40), readOnly: !!e.readOnly })),
    buttons: [...new Set(q('button').map(txt).filter((t) => t && t.length < 30))],
    heads: q('th').map(txt).filter(Boolean),
    nsTexts: [...new Set(window.__deep.find((e) => e.children.length === 0 && /^qa-ns-pm-[ab]$|^order-service$/.test((e.textContent || '').trim())).map((e) => e.textContent.trim()))],
  };
})()`;

async function clickPx(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', clickCount: 0 });
  await wait(120);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await wait(60);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}

const results = [];
if (ACTIONS) {
  const actions = JSON.parse(await fsp.readFile(ACTIONS, 'utf8'));
  for (const a of actions) {
    try {
      if (a.goto) {
        await gotoUrl(/^https?:/.test(a.goto) ? a.goto : BASE + a.goto, a.wait || 8000);
        results.push({ goto: a.goto, url: await evalJS('location.href') });
      } else if (a.click) {
        await inject();
        const txt = JSON.stringify(a.click);
        const nth = a.nth || 0;
        const expr = `window.__deep.find(e => e.tagName !== 'BODY' && e.children.length === 0 && e.textContent.trim() === ${txt})[${nth}]`;
        const alt = `window.__deep.find(e => e.textContent.trim() === ${txt} && e.children.length < 3)[${nth}]`;
        const pt = await evalJS(`(() => { const el = (${expr}) || (${alt}); if (!el) return null; el.scrollIntoView({block:'center'}); const b = el.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })()`);
        if (!pt) throw new Error('no clickable text: ' + a.click);
        await clickPx(pt.x, pt.y);
        await wait(a.wait || 3000); await inject();
        results.push({ click: a.click, url: await evalJS('location.href') });
      } else if (a.fill) {
        await inject();
        const r = await evalJS(`(() => {
          const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
          const dlg = window.__deep.find(e => e.getAttribute && e.getAttribute('role') === 'dialog' && vis(e)).sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0];
          let ins = window.__deep.find(e => e.matches && e.matches('input[type=text],input:not([type]),textarea')).filter(vis);
          if (dlg) {
            const dr = dlg.getBoundingClientRect();
            const inDlg = ins.filter((i) => { const b = i.getBoundingClientRect(); return b.x >= dr.x - 2 && b.y >= dr.y - 2 && b.x + b.width <= dr.x + dr.width + 2; });
            if (inDlg.length) ins = inDlg;
          }
          const el = ins[${a.nth || 0}];
          if (!el) return 'NOINPUT:' + ins.length;
          el.focus();
          const d = Object.getOwnPropertyDescriptor(el.constructor.prototype, 'value');
          d.set.call(el, ${JSON.stringify(a.fill)});
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
          return 'ok:' + el.value + ' | dlg=' + !!dlg;
        })()`);
        await wait(a.wait || 800);
        results.push({ fill: a.fill, result: r });
      } else if (a.clickExpr) {
        await inject();
        const pt = await evalJS(a.clickExpr);
        if (pt && pt.x) {
          await clickPx(pt.x, pt.y);
        }
        await wait(a.wait || 3000); await inject();
        results.push({ clickExpr: a.clickExpr.slice(0, 60), pt, url: await evalJS('location.href') });
      } else if (a.hover) {
        for (const type of ['mouseMoved']) await send('Input.dispatchMouseEvent', { type, x: a.hover[0], y: a.hover[1], button: 'none', clickCount: 0 });
        await wait(a.wait || 1500); await inject();
        results.push({ hover: a.hover, url: await evalJS('location.href') });
      } else if (a.clickAt) {
        await clickPx(a.clickAt[0], a.clickAt[1]);
        await wait(a.wait || 2000); await inject();
        results.push({ clickAt: a.clickAt, url: await evalJS('location.href') });
      } else if (a.press) {
        // 真实按键（CDP Input）：目前支持 Enter
        await inject();
        if (a.focusExpr) {
          const pt = await evalJS(`(() => { const el = ${a.focusExpr}; if (!el) return null; el.scrollIntoView({block:'center'}); const b = el.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })()`);
          if (pt) { await clickPx(pt.x, pt.y); await wait(250); }
        }
        const kmap = { Enter: { key: 'Enter', code: 'Enter', vk: 13, text: '\r' } };
        const k = kmap[a.press] || kmap.Enter;
        await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k.key, code: k.code, windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk, text: k.text, unmodifiedText: k.text });
        await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k.key, code: k.code, windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk });
        await wait(a.wait || 1500); await inject();
        results.push({ press: a.press, url: await evalJS('location.href') });
      } else if (a.insertText !== undefined) {
        await inject();
        if (a.focusExpr) {
          const pt = await evalJS(`(() => { const el = ${a.focusExpr}; if (!el) return null; el.scrollIntoView({block:'center'}); el.focus(); const b = el.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })()`);
          if (pt) { await clickPx(pt.x, pt.y); await wait(250); }
        }
        if (a.clear) {
          await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 });
          await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 });
          await wait(150);
          await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 });
          await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 });
          await wait(250);
        }
        await send('Input.insertText', { text: a.insertText });
        await wait(a.wait || 800); await inject();
        results.push({ insertText: String(a.insertText).slice(0, 60), len: String(a.insertText).length });
      } else if (a.type) {
        // 真实键盘键入：模拟用户逐字符输入（走浏览器编辑管线，受 maxlength 约束），可先 Ctrl+A 清空
        const spec = typeof a.type === 'string' ? { ch: a.type, n: a.type.length, clear: false } : a.type;
        if (spec.focusExpr) {
          await inject();
          const pt = await evalJS(`(() => { const el = ${spec.focusExpr}; if (!el) return null; el.scrollIntoView({block:'center'}); el.focus(); const b = el.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })()`);
          if (pt) { await clickPx(pt.x, pt.y); await wait(200); }
        }
        if (spec.clear) {
          // Ctrl+A
          await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 });
          await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 });
          await wait(120);
          // Backspace
          await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 });
          await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 });
          await wait(200);
        }
        const ch = spec.ch || 'a';
        const n = spec.n || 10;
        for (let i = 0; i < n; i++) {
          await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch, unmodifiedText: ch, windowsVirtualKeyCode: ch.toUpperCase().charCodeAt(0) });
          await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch, windowsVirtualKeyCode: ch.toUpperCase().charCodeAt(0) });
        }
        await wait(a.wait || 400);
        const rd = a.readExpr ? await evalJS(a.readExpr) : null;
        results.push({ type: ch + '×' + n, clear: !!spec.clear, read: rd });
      } else if (a.eval) {
        await inject();
        results.push({ label: a.label || 'eval', result: await evalJS(a.eval) });
      } else if (a.dump) {
        await inject();
        results.push({ label: a.dump, dump: await evalJS(DUMP) });
      } else if (a.shot) {
        await shot(a.shot);
        results.push({ shot: a.shot });
      } else if (a.setFile) {
        await inject();
        await send('DOM.enable');
        const doc = await send('DOM.getDocument', { depth: -1, pierce: true });
        const q = await send('DOM.querySelectorAll', { nodeId: doc.root.nodeId, selector: 'input[type=file]' });
        const ids = q.nodeIds || [];
        const id = ids[a.nth || 0];
        if (!id) { results.push({ setFile: a.setFile, error: 'no file input: ' + ids.length }); }
        else {
          await send('DOM.setFileInputFiles', { files: [a.setFile], nodeId: id });
          await wait(a.wait || 3000); await inject();
          results.push({ setFile: a.setFile, nodeId: id, url: await evalJS('location.href') });
        }
      } else if (a.shotClip) {
        const [cx, cy, cw, ch] = a.shotClip;
        await shot(a.out, { x: cx, y: cy, width: cw, height: ch });
        results.push({ shotClip: a.out });
      }
    } catch (e) {
      results.push({ error: String(e.message || e).slice(0, 200), action: a });
    }
  }
}
console.log(JSON.stringify(results, null, 1));
await close();
cleanup();
