# KubeSphere nexus 测试用例项目 · 长期约定

> 唯一产物是用例文件（`cases/global/功能用例/*/_*.md`、`接口用例/_*.md`、`执行环境参数.md`）。页面细节以用例文件头为准；逐日实测见 `memory/YYYY-MM-DD.md`；执行取值见 `执行环境参数.md`。

## 分类与命名

- 接口按 `swagger.yaml` tag 分 11 类、路径写全 `/kapis/...`；功能一菜单一文件 `_模块-功能用例.md`，H2 = `{主模块} · {子模块}`，页签/弹窗并入同文件独立 H2。
- 术语：统一「租户」、界面「命名空间」（路由仍 `/projects`）、Fleet 叫「地域管理」、平台称 nexus。
- 「租户空间管理」双义（12-10）：平台侧【平台管理】-【租户空间管理】与租户侧左栏同名，靠前缀区分；接口文件与 swagger tag 保留旧名。
- 可观测按来源拆 3 文件；扩展菜单按扩展单开，例外 `storage-utils` 并入存储文件。

## 角色与入口

- 5 角色：集群级 `cluster-admin`/`cluster-viewer`；ns 级 `admin`/`operator`/`viewer`（admin 与 operator 界面无差异）。权限用例每模块 1 条只读。
- 容器服务路径必带 tenants 段（缺段 404）；ns 级角色直达 `/overview` 被拒。
- **可观测性服务仅 `admin` 可见（12-11 实测）**：`qs-tenant`/`qs-clusteradmin`/`qs-k8sviewer` 服务目录都只有【容器服务】，直达任一分页均「页面未找到」；与容器服务左栏【云原生可观测】（租户/集群角色可见）是两套入口，勿混。
- CICD 三层视图（平台→租户→项目）；资源池租户侧只读、项目侧部署可建。

## 规范与工具

- 权威 `repo/testcase-guide/1.0.0/references/case-standard.md`；正文不写 Q 编号；编排计划落 `cases/global/{模块}-用例编排计划.md`。
- 校验链 `lint_cases.py`（0 错 0 警）→ `review-checklist` → `gen_xmind.py --verify`（≤500 条/次，禁 `--dir`）。
- 等级 P0 跨模块阻断（现 0）/ P1 主流程正向+安全拦截 / P2 分支与结构 / P3 参数与文案。
- 步骤与预期 1:1、≤8 步、无前置写「无特殊前置条件」、预期不以动作词开头不写 URL、文案不逐字断言、每文件 1 条英文切换 P3。
- 页面基准：容器服务以 KSE v4.3.0 console 为准；CICD/镜像/巡检无 KSE 基线（设计稿+契约+实机）；交互结论必须实机点一次。
- 命名：助手建 `qa-*`；用户初始化 `qs-*` 或真实业务名；禁 `test-`/`tmp-`/`demo-`；初始化数据只读。

## 执行记录与 issue

- 三层：`issue清单/{模块}.md`（7 文件）+ `归档/{YYYY-MM}/`（只读）+ `attachments/`（截图**不入 git**，仅本地留存，提 issue 时上传 GitHub 换 user-attachments 地址；不做审计，防仓库膨胀）；已推只在 `issues/index.md` 一行（含「发现轮次」）。
- J-xx **模块内单调递增、跨轮不复位**（下一轮沿用上一轮最大号 +1，不回到 J-01；2026-12-11 起；旧轮次已撞的 J-71/J-87/J-88 存量不改）；引用一律带「模块 + 轮次」；类型 缺陷/用例过期/环境限制/待确认；状态 `待推`/`待裁决`/`不推`/`已推 #80xx`；唯一提交触发词「推 issue-N」。
- 上游失败 → 下游标阻塞（写原因 + 上游用例 ID/缺陷号），不改用例正文。

## 协作与提交

- 不自动 git 提交，攒批等用户 review；只有明确说「提交 / 开 PR」才动 git。
- **PR 只建不合（12-14 用户定）**：助手只 `create_pull_request`，**绝不调用 merge/squash**，合并由用户 review 后自己点；「合入 test 分支」「生成 PR」都只代表建 PR，不代表授权合并。
- **PR 一律从 `dev/{账号}` 直接开（12-14 用户定）**：不另建 `cases/*` 临时分支。用户合入后会删除远端 `dev/{账号}` 再重新拉取，所以 dev 上未合历史（memory、执行记录、tools 等）会随 PR 一并进 base——**提 PR 前必须先在回复里列出「相对 base 的全部差异文件」，由用户决定范围**，不得自行换分支绕过。
- 分支：`main` 稳定线（owner 每 3–5 天 merge commit）/ `test/nexus-20261210` 集成分支（PR base、squash）/ `dev/{账号}`；都不直推。
- 缺陷与用例解耦：缺陷只进 issue 清单与 index，不写进用例正文。

## 体量（12-10 实计）

- 3129 条 / 61 文件：容器服务 1076、平台管理 324、CICD 616、镜像 659、巡检 371、可观测 169；接口 161。（12-13 校验：容器服务 18 文件 / 41 模块 / **1095 条**，P0=0 P1=267 P2=683 P3=145，网络文件裁撤后 63 条。）
- 主机管理模块 172 = 主机管理 95（含 A16–A18 投放边界）+ 生命周期 65 + 已纳管增补 12；出范围：导入已有集群/补录。

## 主机管理关键口径

- 权限（12-10）：全局管理员全量；租户管理员可看本租户主机并编辑（别名/描述/连接信息/主机信息）；添加/导入/检查连接/更换区域/移除/批量/编辑 YAML/规格不可用。
- 形态：只有列表页 + 行操作（无详情页）；编辑为居中弹窗；连接状态两态「正常/异常」；规格手动维护；新登记地域 `region-shanghai`。
- 租户可见 = 「投放给该租户的主机」（逐台投放）；「已分配」= 已加入集群，≠ 投放。
- 投放边界（12-11 用户口径）：投放即生效（加/减 → 租户列表 +1 / 消失，A16）；更换区域与投放是两个维度，可见性按「地域 × 投放」双重判断，换出租户范围外的地域后租户看不到该主机（A17）；已加入集群的主机**不得被移出投放范围**，与 F4 同源（A18）。
- 缺口：投放链路 = J-95（12-11 资源池已注册、投放页签可选主机、投放后租户可见均修复；**撤销方向不生效 = J-98**）；租户可见「添加/导入」= J-94（**12-11 界面侧已修，但接口未拦 = J-99**）；检查弹窗缺三页签 = J-90；编辑 YAML 清空凭据 = J-100；已分配主机可移出投放 = J-101。
- 租户维度 API / 页面路径（12-11 实测）：接口 `GET /kapis/hostmanagement.nexus.kubesphere.io/v1alpha1/tenants/{tenant}/services/host-management/fleets/{fleet}/hosts`；页面 `/tenants/{tenant}/services/container-service/fleets/{fleet}/hosts`（admin 全局无 tenants 段）。**集群筛选下拉 = 全部 / 未分配 / 本地域每个自建集群各一项**（不是只有前两项）。

## 环境与 API（指针）

- nexus `http://172.31.18.4:31880`；租户 `qs-tenant`；账号 `qs-*` 8 个，密码 `P@88w0rd`；地域 wuhan/beijing/shanghai；集群 `wuhan-host`/`wuhan-member`/`host`(shanghai)/`host`(beijing)/`beijing-member`（**shanghai 与 beijing 的 host 集群同显示名 `host`，引用带地域**）。取值全在 `执行环境参数.md` 2.25–2.27。
- **初始化数据（2026-12-11 12:20 助手建，`region-shanghai`）**：主机 9 台 `qa-host-a` `.20`、`qa-host-b` `.21`、`qa-cli-a-1..4` `.30/.24/.25/.26`、`qa-cli-b-1..2` `.27/.28`、`qa-cli-expand-1` `.29`（M3 `.22`/M4 `.23` 留空给 C 块）；自建集群 `qa-cli-a`（4 节点，控制平面 `.30`）/ `qa-cli-b`（2 节点，控制平面 `.27`）均 `Ready`、K8s **`v1.34.0`**。**登记后不做「检查连接」规格为空**；**部署主机由向导自选**（`qa-cli-a` 落成 `qa-cli-a-2`），不固定 M5。
- **建集群失败必查**：Host `connector` 只有私钥 → `ubuntu` 免密 sudo 不成立 → kk 写 `/opt/kubekey`/提权失败 → `CreateFailed` 且 Inventory 删不掉。修：上机建可写 `/opt/kubekey` + sshd 开 `PasswordAuthentication yes` + `chpasswd` + `kubectl patch hosts` 补 `password`，再删 Inventory 重试。**Inventory 删除会先做节点移除，节点连不通就删不动**。
- **KSE 纳管导入地址**：原始 kubeconfig `server=https://lb.kubesphere.local:6443` 节点外不可解析；用 `.probe/import-kubeconfig-qa-cli-{a,b}.yaml`（换成 `.30`/`.27`）。worker 的 6443 不监听，只能填控制平面 IP。
- **环境版本（12-11 重建）**：平台 `v1.0.0-beta.0-79-g2db7071a`（K8s v1.33.13）；`container-service 0.6.3`、`host-management 1.0.0-alpha.2`（资源池已注册）、`observability 0.1.2`；巡检/CICD/镜像未安装。3 地域 ready、5 预置集群全 Ready、**主机记录 0 条**（待按 M1–M11 登记到 `region-shanghai`）。
- `{安装方式}` = 在线；离线另建 region（`192.168.100.0/24`）。
- KSE 对照 console `.7:30880`（wuhan）/`.10`（beijing）/`.4`（global）；平台组件在 global `kubesphere-nexus-system`，只走 KSE console kapis（别用 proxy-api）。
- token：`POST /oauth/token`（**不是** `/oauth/oauth/token`），`client_id/secret=kubesphere` 放 body + `grant_type=password`；账号密码统一 `P@88w0rd`（含 12-11 新建的 `qsproject-admin` 等）。集群原生资源走 `/proxy-api/...`（DELETE 可能 403 实为成功，以 re-list 为准）；组件镜像/版本也可用 global KSE console `30880` 的 `/kapis/resources.kubesphere.io/v1alpha3/namespaces/kubesphere-nexus-system/{deployments,pods}` 取（本机 ssh 不到 `.4`）。
- 取证：headless Chrome（收尾 `stop-chrome.ps1`，用 PowerShell 工具直调，不要从 bash 起 pwsh）；shadow DOM 用 `__deep`；控件用 `labels.mjs`。**12-13 起用 `.probe/case_runner.mjs` 单进程自包含**（spawn 9335 → 登录 → JSON 动作 → 截图 → taskkill），跨工具调用保持 headless 会被环境清理。
- 容器服务页面路由（12-13 实测，**别按资源复数猜**）：持久卷声明 = `…/namespaces/{ns}/volumes`（`/persistentvolumeclaims`、`/clusters/{c}/persistentvolumeclaims`、`/storage/…` 对 viewer/全局管理员/集群管理员**全是「页面未找到」**）；存储类 = `…/clusters/{c}/storageclasses`；持久卷 = `…/clusters/{c}/persistentvolumes`；GA 路由 = `…/namespaces/{ns}/gateway-api-routers/http`；GA 网关 = `…/namespaces/{ns}/gateway-api/gateways`；HPA = `…/namespaces/{ns}/horizontalpodautoscalers`（路由对，但命名空间级角色被前端判「拒绝访问」，J-102）。**网络隔离 / 白名单已裁撤**（12-13 #8031 关闭：nexus 本期不迁移 KSE 项目视角的网络隔离与白名单、新版本重新规划；原 30 条用例已删，网络文件 93 → 63 条，别再等入口或记阻塞）。
- GitHub 私有库走 `mcp__github-pat__*`。

## 跨模块结论（择要）

- KubeConfig（12-10）：只有集群管理员、全局管理员、租户管理员能看集群内他人 kubeconfig 并见「创建者」列；项目 managers 不带此能力；`cluster-viewer` 只见本人（#8090）；按集群资源取数、不跟随租户切换；只读账号可下载他人 = J-86；过期后约 1 分钟内失效。
- 容器服务告警四页：`qs-tenant`/集群角色左栏均有；CRD 仅全局管理员；形态与 KSE 系统性不同（J-71 倾向用例过期）；事件告警恒 0 = J-91；集群角色在事件规则组页恒空 = J-92；英文切换不生效 = J-93。
- 概览「基本信息」三项（供应商/K8s/KubeSphere 版本）；分页全站 10/20/50/100；平台管理漏斗需回车。
- 名称列：第一行「别名（名称）」，第二行描述（未配显示 `-`）；详情页头反序不算问题。
- 「项目」≠「命名空间」：`Project` 与资源组 1:1、可挂 parentProject，建项目不自动生成 ns。
- 深色操作条必须点右侧 ✓ 才提交。
- 工作负载「编辑设置」左栏**按资源类型不同**（12-13 实测）：部署 6 项 = 更新策略/容器组/存储/容器组调度规则/容器组优雅终止/IP池；STS 同为 6 项但顺序 优雅终止 **在** 存储 之前；DSP 仅 5 项（**无调度规则页**）。**命名口径（12-13 用户定）：该页三类资源统一叫「容器组」**，界面实际部署/STS 写「容器」、DSP 写「容器组」= 命名不一致，已登记 J-106（待推），用例一律按「容器组」写。「容器组」页卡片有编辑 + 删除图标，删除**无二次确认**；「添加容器」走内嵌「容器设置」子页（深色条 ✕/✓ → 弹窗底部「确定」保存 → 按更新策略重建容器组）；「存储」页挂载卷子页三页签，未选持久卷声明点 ✓ 提示「请选择一个持久卷声明。」；**容器行保持「不挂载」允许提交，结果只生成 volumes、容器无 volumeMounts（12-13 用户 KSE 实测确认，别当缺陷；此前据 chunk 校验常量的推断作废）**。
- 裁决顺序：11-23 会议 > 设计稿 > 项目约定 > 需求 > 实机 > KSE；用户明确裁决优先于全部。

## issue 流水线

- 目标库 `kubesphere/project`，只走 `mcp__github-pat__*`；`type` 用 PATCH 设 Bug；正文四段固定骨架（`发生了什么` = 前置条件 + 操作步骤编号 1/2/3；`您期望发生什么` = 期望结果 / 实际结果 + 截图；`我们如何复现问题` = 账号 + console/直达 URL；`KubeSphere版本` = 当日 global 镜像块），四个行内标注不可省、禁加粗小标题；不写账号密码、接口链、对照组；标签 `kind/bug` + `priority/*` + `area/*`。skill 口径 2026-12-13 已改为本骨架（`repo/issue-report/1.0.0` = 本地已装 skill）。
- Assignees 全表见 `cases/global/执行记录/README.md`，取人以 cwiki《KubeSphere Nexus 进度跟踪》4.5.0 分工为准（主机管理 = `redscholar` + `Leioy`）。
- **截图 = 青云对象存储（2026-12-12 起）**：`py tools/oss_upload.py --put <图> [--key github-issue/{YYYY-MM}/...]`，凭据 `.probe/.oss_creds.json`（gitignore）。桶 `kse-test` + 前缀 `github-issue/`，endpoint `https://s3.pek3b.qingstor.com`（zone pek3b，path style，**S3 兼容接口不支持自定义域名**），公开读，公网地址 `https://s3.pek3b.qingstor.com/kse-test/github-issue/...`；正文可用 `<img width height>` 或 `![]()`，GitHub 渲染走 camo。**用 `py`（3.9，有 boto3），不要用 `python`（3.13，装不上 boto3）**。公众号图床（`.probe/.mm_creds.json`，`139.198.112.87:32069`）降为兜底；旧 issue 的 mmbiz 图不迁移（用户定：关单不再跟踪）。本地原图只在 `attachments/{轮次}/`（不入库）。
