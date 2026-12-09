// 控制台的英文态会间歇性整页渲染（容器服务偶发，见 #8006），按钮文案与 aria-label 一起变英文。
// 这里把常用控件的「中 + 英」写成一个标签组，按文本 / aria-label / title 找元素，两种语言都命中，
// 避免探测脚本只在中文态可用、或英文态下 byLabel('更多操作') 直接返回 null。

import { evalJS, send } from './cdp.mjs';

export const LABELS = {
  moreActions: ['更多操作', 'More actions', 'More Actions'],
  editInfo: ['编辑信息', 'Edit Information', 'Edit information'],
  editSettings: ['编辑设置', 'Edit Settings', 'Edit settings'],
  editYaml: ['编辑 YAML', 'Edit YAML', 'Edit yaml'],
  viewYaml: ['查看 YAML', 'View YAML', 'View Yaml'],
  delete: ['删除', 'Delete'],
  create: ['创建', 'Create'],
  cancel: ['取消', 'Cancel'],
  confirm: ['确定', 'Confirm', 'OK'],
  next: ['下一步', 'Next'],
  prev: ['上一步', 'Previous', 'Prev'],
  save: ['保存', 'Save'],
  refresh: ['刷新', 'Refresh'],
  search: ['搜索', 'Search'],
  close: ['关闭', 'Close'],
  more: ['更多', 'More'],
  remove: ['移除', 'Remove'],
  add: ['添加', 'Add'],
};

const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

// 组名 → 候选文案数组；直接传字符串也接受（按单一文案匹配）
export const expand = (group) => {
  if (Array.isArray(group)) return group.map(norm).filter(Boolean);
  const hit = LABELS[group];
  return hit ? hit.map(norm) : [norm(group)];
};

// 在页面里按文案 / aria-label / title 找元素，返回中心坐标（默认取可见的最后一个，
// 对话框里的按钮通常在 DOM 后段）。opts: { minW, minH, last, exact }
export async function findRect(group, opts = {}) {
  const { minW = 8, minH = 8, last = true, exact = true } = opts;
  const labels = expand(group);
  return evalJS(`(() => {
    const labels = ${JSON.stringify(labels)};
    const minW = ${minW}, minH = ${minH}, exact = ${exact}, last = ${last};
    const norm = (s) => String(s == null ? '' : s).replace(/\\s+/g, ' ').trim();
    const walk = (root, out) => {
      for (const el of root.querySelectorAll('*')) {
        if (el.shadowRoot) walk(el.shadowRoot, out);
        out.push(el);
      }
      return out;
    };
    const hit = (el) => {
      const a = norm(el.getAttribute && el.getAttribute('aria-label'));
      const t = norm(el.title);
      const x = norm(el.innerText);
      const c = norm(el.textContent);
      return labels.some((l) => (exact ? (a === l || t === l || x === l) : (a.includes(l) || t.includes(l) || x.includes(l) || c.includes(l))));
    };
    const all = walk(document.body, []).filter(hit);
    const vis = all.filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width >= minW && r.height >= minH;
    });
    if (!vis.length) return null;
    const el = last ? vis[vis.length - 1] : vis[0];
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), w: Math.round(r.width), h: Math.round(r.height) };
  })()`);
}

// 真实鼠标点击（Shadow DOM 下 element.click() 不可靠）
export async function clickLabel(group, opts = {}) {
  const rect = await findRect(group, opts);
  if (!rect) return null;
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x, y: rect.y, button: 'none', clickCount: 0 });
  await new Promise((r) => setTimeout(r, 100));
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
  await new Promise((r) => setTimeout(r, 70));
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
  return rect;
}

// 页面当前是中文还是英文（用于截图前自检：英文态重载一次再截）
export async function pageLang() {
  const text = await evalJS(`(() => {
    const walk = (root, out) => {
      for (const el of root.querySelectorAll('*')) {
        if (el.shadowRoot) walk(el.shadowRoot, out);
        if (el.children.length === 0 && el.textContent.trim()) out.push(el);
      }
      return out;
    };
    return walk(document.body, []).slice(0, 400).map((e) => e.textContent.trim()).join(' ');
  })()`);
  const han = (String(text).match(/[\u4e00-\u9fa5]/g) || []).length;
  return han >= 20 ? 'zh' : 'en';
}
