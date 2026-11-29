# KubeSphere Nexus 测试用例项目 · 长期约定

> **唯一维护产物是用例文件**：`cases/global/功能用例/容器服务/_*.md`、`cases/global/接口用例/_*.md`、`cases/global/执行环境参数.md`。规划类文档 2026-11-27 冻结。**模块页面细节（列 / 行菜单 / 向导字段 / 页签 / 文案原文）一律以用例文件头「页面要点」为准，本文件不复述**；逐日探测见 `.workbuddy/memory/YYYY-MM-DD.md`。

## 分类与命名

- 接口用例按 `swagger.yaml` tag 分 11 类：`接口用例/_{tag 中文}-测试用例.md`，H1 `# {English tag}（{中文}） - 接口测试用例`，H2 `## {tag 中文} · {模块}`，路径写全 `/kapis/...`。
- 功能用例只写 `功能用例/容器服务/`（平台管理冻结）；文件名 `_模块-功能用例.md`，导航【全局】-【菜单】-【页面】；按菜单划分文件，子项 / 页签 / 弹窗并入同文件、独立 H2。
- 扩展菜单按扩展单开：`network`（IP 池 / 网络策略 / 命名空间网络配置页签）、`gateway-api`（应用路由 / 网关实现 / 网关 / 命名空间网关页签）；`storage-utils` 例外并入存储文件。nexus 不含 Copilot，不写。
- H2 ＝ 测试集 `容器服务 · {子模块}`（单菜单 >30 条用 `主模块 · 子模块`）；环境形态差异不拆 H2；资源操作主体是普通用户。
- 术语：统一「租户」（禁企业空间）、「项目」称「命名空间」（路由仍 `/projects`）、Fleet 叫「地域管理」。
- **nexus 全站命名空间选择器**：所有页面默认筛选一个命名空间、无「全部」选项，候选只列可操作命名空间；KSE 集群页的「全部项目」不写进用例。

## 角色与入口

- 5 角色：`cluster-admin` / `cluster-viewer`；命名空间 `admin` / `operator` / `viewer`。admin 与 operator 资源能力一致 → 权限用例以 admin / viewer 为代表；占位符 `{管理员账号}` / `{只读账号}` / `{命名空间观察员账号}` 等。
- `cluster-admin` 不单写「能创建」；每模块 1 条集群观察员或命名空间 viewer 只读。KSE 对照 `pro-admin / pro-operator / pro-viewer`。
- 入口【服务目录】-【容器服务】-【集群管理】→ 集群 → 左栏；仅命名空间角色直达 `/overview` 拒绝访问。

## 规范与工具

- 权威 `repo/testcase-guide/1.0.0/references/case-standard.md`，`crud-matrix.md` + `page-checks.md` 都要过；正文不写 Q 编号。
- **入口与页面形态以 KSE v4.3.0 console 为唯一基准**：KSE 没有的 nexus 也不会有；页面不提供的操作不写用例；**不写「覆盖取舍 / 未覆盖」节**——实测后转成文件头结论 + 断言并整节删除，仍取不到的写「已知问题」或就地「待确认」。交互结论必须在 console 点一次再写。
- 待确认确认方式 ＝ KSE 实机（`139.198.112.87:20885`，admin / `P@88w0rd`，可任意建删）；探针 `qa-probe-*` 用完即删。
- 校验：`lint_cases.py "cases/global/功能用例/容器服务"` 0 错 0 警；`gen_xmind.py --verify`（XMind 8、tc 前缀、pc 首节点、≤500 条、≤8 层）。
- 等级：P0 跨模块阻断（现 0）；**P1 主流程正向**（列表 / 创建 / 编辑 / 删除 / 详情 / 效果验证）+ 3 条安全拦截；P2 分支与结构；P3 参数合法性与文案。
- 预期与步骤 1:1；预期不以动作词开头、不写地址 / URL；不做浏览器级校验（不写 URL 直达 / F5 / 刷新保持），只有换无权限账号才验直达被拦。
- 提示文案不逐字断言（成功写「提示…成功、信息准确合理」，校验写「拦截 / 无法提交」）；预期不做无关否定断言；下拉选项列全、组合不穷举。
- 不写死环境值，参数集中 `执行环境参数.md`（2.0 通用 + 2.1–2.16 各测试集）；数量只写相对变化。每文件 1 条英文切换用例（P3）。

## 体量（只统计容器服务）

- **844 条 / 15 文件 / 40 H2**（P1 193 / P2 553 / P3 98）：集群管理 21、节点 22、概览 17、命名空间 31、工作负载 191、弹性伸缩 30、服务与网络 55、网络 91、Gateway API 69、CRD 13、配置 63、存储 77、日志 51（日志接收器 18 / 日志查询 16 / 审计查询 8 / 事件查询 9）、云原生可观测 36（集群监控 16 / 应用监控 7 / 自定义监控 13）、告警中心 77（指标告警 19 / 指标规则组 23 / 事件告警 14 / 事件告警规则组 21）。接口 160 条与平台管理冻结。
- 已交付：节点 / 概览 / 命名空间 / 工作负载 / 服务与网络 / Gateway API / 网络 / 配置 / 存储 / 弹性伸缩 / CRD / 日志（4 菜单）/ 云原生可观测·监控 3 项 / 告警中心 4 项。容器服务功能清单 9 组 36 项已全部有对应用例。

## 环境

- nexus `http://172.31.19.4:31880`（admin / tenant-admin / regular-user / ns-viewer，`P@88w0rd`），租户 `codex-tenant-001`、地域 `region-04`、集群 `host`、项目 `codex-project-009`。
- token 取法：`client_id / client_secret = kubesphere` 放 **body**（Basic Auth 401）；iam / tenant 两套服务前缀。
- 功能基线 KSE v4.3.0（member 集群 `member-kse413-cluster-20250115-before-new-year-for-prod`）；nexus 迁移中，不据其现状写用例。已知差异：命名空间选择器、「项目」文案。
- KSE 成员集群写 `/clusters/{c}/api/v1/namespaces/{ns}/{kind}`，根 `/api/v1` 是 host 集群；DELETE 头可能 403 但实际成功，以 re-list 为准。
- 浏览器探测：headless Chrome `--remote-debugging-port=9377 --user-data-dir=D:/tmp/kse-9377`，`run_in_background` 常驻；`tools/kse_probe/login.mjs` 登录；CDP 脚本 `.probe/verify/netcdp.mjs`（`connect / ev / click / reqs`）+ `netlib.mjs`。**shadow DOM 用 `window.__d.all()` 遍历；菜单项隐藏靠祖先 `opacity:0`，必须逐级查祖先**；行菜单用 DOM `.click()` 比坐标稳；ACE 用 `window.ace.edit(el).setValue()`；部分对话框「确定」只能人工点。

## 跨模块结论（模块细节见用例文件头）

- 三视角：地域 1:N 集群；集群 N:M 租户；租户 1:N 资源组；资源组 1:1 项目。
- 名称唯一性：工作负载类前端查同名拦截；模板末步后端判；HPA 无预校验（提交后 409）；保密字典 / 配置字典 / 服务帐户提交时后端失败。
- 分页全站「10 / 20 / 50 / 100 + 总数 + 页码」；平台管理字段漏斗需回车；容器服务状态 / 存储类型列头另有过滤漏斗。
- 模块口径《容器服务功能清单》9 组 36 项（排除 VPA / KEDA / 应用管理 / 通知设置）。
- **IP 池禁用 / 删除**：勾选迁移并选目标池后容器组迁到目标池、原池已用归零、**重启工作负载才从新池取址**；删除不拦截已用池；「已用 IP」含无 pod 的残留分配，只断相对变化。新建 pod 用注解固定到自建池会失败（CNI 只认 CIDR）。
- **项目网络隔离效果（实机 2026-11-29）**：启用后**入站默认拒绝**（他命名空间访问超时、同命名空间通、出站不受限）；出站白名单放行指定命名空间；目标侧也启用隔离时**需再建入站白名单**（两侧都放行才通）；网段 / 端口白名单按 CIDR + 协议 + 端口精确放行，同 IP 其他端口仍拒；**「出站流量限制」勾选后须点开关重新启用才生效**（写注解 `network-isolate-egress`，出站仅放行同 ns + DNS）。NNP 名即白名单名，label `policy-traffic=inside|outside`、`policy-type=ingress|egress`，生成 `nsnp-{名}`，隔离本身为 `nsnp-network-isolate`。**nexus 无企业空间，「指定企业空间」选法已删**。
- **日志 4 菜单（2026-11-29 实机）**：日志接收器 / 日志查询 / 审计查询 / 事件查询是集群级微前端页（`/whizard-telemetry/consolev3/...`），菜单与页签由 whizard-logging / whizard-auditing / whizard-events 三个扩展决定（接收器任一已装即显示入口、页签按已装组件显示）；接收器**每种类型只能 1 个**、创建无名称字段（名称由后端按类型生成，删除需输入该资源名），三页签类型值「日志 / 事件 / 审计日志」；查询结果虚拟滚动、无分页控件，日志导出上限 100000、导出顺序正序 / 倒序二选一；本环境审计日志采集无数据，审计查询固定显示「今日没有收录的审计日志」。
- KSE 实测缺陷（用例按应有行为写）：① 网络策略创建恒失败（`an empty namespace may not be set during creation`）；② 删除被路由引用的网关未拦截；③ 网关实现下有网关时禁用未拦截；④ 命名空间网关删除名称不符 scope 后端 400 无提示。
- nexus 部分路由迁移未完成（`/jobs`、`/cronjobs`、`/pods`「页面未找到」），不记缺陷。

## 平台

- `qa.yunify.com`，接口库与功能库分开；导入按用例 ID 匹配，先导 XMind，`tools/platform_sync/merge_xmind.py`（`diff_xmind.py` 先出差异清单），拆 `--matched-only` / `--new-only`，先更新后新建。详见 `platform-mapping.md` 第八节。
