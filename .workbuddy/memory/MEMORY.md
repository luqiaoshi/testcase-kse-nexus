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
- J-xx 不复用；类型 缺陷/用例过期/环境限制/待确认；状态 `待推`/`待裁决`/`不推`/`已推 #80xx`；唯一提交触发词「推 issue-N」。
- 上游失败 → 下游标阻塞（写原因 + 上游用例 ID/缺陷号），不改用例正文。

## 协作与提交

- 不自动 git 提交，攒批等用户 review；只有明确说「提交 / 开 PR」才动 git。
- 分支：`main` 稳定线（owner 每 3–5 天 merge commit）/ `test/nexus-20261210` 集成分支（PR base、squash）/ `dev/{账号}`；都不直推。
- 缺陷与用例解耦：缺陷只进 issue 清单与 index，不写进用例正文。

## 体量（12-10 实计）

- 3129 条 / 61 文件：容器服务 1076、平台管理 324、CICD 616、镜像 659、巡检 371、可观测 169；接口 161。
- 主机管理模块 172 = 主机管理 95（含 A16–A18 投放边界）+ 生命周期 65 + 已纳管增补 12；出范围：导入已有集群/补录。

## 主机管理关键口径

- 权限（12-10）：全局管理员全量；租户管理员可看本租户主机并编辑（别名/描述/连接信息/主机信息）；添加/导入/检查连接/更换区域/移除/批量/编辑 YAML/规格不可用。
- 形态：只有列表页 + 行操作（无详情页）；编辑为居中弹窗；连接状态两态「正常/异常」；规格手动维护；新登记地域 `region-shanghai`。
- 租户可见 = 「投放给该租户的主机」（逐台投放）；「已分配」= 已加入集群，≠ 投放。
- 投放边界（12-11 用户口径）：投放即生效（加/减 → 租户列表 +1 / 消失，A16）；更换区域与投放是两个维度，可见性按「地域 × 投放」双重判断，换出租户范围外的地域后租户看不到该主机（A17）；已加入集群的主机**不得被移出投放范围**，与 F4 同源（A18）。
- 缺口：投放链路断 = J-95；租户可见「添加/导入」= J-94；检查弹窗缺三页签 = J-90。

## 环境与 API（指针）

- nexus `http://172.31.18.4:31880`；租户 `qs-tenant`；账号 `qs-*` 8 个，密码 `P@88w0rd`；地域 wuhan/beijing/shanghai；集群 `host`/`wuhan-host`/`wuhan-member`/`beijing-member`。取值全在 `执行环境参数.md` 2.25–2.27。
- `{安装方式}` = 在线；离线另建 region（`192.168.100.0/24`）。
- KSE 对照 console `.7:30880`（wuhan）/`.10`（beijing）/`.4`（global）；平台组件在 global `kubesphere-nexus-system`，只走 KSE console kapis（别用 proxy-api）。
- token：`client_id/secret=kubesphere` 放 body；集群原生资源走 `/proxy-api/...`（DELETE 可能 403 实为成功，以 re-list 为准）。
- 取证：headless Chrome（收尾 `stop-chrome.ps1`，用 PowerShell 工具直调，不要从 bash 起 pwsh）；shadow DOM 用 `__deep`；控件用 `labels.mjs`。
- GitHub 私有库走 `mcp__github-pat__*`。

## 跨模块结论（择要）

- KubeConfig（12-10）：只有集群管理员、全局管理员、租户管理员能看集群内他人 kubeconfig 并见「创建者」列；项目 managers 不带此能力；`cluster-viewer` 只见本人（#8090）；按集群资源取数、不跟随租户切换；只读账号可下载他人 = J-86；过期后约 1 分钟内失效。
- 容器服务告警四页：`qs-tenant`/集群角色左栏均有；CRD 仅全局管理员；形态与 KSE 系统性不同（J-71 倾向用例过期）；事件告警恒 0 = J-91；集群角色在事件规则组页恒空 = J-92；英文切换不生效 = J-93。
- 概览「基本信息」三项（供应商/K8s/KubeSphere 版本）；分页全站 10/20/50/100；平台管理漏斗需回车。
- 名称列：第一行「别名（名称）」，第二行描述（未配显示 `-`）；详情页头反序不算问题。
- 「项目」≠「命名空间」：`Project` 与资源组 1:1、可挂 parentProject，建项目不自动生成 ns。
- 深色操作条必须点右侧 ✓ 才提交。
- 裁决顺序：11-23 会议 > 设计稿 > 项目约定 > 需求 > 实机 > KSE；用户明确裁决优先于全部。

## issue 流水线

- 目标库 `kubesphere/project`，只走 `mcp__github-pat__*`；`type` 用 PATCH 设 Bug；正文四段式（发生了什么/期望/复现/版本镜像块），不写账号密码；标签 `kind/bug` + `priority/*` + `area/*`。
- Assignees 全表见 `cases/global/执行记录/README.md`，取人以 cwiki《KubeSphere Nexus 进度跟踪》4.5.0 分工为准（主机管理 = `redscholar` + `Leioy`）。
