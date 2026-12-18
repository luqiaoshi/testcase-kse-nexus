# AGENTS.md — KubeSphere nexus 测试用例仓库

本仓库是 KubeSphere **nexus**（被测平台）与 **KSE v4.3.0 console**（功能基线）的测试用例工程：markdown 用例是唯一产物，配套用例规范流水线（`repo/` 外部 skill）与页面取证工具（`tools/kse_probe/`）。

## 开工前必读（按序，别跳）

1. `.workbuddy/memory/MEMORY.md` —— 项目长期约定（分类命名、角色口径、等级标准、体量、术语、平台入口）。**与本文件冲突时以它为准**。
2. `.workbuddy/memory/YYYY-MM-DD.md` —— 最近几天的推进细节（已确认口径、实测结论、遗留待复核项）。按日期倒序看最近 1–2 天。
3. `cases/global/执行环境参数.md` —— 全部占位符的执行时取值。**换环境只改这个文件**，用例正文不动。
4. `repo/testcase-guide/1.0.0/SKILL.md` 与 `references/case-standard.md` —— 用例格式的唯一权威（H2/H3 层级、步骤与预期、等级、反模式）。

## 目录

```
cases/global/功能用例/容器服务/     ← 唯一在写的功能用例（16 文件 / 902 条）
cases/global/功能用例/平台管理/     ← 已冻结（只追溯）
cases/global/功能用例/{CICD,镜像服务,巡检服务}/ ← 按各自编排计划交付
cases/global/*-用例编排计划.md      ← 模块级编排计划（CICD / 镜像服务 / 巡检服务 / KubeConfig），**不属于用例正文，不放 `功能用例/` 目录**
cases/global/接口用例/              ← 接口用例，按 swagger tag 分 11 类（已交付，只追溯）
cases/global/执行环境参数.md        ← 占位符公共表
issues/index.md                     ← 缺陷索引（正文与状态都在 kubesphere/project，本仓库不跟状态）
cases/global/执行记录/              ← 执行记录三层：`issue清单/{模块}.md`（待推活清单，7 个固定文件）+ `归档/{YYYY-MM}/`（执行记录与历史清单，只读）+ `attachments/`（截图，**不入 git**，只本地留存供提 issue 上传）；格式与标签 / Assignee / 环境实值见该目录 README
tools/kse_probe/                    ← headless 浏览器取证（登录 / 截图 / 结构 dump）
runs/README.md                      ← 已废弃（2026-12-04 迁至 cases/global/执行记录/），仅留迁移说明
spec/swagger.yaml                   ← 接口定义
repo/                               ← 外部 skill 仓库（.gitignore 排除，需单独 clone）
```

## 外部依赖（clone 后第一件事）

`repo/` 不入本仓库，必须先拉：

```bash
git clone git@github.com:luqiaoshi/kubesphere-test-skills.git repo
```

`lint_cases.py` / `gen_xmind.py` 都在 `repo/testcase-guide/1.0.0/scripts/`，没有它无法校验用例。

## 硬规约（lint 会卡，写完必跑校验）

- 文件：`_容器服务-{菜单}-功能用例.md`；H2 = 测试集 `容器服务 · {菜单}`；用例 H3 = `### tc-p{0-3}-{类型}：标题`。
- `#### 前置条件 (pc)` / `#### 测试步骤` / `#### 预期结果`，**步骤与预期严格 1:1**；预期不以动作词开头；预期不写 URL / 查询参数。
- 正文**不写死环境值**（租户空间 / 地域 / 集群 / 账号 / 样本名）：一律用 `{占位符}`，取值在 `执行环境参数.md`。
- 提示文案**不做逐字断言**：写「校验失败态 + 提示信息准确合理」「前端拦截、无法提交」；原文只放文件头「页面要点」。
- 等级：**P0** 仅跨模块阻断（当前 0 条）/ **P1** 主流程正向 / **P2** 分支与结构（排序、搜索、分页、校验、只读、YAML 等）/ **P3** 参数合法性与文案。
- 待确认项**就地标注**：预期块后空一行写 `> **待确认**：{问题}。现按 {X} 写，待定稿后按结论改断言。`；整文件未取证项写文件头 `> **待执行前复核**：①②③`。
- 同名同组件的操作只写一次：详情页「操作」菜单里与行菜单 / 快捷操作卡同源的项（编辑信息、编辑设置、编辑 YAML、删除）**复用**既有用例，不重写字段与校验。
- 扩展组件提供的菜单（网络 / Gateway API）按扩展单开文件，环境前提取「已安装并启用该扩展」；**存储例外**：`storage-utils` 的卷快照 / 卷快照类与存储内置菜单并入 `_容器服务-存储-功能用例.md`，同一文件 5 个 H2。
- 术语：统一「租户空间」（管理员仍「租户管理员」、「多租户」保留；禁「企业空间」）、「命名空间」（路由仍 `/projects`）、「地域管理」（禁「集群组」）；平台称 **nexus**（「4.x」只在 KSE 版本语境出现）。
- `issues/`、`cases/global/执行记录/` 不受上面用例规约约束：issue 正文必须写具体 URL / 账号 / 镜像 tag，执行记录写当轮实际结果；两目录不进 `lint_cases.py` 路径。

## 校验与导出（提交前必跑）

```bash
python repo/testcase-guide/1.0.0/scripts/lint_cases.py "cases/global/功能用例/容器服务"   # 要求 0 错 0 警
python repo/testcase-guide/1.0.0/scripts/gen_xmind.py --file <单文件.md> -o <out.xmind> --verify
```

## 页面取证（无 GUI 环境也能截图）

```bash
chromium --headless=new --remote-debugging-port=9335 --user-data-dir=/tmp/kse-profile \
  --window-size=1600,1400 --no-first-run --disable-gpu --lang=zh-CN about:blank
KSE_USER=admin KSE_PASS='***' node tools/kse_probe/login.mjs
node tools/kse_probe/shot.mjs "/clusters/<集群>/deployments" ../../.probe/shots/list.png
node tools/kse_probe/dump.mjs "/clusters/<集群>/deployments"
```

细节见 `tools/kse_probe/README.md`。**基准是 KSE v4.3.0 console**（member 集群）；nexus 前端迁移中，不据 nexus 现状写用例或记缺陷。

## 收工要做

1. 跑 lint 到 0 错 0 警。
2. 实质性工作（新建 / 调整用例、定口径、实测结论）**追加**到 `.workbuddy/memory/YYYY-MM-DD.md`；长期约定变更同步 `.workbuddy/memory/MEMORY.md`。
3. 跑过用例：结果写 `cases/global/执行记录/归档/{YYYY-MM}/`（命名与字段见该目录 `README.md`），发现项记 `issue清单/{模块}.md` 的 `J-xx`（一模块一文件，跨模块并行不冲突）；**要提 issue 的条目直接把四段式正文写进该 J 条目**，用户 review 清单后说「推 J-xx」就直接提交 GitHub，不再单独出 pending 草稿；**推送后从模块清单整条移除**、在 `issues/index.md` 表尾回填一行（含 `发现轮次`）。
4. 提交：**默认不提交**，改动留在工作区，等用户 review 并明确说「提交 / 开 PR」才动 git；不再一轮一提交（历史已 270+ 条，用户要求攒批）。要走 PR 时：先把本地改动提交到当前个人分支 `dev/{账号}` → push → `mcp__github-pat__create_pull_request`，**base 填 `test/nexus-20261210`**（不是 `main`）→ squash 合并。提交信息中文单行 `类型: 描述`（`用例新增` / `用例调整` / `缺陷归档` / `执行记录` / `memory` / `chore`）。`.probe/`、`.tmp_*`、`repo/` 已在 `.gitignore`，不要强加。

## 不要做

- 分支模型（2026-12-09 用户定）：`main` 是稳定线，只在节点收 —— 由仓库 owner **每 3–5 天**把 `test/nexus-20261210` 以 **merge commit** 合入（不要 squash，否则两条线立刻重新分叉）；`test/nexus-20261210` 是首版集成分支，**所有测试人员的 PR 一律以它为 base**、**squash** 合并；`dev/{账号}` 是个人开发分支。三条线都不直推（`main` 与 `test/nexus-20261210` 都开了分支保护，只收 PR），分支保护在 GitHub Settings → Branches / Rulesets（助手无该 API）。
- 不把缺陷写进用例正文：不写「关联缺陷 #80xx」「修复前预期不成立」这类注记，缺陷只登记在 `cases/global/执行记录/issue清单/{模块}.md` 与 `issues/index.md`。用例只在「设计确实变了 / 用例本身写错」时才改，即 `用例过期`，不改是为了迁就缺陷现状（2026-12-09 用户定）。
- 不改 `repo/`（外部仓库，改动会丢）。
- 不改冻结文档：`cases/global/容器服务-用例规划.md`、`cases/global/容器服务-用例规划确认.md`、`cases/global/_OpenAPI解读与用例规划.md`（只允许术语同步与交付台账回填，不新增 Q 编号、不回填结论）。
- 不编造未实测的断言：没取证就写进文件头「待执行前复核」，不要猜字段与文案。
- 不写死与目的无关的行数 / 节点数 / 租户空间数；数量只写相对变化。
