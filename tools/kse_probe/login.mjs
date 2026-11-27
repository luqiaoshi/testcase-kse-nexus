// KSE 登录（表单登录，登录态保存在 chromium 的 --user-data-dir 里）
// 用法：KSE_USER=admin KSE_PASS=xxx node login.mjs
import { connect, evalJS, send, goto, shot, close } from './cdp.mjs';

const PORT = Number(process.env.KSE_CDP_PORT || 9335);
const BASE = process.env.KSE_BASE || 'http://139.198.112.87:20885';
const USER = process.env.KSE_USER;
const PASS = process.env.KSE_PASS;

if (!USER || !PASS) {
  console.error('缺少环境变量 KSE_USER / KSE_PASS');
  process.exit(1);
}

async function clickRect(r) {
  for (const type of ['mousePressed', 'mouseReleased']) {
    await send('Input.dispatchMouseEvent', { type, x: r.x, y: r.y, button: 'left', clickCount: 1 });
  }
}

// 找到第 n 个满足条件的元素中心坐标（穿透 shadow root）
async function rectOf(expr) {
  return await evalJS(`(() => {
    const el = ${expr};
    if (!el) return null;
    el.scrollIntoView({ block: 'center' });
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  })()`);
}

const ALL = `(sel) => { const out = []; const rec = (root) => { for (const el of root.querySelectorAll(sel)) { out.push(el); } for (const el of root.querySelectorAll('*')) { if (el.shadowRoot) rec(el.shadowRoot); } }; rec(document.body); return out; }`;

await connect(PORT);
await send('Page.enable');
await send('Runtime.enable');

await goto(BASE, 6000);
const state = await evalJS(`(() => ({
  url: location.href,
  hasLoginForm: !!(document.querySelector('input[type=password]')),
  title: document.title,
}))()`);
console.log('初始状态：', JSON.stringify(state));

if (!state.hasLoginForm) {
  console.log('未检测到登录表单，判定为已登录或页面形态不同，退出。');
  await shot('.probe/shots/login_state.png').catch(() => {});
  await close();
  process.exit(0);
}

// React 受控输入：先点聚焦，再用 Input.insertText 逐字输入
async function fill(expr, text) {
  const r = await rectOf(expr);
  if (!r) throw new Error('输入框未找到：' + expr);
  await clickRect(r);
  await new Promise((res) => setTimeout(res, 300));
  await send('Input.insertText', { text });
  await new Promise((res) => setTimeout(res, 300));
}

const userExpr = `(${ALL})('input').filter(e => e.offsetParent !== null && e.type !== 'password' && e.type !== 'checkbox' && e.type !== 'hidden')[0]`;
const passExpr = `(${ALL})('input[type=password]').filter(e => e.offsetParent !== null)[0]`;

await fill(userExpr, USER);
await fill(passExpr, PASS);

const btnExpr = `(${ALL})('button').filter(e => e.offsetParent !== null && /登录|登 录|Log ?in|Sign ?in/i.test((e.innerText || '').trim()))[0]`;
const btn = await rectOf(btnExpr);
if (!btn) {
  console.log('未找到「登录」按钮，当前按钮：', await evalJS(`JSON.stringify((${ALL})('button').map(b => (b.innerText || '').trim()).filter(Boolean))`));
  await shot('.probe/shots/login_fail.png').catch(() => {});
  await close();
  process.exit(1);
}
await clickRect(btn);
await new Promise((res) => setTimeout(res, 8000));

const after = await evalJS(`(() => ({
  url: location.href,
  stillLogin: !!document.querySelector('input[type=password]'),
  text: (document.body.innerText || '').split('\\n').map(s => s.trim()).filter(Boolean).slice(0, 12),
}))()`);
console.log('登录后：', JSON.stringify(after));
await shot('.probe/shots/login_after.png').catch(() => {});
await close();
process.exit(after.stillLogin ? 1 : 0);
