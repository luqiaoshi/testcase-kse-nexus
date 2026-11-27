import { connect, evalJS, send, shot, close } from './cdp.mjs';

export { connect, evalJS, send, shot, close };

// helper injected into page: deep text extraction across shadow roots
export const HELPERS = `
window.__deep = {
  walk(root, out) {
    const els = root.querySelectorAll('*');
    for (const el of els) {
      if (el.tagName === 'STYLE' || el.tagName === 'SCRIPT') continue;
      if (el.shadowRoot) window.__deep.walk(el.shadowRoot, out);
      for (const c of el.childNodes) {
        if (c.nodeType === 3) { const t = c.textContent.trim(); if (t) out.push(t); }
      }
    }
    return out;
  },
  text() { return window.__deep.walk(document.body, []); },
  find(pred) {
    const res = [];
    const rec = (root) => {
      for (const el of root.querySelectorAll('*')) {
        if (el.shadowRoot) rec(el.shadowRoot);
        if (pred(el)) res.push(el);
      }
    };
    rec(document.body);
    return res;
  },
  rect(el) { const r = el.getBoundingClientRect(); return {x: r.x + r.width/2, y: r.y + r.height/2, w: r.width, h: r.height}; }
};
true
`;

export async function clickAt(elExpr) {
  const rect = await evalJS(`(() => {
    const el = ${elExpr};
    if (!el) return null;
    el.scrollIntoView({block:'center'});
    const r = el.getBoundingClientRect();
    return {x: r.x + r.width/2, y: r.y + r.height/2};
  })()`);
  if (!rect) throw new Error('element not found: ' + elExpr);
  for (const type of ['mousePressed', 'mouseReleased']) {
    await send('Input.dispatchMouseEvent', { type, x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
  }
  return rect;
}

export async function clickText(text, tag = '*', nth = 0) {
  const expr = `window.__deep.find(e=>e.tagName!=='BODY'&&e.children.length===0&&e.textContent.trim()===${JSON.stringify(text)}&&e.tagName!=='STYLE')[${nth}]`;
  const alt = `window.__deep.find(e=>e.textContent.trim()===${JSON.stringify(text)}&&e.tagName===${JSON.stringify(tag.toUpperCase())}&&e.children.length<3)[${nth}]`;
  const found = await evalJS(`!!((${expr}) || (${alt}))`);
  if (!found) throw new Error('no text node: ' + text);
  return clickAt(expr);
}

export async function wait(ms = 1200) { await new Promise(r => setTimeout(r, ms)); }

export async function clickEl(expr) {
  const r = await evalJS(`(() => { const el = ${expr}; if (!el) return 'NOTFOUND'; el.click(); return 'ok'; })()`);
  return r;
}

export async function goto(url, ms = 4000) {
  await send('Page.enable');
  await send('Page.navigate', { url });
  await wait(ms);
}
