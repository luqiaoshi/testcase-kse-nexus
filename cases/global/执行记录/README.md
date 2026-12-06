# 用例执行记录

本目录是**用例执行的唯一记录位置**（`runs/` 已于 2026-12-04 废弃，见该目录 README）。

按「模块 × 轮次」一个文件，不按「一轮一文件」——一个模块动辄 300+ 条、跨 13 个用例文件，塞进单文件无法按文件统计。

## 命名

| 场景 | 文件名 |
|---|---|
| 首轮 | `{模块}-{YYYY-MM-DD}-执行记录.md` |
| 同日第二轮及以后 | `{模块}-{YYYY-MM-DD}-r2-执行记录.md` |
| 问题清单（与执行记录同轮、同后缀） | `{模块}-{YYYY-MM-DD}-issue清单.md` |

模块用中文短名，与用例目录一致：`平台管理` / `容器服务` / `CICD` / `镜像服务` / `巡检服务` / `可观测性` / `接口`。

示例：`平台管理-2026-12-04-执行记录.md` + `平台管理-2026-12-04-issue清单.md`。

## 执行记录必填结构

1. **文件头元信息**（引用块）：环境（console 地址 + 集群/地域）、账号、样本（初始化只读对象 + 本批 `qa-*`）、取证方式、结论口径。
2. **一、总体结果**：逐用例文件一张表，六列固定
   `| 文件 | 条数 | 通过 | 失败 | 阻塞 | 跳过 | 未执行 |`，末行合计，且 `通过+失败+阻塞+跳过+未执行 = 条数`。
3. **二、逐文件明细**：每个文件一节，按结论分组列条目，每条写「用例要点 + 实际看到的结果」，失败项标 `J-xx`。
4. **三、下轮前置**（可选）：本轮暴露的样本缺口、待补数据、需修复后才能跑的依赖。

## 结论五态（全项目适用）

| 结论 | 判定 |
|---|---|
| 通过 | 断言被跑到且符合预期 |
| 失败 | 断言被跑到且不符合预期 |
| 阻塞 | 断言没跑到：上游用例失败、前置样本/权限/服务未就绪。写明卡在哪一步 + 上游用例 ID 或 `J-xx` |
| 跳过 | 用户裁决（禁用服务、地域注册）或破坏性操作 |
| 未执行 | 本轮没跑，**不是结论**，下轮补 |

## issue 清单

- 临时编号 `J-01` 起，不复用；每条标**类型**：`缺陷` / `用例过期` / `环境限制` / `待确认`。
- 字段：编号 / 类型 / 关联用例 / 现象（含实测证据：接口返回、界面原文、读数）/ 判定依据 / 状态。
- **要提 issue 的条目，正文直接写在本文件里**（四段式 + 标签 + Assignee + 附件），不再另存 `pending.md` 草稿——review 清单时一次改到位。
- 不推的条目（`用例过期` / `环境限制` / 判为口径问题）保持短记，不写正文。
- **推送后正文删除**，该条只留「编号 / 类型 / 严重度 / 影响用例 / `已推 #80xx` 一行」，避免文件越滚越长；被删的正文以 GitHub 为准。
- 先本地记档，用户核对后才推 GitHub，不自动提交。

## issue 正文格式（写在 J 条目下，**必须照抄**）

**硬性要求**：待推的 J 条目一律用下面的结构与文字，`###` 三级标题、`前置条件 / 操作步骤 / 期望结果 / 实际结果` 四个行内标注一个都不能省；**禁止**用加粗小标题（`**发生了什么**`）代替，也禁止把版本写成一句「镜像 nightly-xxxx」。基准样板是 J-31（2026-12-05 用户确认）。

````md
## J-xx <一句话标题>

- **类型 / 严重度**：缺陷 / P1|P2|P3
- **关联用例**：`_模块-用例集` N 条（用例名，失败原因）
- **标签**：`kind/bug` `area/<服务>` `priority/low|medium|high`
- **Assignee**：`<人>`（按问题所属组件取维护人，括号写「xx 组件后端/前端主责」）
- **附件**：`attachments/<轮次>/<文件名>.png`
- **状态**：待推

### 发生了什么

前置条件：
<账号 + 环境/数据状态，一两句，不写密码>

操作步骤：
1. <入口路径>
2. <操作>
3. <观察点>

### 您期望发生什么

期望结果：
<一两句，与用例断言口径一致>

实际结果：
<界面原文 / 读数，可贴接口返回>

![](attachments/<轮次>/<文件名>.png)

### 我们如何复现问题

<账号> 登录后打开：
`<console URL>`

<一句话说明从哪一步看结果>；必要接口证据用代码块附在这里。

### KubeSphere版本

Global 层（nexus，172.31.18.4）`kubesphere-nexus-system` 下镜像：

```
root@global-host1:~# kubectl -n kubesphere-nexus-system get deploy -oyaml | grep image:
          image: hub.kubesphere.com.cn/kubesphere/kubesphere-nexus-apiserver:nightly-<YYYYMMDD>
        - image: hub.kubesphere.com.cn/kubesphere/kubesphere-nexus-console:nightly-<YYYYMMDD>
          image: hub.kubesphere.com.cn/kubesphere/kubesphere-nexus-controller-manager:nightly-<YYYYMMDD>
        - image: hub.kubesphere.com.cn/kubesphere/services-museum:nightly-<YYYYMMDD>
```
````

补充规则：

- **复现小节**：有独立 URL 的只给 URL + 账号；弹窗类没有独立 URL 的，补入口地址和走到哪一步。**不写「其他信息」小节**。
- **截图**：放在「实际结果」最后一段之后、`### 我们如何复现问题` 之前；用户给了图才有，路径写清单相对路径，推送时用公众号图床换成本地图床地址（见下「提交与截图（技术约定）」）。
- **版本**：按问题所在层贴镜像命令输出；global 层查 `kubesphere-nexus-system`；**每次推送前实拉一次，不沿用前一天的值**。
- **段落细节**：`前置条件` 与 `操作步骤` 各起一行后接内容；`期望结果` / `实际结果` 同上，两者之间空一行；不写推测性结论、不做 1/2/3 排比总结。

## 标签约定

- 类型：`kind/bug`
- 优先级：`priority/low` / `priority/medium` / `priority/high`
- 区域：按下表选，可多选

| 服务 | Label |
|---|---|
| 全局 / 平台管理 | `area/nexus` |
| 可观测性 | `area/observability` |
| 巡检 | `area/inspection` |
| 容器服务 | `area/container-service` |
| 持续集成与持续交付 | `area/cicd` |
| 镜像仓库 | `area/registry` |

新服务按 `area/<英文短名>` 命名，颜色用 `ededed`，与现有 `area/*` 保持一致。

## Assignees 约定

**按组件维护人分配**。数据来源：企微文档《KSE云原生部研发中心 模块维护者安排》（`doc.weixin.qq.com/sheet/e3_AZUAKwZjAGA18yWq1WzQuOaNjd2Zi`，2026-12-06 读取，两个子表「LuBan及周边」「可观测性」）。后续所有 issue 的 Assignee 按问题所属组件取「维护者 1（主要负责人）」。

- 一个 issue 只挂一个人：先判断是前端问题还是后端问题，再取对应列的主责人；前端列为 `N/A` 表示该组件无专职前端，前后端问题都挂后端主责。
- 判断依据写在该 issue 元数据的 `Assignee` 行括号里，例如「（network 后端主责）」，方便核对。
- 例外：同一条 issue 里前后端各有一处独立缺陷（如 J-18 网关禁用未拦截 + 触发重建端口漂移），可按用户指示同时挂前后端两人。

姓名 → GitHub handle：

| 姓名 | GitHub | 姓名 | GitHub |
|---|---|---|---|
| 张军豪 | `frezes` | 石永红 | `stoneshi-yunify` |
| 安冬奕 | `donniean` | 刘健 | `redscholar` |
| 胡亚洲 | `yazhouio` | 王翼飞 | `yieldfly` |
| 严琰 | `Leioy` | 张鹏 | `Gentleelephant` |
| 向军涛 | `junotx` | 雷万钧 | `wanjunlei` |
| 孔玮 | `wayne17521` | | |

2026-12-06 用户口径补充：

- `谢洋` 已离职，DevOps 后端归 **张鹏 `Gentleelephant`**（主责），石永红 `stoneshi-yunify` 辅助。
- dmp 不再维护，相关 issue 不分配 assignee、不跟进。

组件 → 维护人（后端主责 / 前端主责）：

| 组件 | 后端 | 前端 | 组件 | 后端 | 前端 |
|---|---|---|---|---|---|
| LuBan | frezes | donniean | license | wanjunlei | donniean |
| ksbuilder | redscholar | N/A | installer | redscholar | donniean |
| 多集群 | junotx | N/A | edgewize | wanjunlei | Leioy |
| DevOps | Gentleelephant（石永红协助） | yazhouio | dmp | 不再维护 | Leioy |
| s2ibuilder | stoneshi-yunify | yazhouio | nodegroup | Gentleelephant | Leioy |
| kubekey | redscholar | N/A | kubeedge | wanjunlei | donniean |
| kubeeye | redscholar | yazhouio | deepseek | redscholar | donniean |
| cluster-api | redscholar | N/A | metrics-server | frezes | Leioy |
| tower | junotx | donniean | volcano | Gentleelephant | Leioy |
| **network** | **yieldfly** | **yazhouio** | kubesphere.io / .com.cn / .co | stoneshi-yunify | donniean |
| storage-utils | stoneshi-yunify | donniean | fluid-console | Gentleelephant | donniean |
| servicemesh | junotx | Leioy | openkruise | Gentleelephant | Leioy |
| openpitrix | Gentleelephant | Leioy | vertical-pod-autoscaler | frezes | Leioy |
| karmada | junotx | donniean | computing-device-manager | frezes | donniean |
| chaos-mesh | redscholar | donniean | ks-autoscaling | frezes | yazhouio |
| **gateway** | **junotx** | **Leioy** | identity-syncer-4a | frezes | N/A |
| ingress-utils | junotx | donniean | docs | 孔玮 `wayne17521` | donniean |
| kubefed | junotx | yazhouio | frontend-forge | N/A | yazhouio |
| gatekeeper | Gentleelephant | Leioy | kubesphere-copilot | frezes | Leioy |
| springcloud | frezes | Leioy | **gateway-api** | **junotx** | **Leioy** |
| cert-manager | junotx | N/A | | | |
| kubesphere.cloud | stoneshi-yunify | donniean | | | |

可观测性子表：

| 组件 | 后端 | 前端 |
|---|---|---|
| **alerting** | **junotx** | **yazhouio** |
| auditing | wanjunlei | yazhouio |
| events | wanjunlei | yazhouio |
| logging | wanjunlei | yazhouio |
| **monitoring** | **frezes** | **yazhouio** |
| monitoring-pro | frezes | yazhouio |
| notification | wanjunlei | yazhouio |
| whizard telemetry | Gentleelephant（另有 wanjunlei / frezes / junotx） | yazhouio |
| whizard telemetry ruler | Gentleelephant | N/A |
| wiztelemetry bpfconductor | yieldfly | yazhouio |
| wiztelemetry tracing | wanjunlei | yazhouio |
| Grafana | frezes | N/A |
| alloy / vector | Gentleelephant | N/A |
| loki / opensearch / tempo | wanjunlei | N/A |
| nvidia gpu operator / oauth2-proxy | frezes | N/A |

**不属于上述组件的问题**（nexus 平台/租户控制台自身的页面框架问题，如平台管理、租户、项目管理、访问策略、成员管理）沿用旧规则，按前后端判断：

- 权限相关（403 / RBAC / 无权访问 / 权限被吞成空数据）：前端 `Leioy`，后端 `frezes`
- 其他功能与渲染问题：前端 `donniean`，后端 `frezes`

## 提交与截图（技术约定）

- 「标题」→ issue 标题，正文 → issue body；标题不加 `【Bug】` 前缀，类型用 Type 字段表达（`PATCH /repos/kubesphere/project/issues/{n}` 带 `{"type":"Bug"}`）。
- 标签和 Assignees 随创建一次性带上，用 PAT 通道（内置 GitHub 连接对该仓库 404，走 `github-pat` 系列）。
- 账号密码不写进正文，只写账号名，需要时单独给研发。
- **截图由我插入，用户不用手动传，且不碰浏览器。** GitHub API 没有附件上传接口，改走用户的**公众号图床代理**（微信 `media/uploadimg`，代理 IP 已在公众号白名单），一次 API 调用拿到图床地址，直接写进正文后创建 issue：
  1. 取 token：`GET http://139.198.112.87:32069/cgi-bin/token?grant_type=client_credential&appid={appid}&secret={secret}`
  2. 传图：`POST http://139.198.112.87:32069/cgi-bin/media/uploadimg?access_token={token}`，multipart 字段名 `media`，返回 `{"url":"http://mmbiz.qpic.cn/..."}`
  3. 正文里写 `![](图床地址)`，位置在「实际结果」最后一段之后、`### 我们如何复现问题` 之前
  4. 校验：GitHub 会把外链改写成 `camo.githubusercontent.com`，用 `POST /markdown` 取渲染后的 camo 地址再 `curl` 一次，返回 `200 image/png` 即说明研发那边能正常显示
  - 上传用 curl 时图片路径必须给 Windows 形式（`cygpath -w`），Git Bash 的 `/tmp/...` 原生 curl 读不到。appid / appsecret 见用户私发，不写进文件。
  - 备用方案（图床不可用时）：已登录 GitHub 的浏览器里开正文编辑器粘贴，生成 `user-attachments` 地址；只在草稿里粘贴的地址会作废（404）。
- 图片位置固定：**「实际结果」最后一段之后**，不放在版本小节后面。
- Projects 看板走页面 `Edit Projects`，PAT 缺 project scope，不写进文件。
- 版本按问题所在层贴镜像命令输出，global 层查 `kubesphere-nexus-system`；**每次推送前实拉一次，不沿用前一天的值**。

## 共用环境信息

**控制台**

- `http://172.31.18.4:31880`：nexus global，平台管理 + 租户视图
- `http://172.31.18.7:30880`：wuhan-host 控制台（平台视图，集群列表里集群名为 `host`）

**部署架构**

| 层 / 集群 | 节点 |
|---|---|
| nexus global | 172.31.18.4 / 172.31.18.5 / 172.31.18.6 |
| wuhan-host | 172.31.18.7 / 172.31.18.8 / 172.31.18.9 |
| beijing-host | 172.31.18.10 / 172.31.18.11 / 172.31.18.13 |
| wuhan-member | 172.31.18.14 / 172.31.18.15 / 172.31.18.16 |
| beijing-member | 172.31.18.17 / 172.31.18.18 / 172.31.18.19 |

**账号**（不写入 issue 正文）

- 全局管理员：`admin / P@88w0rd`
- 租户管理员：`qs-tenant / P@88w0rd`（租户 `qs-tenant`）

**地域 / 集群命名**

- 地域：`region-wuhan`（武汉区域）、`region-beijing`
- 容器服务侧集群：`wuhan-host` / `wuhan-member`；平台侧 Cluster 对象名为 `host`

**版本**

- **每天从 global 集群实拉一次，不要沿用前一天的值。** 最近一次实测（2026-12-04）：
  - `kubesphere-nexus-system` 镜像 tag 全部为 `nightly-20261204`（apiserver / console / controller-manager / services-museum）
  - 平台 apiserver 自报 `v1.0.0-beta.0-20-g6451b70a`（buildDate 2026-12-04T01:53:51Z）
  - 平台集群 Kubernetes `v1.33.13`（global-host1/2/3，Ubuntu 22.04.1）
- 取数方式（本机没有 kubectl / SSH，走已登录的 admin token）：
  `curl -H "Authorization: Bearer $TOKEN" http://172.31.18.4:31880/apis/apps/v1/namespaces/kubesphere-nexus-system/deployments`，
  镜像取 `spec.template.spec.containers[].image`；节点版本取 `/api/v1/nodes` 的 `status.nodeInfo.kubeletVersion`

## 与 issues/ 的分工

```
执行记录/xxx-issue清单.md   ← 单轮发现池（J-xx）；待推 issue 的完整正文写在这里
        ↓ 用户 review 清单、直接改正文，说「推 J-xx」
GitHub kubesphere/project   ← 正文与状态唯一归属
        ↓
issues/index.md             ← 一行索引（#80xx / 标题 / 优先级 / 区域 / Assignee / 关联用例 J-xx）
```

- 没有中间草稿文件：确认清单和确认正文是同一次 review。
- J 清单**推完不删**，正文删掉、回填 `→ #80xx`，保证「这个缺陷哪一轮发现的」可追溯。
- `index.md` 只索引不跟状态，回归与关闭去 GitHub 看。

## 其他

- 本目录与 `issues/` 同属**非用例产物**，不受用例规约约束（可写死 URL、账号名、条数、镜像 tag），也不进 `lint_cases.py`。
- 截图放 `cases/global/执行记录/attachments/{轮次}/`，文件名用用例编号（`tc-p1-003-1.png`）。
- 执行记录写**当轮实际看到的结果**，不改用例正文；用例要改另起一次用例调整提交。
