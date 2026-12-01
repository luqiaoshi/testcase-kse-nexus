# KubeSphere Nexus 测试用例项目 · 长期约定

> **唯一维护产物是用例文件**：`cases/global/功能用例/{容器服务,可观测性,CICD}/_*.md`、`cases/global/接口用例/_*.md`、`cases/global/执行环境参数.md`。**模块页面细节（列 / 行菜单 / 向导字段 / 页签 / 文案原文）一律以用例文件头「页面要点」为准，本文件不复述**；逐日探测见 `.workbuddy/memory/YYYY-MM-DD.md`。规划文档已冻结：容器服务 / 平台管理 2026-11-27，CICD 见 `cases/global/CICD-用例编排计划.md`（活跃）。

## 分类与命名

- 接口用例按 `swagger.yaml` tag 分 11 类：`接口用例/_{tag 中文}-测试用例.md`，路径写全 `/kapis/...`。
- 功能用例文件名 `_模块-功能用例.md`，**按菜单划分文件**，子项 / 页签 / 弹窗并入同文件、独立 H2；同菜单 >500 条才考虑拆。
- H2 ＝ 测试集 `{主模块} · {子模块}`；环境形态差异不拆 H2；资源操作主体是普通用户。
- 术语：统一「租户」（禁企业空间）、「项目」称「命名空间」（路由仍 `/projects`）、Fleet 叫「地域管理」。nexus 命名空间选择器默认筛选一个、无「全部」。
- 【云原生可观测】按来源拆 3 文件（监控 / 日志 / 告警），因三套扩展页面形态不同；扩展菜单按扩展单开（`network`、`gateway-api`），`storage-utils` 并入存储。nexus 不含 Copilot。

## 角色与入口

- 容器服务 5 角色：`cluster-admin` / `cluster-viewer`；命名空间 `admin` / `operator` / `viewer`。admin 与 operator 资源能力一致 → 权限用例以 admin / viewer 为代表。每模块 1 条只读用例。KSE 对照 `pro-admin / pro-operator / pro-viewer`。
- 入口【服务目录】-【容器服务】-【集群管理】→ 集群 → 左栏；仅命名空间角色直达 `/overview` 拒绝访问。
- 集群左栏监控 / 日志 / 告警 11 个子页并入分组【云原生可观测】（默认收起，直达子页自动展开并高亮）；仅改导航层级，子页路由沿用旧路径；可见性由各自扩展决定。
- **CICD 独立三层视图**（无企业空间）：平台视图（服务管理 / 租户管理）→ 租户视图（概览 / 项目 / 资源池 / 模板中心）→ 项目视图（流水线 / 应用交付 / 资源池 / 配置管理）。**同名「资源池」两层含义不同**：租户侧是投放范围只读，项目侧是项目可用池（构建只读、部署可建）。全局管理员侧只有资源池 + 模板中心。

## 规范与工具

- 权威 `repo/testcase-guide/1.0.0/references/case-standard.md`（`crud-matrix.md` + `page-checks.md` 都要过）；正文不写 Q 编号。
- **容器服务页面形态以 KSE v4.3.0 console 为唯一基准**；**CICD 无 KSE 基线，页面基准 = 设计稿 + 后端契约 + 实机**。页面不提供的操作不写用例；**不写「覆盖取舍 / 未覆盖」节**——实测后转文件头结论 + 断言；仍取不到的写「已知问题」或就地「待确认」。交互结论必须实机点一次再写。
- 待确认确认方式 ＝ KSE 实机（`139.198.112.87:20885`，admin / `P@88w0rd`，可任意建删）；探针 `qa-probe-*` 用完即删。
- 校验：`lint_cases.py`（0 错 0 警）→ `review-checklist` 自审 + 文件末尾「审核记录」→ `gen_xmind.py --verify`（XMind 8、tc 前缀、pc 首节点、**单次 ≤500 条**，超则按文件分别生成，禁 `--dir` 一把梭）。
- 等级：P0 跨模块阻断（现 0）；**P1 主流程正向**（列表 / 创建 / 编辑 / 删除 / 详情 / 效果验证）+ 安全拦截；P2 分支与结构；P3 参数合法性与文案。
- 预期与步骤 1:1；预期不以动作词开头、不写地址 / URL；单条 ≤8 步；无特殊前置写 `- 无特殊前置条件`；不做浏览器级校验（不写 F5 / 刷新保持），只有换无权限账号才验直达被拦。
- 提示文案不逐字断言；下拉选项列全、组合不穷举。环境值走 `执行环境参数.md`，数量只写相对变化；每文件 1 条英文切换用例（P3）。
- **文件自包含**：每个文件开头 3–5 条环境准备用例（`tc-p2-setup-…`），后续前置写「已完成本文件 tc-p2-setup-…」，**禁跨文件前置**。与平台管理重复的页面（服务管理 / 租户管理 / 项目 / 资源组 / 访问策略 / 成员）在 CICD 侧精简重写，不引用。

## 体量

- **1137 条 / 21 文件 / 57 H2**：容器服务 **863**（集群管理 21、节点 22、概览 17、命名空间 31、工作负载 191、弹性伸缩 30、服务与网络 55、网络 91、Gateway API 69、CRD 13、配置 63、存储 77、日志 58、云原生可观测 48、告警 77）；可观测性 **168**（日志 37 / 全局监控 44 / 全局告警 40 / 通知 47）；**CICD 84**（平台接入 34 / 构建资源池 50，其余 8 文件 532 条待写，总量规划 616）。接口 160 与平台管理已冻结。
- 容器服务功能清单 9 组 36 项已全部有对应用例。

## 环境

- nexus **`http://172.31.19.18:31880`**（旧 `172.31.19.4` 已 502）；集群视图前缀 `/services/container-service/fleets/{地域}/clusters/{集群}/...`。账号 admin / tenant-admin / regular-user / ns-viewer，`P@88w0rd`，租户 `codex-tenant-001`、地域 `region-04`、集群 `host`。
- token：`client_id / client_secret = kubesphere` 放 **body**（Basic Auth 401）；iam / tenant 两套前缀。KSE 成员集群写 `/clusters/{c}/api/v1/namespaces/{ns}/{kind}`，根 `/api/v1` 是 host；DELETE 头可能 403 但实际成功，以 re-list 为准。
- 浏览器取证：headless Chrome `--remote-debugging-port=N --user-data-dir=D:/tmp/...` 后台常驻；`tools/kse_probe/login.mjs` 登录，`.probe/*.mjs` 自写脚本。**取证结束必须 `tools/kse_probe/stop-chrome.ps1` 关掉**（不随 IDE 退出，残留数百 MB 并占端口；脚本必须 ASCII）。shadow DOM 用 `__deep` 遍历，菜单隐藏靠祖先 `opacity:0` 逐级查，行菜单用 DOM `.click()`，ACE 用 `window.ace.edit(el).setValue()`。
- **GitHub 私有库必须走 MCP**：`kubesphere/kubesphere-nexus`、`kubesphere-extensions/cicd` 的 raw 直连 404 / 代理拦，用 `mcp__github-pat__get_file_contents`（content 是明文，非 base64）。

## 跨模块结论

- 三视角：地域 1:N 集群；集群 N:M 租户；租户 1:N 资源组；资源组 1:1 项目。项目获得 CICD 能力靠关联含构建池的资源组，**创建项目弹窗无 CICD 开关**。
- 分页全站「10 / 20 / 50 / 100 + 总数 + 页码」；平台管理字段漏斗需回车；容器服务状态 / 存储类型列头另有过滤漏斗。
- 名称唯一性：工作负载类前端查同名拦截；模板末步后端判；HPA 提交后 409；保密字典 / 配置字典 / 服务帐户提交时后端失败。
- 实测缺陷用例按应有行为写（KSE：网络策略创建恒失败、删被路由引用的网关未拦截、网关实现下有网关时禁用未拦截、命名空间网关删除名称不符 scope 后端 400 无提示）。nexus 部分路由迁移未完成（`/jobs`、`/cronjobs`、`/pods`）不记缺陷。
- CICD 关键契约：构建池 = 一 Fleet 一 Member 集群（扩容靠新建池），`maxConcurrentRuns` 1–1000；**`visibility` 不授予授权**，能否用只看 `NamespacePoolBinding`；部署池必须先建**部署凭据**（`credentialRef`，kubeconfig 必须 HTTPS），**部署凭据 ≠ 服务连接**；`runnerPolicy.clusters` 已废弃、多候选未指定 → 422；无默认版本 → `DeploymentRevisionRequired`；状态机 `Pending→Preparing→AwaitingApproval→Queued→Deploying→Verifying→Succeeded`。详见 CICD 计划 2.7 节与各用例文件头。

## 平台

- `qa.yunify.com`，接口库与功能库分开；导入按用例 ID 匹配，先导 XMind，`tools/platform_sync/merge_xmind.py`（`diff_xmind.py` 先出差异），拆 `--matched-only` / `--new-only`，先更新后新建。详见 `platform-mapping.md` 第八节。
