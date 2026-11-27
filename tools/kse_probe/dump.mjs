// 打开页面 → 结构化输出可交互元素（按钮 / 输入框 / 表头 / 菜单项），供没有视觉工具的环境判断页面形态
// 用法：node dump.mjs /clusters/<集群>/deployments [--json]
import { connect, evalJS, send, close, toUrl } from './cdp.mjs';
import { HELPERS } from './drv.mjs';

const PORT = Number(process.env.KSE_CDP_PORT || 9335);
const BASE = (process.env.KSE_BASE || 'http://139.198.112.87:20885').replace(/\/$/, '');
const WAIT = Number(process.env.KSE_WAIT || 8000);

const [, , target, ...flags] = process.argv;
if (!target) {
  console.error('用法：node dump.mjs <路径或完整 URL> [--json]');
  process.exit(1);
}
const url = toUrl(target, BASE);

await connect(PORT);
await send('Page.enable');
await send('Page.navigate', { url });
await new Promise((r) => setTimeout(r, WAIT));
await evalJS(HELPERS);

const data = await evalJS(`(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); return e.offsetParent !== null && r.width > 0 && r.height > 0; };
  const box = (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
  const all = (sel) => window.__deep.find((e) => e.matches(sel));

  const buttons = all('button').filter(vis)
    .map((e) => ({ text: (e.innerText || '').trim(), ...box(e) }))
    .filter((b) => b.text);

  const inputs = all('input,textarea,select').filter(vis)
    .map((e) => ({ tag: e.tagName, type: e.type || '', placeholder: e.placeholder || '', value: e.value || '', ...box(e) }));

  const tableHeads = all('th').filter(vis).map((e) => (e.innerText || '').trim()).filter(Boolean);

  const menuItems = window.__deep.find((e) => e.children.length === 0 && (e.textContent || '').trim())
    .filter(vis)
    .filter((e) => /编辑信息|编辑设置|编辑 YAML|回退|重新创建|重新运行|生成模板|删除|编辑服务|查看 YAML|暂停|启动/.test((e.textContent || '').trim()))
    .map((e) => ({ text: (e.textContent || '').trim(), ...box(e) }));

  const tabs = window.__deep.find((e) => e.children.length === 0 && (e.textContent || '').trim())
    .filter(vis)
    .filter((e) => /运行记录|资源状态|元数据|环境变量|事件|容器环境变量|容器端口|容器挂载/.test((e.textContent || '').trim()))
    .map((e) => ({ text: (e.textContent || '').trim(), ...box(e) }));

  return { url: location.href, title: document.title, buttons, inputs, tableHeads, menuItems, tabs };
})()`);

if (flags.includes('--json')) {
  console.log(JSON.stringify(data, null, 2));
} else {
  console.log('URL :', data.url);
  console.log('标题:', data.title);
  console.log('\n按钮:'); data.buttons.forEach((b) => console.log(`  ${b.text}  @${b.x},${b.y}`));
  console.log('\n输入框:'); data.inputs.forEach((i) => console.log(`  ${i.tag}${i.type ? '[' + i.type + ']' : ''} ph="${i.placeholder}" val="${i.value}" @${i.x},${i.y}`));
  console.log('\n表头:', data.tableHeads.join(' | '));
  console.log('\n命中菜单项:'); data.menuItems.forEach((m) => console.log(`  ${m.text}  @${m.x},${m.y}`));
  console.log('\n命中页签:'); data.tabs.forEach((t) => console.log(`  ${t.text}  @${t.x},${t.y}`));
}
await close();
