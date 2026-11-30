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

## 四、写一次性的探测脚本

复杂操作（点菜单、读弹窗字段、展开下拉）照 `.probe/` 里的历史脚本写：`import { connect, evalJS, send, goto, shot, close } from './cdp.mjs'`，页面内的深度遍历用 `drv.mjs` 导出的 `HELPERS`（穿透 shadow root 取文本、按文本找元素、`clickRect` 坐标点击）。

要点（KSE 实测踩过的坑）：

- **坐标点击比 DOM click 稳**：`Input.dispatchMouseEvent` 的 `mousePressed` + `mouseReleased`，元素先 `scrollIntoView({block:'center'})`。
- **不要用 `get_visible_dom` / 自动滚动**，KSE 页面上容易超时；用 `Page.navigate` + 截图。
- **列表页 URL 不带命名空间**：`/clusters/{c}/deployments`，命名空间在页面选择器里选；只有详情/创建才带 `/projects/{ns}/...`。
- **仓库路由未实现**：`/jobs`、`/cronjobs`、`/pods` 等直达可能「页面未找到」，属前端迁移未完成，不要当缺陷记。
- 写操作只用 `qa-probe-*` 命名并立即清理。

## 五、产物位置

截图默认写 `.probe/shots/`（`.probe/` 与 `.tmp_*` 已在 `.gitignore`，**不入库**）。
