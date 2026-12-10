# KubeSphere nexus 测试用例项目 · 长期约定

> 唯一产物是用例文件（`cases/global/功能用例/*/_*.md`、`接口用例/_*.md`、`执行环境参数.md`）；页面细节以用例文件头为准，本文件不复述；逐日实证见 `memory/YYYY-MM-DD.md`。

## 分类与命名

- 接口用例按 `swagger.yaml` tag 分 11 类，路径写全 `/kapis/...`；功能用例按菜单一文件 `_模块-功能用例.md`，H2 = 测试集 `{主模块} · {子模块}`，子项/页签/弹窗并入同文件独立 H2。
- 术语：统一「租户」（禁企业空间）、「项目」界面称「命名空间」（路由仍 `/projects`）、Fleet 叫「地域管理」。
- **「租户空间管理」双重含义（2026-12-10 用户裁决，全站统一）**：平台侧菜单 `【平台管理】-【租户空间管理】`（原「租户管理」，2026-12-10 更名）与租户侧左栏模块 `【租户空间管理】-【项目管理/成员管理/资源组/访问策略】` 同名，用例靠「平台管理」前缀区分。功能用例文件已改名 `_全局管理员-租户空间管理-功能用例.md`；**接口用例文件 `_租户管理-测试用例.md` 与 swagger tag「Tenant Management」保留旧名不改**（接口按 tag 分类，冻结核对表里「接口 租户管理」亦保留）。角色名「租户管理员」不改。
- 可观测按来源拆 3 文件（监控/日志/告警）；扩展菜单按扩展单开，唯一例外 `storage-utils`（本期不交付卷快照及扩展项，存储只有 持久卷声明/持久卷/存储类 3 个测试集）。

## 角色与入口

- 5 角色：集群级 `cluster-admin`/`cluster-viewer`；命名空间级 `admin`/`operator`/`viewer`（**admin 与 operator 界面无差异**，差异只在 `rbac`/`iam.*` apiGroups）；权限用例以 admin/viewer 为代表、operator 末步对照，每模块 1 条只读。
- 路径必带 tenants 段 `/tenants/{t}/services/container-service/fleets/{f}/clusters/{c}/...`（缺段 404）；ns 级角色直达 `/overview` 被拒，落 `/namespaces/{ns}/deployments`。
- CICD 三层视图（平台→租户→项目）；「资源池」租户侧投放范围只读、项目侧构建只读/部署可建。

## 规范与工具

- 权威 `repo/testcase-guide/1.0.0/references/case-standard.md`（`crud-matrix` + `page-checks` 都要过）；正文不写 Q 编号。
- 编排计划落 `cases/global/{模块}-用例编排计划.md`（八节），不进 `功能用例/`。
- 校验链 `lint_cases.py`（0 错 0 警）→ `review-checklist` → `gen_xmind.py --verify`（≤500 条/次，禁 `--dir`）。
- 等级 P0 跨模块阻断（现 0）/ P1 主流程正向+安全拦截 / P2 分支与结构 / P3 参数与文案。
- 步骤与预期 1:1、预期不以动作词开头不写 URL、单条 ≤8 步、无前置写 `- 无特殊前置条件`、提示文案不逐字断言、数量断言只在分页/增删改、每文件 1 条英文切换 P3、文件自包含。
- 页面基准：容器服务以 **KSE v4.3.0 console** 为准；CICD/镜像/巡检无 KSE 基线（设计稿+后端契约+实机）；页面没有的操作不写；交互结论必须实机点一次。
- 命名：助手建的用 `qa-*`；用户初始化数据用 `qs-*` 或真实业务名（`order-service`），禁 `qa-`/`test-`/`tmp-`/`demo-`；初始化数据只读，破坏性用例只用 `qa-*`。

## 执行记录与 issue

- 执行记录三层（2026-12-10 改）：`issue清单/{模块}.md`（待推活清单，固定 7 个文件：容器服务/平台管理/CICD/镜像服务/巡检服务/可观测性/接口，按模块分防多会话冲突）+ `归档/{YYYY-MM}/`（执行记录与历史清单整批移入、只读）+ `attachments/`。已推全部移出、只在 `issues/index.md` 一行（含「发现轮次」列，消解 J 编号跨轮重复）；不推的留「已裁决不推」短表防重提。执行记录六列 条数/通过/失败/阻塞/跳过/未执行，五态见该目录 README。
- J-xx 不复用；类型 缺陷/用例过期/环境限制/待确认；状态 `待推`/`待裁决`/`不推`/`已推 #80xx`。待推正文四段式直接写在清单里，推送后删正文留一行；**唯一提交触发词是「推 issue-N」**。
- 上游失败或前置未就绪 → 下游标**阻塞**（写原因 + 上游用例 ID/缺陷号），不改用例正文。

## 协作与提交（2026-12-09 三条硬约定）

- **不自动 git 提交**：改完留工作区，用户 review 后批量提交；只有明确说「提交 / 开 PR」才动 git。
- **分支模型（2026-12-09 定）**：`main` = 稳定线，只在节点收 —— 由 owner **每 3–5 天**把 `test/nexus-20261210` 以 **merge commit** 合入（不能用 squash，否则立刻重新分叉）；`test/nexus-20261210` = 首版集成分支，**所有测试人员的 PR 都以它为 base**、**squash** 合并（一条 PR 一条记录）；`dev/{账号}` = 个人开发分支（本地改 → push → PR base = test）。`main` 与 `test/nexus-20261210` 都开了分支保护只收 PR，`dev/*` 自由推送；分支保护在 GitHub Settings→Branches / Rulesets，助手无该 API。PR #1 已 squash 进 main（`e955ba3`），同日把 test 强推到同一提交完成对齐（两条线现在同内容同历史，0/0 分叉；保护开启后不能再靠强推修分叉，只能靠 merge 合入）。
- **缺陷与用例解耦**：缺陷只登记 issue 清单与 `issues/index.md`，**不写进用例正文**（不写「关联缺陷 #80xx」「修复前预期不成立」）；用例只在「用例过期」时改。

## 体量

- 全目录 3126 条 / 61 文件：容器服务 1074（18，2026-12-10 实计）、平台管理 324（13）、CICD 616（10）、镜像 659（10）、巡检 371（6）、可观测 168；接口 161（11 tag）。容器服务/平台管理规划已冻结，存储 49 条。
- 主机管理（2026-12-08 规划，计划 `cases/global/主机管理-用例编排计划.md`）：165 条 —— 主机管理 90 + 生命周期管理 63 已交付，已纳管集群 12 条待交付（T04），全部交付后容器服务 1067 条。左栏拆【主机管理】+【集群管理】（已纳管集群/生命周期管理），「已纳管集群」是存量页只追加编辑信息。出范围：导入已有集群/补录信息（M4）、主机别名描述（M6）。**host_management 已部署**（2026-12-10 实测：APIService/CRD group 名是 `hostmanagement` 不是 `host`，`/apis/hostmanagement.nexus.kubesphere.io/v1alpha1/hosts` 200，样本 Host `addnode-1`；页面 `/services/container-service/fleets/{f}/hosts` 与 `/lifecycle` 可用；`qs-tenant` 访问两页仍是「拒绝访问」J-83/#8084 未修，11 台云服务器 M1–M11 已就绪见当日日志）。冲突裁决顺序 = 11-23 会议 > 设计稿 > 项目约定 > 需求 > 实机 > KSE。

## 环境与 API

- nexus `http://172.31.18.4:31880`；租户 `qs-tenant`/`xpc`；地域 `region-wuhan`/`region-beijing`；集群 `host`/`beijing-member`/`wuhan-host`/`wuhan-member`；账号 `qs-*` 8 个 + `qs-tenant`，密码 `P@88w0rd`；租户级 `qs-k8s*` 与项目级 `qs-pro*` 不可混用。
- KSE 对照 console：`172.31.18.7:30880`（wuhan）、`172.31.18.10:30880`（beijing）、global 自带 `172.31.18.4:30880`；**nexus 平台自身组件在 global 集群（172.31.18.4）的 `kubesphere-nexus-system`**：`ks-nexus-apiserver` / `ks-nexus-console` / `ks-nexus-controller-manager`（镜像 `kubesphere/kubesphere-nexus-*`）+ `services-museum`，tag `nightly-YYYYMMDD`（2026-12-09 为 `nightly-20261209`）。**别用 proxy-api 查**：`/proxy-api/.../clusters/host/apis/.../namespaces/unidock-system/deployments` 拿到的是被管集群 host 上的 `unidock-apiserver`/`unidock-controller-manager`（`v1.0.0-rc.3`），不是平台自身组件。正确拉法：KSE console `172.31.18.4:30880` 登录后 `GET /kapis/resources.kubesphere.io/v1alpha3/namespaces/kubesphere-nexus-system/deployments`（`/api/v1/namespaces/{ns}/deployments` 会 404，apps group 走 `/kapis`）。
- IP 段：global 4-6、wuhan-host 7-9、beijing-host 10/11/13、wuhan-member 14-16（kubelet 1.28.15）、beijing-member 17-19。
- token：`client_id/secret = kubesphere` 放 body；集群原生资源走 `/proxy-api/tenants/.../api/v1|apis/...`（DELETE 头可能 403 实际成功，以 re-list 为准）。
- 存储：持久卷声明路由是 `/volumes`；不交付 `storage-utils`（卷快照/卷快照类无入口）。
- 持久卷声明创建（12-08 实机）：创建方式为**折叠下拉三项** 通过存储类创建 / 绑定已有持久卷创建 / 绑定已有 NAS 卷；方式一 存储类下拉 + 访问模式（RWO/ROX/RWX/RWXOP，默认 RWO）+ 卷容量滑块（默认 10Gi）；方式二 只有持久卷下拉 + 「创建持久卷」；方式三 NFS 主机/路径、访问模式、回收机制 Delete、只读否、挂载选项、容量。
- **监控图表单位不写死**：磁盘吞吐量 KB/s → MB/s → GB/s 随数值自动换算，用例只写「随数值大小自动换算」。
- 浏览器取证：headless Chrome `--remote-debugging-port=N --user-data-dir=D:/tmp/...`（收尾跑 `stop-chrome.ps1 -Profile nexus-chrome -Port N`）；shadow DOM 用 `__deep`；**找控件一律用 `tools/kse_probe/labels.mjs`**（中英双语，页面会间歇整页英文 #8006）；截图前先 `pageLang()`，返回 `en` 就重载。
- GitHub 私有库走 `mcp__github-pat__*`；`mcp__github__issue_write` 会弹交互表单。

## 跨模块结论

- 概览「基本信息」只三项（供应商/K8s 版本/KubeSphere 版本），无集群可见性、无 kubectl/kubeconfig 工具块（原 Q109 作废，不记缺陷）。
- 分页全站 10/20/50/100 + 总数 + 页码；平台管理漏斗需回车，容器服务状态/存储类型列头有漏斗。
- **名称列通用显示约定（2026-12-09 用户口径，全站同款）**：列表第一行「别名（名称）」（无别名时只显示名称），第二行是**描述**；别名与描述都没配时第一行只有名称、第二行显示 `-`。详情页头反序为「名称（别名）」+ 第二行描述 —— 次序差异不算问题，别据需求文档的 `名称(别名)` 记缺陷。
- 名称唯一性：工作负载前端拦截、模板末步后端判、HPA 409、字典类提交时失败；搜索「名称」只匹配名称。
- 删除约束：租户不拦截不级联（缺陷）；项目/资源组有子级无 cascade 返 409；用户/用户组删除会清理关系。
- 「项目」≠「命名空间」：命名空间 = ns + `NamespaceProjection` + 租户目录条目；项目 = `Project`（与资源组 1:1、可挂 `parentProject`、`members` 存租户成员用户名），建项目不自动生成 ns。
- 部署列表列 nexus 与 KSE 一致：名称/状态/命名空间（KSE 叫「项目」）/更新时间，**两边都没有「创建时间」列**，缺该列不记缺陷（2026-12-09 核对）。
- nexus 术语改写（写用例按 nexus 实机文案）：IP 池第 8 列 KSE `NAT outgoing` → **「出站 NAT」**，行菜单「编辑 Overlay 模式」→ **「编辑封装模式」**（列名仍叫「Overlay 模式」），菜单「编辑 yaml」→「编辑 YAML」；IP 池编辑 YAML 弹窗底部为「取消 / 保存」。网关列表访问地址与监听器均为**静态文本，点击不跳转**（chip 为 `span.tag-content`，无 `A`）。
- **深色操作条必须点右侧 ✓ 才提交**：语言切换弹窗、配置字典/保密字典「添加数据」子视图都是「确定」常态 `width=0`，只有点深色条右端的 ✓ 才生效（点 ✕ 或直接关闭 = 放弃），这两处交互在 12-07 造成 17 条假失败。
- 镜像服务三层授权（平台投放→资源组→访问策略）；巡检仅 `cluster-inspector` 一档；平台同步见 `tools/platform_sync/`。
- KubeConfig：四档可见范围（普通用户=自己；项目管理员=Project managers；租户管理员=本人+租户普通用户+同级；全局=全部），创建只能给自己，路由无 tenants 段，三处统一「创建者」，即将到期 = ≤30 天；12-08 实测 Server 需手填 `https://172.31.18.14:6443`（publicAPIServer 未配）、每账号上限 10 条、下载文件含真实 token。**集群观察者档（12-09 用户定）**：`cluster-viewer` 也可创建自己的对象（用于发给他人），凭证为**集群级只读**（读全 200、写删 403，仅一条 cluster-viewer ClusterRoleBinding）；该账号前端可能无容器服务入口（直达 404），断言走接口直连。⚠ 实测只读账号能下载**他人**（含 admin）的 kubeconfig 且 token 具管理员能力 → J-86 权限升级（待推）。

## issue 提交流水线

- 目标库 `kubesphere/project`（中文），内置 github MCP 返回 404，只走 `mcp__github-pat__*`；`type` 用 `PATCH` 设 Bug。
- 正文四段式 `###`：发生了什么 / 您期望发生什么 / 我们如何复现问题 / KubeSphere版本（镜像命令块，当天实拉）；不写其他信息、不写账号密码、简洁不 AI 化。
- 标签 `kind/bug` + `priority/*` + `area/*`（新 area 用 `ededed`）；**主机管理相关 issue 用 `area/host-management`**（2026-12-09 用户口径，仓库已有该 label）；Projects v2 写不了（PAT 缺 scope）；标题不加【Bug】前缀。
- Assignees 全表见 `cases/global/执行记录/README.md`：张军豪 `frezes`、安冬奕 `donniean`、胡亚洲 `yazhouio`、严琰 `Leioy`、向军涛 `junotx`、石永红 `stoneshi-yunify`、刘健 `redscholar`、王翼飞 `yieldfly`、张鹏 `Gentleelephant`、雷万钧 `wanjunlei`、孔玮 `wayne17521`；谢洋已离职 → `Gentleelephant`。**取人以 cwiki《KubeSphere Nexus 进度跟踪》（pageId=276711227）的 4.5.0 任务分工为准**（2026-12-09 用户定，页面类缺陷走这张，组件自身行为才走企微《模块维护者安排》）：三层架构与容器服务适配 = 后端 `frezes`、前端 `donniean`/`yazhouio`/`Leioy`；**KubeConfig = 后端 `junotx`、前端尉进军 `weijinjun`/`Leioy`（本轮前端三条挂 `Leioy`）**；CI/CD = `Gentleelephant` + 涂路平/李坤；制品仓库 = `redscholar` + 杨家磊/尉进军；主机管理 = `redscholar` + `Leioy`；可观测性 = `junotx` + `yazhouio`/`donniean`；巡检 = `stoneshi-yunify` + `yazhouio`；平台审计 = `Gentleelephant`；公告站内信 = `wanjunlei`；文档中心 = `stoneshi-yunify` + 孔玮。
- 已推清单见 `issues/index.md`（不在本文件重复）；截图走公众号图床代理 `http://139.198.112.87:32069`，凭据在 `.workbuddy/tmp/memory-archive-2026-12/MEMORY.md`（gitignore）。
