# KubeSphere Nexus 测试用例项目 · 长期约定

> **唯一维护产物是用例文件**：`cases/global/功能用例/{容器服务,平台管理,可观测性,CICD,镜像服务,巡检服务}/_*.md`、`接口用例/_*.md`、`执行环境参数.md`。**模块页面细节（列 / 菜单 / 页签 / 文案）以用例文件头为准，本文件不复述**；逐日实证见 `.workbuddy/memory/YYYY-MM-DD.md`，历史口径不在此堆叠。

## 分类与命名

- 接口用例按 `swagger.yaml` tag 分 11 类，路径写全 `/kapis/...`；功能用例 `_模块-功能用例.md` 按菜单一文件，子项 / 页签 / 弹窗并入同文件独立 H2，H2 ＝ 测试集 `{主模块} · {子模块}`。
- 术语：统一「租户」（禁企业空间）、「项目」在界面口径称「命名空间」（路由仍 `/projects`）、Fleet 叫「地域管理」；nexus 命名空间选择器默认筛一个、无「全部」。
- 【云原生可观测】按来源拆 3 文件（监控 / 日志 / 告警）；扩展菜单按扩展单开。**存储例外**：本期 nexus 不交付 `storage-utils`（不迁移卷快照 / 卷快照类及创建快照、设置授权规则、设置自动扩展等扩展功能项），存储只有 持久卷声明 / 持久卷 / 存储类 3 个测试集，不受「扩展单开」约束。

## 角色与入口

- 5 角色：集群级 `cluster-admin` / `cluster-viewer`；命名空间级 `admin` / `operator` / `viewer`。**`admin` 与 `operator` 界面无差异**（差异只在 `rbac` / `iam.*` apiGroups）。权限用例以 admin / viewer 为代表、operator 作末步对照，每模块 1 条只读用例。
- 入口【服务目录】-【容器服务】-【集群管理】→ 集群 → 左栏；路径必带 tenants 段：`/tenants/{t}/services/container-service/fleets/{f}/clusters/{c}/...`（缺段直达 404）。命名空间级角色直达 `/overview` 被拒，落 `/namespaces/{ns}/deployments`。
- CICD 三层视图（无企业空间）：平台 → 租户 → 项目；「资源池」两层含义不同（租户侧投放范围只读、项目侧可用池：构建只读、部署可建）。

## 规范与工具

- 权威 `repo/testcase-guide/1.0.0/references/case-standard.md`（`crud-matrix.md` + `page-checks.md` 都要过）；正文不写 Q 编号。
- **编排计划不入用例目录**：模块级计划一律落 `cases/global/{模块}-用例编排计划.md`（CICD / 镜像服务 / 巡检服务 / KubeConfig），八节结构（需求摘要与模块划分 → 依据口径与冲突 → 任务包 → 波次 → 公共约定 → 待确认 CDQ → 本轮不做 → 派单入口）；`功能用例/` 下只放 `_*.md` 用例正文。
- 校验链：`lint_cases.py`（0 错 0 警）→ `review-checklist` 自审 → `gen_xmind.py --verify`（单次 ≤500 条，超则按文件分别生成，禁 `--dir`）。
- 等级：P0 跨模块阻断（现 0）/ P1 主流程正向 + 安全拦截 / P2 分支与结构 / P3 参数合法性与文案。
- 步骤与预期严格 1:1；预期不以动作词开头、不写 URL；单条 ≤8 步；无特殊前置写 `- 无特殊前置条件`；提示文案不逐字断言；数量类断言只在分页 / 增删改计数时写；每文件 1 条英文切换 P3；文件自包含，禁跨文件前置。
- 页面基准：容器服务以 **KSE v4.3.0 console** 为准；CICD / 镜像 / 巡检无 KSE 基线（设计稿 + 后端契约 + 实机）。页面不提供的操作不写用例；不写「覆盖取舍」节；交互结论必须实机点一次再写。
- 测试数据命名（硬约定）：助手建的资源用 `qa-*`；用户建的初始化数据用 `qs-*` 或真实业务名（`order-service`），禁 `qa-` / `test-` / `tmp-` / `demo-`。初始化数据只读，破坏性用例只用 `qa-*`。

## 执行记录与 issue

- 位置 `cases/global/执行记录/{模块}-{YYYY-MM-DD}[-r2]-执行记录.md` + 同轮 `issue清单.md`；`runs/` 已废弃。逐文件六列「条数 / 通过 / 失败 / 阻塞 / 跳过 / 未执行」，五态含义见该目录 README。
- J-xx 不复用，类型取 缺陷 / 用例过期 / 环境限制 / 待确认；状态 `待推` / `待裁决` / `不推` / `已推 #80xx`。**待推正文按四段式（发生了什么 / 您期望发生什么 / 我们如何复现问题 / KubeSphere版本）+ 标签 + Assignee 直接写在清单里**；不推的只写短记；推送后删正文，只留一行。
- **唯一提交触发词是「推 issue-N」**；说「生成 issue 单」只写清单、不碰 GitHub。截图走公众号图床（mmdiz 代理），推送前实拉镜像 tag，不沿用前一天。
- 上游失败或前置未就绪 → 下游一律标**阻塞**（写原因 + 上游用例 ID / 缺陷号），不用例正文改判；只有自身断言跑到且不符预期才记失败。

## 协作与提交（2026-12-09 用户定，三条硬约定）

- **不自动 git 提交**：改完留在工作区，用户自己 review、修几处、批量提交；只有明确说「提交 / 开 PR」才动 git。历史已 273 条，不再一轮一提交。
- **不直推 `main`**：一律新分支 + PR（`mcp__github-pat__create_pull_request`），squash 合并，`main` 每个 PR 只留一条记录。仓库 `luqiaoshi/testcase-kse-nexus`，分支保护在 GitHub Settings → Branches 配（助手无该 API）。
- **缺陷与用例解耦**：产品缺陷只登记 `执行记录/{模块}-{日期}-issue清单.md` 与 `issues/index.md`，**不写进用例正文**（禁「关联缺陷 #80xx」「修复前预期不成立」注记，也不再为了对齐缺陷去改用例断言）。用例只在 `用例过期`（设计/界面确实变了、或用例本身写错）时才改。

## 体量

- 全目录 3126 条 / 61 文件：容器服务 1055（18，含 12-08 交付的主机管理 90 条 + 生命周期管理 63 条）、平台管理 324（13）、CICD 616（10）、镜像 659（10）、巡检 371（6）、可观测 168；接口 161（11 tag）。容器服务 / 平台管理规划已冻结。存储 49 条 / 3 个 H2（持久卷声明 23、持久卷 12、存储类 14）。
- **主机与集群管理（host_management，2026-12-08 规划）**：计划 `cases/global/主机管理-用例编排计划.md`，3 文件 / 3 H2 / 165 条（主机管理 90 ✅ = P1 24 / P2 45 / P3 21、生命周期管理 63 ✅ = P1 22 / P2 29 / P3 12，已纳管集群追加 12 待交付），P0 0；全部交付后容器服务 18 文件 / 1067 条（现 1055，差 T04 的 12 条）。左栏拆【主机管理】+【集群管理】（已纳管集群 / 生命周期管理），后者 tooltip「仅用于管理自建集群」；**「已纳管集群」是存量页（20 条，实机 8 列）只追加编辑信息，不重写**。设计稿 69 张已入库 `c8cc7ba`；需求文档仍是 kubekey v4 旧提案，**冲突裁决顺序 = 11-23 会议 > 设计稿 > 项目约定 > 需求 > 实机 > KSE**（会议 6 条见计划 2.2）。**出范围两项**：导入已有集群 / 补录集群信息（会议 M4 本期不做）、主机别名 / 描述（会议 M6 本期暂缓，集群侧别名仍照旧）。**环境现状（2026-12-08 实测）：host_management 完全未部署** —— 无 `host.nexus` APIService、无 Host CRD、当时 `kubesphere-nexus-system` 只有 apiserver/console/controller-manager/services-museum（`nightly-20261205`；2026-12-09 环境换为 `unidock-system`，需重新核一遍）、`/kapis/host.../hosts` 404 ⇒ 165 条整批阻塞；另缺 SSH 凭据与空闲物理机（执行环境参数 G-23/24/25）。占位符已登记 `执行环境参数.md` 2.25（17 行）/ 2.26（15 行），四档账号 `admin` / `qs-tenant` / `qs-k8sviewer` / `qs-clusterviewer`。

## 环境与 API

- nexus `http://172.31.18.4:31880`；租户 `qs-tenant` / `xpc`；地域 `region-wuhan` / `region-beijing`；集群 `host`、`beijing-member`、`wuhan-host`、`wuhan-member`；账号 8 个 `qs-*` + `qs-tenant`，密码 `P@88w0rd`。**租户级** `qs-k8s*`（`pol-ns-*` 绑 3 个 ns）与**项目级** `qs-pro*`（仅 order-service）不可混用。
- KSE 对照 console：region-wuhan `http://172.31.18.7:30880`、region-beijing `http://172.31.18.10:30880`（admin / `P@88w0rd`），用于核对 nexus 缺哪些集群侧入口。**global 集群自带 console `http://172.31.18.4:30880`**（同一套 admin 账号），**nexus 自身组件 2026-12-09 起改部署在 `unidock-system`**（`unidock-apiserver` / `unidock-controller-manager` = `v1.0.0-rc.3`，console 标题「BYD容器云管理平台」），旧的 `kubesphere-nexus-system`（`nightly-20261205` 四件套）已不存在；取镜像 tag 走 `/proxy-api/.../clusters/host/apis/apps/v1/namespaces/unidock-system/deployments`（`host` 集群同时有 `ks-*` 的 KSE 4.5 组件，别混）。
- 机器 IP 段：global `172.31.18.4-6`（节点 `global-host1..3`，kubelet v1.33.13）、wuhan-host `172.31.18.7-9`、beijing-host `172.31.18.10/11/13`、wuhan-member `172.31.18.14-16`（kubelet v1.28.15）、beijing-member `172.31.18.17-19`。
- token：`client_id / client_secret = kubesphere` 放 body。`/kapis/tenant.nexus.../tenants/{t}/resourcesnodes`、`/kapis/iam.../policies|builtinroles`、`.../fleets/{f}/clusters`；集群原生资源走 `/proxy-api/tenants/{t}/services/{s}/fleets/{f}/clusters/{c}/api/v1|apis/...`（DELETE 头可能 403 实际成功，以 re-list 为准）。
- 存储路由陷阱：持久卷声明是 `/volumes`（不是 `/persistentvolumeclaims`）；本期不交付 `storage-utils`，卷快照 / 卷快照类菜单无入口（KSE 对应 `/volume-snapshots`、`/volume-snapshot-classes`，nexus 不迁移）。
- **持久卷声明创建口径（2026-12-08 实机）**：「创建方式」是折叠下拉，三项 = 通过存储类创建 / 绑定已有持久卷创建 / **绑定已有 NAS 卷**（无「创建」二字）；方式一有存储类下拉（候选即集群内可用存储类）+ 访问模式下拉（RWO / ROX / RWX / RWXOP，默认 RWO）+ 卷容量滑块（默认 10Gi，刻度 0/512/1024/1536/2048Gi）；方式二只有持久卷下拉 + 「创建持久卷」入口；方式三 NFS 主机/路径、访问模式、回收机制（默认 Delete）、只读（默认否）、挂载选项、卷容量。
- **监控图表单位不写死**：节点 / 集群监控的「磁盘吞吐量」单位随数值自动换算（实测会显示 MB/s，流量大时到 GB/s，小时为 KB/s），用例不绑定单一单位，写「随数值大小自动换算」或列可选单位。
- 浏览器取证：headless Chrome `--remote-debugging-port=N --user-data-dir=D:/tmp/...`（Bash 后台起，收尾必跑 `tools/kse_probe/stop-chrome.ps1 -Profile nexus-chrome -Port N`）；shadow DOM 用 `__deep`，隐藏菜单查 `opacity`，菜单需真实鼠标点击（`element.click()` 无效）；**找控件一律用 `tools/kse_probe/labels.mjs`**（`LABELS` 中英双语组 + `findRect/clickLabel/pageLang`，同时匹配文本 / `aria-label` / `title`）—— 页面会间歇整页渲染英文（#8006），只按中文文案找会拿到 null 并误判「无入口」；截图前先 `pageLang()`，返回 `en` 就重载再截。
- GitHub 私有库走 `mcp__github-pat__*`；`mcp__github__issue_write` 会弹交互表单（改 Type 等需用户点 Submit），不是直接 PATCH。

## 跨模块结论（要点）

- 概览「基本信息」只三项（供应商 / Kubernetes 版本 / KubeSphere 版本）：无「集群可见性」（KSE 原意「对部分企业空间可见」，nexus 无企业空间）、无 kubectl / kubeconfig「工具」块（kubectl 安全隐藏、kubeconfig 独立为左栏【KubeConfig】菜单）；原 Q109 口径 2026-12-06 作废，不记缺陷。
- 分页全站「10 / 20 / 50 / 100 + 总数 + 页码」；平台管理漏斗需回车，容器服务状态 / 存储类型列头有过滤漏斗。
- 名称唯一性：工作负载前端拦截、模板末步后端判、HPA 409、字典类提交时失败。搜索「名称」只匹配名称字段（不匹配邮箱 / 描述 / 别名）。
- 删除约束：租户不拦截不级联（缺陷）；项目 / 资源组有子级不带 cascade 返 409；用户 / 用户组删除会清理关系。
- 「项目」≠「命名空间」：命名空间 = 集群 ns + `NamespaceProjection` + 租户目录条目；项目 = `Project`（与资源组 1:1、可挂 `parentProject`、`members` 存用户名数组且须先是租户成员），建项目不自动生成集群 ns。
- 镜像服务三层授权（平台投放 → 资源组 → 访问策略）；巡检仅 `cluster-inspector` 一档 ⇒ 权限两极；平台同步见 `tools/platform_sync/` 与 `platform-mapping.md`。
- **KubeConfig（容器服务）口径（2026-12-07 用户确认）**：四档可见范围 — 普通用户只见自己；项目管理员 = **Project managers**（本人 + 本项目普通用户 + 同级 managers，**不是**命名空间级 admin）；租户管理员 = 本人 + 租户普通用户 + 同级租户管理员；全局管理员 = 全部用户；**创建只能给自己**（弹窗无创建者字段）。页面为集群级、路由**无 tenants 段**（`/services/container-service/fleets/{f}/clusters/{c}/kubeconfigs`），搜索字段 / 条件标签 / 列表列三处统一「**创建者**」，状态含「已过期」，「**即将到期**」= 剩余 < 30 天（派生徽标，不落 phase），编辑**只能改别名 / 描述**（server 不可改，需求原文以界面为准）。**2026-12-08 实测补三条**：①本环境 `ks-apiserver` 未配 `publicAPIServer` ⇒ Server 留空创建被后端拒（`detected default server is cluster-internal`），样本一律手填 `https://172.31.18.14:6443`（G-26 缺口）；②每账号上限 **10 条** `userkubeconfig`，第 11 条 403 且界面静默；③下载文件**含真实 token，`curl` 可 200 访问 apiserver**，删除对象后同 token 立即 401（页面「不含有效凭证」的提示是错的）；另：状态筛选项只有 正常 / 创建中 / 失败 / 已过期（**无删除中**）、名称搜索**也匹配别名**、「即将到期」边界实测含 30 天整（≤ 30 天）。

## issue 提交流水线（2026-12-08 从旧工作区 `kubesphere-issue` 迁入）

- 目标库 `kubesphere/project`（内部 issue，中文写）。**内置 github MCP 对该库返回 404，只能走 `mcp__github-pat__*`**；PAT 创建后 `type` 为 null，Type 用 `PATCH /repos/kubesphere/project/issues/{n}` 带 `{"type":"Bug"}` 设，或页面手选。
- 正文四段式，`###` 三级标题，**待推条目也照此写**（禁加粗小标题走捷径）：
  - `### 发生了什么` → 前置条件 / 操作步骤
  - `### 您期望发生什么` → 期望结果 / 实际结果
  - `### 我们如何复现问题` → console URL（有独立 URL 的只给 URL + 账号；弹窗类补入口地址与走到哪一步）
  - `### KubeSphere版本` → 镜像命令块（按 `kubectl -n unidock-system get deploy -oyaml | grep image:` 形式，2026-12-09 前的旧 issue 用 `kubesphere-nexus-system`，两者按当时环境写，数值当天实拉）
  - 不写「其他信息」；账号密码不进正文，只写账号名；风格简洁不 AI 化（现象一句话、步骤 2-3 行、不做 1/2/3 排比、不写推测性结论）。
- 标签 `kind/bug` + `priority/low|medium|high` + `area/*`（新增 `area/<英文短名>` 用 `ededed` 灰色）；Projects v2 写不了（PAT 缺 project scope，GraphQL INSUFFICIENT_SCOPES），issue 一律 No projects，由用户手加；标题不加【Bug】前缀。
- Assignees 按组件维护人（完整表见 `cases/global/执行记录/README.md`「Assignees 约定」）。姓名 → GitHub：张军豪 `frezes`、安冬奕 `donniean`、胡亚洲 `yazhouio`、严琰 `Leioy`、向军涛 `junotx`、石永红 `stoneshi-yunify`、刘健 `redscholar`、王翼飞 `yieldfly`、张鹏 `Gentleelephant`、雷万钧 `wanjunlei`、孔玮 `wayne17521`。谢洋已离职 → DevOps 后端 `Gentleelephant`（`stoneshi-yunify` 辅助）；dmp 不再维护、不分配。nexus 控制台框架类（平台管理 / 租户 / 项目 / 访问策略 / 成员）：权限相关前端 `Leioy` 后端 `frezes`，其余功能与渲染前端 `donniean` 后端 `frezes`。
- 已推：`#8003` 403 被吞成空数据（donniean）、`#8004` 创建租户「按地域」0 地域（frezes）、`#8005` 集群概览无监控数据（donniean）、`#8006` 容器服务显示英文（donniean）、`#8007` 访问策略 `cluster-authenticated not found`（frezes）、`#8008` 已纳管集群供应商为空（frezes）、`#8009` 节点批量勾选无操作项（donniean）、`#8038` 命名空间级角色拿不到命名空间列表（18 用例）、`#8039` 租户视图终端连不上容器（节点 + 容器组同源）、`#8052` 租户管理员在仅成员身份租户看不到容器服务却提示「未启用」（J-61，Leioy）、`#8053` 改角色为租户管理员后租户管理各页加载失败 + 容器服务置灰 + 成员角色仍「普通用户」（J-62，frezes，同一根因：只落 globalrole 不落 tenantrole / granted-tenants）、`#8060` IP 池详情命名空间行只显示别名（J-75，yazhouio）、`#8063` IP 池创建成功仍弹 2 条 `unknown field "spec.type"`（J-74，yazhouio，提示条是蓝色 info 不是红色）。
- 版本每天实拉一次，不沿用旧值：`/kapis/version`（平台 apiserver）、`/api/v1/nodes` → `status.nodeInfo.kubeletVersion`、`/apis/apps/v1/namespaces/unidock-system/deployments` → `unidock-apiserver` / `unidock-controller-manager` 的 image（2026-12-09 前是 `kubesphere-nexus-system` 四件套，环境已换，见上）。
- 截图走公众号图床代理：`http://139.198.112.87:32069`，path 与微信官方一致（`/cgi-bin/token`、`/cgi-bin/media/uploadimg`，multipart 字段 `media`）；凭据不入库，存于 `.workbuddy/tmp/memory-archive-2026-12/MEMORY.md`。正文写 `![](mmbiz地址)`，GitHub 自动转 `camo.githubusercontent.com`。
- GitHub 页面改 issue 正文：body 右上 `⋯` → Edit → 底部 `Save`（新版无 Update comment）。
- 旧工作区 `D:/appServ/other/kubesphere-issue` 已废弃；12-03 ~ 12-08 逐日记录归档在 `.workbuddy/tmp/memory-archive-2026-12/`（gitignore，不入库）。
