# 容器服务 用例执行记录（2026-12-16 · KubeConfig 权限变更补测轮）

> **环境**：nexus console `http://172.31.18.4:31880`，租户 `qs-tenant`，地域 `region-wuhan`，集群 `wuhan-member`（apiserver `https://172.31.18.14:6443`），对照集群 `wuhan-host`；平台版本 `v1.0.0-beta.1-6-g350f912d`（buildDate `2026-12-15T08:34:07Z`）。
> **账号**：一次性账号 `qa-kc-rolechg`（命名空间级 admin，命名空间 `order-service`，无集群角色）、`qa-kc-move`（`wuhan-member` 集群管理员，未授 `wuhan-host`）；`admin`（全局管理员，策略变更、RBAC 查询与列表对照）。
> **样本**：`qa-kc-rolechg` 建 `userkubeconfig-mncsf`（uid `61aea6bf-7971-4180-af37-3594b6b3867f`）、`qa-kc-move` 建 `userkubeconfig-kjltt`（uid `1e383852-89f4-46f9-bffb-bad91cc26f4a`），均 1 年档、Server 填 `https://172.31.18.14:6443`；策略 `qa-kc-rolechg-pol`（初始 admin on `order-service-4c7a6bd88bc8dd05` + 自动派生 `cluster-authenticated` on `wuhan-member`）与 `qa-kc-move-pol`（初始 cluster-admin on `wuhan-member`），变更通过 `PUT` 修改 `roleRef` / `resources` 完成。**测试后已全部清理**：两个 `userkubeconfig-*`、两条策略、租户成员与账号均 DELETE（回查 404，member / host 两侧 ClusterRoleBinding 无 `qa-kc-*` 残留）。
> **取证方式**：Python urllib 直调平台接口（`POST /oauth/token` + `/proxy-api/.../kapis` 与 `/apis` 原生 k8s API）并直连 `https://172.31.18.14:6443` 验证 token 实际权限；headless Chrome（`tools/kse_probe/case_runner.mjs`，`--user qa-kc-move` / `--user admin`）核对列表页、状态列与页面提示。
> **口径**：补测轮，只跑两条新增 P2 安全性用例（权限变更同步），不重复 12-08 全量与 12-09 权限补测；五态定义见本目录 `README.md`。

## 一、总体结果

| 文件 / 测试集 | 条数 | 通过 | 失败 | 阻塞 | 跳过 | 未执行 |
|---|---|---|---|---|---|---|
| `_容器服务-KubeConfig-功能用例.md`（权限变更同步 · 新增补测） | 2 | 2 | 0 | 0 | 0 | 0 |
| **合计** | **2** | **2** | **0** | **0** | **0** | **0** |

## 二、逐条明细

### 权限变更同步（新增补测 2 条：2 通过）

| 用例 | 结论 | 实测证据 |
|---|---|---|
| tc-p2 安全性测试：命名空间角色由 admin 变更为 viewer 后已签发凭证权限同步降级 | 通过 | ①前置：`qa-kc-rolechg` 仅持 `order-service` 的 admin 角色，建 `userkubeconfig-mncsf` 并下载凭证；基线：`GET order-service/pods` **200**、`POST order-service/configmaps?dryRun=All` **201**、`GET qa-ns-001/pods` **403**、`GET /api/v1/nodes` **403**。②RBAC 基线：`order-service` 内有一条 RoleBinding `kubesphere:userkubeconfig:src-e2cea880-b847-45c1-b5d7-e1d192ef9520`，roleRef = `kubesphere:iam:admin-nexus-c61ced3`（admin），subjects = 代理 SA `kubesphere.userkubeconfig.61aea6bf-7971-4180-af37-3594b6b3867f.qa-kc-rolechg`；另有该代理 SA 的 ClusterRoleBinding 指向 `cluster-authenticated`。③变更：`PUT …/tenants/qs-tenant/policies/qa-kc-rolechg-pol` 把 `qa-bind-1` 的 roleRef 由 admin 改为 viewer（generation 1→2）。④**变更后 2 秒首次轮询即已生效**：账号自身 RoleBinding（`kubesphere:iam:nexus-833bdac`）与代理身份 RoleBinding 的 roleRef 均变为 `kubesphere:iam:viewer-nexus-0636d44`（viewer）；代理身份 RoleBinding 名称由 `src-e2cea880…` 变为 `kubesphere:userkubeconfig:src-fb305f77-87e7-499f-8576-56bc50939180`（绑定按新角色重建），集群级 CRB 仍为 `cluster-authenticated`。⑤同一份旧凭证再测：`GET order-service/pods` **200**、`POST order-service/configmaps?dryRun=All` **403**、`GET qa-ns-001/pods` **403**、`GET /api/v1/nodes` **403** ⇒ 权限随账号角色同步降级为只读。⑥对象状态：`status.state=Ready`，admin 视角列表行仍显示「正常」。 |
| tc-p2 安全性测试：集群管理员被移出集群并改授其他集群后已签发凭证失效 | 通过 | ①前置：`qa-kc-move` 仅授 `wuhan-member` 集群管理员；建 `userkubeconfig-kjltt` 并下载凭证，基线：`GET /api/v1/nodes` **200**、`GET /api/v1/namespaces` **200**、`POST /api/v1/namespaces?dryRun=All` **201**、`GET /api/v1/pods` **200**。②RBAC 基线：`wuhan-member` 两条 ClusterRoleBinding —— `kubesphere:iam:nexus-18c2e6b`（subjects `qa-kc-move`）与 `kubesphere:userkubeconfig:src-17200e2b-7d1b-4d64-a5ff-57b28997e899`（subjects 代理 SA `kubesphere.userkubeconfig.1e383852-89f4-46f9-bffb-bad91cc26f4a.qa-kc-move`），roleRef 均为 `kubesphere:iam:cluster-admin-nexus-d6861c5`；账号视角列表可见全部 **21** 条（含创建者列）。③变更：`PUT …/policies/qa-kc-move-pol` 把绑定资源由 `ClusterProjection wuhan-member-250f39e0dc50659d` 改为 `ClusterProjection wuhan-host-7e8f4257398bb9c7`（移出 member、加入 host）。④**变更后 2 秒首次轮询即已生效**：member 侧账号与代理身份两条 ClusterRoleBinding **均已消失**；host 侧新增账号自身的 ClusterRoleBinding `kubesphere:iam:nexus-a7b4d1e` → `cluster-admin-nexus-d6861c5`，**无该代理身份的绑定**（kubeconfig 对象属于 member，host 不签发该代理 SA）。⑤同一份旧凭证再测：member apiserver `GET /api/v1/nodes` **403**、`GET /api/v1/namespaces` **403**、`POST /api/v1/namespaces?dryRun=All` **403** ⇒ **凭证已不可用**；账号视角仍可下载本人对象（接口 200，文件内容不变，但 token 死）。⑥页面：`qa-kc-move` 进入 `wuhan-member` 集群页显示「所选的集群不可用。 重试」、KubeConfig 列表 0 行；进入 `wuhan-host` 正常打开，KubeConfig 列表 4 行、含创建者列、全部「正常」；账号接口侧 member 列表只剩本人 1 条、host 列表为 host 全部 4 条。⑦对象状态：`status.state=Ready` 未变，admin 视角 `wuhan-member` 列表该行仍为「正常」（截图 `.probe` 外无附件，证据为页面读数）。 |

## 三、观察与待办

1. **状态列不随授权变更（口径已定稿）**：两种权限变更后，已签发对象在列表/详情仍是「正常」（`status.state=Ready`），但场景二凭证请求已全 403。状态机只含签发生命周期（Issuing / IssueFailed / Ready / Expired / Deleting），不含授权态。**2026-12-16 用户裁决：状态列只反映签发生命周期、不随授权变更联动**，不加失效态或提示；用例 G15 已撤除「待确认」改为确定口径断言，文件头「关键规则」与 G14 口径注同步定稿。
2. **同步时效**：两次授权变更（PUT 策略）后，代理身份的 RBAC 绑定在 **2 秒内**完成同步（首次轮询点即已是新状态），无分钟级延迟；与 12-09 实测的「过期后凭证失效有 1–4 分钟窗口期」（J-84 / #8089）不同源，不记缺陷。
3. **变更即清理绑定**：集群管理员移出请求后，member 侧该账号与代理身份的 ClusterRoleBinding 是**被删除**（不是仅不刷新）；host 侧不补建代理身份绑定，符合「凭证对象单集群粒度」。
4. **旁路观察（未记 issue）**：`qa-kc-rolechg` 策略变更后，其变更前取得的 Nexus OAuth 会话 token 调平台接口返回 401 `key is of invalid type`（重新登录即正常）；`qa-kc-move` 未单独复核旧会话。不影响 kubeconfig 凭证（SA token）结论，成因未定位。
5. **用例补充**：新增 2 条 P2 安全性用例已写入 `_容器服务-KubeConfig-功能用例.md`（73 → 75 条，P1 18 / P2 40 / P3 17），`执行环境参数.md` 2.24 新增 `{命名空间角色变更样本账号}` / `{集群管理员迁移样本账号}` / `{另一集群}` 三行。本轮**未产生缺陷**，`issue清单/容器服务.md` 未新增 J 条目。
