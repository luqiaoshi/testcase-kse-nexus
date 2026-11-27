// 打开页面 → 截图 → 打印正文文本（拆解用例时用来核对页面形态）
// 用法：
//   node shot.mjs /clusters/<集群>/deployments out.png
//   node shot.mjs /clusters/<集群>/projects/<ns>/deployments/<name>/resource-status
// 环境变量：KSE_BASE（默认 http://139.198.112.87:20885）、KSE_CDP_PORT（默认 9335）、KSE_WAIT（默认 8000ms）
import { connect, evalJS, send, goto, shot, close, toUrl } from './cdp.mjs';
import { HELPERS } from './drv.mjs';

const PORT = Number(process.env.KSE_CDP_PORT || 9335);
const BASE = (process.env.KSE_BASE || 'http://139.198.112.87:20885').replace(/\/$/, '');
const WAIT = Number(process.env.KSE_WAIT || 8000);

const [, , target, out, ...flags] = process.argv;
if (!target) {
  console.error('用法：node shot.mjs <路径或完整 URL> [输出 png] [--text] [--wide]');
  process.exit(1);
}
const url = toUrl(target, BASE);
const png = out && !out.startsWith('--') ? out : `.probe/shots/page_${Date.now()}.png`;
const wantText = flags.includes('--text') || !out;

await connect(PORT);
await send('Page.enable');
await send('Page.navigate', { url });
await new Promise((r) => setTimeout(r, WAIT));
await evalJS(HELPERS);

const info = await evalJS(`(() => {
  const t = (document.body.innerText || '').replace(/\\r/g, '');
  return {
    url: location.href,
    title: document.title,
    chars: t.length,
    notFound: /页面未找到|Not Found|404/.test(t.slice(0, 400)),
    text: t.split('\\n').map(s => s.trim()).filter(Boolean),
  };
})()`);

console.log('URL :', info.url);
console.log('标题:', info.title, '| 正文', info.chars, '字', info.notFound ? '| **疑似 404 或空态**' : '');
if (wantText) console.log('正文:\n' + info.text.slice(0, 120).join('\n'));

const saved = await shot(png);
console.log('截图:', saved);
await close();
