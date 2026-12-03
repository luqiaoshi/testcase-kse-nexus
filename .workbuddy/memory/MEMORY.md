# KubeSphere Nexus 测试用例项目 · 长期约定

> **唯一维护产物是用例文件**：`cases/global/功能用例/{容器服务,平台管理,可观测性,CICD,镜像服务,巡检服务}/_*.md`、`cases/global/接口用例/_*.md`、`cases/global/执行环境参数.md`。**模块页面细节（列 / 行菜单 / 向导字段 / 页签 / 文案原文）一律以用例文件头为准，本文件不复述**；逐日探测与实证见 `.workbuddy/memory/YYYY-MM-DD.md`。

## 分类与命名

- 接口用例按 `swagger.yaml` tag 分 11 类：`接口用例/_{tag 中文}-测试用例.md`，路径写全 `/kapis/...`。
- 功能用例 `_模块-功能用例.md`，**按菜单划分文件**，子项 / 页签 / 弹窗并入同文件、独立 H2；同菜单 >500 条才考虑拆。
- H2 ＝ 测试集 `{主模块} · {子模块}`（平台侧同前缀合并为父 + 子测试集）；环境形态差异不拆 H2；资源操作主体是普通用户。
- 术语：统一「租户」（禁企业空间）、「项目」称「命名空间」（路由仍 `/projects`）、Fleet 叫「地域管理」。nexus 命名空间选择器默认筛一个、无「全部」。
- 【云原生可观测】按来源拆 3 文件（监控 / 日志 / 告警）；扩展菜单按扩展单开（`network`、`gateway-api`），`storage-utils` 并入存储。nexus 不含 Copilot。

## 角色与入口

- 容器服务 5 角色：集群级 `cluster-admin` / `cluster-viewer`；命名空间级 `admin` / `operator` / `viewer`。**`admin` 与 `operator` 在 nexus 界面层无差异**（2026-12-03 `kubectl get builtinroles` 实测：admin = `apiGroups * / resources * / verbs *` 单条通配，operator = 细化集合，差异只在 `rbac.authorization.k8s.io` / `iam.*` 用户与角色 apiGroups；KSE 时代 admin 的成员管理入口在 nexus 已提到 global 层；namespace 属 core apiGroup，operator 本就有全动词 ⇒「operator 不能增删改命名空间本身」不成立）。权限用例以 admin / viewer 为代表，operator 在工作负载权限用例末步对照；每模块 1 条只读用例。后续新增权限若不在 operator 细化清单内才会分化。
- 入口【服务目录】-【容器服务】-【集群管理】→ 集群 → 左栏；仅命名空间角色直达 `/overview` 拒绝访问，落 `/namespaces/{ns}/deployments`。
- 集群左栏监控 / 日志 / 告警 11 子页并入分组【云原生可观测】（默认收起，直达自动展开）；子页路由沿用旧路径；可见性由扩展决定。
- **CICD 三层视图**（无企业空间）：平台（服务管理 / 租户管理）→ 租户（概览 / 项目 / 资源池 / 模板中心）→ 项目（流水线 / 应用交付 / 资源池 / 配置管理）。同名「资源池」两层含义不同：租户侧投放范围只读，项目侧可用池（构建只读、部署可建）。

## 规范与工具

- 权威 `repo/testcase-guide/1.0.0/references/case-standard.md`（`crud-matrix.md` + `page-checks.md` 都要过）；正文不写 Q 编号。
- 页面基准：**容器服务以 KSE v4.3.0 console 为准**；**CICD / 镜像服务 / 巡检服务无 KSE 基线**，取设计稿 + 后端契约 + 实机。页面不提供的操作不写用例；不写「覆盖取舍 / 未覆盖」节，实测结论转文件头 + 断言，取不到的写「已知问题」或就地「待确认」。交互结论必须实机点一次再写。
- 校验链：`lint_cases.py`（0 错 0 警）→ `review-checklist` 自审 → `gen_xmind.py --verify`（XMind 8、tc 前缀、pc 首节点、**单次 ≤500 条**，超则按文件分别生成，禁 `--dir`）。
- 等级：P0 跨模块阻断（现 0）；P1 主流程正向（列表 / 创建 / 编辑 / 删除 / 详情 / 效果验证）+ 安全拦截；P2 分支与结构；P3 参数合法性与文案。
- 预期与步骤 1:1；预期不以动作词开头、不写地址 / URL；单条 ≤8 步；无特殊前置写 `- 无特殊前置条件`；不做浏览器级校验（不写 F5 / 刷新保持），只有换无权限账号才验直达被拦。
- **数量类断言**：只在分页（每页条数 / 总数 / 页码）、增删改计数、前置已限定条数时写；纯展示场景写「列表加载完成 + 目标行可见」，不写死行数、不写「首行为 X」（依赖默认排序）。
- **前端行为不凭常识写**：超长是否提示、下拉是否过滤、重名是否预校验，都要取证后写。
- 提示文案不逐字断言；下拉选项列全、组合不穷举；环境值走 `执行环境参数.md`；每文件 1 条英文切换用例（P3）。
- **文件自包含**：每文件开头 3–5 条 `tc-p2-setup-…`，后续前置写「已完成本文件 tc-p2-setup-…」，禁跨文件前置。

## 体量（2026-12-03）

- 全目录 **3159 条 / 69 文件**（lint 0 错 0 警）：容器服务 863（15 文件）、平台管理 321、CICD 616（10 文件）、镜像服务 659（10 文件）、巡检服务 371（6 文件）、可观测性 168；接口 161（11 swagger tag）+ CICD 内 1 条接口测试。
- 容器服务功能清单 9 组 36 项全部有用例。冻结：容器服务 / 平台管理规划（2026-11-27）；CICD / 镜像 / 巡检计划见各自文档。

## 环境与 API

- nexus **`http://172.31.18.4:31880`**（2026-12-03 起新验证环境；`19.18` 旧、`19.4` 已 502）。租户 `qs-tenant` / `xpc`，地域 `region-beijing` / `region-wuhan`，集群 `host`、`beijing-member`、`wuhan-host`、`wuhan-member`；角色账号 `qs-clusteradmin` / `qs-clusterviewer` / `qs-k8sadmin` / `qs-k8soperator` / `qs-k8sviewer` + `qs-tenant`，密码 `P@88w0rd`（初始未绑角色，靠访问策略授权）。旧环境账号 admin / tenant-admin / regular-user / ns-viewer。
- token：`client_id / client_secret = kubesphere` 放 **body**（Basic Auth 401）。粗粒度资源组 `/kapis/tenant.nexus.kubesphere.io/v1alpha1/tenants/{t}/resourcenodes`，策略 `/kapis/iam.nexus.kubesphere.io/v1alpha1/tenants/{t}/policies`，内置角色 `/kapis/iam.nexus.kubesphere.io/v1alpha1/builtinroles`。
- **集群原生资源走 `/proxy-api/tenants/{t}/services/{service}/fleets/{region}/clusters/{cluster}/api/v1|apis/...`**（无 `/kapis` 前缀；`/clusters/{c}/...`、`/kapis/clusters/...` 均 404）。DELETE 头可能 403 但实际成功，以 re-list 为准。
- 待确认确认方式 ＝ KSE 实机 `139.198.112.87:20885`（admin / `P@88w0rd`）或 nexus 18.4；探针 `qa-probe-*` 用完即删。
- 浏览器取证：headless Chrome `--remote-debugging-port=N --user-data-dir=D:/tmp/...`；`tools/kse_probe/login.mjs`，`.probe/*.mjs` 自写。**取证结束必须跑 `tools/kse_probe/stop-chrome.ps1`**（脚本 ASCII）。shadow DOM 用 `__deep`，隐藏菜单查祖先 `opacity:0`，行菜单 DOM `.click()`，ACE 用 `window.ace.edit(el).setValue()`。
- **GitHub 私有库必须走 MCP**：`kubesphere/kubesphere-nexus`、`kubesphere-extensions/cicd` raw 直连 404，用 `mcp__github-pat__get_file_contents`（content 为明文）。

## 跨模块结论

- 三视角：地域 1:N 集群；集群 N:M 租户；租户 1:N 资源组；资源组 1:1 项目。项目获得 CICD 能力靠关联含构建池的资源组，创建项目弹窗无 CICD 开关。
- 分页全站「10 / 20 / 50 / 100 + 总数 + 页码菜单」；平台管理字段漏斗需回车；容器服务状态 / 存储类型列头另有过滤漏斗。
- 名称唯一性：工作负载类前端查同名拦截；模板末步后端判；HPA 提交后 409；保密字典 / 配置字典 / 服务帐户提交时后端失败。
- **删除约束（批 42 实测）**：租户不拦截不级联（孤儿项目同名重建后归入新租户，缺陷）；项目 / 资源组有子级不带 cascade 返回 409 + 级联勾选；用户 / 用户组删除清理关系。
- 实测缺陷按应有行为写（KSE：网络策略创建恒失败、删被路由引用的网关未拦截、网关实现下有网关时禁用未拦截、命名空间网关删除名称不符 scope 后端 400 无提示）。nexus 部分路由迁移未完成（`/jobs`、`/cronjobs`、`/pods`）不记缺陷。
- CICD 契约：构建池 = 一 Fleet 一 Member 集群（扩容靠新建池），`maxConcurrentRuns` 1–1000；`visibility` 不授予授权，能否用只看 `NamespacePoolBinding`；部署池必须先建**部署凭据**（kubeconfig 必须 HTTPS），**部署凭据 ≠ 服务连接**；`runnerPolicy.clusters` 已废弃、多候选未指定 → 422；无默认版本 → `DeploymentRevisionRequired`；状态机 `Pending→Preparing→AwaitingApproval→Queued→Deploying→Verifying→Succeeded`。
- 镜像服务三层授权：平台投放 → 资源组 → 访问策略（服务 + 资源组 + 子资源类型 + 制品空间 + Harbor 角色）；术语 实例=Harbor Instance、制品空间=Project、制品仓库=Repository、机器人账户=Robot；权限口径「三档角色列表数据零差异，差异只在写入口，只读行操作整列不渲染（禁写置灰）」。
- 巡检服务：设计稿是唯一页面基准（前端未接入）；平台巡检 3 步 / 集群巡检 4 步，唯一差异是「巡检范围」；角色只有 `cluster-inspector` 一档 ⇒ 权限两极「有 / 未授权」，禁写「可见但置灰」；24 条 CQ 已闭环。

## 平台同步

- `qa.yunify.com`，接口库与功能库分开；导入按用例 ID 匹配，先导 XMind；`tools/platform_sync/diff_xmind.py` 先出差异，`merge_xmind.py` 拆 `--matched-only` / `--new-only`，**先更新后新建**；改名走 `tools/platform_sync/rename-kse.json`。详见 `platform-mapping.md` 第八节。
- 导入包：`功能用例/xmind/kse-global-功能测试.xmind`（平台管理 321 条，导入新建）、`接口用例/xmind/kse-global-接口测试.xmind`（裸包基线）+ `-导入更新-仅158条` / `-导入新增2条`（按平台导出骨架合并）。
