# 容器服务 用例执行记录（2026-12-17 · KubeConfig 删除用户补测轮）

> **环境**：nexus console `http://172.31.18.4:31880`（12-16 同环境），租户 `qs-tenant`，地域 `region-wuhan`，集群 `wuhan-member`（apiserver `https://172.31.18.14:6443`）。
> **账号**：一次性账号 `qa-kc-deluser`（2026-12-17 新建，加入 `qs-tenant` 为普通租户成员，策略 `qa-kc-deluser-pol` 仅授 `wuhan-member` 集群管理员 `cluster-admin`，无其它角色）；`admin`（全局管理员，删除用户、RBAC / SA / Secret 核对、列表与详情取证）。
> **样本**：`qa-kc-deluser` 建 `userkubeconfig-jtq4t`（uid `0f8b4ef7-d943-41ff-a4a5-8c27aa1f3d0c`，1 年档、Server `https://172.31.18.14:6443`、`state=Ready`、无 `ownerReferences`、finalizer `finalizers.kubesphere.io/userkubeconfigs`），删除前凭证基线可用。**测试后已全部清理**：旧对象、同名重建账号（uid `92e5d05b-9ee3-42bb-b454-d7fe54355ac5`）、策略 `qa-kc-deluser-pol`、租户成员均 DELETE 并回查 404，`kubesphere-system` 下代理 SA / 内容 Secret 已清、`wuhan-member` 列表回到 19 条、ClusterRoleBinding 无 `qa-kc-deluser` 残留。
> **取证方式**：Python urllib 直调平台接口（`POST /oauth/token` + kapis / 原生 API 代理）并直连 `https://172.31.18.14:6443` 验证 token 实际权限；headless Chrome（`tools/kse_probe/case_runner.mjs`，`--user admin`）核对平台用户详情、删除确认弹窗、KubeConfig 列表与详情页。截图 `/tmp/kc_del/01-user-detail.png`、`02-user-opmenu.png`、`03-user-del-dialog.png`、`04-after-delete.png`、`05-kc-list-after.png`、`06-kc-detail-after.png`（本机 `D:/tmp/kc_del/`，不入库）。
> **口径**：补测轮，只跑新增 2 条 P2 安全性用例（删除用户），不重复 12-16 权限变更 2 条与 12-08 全量；五态定义见本目录 `README.md`。

## 一、总体结果

| 文件 / 测试集 | 条数 | 通过 | 失败 | 阻塞 | 跳过 | 未执行 |
|---|---|---|---|---|---|---|
| `_容器服务-KubeConfig-功能用例.md`（删除用户 · 新增补测） | 2 | 1 | 1 | 0 | 0 | 0 |
| **合计** | **2** | **1** | **1** | **0** | **0** | **0** |

## 二、逐条明细

### 删除用户（新增补测 2 条：1 通过 / 1 失败）

| 用例 | 结论 | 实测证据 |
|---|---|---|
| tc-p2 安全性测试：删除用户后已签发凭证失效 | 通过 | ①前置：`qa-kc-deluser` 仅授 `wuhan-member` 集群管理员（策略 `qa-kc-deluser-pol` 绑定解析成功），建 `userkubeconfig-jtq4t` 并下载凭证；基线：`GET /api/v1/nodes` **200**、`GET /api/v1/namespaces` **200**、`POST /api/v1/namespaces?dryRun=All` **201**、`GET /api/v1/pods` **200**；RBAC 基线两条 ClusterRoleBinding —— `kubesphere:iam:nexus-6bb8640`（subject `qa-kc-deluser`）与 `kubesphere:userkubeconfig:src-2dd6a540-de91-4226-8179-51b05ef65b86`（subject 代理 SA `kubesphere.userkubeconfig.0f8b4ef7-d943-41ff-a4a5-8c27aa1f3d0c.qa-kc-deluser`），roleRef 均为 `kubesphere:iam:cluster-admin-nexus-d6861c5`。②删除：`admin` 在平台用户详情页 `/platform/users/qa-kc-deluser` →「操作」菜单（编辑信息 / 禁用 / 删除）→「删除」→ 弹窗「删除用户 / 请输入用户名称 qa-kc-deluser 以确认您了解此操作的风险。」输入名称点「确定」→ 成功并跳回 `/platform/users`；接口侧 `GET users/qa-kc-deluser` **404**、租户成员已不在列表、`GET policies/qa-kc-deluser-pol` **404**、旧账号 `POST /oauth/token` 登录失败（401）。③**删除后 0 秒首个轮询点即已生效**（其后 33s 连续轮询结果不变）：同一份旧凭证 `GET /api/v1/nodes` **403**、`GET /api/v1/namespaces` **403**、`POST /api/v1/namespaces?dryRun=All` **403**、`GET /api/v1/pods` **403**；ClusterRoleBinding 中该账号与代理身份的两条绑定均已消失（两者均无残留）。 |
| tc-p2 安全性测试：删除用户后其 KubeConfig 与服务端身份被清理且同名重建不恢复权限 | 失败 | ①前置同 G16，删除前 `admin` 列表 20 条、含 `userkubeconfig-jtq4t`（状态「正常」、创建者 `qa-kc-deluser`）。②**对象未清理**：删除用户后 `GET userkubeconfigs/userkubeconfig-jtq4t` **200**、`status.state=Ready`；`admin` 列表仍 **20** 条并含该行；页面（`/services/container-service/fleets/region-wuhan/clusters/wuhan-member/kubeconfigs`）行内容 `userkubeconfig-jtq4t 正常 2026-12-17 09:47:20 2027-12-17 09:47:20 qa-kc-deluser`；详情页正常打开，状态「正常」、创建者仍显示已删账号 `qa-kc-deluser`，内容区仍展示完整 kubeconfig，管理端下载接口 **200**（2841 字节，内含已失效 token）。③**代理身份与内容 Secret 残留**：`kubesphere-system` 下 ServiceAccount `kubesphere.userkubeconfig.0f8b4ef7-d943-41ff-a4a5-8c27aa1f3d0c.qa-kc-deluser` 仍在、Secret `kubesphere.userkubeconfig.0f8b4ef7-d943-41ff-a4a5-8c27aa1f3d0c` 仍在（对象本身无 `ownerReferences`）。④**同名重建后旧凭证恢复权限**：用 `admin` 重建同名用户 `qa-kc-deluser`（新 uid `92e5d05b-9ee3-42bb-b454-d7fe54355ac5`）、加入 `qs-tenant` 并重建同一策略（cluster-admin on `wuhan-member`）后，**+3 秒起** ClusterRoleBinding 重新出现两条——新账号自身 `kubesphere:iam:nexus-ec56afb` 与**以旧代理 SA 为 subject** 的 `kubesphere:userkubeconfig:src-4bae95e6-1b30-4810-a90c-944297d730cf`（roleRef `cluster-admin-nexus-d6861c5`）；**删除前下载的旧凭证立即恢复**：`GET /api/v1/nodes` **200**、`GET /api/v1/pods` **200**（+3s～+24s 持续 200）。同名新账号登录后列表 20 条（含旧对象）、读旧对象 **200**、下载旧对象内容 **200**。⑤预期 3（对象随用户删除清理）/ 4（代理 SA 与 Secret 不存在）/ 6（同名重建后旧凭证 403）均不成立 ⇒ **失败**。⑥对照：随后用 `admin` 删除旧对象，4s 后对象 404、代理 SA 已删、内容 Secret 已删、引用旧 SA 的 ClusterRoleBinding 清空 ⇒ 对象级删除的吊销与清理本身正常。 |

## 三、观察与待办

1. **删除用户即同步失效**：删除用户后策略与账号相关角色绑定被清理，旧凭证在首个轮询点（0 秒）即全 403、账号无法再登录，失效路径与 12-16 权限变更同步同为秒级；这条（G16）通过，无差异。
2. **缺陷（J-136 → 已推 [#8177](https://github.com/kubesphere/project/issues/8177)，12-17 用户定稿）**：删除用户**未清理**其 `UserKubeConfig` 与代理身份（ServiceAccount / 内容 Secret）——对象仍在列表与详情显示「正常」、创建者仍显示已删账号、内容仍可由管理员下载；**同名用户重建并重新授予同角色后，权限同步按用户名把该用户名下的旧对象代理身份重新写入 ClusterRoleBinding，使已删除用户的旧凭证恢复集群管理员权限**（`get nodes` / `get pods` 200）。**12-17 用户排查根因 = nexus 删除用户后未同步到 KSE**：KSE wuhan-host 上 4 个已删账号（`qa-kc-deluser` / `qa-kc-move` / `qa-kc-rolechg` / `qa-nontenant-03`）仍 `Active` 且 `deletionTimestamp=None`，`kubeconfig-<用户名>` Secret 在 wuhan-host 与 wuhan-member 残留；同名重建时 KSE 就地更新旧对象（uid 不变）。用户裁决简化为一条「nexus 删除用户后未同步清理 KSE 侧」并提交（`frezes` 张军豪）；issue 正文只写该根因现象，KubeConfig 下游现象不单列。
3. **状态列口径不受影响**：12-16 已定稿「状态只反映签发生命周期、不随授权变更联动」；删除用户后对象仍显示「正常」与该口径一致，不单列差异，问题聚焦在对象未清理与同名重建复活。
4. **用例补充**：新增 2 条 P2 安全性用例写入 `_容器服务-KubeConfig-功能用例.md`（75 → 77 条，P1 271 全文件不变，P2 40 → 42），`执行环境参数.md` 2.24 新增 `{删除用户样本账号}`（`qa-kc-deluser`）并同步标题条数 77；`lint_cases.py` 0 错 0 警（18 文件 / 1112 条）、`gen_xmind.py --verify` 结构可用（单文件 77 条 / 317 步节点）。`issue清单/容器服务.md` 新增 J-136 → 12-17 简化为「nexus 删除用户后未同步清理 KSE 侧用户与 kubeconfig Secret」并已推 #8177，条目已从清单移除、`issues/index.md` 回填；编号头为 J-137。
