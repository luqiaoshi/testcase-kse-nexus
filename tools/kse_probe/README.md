# tools/kse_probe — KSE 页面取证工具（无 GUI 环境可用）

用 **headless Chrome/Chromium + CDP**（Chrome DevTools Protocol）抓页面截图与结构，用于核对 KSE v4.3.0 console 的真实页面形态、拆解测试用例。纯 Node 实现（Node 22+ 自带 `fetch` 与 `WebSocket`），**不依赖 Playwright/Puppeteer，也不依赖任何浏览器扩展**。

我在 Windows 上用 WorkBuddy 自带的浏览器 MCP 时常超时，最后都是靠这套脚本完成实测；换到 Linux 服务器（opencode 等终端 agent）同样可用。

## 依赖

- Node.js **22 或更高**（需要全局 `WebSocket`）
- Chrome / Chromium（能跑 `--headless=new`）
- 网络能访问被测页面（内网地址，先在服务器上 `curl -I` 试一下）

## 一、启动 headless 浏览器（只需一次，登录态留在 profile 里）

Linux / macOS：

```bash
chromium --headless=new --remote-debugging-port=9335 \
  --user-data-dir=/tmp/kse-profile --window-size=1600,1400 \
  --no-first-run --disable-gpu --lang=zh-CN about:blank
```

Windows（Git Bash）：

```bash
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new \
  --remote-debugging-port=9335 --user-data-dir="D:/tmp/kse-profile" \
  --window-size=1600,1400 --no-first-run --disable-gpu --lang=zh-CN about:blank
```

确认端口：`curl -s http://127.0.0.1:9335/json/version`

> 端口默认 9335，可用 `KSE_CDP_PORT` 改。`--user-data-dir` 就是登录态的落盘位置，删掉即退出登录。
>
> **取证结束必须关掉这个无头实例**——它不随对话或 IDE 退出而结束，会一直占内存并占用调试端口：
>
> ```bash
> pwsh tools/kse_probe/stop-chrome.ps1              # 关掉所有 kse 无头实例
> pwsh tools/kse_probe/stop-chrome.ps1 -Port 9350   # 只关指定端口
> ```
>
> 脚本按 `--user-data-dir` 里的 `kse` 关键字精确匹配进程，**不会动用户自己开的 Chrome**。

## 二、登录

```bash
KSE_USER=admin KSE_PASS='***' node login.mjs
```

脚本会：打开站点 → 若检测到密码框就填表提交 → 打印登录后的 URL 与首屏文本 → 截图到 `.probe/shots/`。
登录成功后，后续脚本复用同一个 profile，不需要重复登录。

## 三、单页取证

```bash
# 截图 + 正文（正文太长会截断到 120 行）
node shot.mjs "/clusters/<集群>/deployments" ../../.probe/shots/list.png

# 只看正文、自动命名截图
node shot.mjs "/clusters/<集群>/projects/<ns>/deployments/<name>/resource-status"

# 结构化 dump：按钮 / 输入框（含 placeholder、坐标）/ 表头 / 菜单项 / 页签
node dump.mjs "/clusters/<集群>/deployments"
```

环境变量：

| 变量 | 默认 | 说明 |
|---|---|---|
| `KSE_BASE` | `http://139.198.112.87:20885` | 被测站点根地址 |
| `KSE_CDP_PORT` | `9335` | CDP 端口 |
| `KSE_WAIT` | `8000` | 导航后等待毫秒数（页面慢就加大） |

`shot.mjs` / `dump.mjs` 的第一个参数接受 **完整 URL 或以 `/` 开头的站点路径**。Git Bash 在 Windows 上会把 `/clusters/...` 改写成 `D:/...`，`toUrl()` 已内置纠正。

### 取证 runner 与多账号并行（`tools/kse_probe/case_runner.mjs`，入库）

自包含取证脚本：起 headless Chrome → 登录 → 按 actions JSON 操作（goto / click / clickExpr / clickAt / fill / insertText / press / eval / dump / shot / setFile 等）→ 输出 JSON 结果 → 关浏览器。actions 与截图产物仍放 `.probe/`、`D:/tmp/`（不入库），这个引擎脚本随仓库走，换机器/云服务器 clone 后可直接用：

```bash
node tools/kse_probe/case_runner.mjs --actions .probe/hm_a1.json --user admin [--fresh]
```

依赖 Node 20+（内置 fetch / WebSocket）与 Chrome/Chromium。默认按账号隔离，可放心并行跑不同账号：

- **Chrome 路径**：`KSE_CHROME` > 各平台常见安装路径 > PATH 命令名。
- **profile 按账号派生**：`--user <账号>` → `<profile-root>/kse-acct-<账号>`（每账号独立 cookie/localStorage，互不踢登）；`KSE_PROFILE` 可覆盖。profile-root 取 `KSE_PROFILE_ROOT`，Windows 有 `D:/tmp` 用 `D:/tmp`，否则系统临时目录下 `kse-probe`。
- **端口动态分配**：默认 `--remote-debugging-port=0`，读 `<profile>/DevToolsActivePort` 拿系统分配端口，不同账号不会撞端口；`KSE_CDP_PORT` 可固定。
- **同账号并发排队**：按 profile 加锁（`<profile>.lock`），后到者打印「排队中…」等待前一个跑完，超过 `KSE_LOCK_TIMEOUT`（默认 15 分钟）退出；持有进程已死的陈旧锁自动回收。
- **Linux/容器**：root 运行自动加 `--no-sandbox`，也可用 `KSE_NO_SANDBOX=1` 显式开启；`KSE_BASE` 指定被测站点，`--pass` 指定账号密码。

## 四、写一次性的探测脚本

复杂操作（点菜单、读弹窗字段、展开下拉）照 `.probe/` 里的历史脚本写：`import { connect, evalJS, send, goto, shot, close } from './cdp.mjs'`，页面内的深度遍历用 `drv.mjs` 导出的 `HELPERS`（穿透 shadow root 取文本、按文本找元素、`clickRect` 坐标点击）。

要点（KSE 实测踩过的坑）：

- **坐标点击比 DOM click 稳**：`Input.dispatchMouseEvent` 的 `mousePressed` + `mouseReleased`，元素先 `scrollIntoView({block:'center'})`。
- **不要用 `get_visible_dom` / 自动滚动**，KSE 页面上容易超时；用 `Page.navigate` + 截图。
- **列表页 URL 不带命名空间**：`/clusters/{c}/deployments`，命名空间在页面选择器里选；只有详情/创建才带 `/projects/{ns}/...`。
- **仓库路由未实现**：`/jobs`、`/cronjobs`、`/pods` 等直达可能「页面未找到」，属前端迁移未完成，不要当缺陷记。
- 写操作只用 `qa-probe-*` 命名并立即清理。

## 五、中英文双语标签匹配（`labels.mjs`）

控制台会间歇性整页渲染成英文（容器服务偶发，见 #8006），此时按钮文案与 `aria-label` 一起变英文（`更多操作` → `More actions`、`编辑信息` → `Edit Information`）。探测脚本若只按中文文案找元素，在英文态下会直接拿到 `null`，很容易误判成「没有入口 / 点了没反应」。

`labels.mjs` 把常用控件写成「中 + 英」标签组，并按 **文本 / `aria-label` / `title`** 三处一起匹配：

```js
import { connect, goto, close } from './cdp.mjs';
import { pageLang, findRect, clickLabel } from './labels.mjs';

await connect(Number(process.env.KSE_CDP_PORT || 9335));
await goto('http://<host>:<port>/<路由>', 8000);

console.log('lang:', await pageLang());      // 'zh' | 'en'，截图前自检用
await clickLabel('moreActions');             // 更多操作 / More actions
await clickLabel('editInfo');                // 编辑信息 / Edit Information
console.log(await findRect('confirm'));      // 确定 / Confirm / OK
close();
```

| 组名 | 命中文案 |
|---|---|
| `create` / `cancel` / `confirm` / `next` / `prev` / `save` | 创建→Create、取消→Cancel、确定→Confirm/OK、下一步→Next、上一步→Previous、保存→Save |
| `moreActions` / `editInfo` / `editSettings` / `editYaml` / `viewYaml` / `delete` | 更多操作→More actions、编辑信息→Edit Information、编辑设置→Edit Settings、编辑 YAML→Edit YAML、查看 YAML→View YAML、删除→Delete |
| `refresh` / `search` / `close` / `more` / `add` / `remove` | 刷新→Refresh、搜索→Search、关闭→Close、更多→More、添加→Add、移除→Remove |

用法要点：

- 组名传字符串（`'editInfo'`）或直接传数组（`['编辑信息','Edit Information']`）；不在表里的文案直接传字符串即可。
- 默认取**可见的最后一个**匹配元素（弹窗里的按钮通常在 DOM 后段），要第一个就传 `{ last: false }`。
- `labels.mjs` 里的点击同样走 `Input.dispatchMouseEvent` 真实鼠标事件，Shadow DOM 下比 `element.click()` 可靠。
- 截图前先 `pageLang()`：返回 `en` 就重载一次再截，别把英文页当中文页取证。

## 六、产物位置

截图默认写 `.probe/shots/`（`.probe/` 与 `.tmp_*` 已在 `.gitignore`，**不入库**）。
