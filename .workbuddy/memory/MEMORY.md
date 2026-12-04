# KubeSphere Nexus 测试用例项目 · 长期约定

> **唯一维护产物是用例文件**：`cases/global/功能用例/{容器服务,平台管理,可观测性,CICD,镜像服务,巡检服务}/_*.md`、`接口用例/_*.md`、`执行环境参数.md`。**模块页面细节（列 / 行菜单 / 向导字段 / 页签 / 文案原文）以用例文件头为准，本文件不复述**；逐日实证见 `.workbuddy/memory/YYYY-MM-DD.md`。

## 分类与命名

- 接口用例按 `swagger.yaml` tag 分 11 类：`接口用例/_{tag 中文}-测试用例.md`，路径写全 `/kapis/...`。
- 功能用例 `_模块-功能用例.md`，按菜单一文件；子项 / 页签 / 弹窗并入同文件、独立 H2；同菜单 >500 条才拆。H2 ＝ 测试集 `{主模块} · {子模块}`。
- 术语：统一「租户」（禁企业空间）、「项目」称「命名空间」（路由仍 `/projects`）、Fleet 叫「地域管理」；nexus 命名空间选择器默认筛一个、无「全部」。
- 【云原生可观测】按来源拆 3 文件（监控 / 日志 / 告警）；扩展菜单按扩展单开（`network`、`gateway-api`），`storage-utils` 并入存储；nexus 不含 Copilot。

## 角色与入口

- 容器服务 5 角色：集群级 `cluster-admin` / `cluster-viewer`；命名空间级 `admin` / `operator` / `viewer`。**`admin` 与 `operator` 界面层无差异**（builtinroles 实测：admin 单条通配 `apiGroups * / resources * / verbs *`，operator 细化集合，差异只在 `rbac` / `iam.*` apiGroups；namespace 属 core ⇒ operator 有全动词）。权限用例以 admin / viewer 为代表，operator 作末步对照；每模块 1 条只读用例。
- 入口【服务目录】-【容器服务】-【集群管理】→ 集群 → 左栏；仅命名空间角色直达 `/overview` 被拒，落 `/namespaces/{ns}/deployments`。
- 集群左栏监控 / 日志 / 告警 11 子页并入分组【云原生可观测】（默认收起，直达展开），可见性由扩展决定。
- CICD 三层视图（无企业空间）：平台 → 租户 → 项目；同名「资源池」两层含义不同（租户侧投放范围只读、项目侧可用池：构建只读、部署可建）。

## 规范与工具

- 权威 `repo/testcase-guide/1.0.0/references/case-standard.md`（`crud-matrix.md` + `page-checks.md` 都要过）；正文不写 Q 编号。
- **测试数据命名（硬约定，2026-12-04 按创建主体二分）**：助手创建的测试资源用 `qa-`（`qa-tenant-*` / `qa-proj-*` / `qa-rg-*` / `qa-policy-*` / `qa-user-*` / `qa-group-*`）；用户创建的初始化数据优先 `qs-`，也允许模拟真实业务命名（`rg-order-service` / `order-service`），禁 `qa-` / `test-` / `tmp-` / `demo-` 前缀。初始化数据一律只读；破坏性用例只用 `qa-*` 资源。
- 页面基准：容器服务以 **KSE v4.3.0 console** 为准；CICD / 镜像 / 巡检无 KSE 基线（设计稿 + 后端契约 + 实机）。页面不提供的操作不写用例；不写「覆盖取舍 / 未覆盖」节；交互结论必须实机点一次再写。
- 校验链：`lint_cases.py`（0 错 0 警）→ `review-checklist` 自审 → `gen_xmind.py --verify`（XMind 8、tc 前缀、pc 首节点、单次 ≤500 条，超则按文件分别生成，禁 `--dir`）。
- 等级：P0 跨模块阻断（现 0）/ P1 主流程正向 + 安全拦截 / P2 分支与结构 / P3 参数合法性与文案。
- 执行记录：`cases/global/执行记录/{模块}-{YYYY-MM-DD}-执行记录.md` + 同目录 `issue清单.md`；issue 用 J-xx（缺陷 / 用例过期 / 环境限制 / 待确认），每条字段固定 **编号 / 类型 / 严重度 / 关联用例 / 现象 / 判定依据 / 状态**；状态取值 `待推` / `待裁决` / `不推` / `已推 #80xx`。**待推条目的正文按四段式（发生了什么 / 您期望发生什么 / 我们如何复现问题 / KubeSphere版本）+ 标签 + Assignee 直接写在同一文件里**，不另出 pending 草稿；不推的（用例过期 / 环境限制 / 口径问题）只写短记；推送后删正文、只留「编号 / 类型 / 严重度 / 关联用例 / 已推 #80xx」。逐文件六列「条数 / 通过 / 失败 / 阻塞 / 跳过 / 未执行」；`runs/` 已废弃（2026-12-04），同日多轮加 `-r2`。
- **说了「生成 issue 单」也只写进 `pending.md`，不碰 GitHub**（2026-12-04 踩坑：把 J-02 直接创建成 #8017）。唯一提交触发词是「推 issue-N」；确认前不要创建 issue、不要 PATCH 正文。
- **执行结论五态**：通过 / 失败 / 阻塞 / 跳过 / 未执行（跳过＝用户裁决或破坏性操作；未执行＝本轮没跑）。上游失败或前置没建起来 → 下游一律标**阻塞**（写明原因 + 上游用例 ID / 缺陷号），不改用例正文；只有自身断言跑到且不符预期才记失败。
- 步骤与预期严格 1:1；预期不以动作词开头、不写地址 / URL；单条 ≤8 步；无特殊前置写 `- 无特殊前置条件`；不写浏览器级校验。
- 数量类断言只在分页（每页条数 / 总数 / 页码）、增删改计数、前置已限定条数时写；纯展示场景写「列表加载完成 + 目标行可见」，不写死行数。
- 前端行为不凭常识写（超长提示、下拉过滤、重名预校验均须取证）；提示文案不逐字断言；下拉选项列全、组合不穷举；环境值走 `执行环境参数.md`；每文件 1 条英文切换 P3。
- 文件自包含：每文件开头 3–5 条 `tc-p2-setup-…`，禁跨文件前置。
- 平台管理已去硬编码：13 文件 321 条正文只出现占位符（85 个，基准见参数表 2.24）；`qa-*` 输入名与每页条数 / 字符上限等 UI 常量保留字面量。

## 体量

- 全目录 3159 条 / 69 文件：容器服务 863（15）、平台管理 321（13）、CICD 616（10）、镜像 659（10）、巡检 371（6）、可观测 168；接口 161（11 tag）。
- 冻结：容器服务 / 平台管理规划（2026-11-27）；容器服务功能清单 9 组 36 项全部有用例。

## 环境与 API

- nexus **`http://172.31.18.4:31880`**（`19.18` 旧、`19.4` 已 502）。租户 `qs-tenant` / `xpc`；地域 `region-beijing` / `region-wuhan`；集群 `host`、`beijing-member`、`wuhan-host`、`wuhan-member`；账号 8 个 `qs-*` + `qs-tenant`，密码 `P@88w0rd`：**租户级** `qs-k8sadmin/operator/viewer`（`pol-ns-*` 一次绑 3 个 ns）与**项目级** `qs-proadmin/operator/viewer`（只在项目 `order-service`，策略 `qs-pol-order-*`，仅授权 order-service）不可混用——验项目策略必须用 `qs-pro*`。机器清单与 SSH 见 `执行环境参数.md` 1.1。
- 平台管理执行约束：①地域注册类由业务方手工跑；②增删改只自建 `qa-*`（账号也 `qa-user-*`）；③`admin` / `qs-tenant` 初始化的对象与 8 个 `qs-*` 账号只读、仅用于展示类断言（`qs-k8sadmin` 不得为凑样本加项目关联，`{项目管理员账号}` 取 `qa-user-main`——c/d/e/f 四个项目的 managers，`qa-user-pm` 因 `qa-proj-main` 删除只剩 2 个）；④他人对象（`xtest` 等）不碰；`xpc` 只用于只读 / 切换；⑤数量类读数取执行当场值。
- token：`client_id / client_secret = kubesphere` 放 **body**。资源组 `/kapis/tenant.nexus.kubesphere.io/v1alpha1/tenants/{t}/resourcenodes`；策略 `/kapis/iam.nexus.kubesphere.io/v1alpha1/tenants/{t}/policies`；内置角色 `/kapis/iam.nexus.kubesphere.io/v1alpha1/builtinroles`；投影 `/kapis/inventory.nexus.kubesphere.io/v1alpha1/namespaceprojections`（集群级列表要 admin token，`qs-tenant` 403）；租户命名空间目录 `.../tenants/{t}/fleets/{f}/clusters/{集群源名}/namespaces`。
- 集群原生资源走 `/proxy-api/tenants/{t}/services/{s}/fleets/{f}/clusters/{c}/api/v1|apis/...`（无 `/kapis`）；DELETE 头可能 403 实际成功，以 re-list 为准。
- **D-01（`cluster-authenticated` 缺失致命名空间级访问策略 404）**：2026-12-04 镜像更新后已修复（builtinroles 恢复 10 个）；`pol-ns-*` 建成后策略创建/详情/编辑/删除全链路已实测通过，阻塞解除。
- **项目内对象只能经项目级接口创建**（`/kapis/iam.../tenants/{t}/projects/{p}/{members,groups,policies}`）：`project-ref` 标签不可变（PUT 报 immutable / 跨命名空间报 ownership cannot change）；策略 POST 必带 `spec.tenantRef`；项目成员 body 是**用户名字符串数组**且须先是租户成员。删除项目**不级联清理项目内策略**（孤儿策略，J-16 待提）。
- 待确认取证：KSE 实机 `139.198.112.87:20885`（admin / `P@88w0rd`）或 nexus 18.4；探针 `qa-probe-*` 用完即删。
- 浏览器取证：headless Chrome `--remote-debugging-port=N --user-data-dir=D:/tmp/nexus-chrome-N`（用 Bash `run_in_background`，勿用 Start-Process）；结束必须跑 `tools/kse_probe/stop-chrome.ps1 -Profile nexus-chrome` 再按 `-Port N`。shadow DOM 用 `__deep`，隐藏菜单查 `opacity`，ACE 用 `window.ace.edit(el).setValue()`。
- GitHub 私有库走 `mcp__github-pat__get_file_contents`（raw 直连 404）。

## 跨模块结论

- **总览（2026-12-04 实测）**：最近访问最多展示 **10 个**（设计稿 8 个）；历史按账号存于服务端，无痕窗口仍展示该账号历史；欢迎区「最后登录时间」显示**本次**登录时刻。三处用例已按实测改判（`_全局管理员-总览`），平台管理三个总览文件（含 `_普通用户-总览与项目管理` / `_租户-工作台与概览`）的统一口径均为 **10 个**。
- **总览「服务目录」= 能力目录（2026-12-04 产品确认）**：列出全部 6 项内置服务，未启用项整体置灰、不可点、无空态；禁用服务后卡片仍在、只变置灰。J-08 已撤销。
- **系统设置（2026-12-04 裁决）**：global 版只有「系统信息」一个页签，**无许可证**；平台标题实机为 `KubeSphere`（设计稿「KubeSphere 企业版」为稿差）；`{平台地址}` 为 `IP:端口` 不带协议（访问时拼 `http://`）。J-07 已撤销。
- 服务管理：**内置服务 6 项**（2026-12-04 实机：镜像仓库 / 持续集成与持续交付 / 容器服务 / 主机管理 / 巡检 / 可观测性，列表按此序），仅容器服务与巡检已启用（容器服务 0/0、巡检 `-`/1，J-22 已撤销：巡检功能开发中，本轮不测）；服务名实机为「可观测性」（旧称「云原生可观测」），用例已全部同步 6 项（J-06 关闭）；「名称」只匹配 `metadata.name` 且区分大小写（J-02）；「安装状态」无「未安装」（J-04）；容器服务详情「资源分布」恒空（J-03）；安装包是 sample chart（服务配置值即脚手架 nginx values），**前端无影响，2026-12-04 撤销 J-10、不作问题跟踪**。
- 「项目」与「命名空间」两套对象：命名空间 = 集群 ns + `NamespaceProjection` + 租户目录条目；项目 = `Project`（`/tenants/{t}/projects`），与资源组 1:1、可挂 `parentProject`、`managers` 直接授予项目管理员、`spec.members` 存成员用户名数组（须先是租户成员）；建项目**不自动生成**集群命名空间；`parentProject` 必须显式传最近祖先，否则 409。`qs-tenant` 现有 8 个项目（3 个业务 `order-service` / `payment-gateway` / `shared-middleware` + 5 个 `qa-proj-*`），`qa-proj-main` / `qa-proj-b` 已于 2026-12-04 删除。
- 三视角：地域 1:N 集群；集群 N:M 租户；租户 1:N 资源组；资源组 1:1 项目。CICD 能力靠关联含构建池的资源组，创建项目弹窗无 CICD 开关。
- 分页全站「10 / 20 / 50 / 100 + 总数 + 页码」；平台管理字段漏斗需回车；容器服务状态 / 存储类型列头另有过滤漏斗。
- 名称唯一性：工作负载前端拦截；模板末步后端判；HPA 409；保密字典 / 配置字典 / 服务帐户提交时失败。
- 搜索口径：各列表「名称」条件只匹配名称字段，不匹配邮箱 / 描述 / 别名（访问控制界面即「按名称查询」，J-13 撤销：需求未要求匹配邮箱）。
- 删除约束：租户不拦截不级联（缺陷）；项目 / 资源组有子级不带 cascade 返 409 + 级联勾选；用户 / 用户组删除清理关系。
- 实测缺陷按应有行为写（KSE 网络策略创建恒失败、删被路由引用的网关未拦截等）；nexus 路由迁移未完成（`/jobs`、`/cronjobs`、`/pods`）不记缺陷。
- CICD 契约：构建池 = 一 Fleet 一 Member（扩容靠新建池），`maxConcurrentRuns` 1–1000；能否用只看 `NamespacePoolBinding`；部署池须先建**部署凭据**（kubeconfig 必须 HTTPS，≠ 服务连接）；`runnerPolicy.clusters` 已废弃、多候选未指定 → 422；状态机 `Pending→Preparing→AwaitingApproval→Queued→Deploying→Verifying→Succeeded`。
- 镜像服务三层授权：平台投放 → 资源组 → 访问策略（服务 + 资源组 + 子资源类型 + 制品空间 + Harbor 角色）；术语 实例 / 制品空间 / 制品仓库 / 机器人账户；三档角色列表数据零差异，只读行操作整列不渲染。
- 巡检服务：设计稿是唯一页面基准；平台巡检 3 步 / 集群巡检 4 步（差异只在「巡检范围」）；角色仅 `cluster-inspector` 一档 ⇒ 权限两极「有 / 未授权」，禁「可见但置灰」；24 条 CQ 已闭环。

## 平台同步

- `qa.yunify.com`，接口库与功能库分开；导入按用例 ID 匹配、先导 XMind；`tools/platform_sync/diff_xmind.py` 先出差异，`merge_xmind.py` 拆 `--matched-only` / `--new-only`，**先更新后新建**；改名走 `rename-kse.json`。详见 `platform-mapping.md` 第八节。

## r5 新增跨模块结论（2026-12-04 22:00–23:45）

- **租户管理员无权读写平台用户单资源**（J-23，P1 待推）：`GET/POST /kapis/iam.../users/{name}` 对 `qs-tenant` 403，列表 `/users` 200 ⇒「创建新用户」「编辑信息」在租户侧必然失败，弹窗内直接渲染「Request failed with status code 403」。造平台用户只能走 admin。
- **字段级校验**：复用规范说明文本，通过黑 / 不通过红；主按钮不禁用（J-24）。
- **两段式选择器**（关联用户组 / 关联用户 / 添加项目管理员 / 添加访问策略）＝同一 modal 的视图切换，不是嵌套弹窗；先「添加X」进列表视图勾选 → 确定回主视图 → 再确定提交。
- **行操作菜单**需真实鼠标点击（`tippy-box[role=tooltip]`），`element.click()` 无效；用户名 / 组名是 `<a>` 详情入口；详情页签按 `href` 过滤（按文本会被左侧同名导航抢走）。
- 用户组与项目解耦：组列表 / 组详情 / 组策略页签均**无「项目」列**，策略页签 4 列；组关系改由项目侧「用户组」页签表达（J-27）。
- 资源组重复引用前端提示错位（J-28）：「项目已被其他操作更新…」实为资源组 1:1 冲突 409。
- English 用例阻塞点在右上账号菜单（点击/hover 均不展开，`用户设置` 未定位）——下轮优先解决该入口再跑 3 条 English。
