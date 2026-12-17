# 用例执行记录

本目录是**用例执行的唯一记录位置**。分三层，顶层不再随轮次增长：

| 位置 | 放什么 | 何时动 |
|---|---|---|
| `issue清单/{模块}.md` | **当前待核对**条目：待推 / 待裁决 / 待环境补齐（含四段式正文）+ 已裁决不推短记 | 每轮追加，推完删正文 |
| `归档/{YYYY-MM}/` | 当轮执行记录全文 + 历史 issue 清单快照，**只读** | 跑完一轮整批移入 |
| `attachments/{轮次}/` | 截图（**不入 git**，仅本地产物） | 随记录 |

> `attachments/` 已在 `.gitignore` 中排除，**只留在本机**，用途单一：提 issue 时把图上传到 GitHub（`user-attachments` 地址）附进正文。图谱不进仓库，避免仓库体积随轮次线性膨胀；也不承担历史审计职能，故不做版本跟踪。

已推 issue 不在本目录留副本，统一去 `../issues/index.md`（唯一的已推索引，带发现轮次）。

## 为什么按模块分清单（并发安全）

- 一个模块一个活清单：`容器服务` / `平台管理` / `CICD` / `镜像服务` / `巡检服务` / `可观测性` / `接口`。
- **跨模块并行（两个会话各跑一个模块）→ 各改各的文件，零冲突**；同一模块并行仍要串行（共用同一批样本与账号，本来就串行）。
- 旧方案按「模块 × 轮次」一个文件（`{模块}-{日期}-rN`）：轮次天然无限增长，文件越攒越多，待推条目还散在十几个文件里，review 一次要翻 N 个文件。改按「状态」分——待推永远只在模块清单里一处，已推永远只在 index 里一处。

## 命名

| 产物 | 命名 |
|---|---|
| 活清单 | `issue清单/{模块}.md`（固定 7 个文件，不随轮次增加） |
| 执行记录（归档后） | `归档/{YYYY-MM}/{模块}-{YYYY-MM-DD}[-rN]-执行记录.md` |
| 历史 issue 清单（归档后） | `归档/{YYYY-MM}/{模块}-{YYYY-MM-DD}-issue清单.md` |

模块用中文短名，与用例目录一致：`平台管理` / `容器服务` / `CICD` / `镜像服务` / `巡检服务` / `可观测性` / `接口`。

示例：本轮的待推条目写在 `issue清单/容器服务.md`；跑完把 `容器服务-2026-12-10-执行记录.md` 移进 `归档/2026-12/`。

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

## issue 清单（`issue清单/{模块}.md`）

- **一个模块一个文件**，只放三类活口：`待推`（正文已就绪）/ `待裁决`（等口径）/ `待环境补齐`（环境依赖，不入 issue）。
- 临时编号 `J-xx`，**模块内单调递增、跨轮次不复位**：下一轮从上一轮最大号 +1 继续，**不再从 `J-01` 重新起号**；文件头的「下一个可用编号」行记录当前值，分配一条就更新。引用一律带模块名和轮次，如「容器服务 J-57（12-07）」「平台管理 J-01（12-07）」。编号一旦分配不复用、不重排。
  - 变更原因（2026-12-11）：旧规则「每轮从 J-01 起」＋活清单跨轮累积＋index 长期保留旧号，导致同模块撞号（12-08 的 J-71 与 12-10 的 J-71、12-10 的 J-87/J-88 被指标规则组复用）。存量编号**不改**（历史执行记录 / 待执行清单里全是旧引用），消歧靠「模块 + 轮次」。
- 每条字段：编号 / 类型 / 严重度 / 关联用例 / 标签 / Assignee / 发现轮次 / 状态；正文四段式见下。
- **要提 issue 的条目，四段式正文直接写在条目下**，不另存草稿——review 清单时一次改到位。
- **已裁决不推**（`用例过期` / `环境限制` / 判为口径问题）在本文件「已裁决不推」表里留一行（轮次 + 编号 + 事项 + 裁决日期），防止下轮重复提，不写正文。
- **推送后删正文**：从模块清单里整条移除，在 `../issues/index.md` 表尾加一行（含 `发现轮次`）。模块清单越用越短，不会越滚越长。
- 先本地记档，用户核对后才推 GitHub，不自动提交。

## issue 正文格式（写在 J 条目下，**必须照抄**）

**硬性要求**：待推的 J 条目一律用下面的结构与文字，`###` 三级标题、`前置条件 / 操作步骤 / 期望结果 / 实际结果` 四个行内标注一个都不能省；**禁止**用加粗小标题（`**发生了什么**`）代替，也禁止把版本写成一句「镜像 nightly-xxxx」。基准样板是 J-31（2026-12-05 用户确认）。

````md
## J-xx <一句话标题>

- **类型 / 严重度**：缺陷 / P1|P2|P3
- **关联用例**：`_模块-用例集` N 条（用例名，失败原因）
- **标签**：`kind/bug` `area/<服务>` `priority/low|medium|high`
- **Assignee**：`<人>`（按问题所属组件取维护人，括号写「xx 组件后端/前端主责」）
- **附件**：本地 `attachments/<轮次>/<文件名>.png`（不入库；推送前先上传 GitHub 换 `user-attachments` 地址）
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

![](<推送时换成 GitHub user-attachments 地址>)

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
| 主机管理 | `area/host-management` |
| 持续集成与持续交付 | `area/cicd` |
| 镜像仓库 | `area/registry` |

新服务按 `area/<英文短名>` 命名，颜色用 `ededed`，与现有 `area/*` 保持一致。

## Assignees 约定

**按组件维护人分配**，两个数据源，先看第一个：

1. **cwiki《KubeSphere Nexus 进度跟踪》**（`https://cwiki.yunify.com/pages/viewpage.action?pageId=276711227`，2026-12-08 读，v102）—— nexus 4.5.0 各任务的**前后端实际开发人**。nexus 自身页面的缺陷（缺菜单 / 缺字段 / 新功能交互 / 文案）一律按这张表取人，它比组件维护人表准。
2. **企微文档《KSE云原生部研发中心 模块维护者安排》**（`doc.weixin.qq.com/sheet/e3_AZUAKwZjAGA18yWq1WzQuOaNjd2Zi`，2026-12-06 读，两个子表「LuBan及周边」「可观测性」）—— 第三方组件自身的缺陷（CRD 校验、镜像构建、控制器行为、准入拦截）按组件维护人取「维护者 1（主要负责人）」。

两者冲突时：**「页面没做出来 / 做错了」走 cwiki，「组件本身行为不对」走组件维护人表**。nexus 4.5.0 分工（2026-12-08 版）：

| 任务 | 模块 | 后端 | 前端 |
|---|---|---|---|
| 1-1 / 1-3 | 三层架构：租户、项目、用户、权限、服务目录、服务管理 | `frezes` 张军豪 | `donniean` 安冬奕 / `yazhouio` 胡亚洲 / `Leioy` 严琰 |
| 4-1 | 容器服务（新架构适配；不含主机管理、巡检、KubeConfig） | `frezes` 张军豪 | `yazhouio` 胡亚洲 / `donniean` 安冬奕 |
| **1-2 / 1-4** | **KubeConfig（普通用户 kubeconfig 管理）** | **`junotx` 向军涛** | **`weijinjun` 尉进军 / `Leioy` 严琰** |
| 2-2 | CI/CD | `Gentleelephant` 张鹏 | 涂路平 / 李坤 |
| 3-2 | 制品仓库（镜像服务） | `redscholar` 刘健 | 杨家磊 / `weijinjun` 尉进军 |
| 3-4 | 主机管理 | `redscholar` 刘健 | `Leioy` 严琰 |
| 4-2 | 可观测性：监控 / 日志 / 告警（告警按类型分后端，见下） | `junotx` 向军涛（指标告警）/ `Gentleelephant` 张鹏（事件告警） | `yazhouio` 胡亚洲 / `donniean` 安冬奕 |
| 4-3 | 集群巡检 | `stoneshi-yunify` 石永红 | `yazhouio` 胡亚洲 |
| 5-2 | 平台审计 | `Gentleelephant` 张鹏 | 待定（前端未排人） |
| 6-1 | 平台公告与站内信 | `wanjunlei` 雷万钧 | 待定（前端未排人） |
| 7-1 | 文档中心 | `stoneshi-yunify` 石永红 | 文档：`wayne17521` 孔玮 |

分工表里的**设计**负责人是产品王晓辉 `XiaohuiSept`，只在这条 issue 需要产品拍板「要不要改 / 文案怎么定」时挂他。

KubeConfig 的实际取人（2026-12-09 用户确认）：**后端一律 `junotx` 向军涛**，前端尉进军 `weijinjun` / 严琰 `Leioy`；本轮 KubeConfig 前端三条（#8077 / #8079 / #8080）按用户指定挂 **`Leioy`**。CI/CD 的涂路平 / 李坤、制品仓库的杨家磊，handle 待确认，用到时先问用户。**向军涛本人 2026-12-09 已把 #8078 从 `frezes` 改挂到自己名下**，与这条口径一致。

- 一个 issue 只挂一个人：先判断是前端问题还是后端问题，再取对应列的主责人；前端列为 `N/A` 表示该组件无专职前端，前后端问题都挂后端主责。
- **弹性伸缩（容器水平伸缩 / HPA，2026-12-14 用户确认）**：`ks-autoscaling` = 后端 `frezes` / 前端 `yazhouio`。界面、菜单可见性、路由权限判定、弹窗与表格渲染 → `yazhouio`；控制器 / 后端接口 / 数据计算 → `frezes`。**autoscaling 有专职前端，不要套「容器服务通用前端 `donniean`」**（#8144 即按此由 `junotx` 改挂 `yazhouio`）。
- **告警类 issue 按告警类型区分后端（2026-12-15 用户确认）**：**指标告警**（指标告警列表、指标规则组、监控告警数据查询）后端挂 `junotx` 向军涛；**事件告警**（事件告警、事件规则组、集群事件 / 审计告警）后端挂 `Gentleelephant` 张鹏；前端仍取 `yazhouio`。不要再把事件告警挂给 `junotx`（#8153 已按此由 `junotx` 改挂 `Gentleelephant`）。
- **主机管理与生命周期管理前端都是严琰 `Leioy`（2026-12-16 用户确认）**：生命周期管理（自建集群创建 / 扩容 / 缩容的列表、详情、菜单、弹窗、表格渲染）前端挂 `Leioy`，不要套容器服务通用前端 `yazhouio`；主机管理同挂 `Leioy`。已按此把生命周期四条 `yazhouio` 改挂 `Leioy`：#8132、#8168、#8169、#8170；待推 J-116 / J-118 同步改 `Leioy`。
- **前后端都有专职时按缺陷位置分（2026-12-14 用户确认）**：界面交互 / 渲染 / 列头菜单 / 文案布局挂前端主责，接口 / 权限门禁 / 数据计算挂后端主责，不再默认「先挂后端、判纯前端再转」。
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
| 孔玮 | `wayne17521` | 王晓辉（产品） | `XiaohuiSept` |
| 尉进军 | `weijinjun` | | |

cwiki 分工表里 handle **尚未确认**的人：**涂路平**、**李坤**、**杨家磊**（CI/CD 与制品仓库前端）。这几位先不指派，遇到相关 issue 时向用户问账号，别猜。尉进军 = `weijinjun`，2026-12-09 用户确认。

2026-12-06 用户口径补充：

- `谢洋` 已离职，DevOps 后端归 **张鹏 `Gentleelephant`**（主责），石永红 `stoneshi-yunify` 辅助。
- dmp 不再维护，相关 issue 不分配 assignee、不跟进。

2026-12-09 用户口径补充：**产品 王晓辉 `XiaohuiSept`**——需要产品判定「这条要不要处理 / 文案怎么定」的 issue 指派给他，不按上面的组件维护人规则取人（例：J-63 → [#8074](https://github.com/kubesphere/project/issues/8074)）。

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
- **截图由我插入，用户不用手动传，且不碰浏览器。** GitHub API 没有附件上传接口（`github.com/user-attachments/assets/{uuid}` 只能由网页编辑器生成，API 造不出来），所以走**青云对象存储**：`tools/oss_upload.py` 上传 → 拿公网地址写进正文 → 建 issue。
  1. 上传：`py tools/oss_upload.py --put <本地图片> --key github-issue/{YYYY-MM}/{J-xx}/{文件名}.png`（不传 `--key` 时默认 `github-issue/{YYYY-MM}/{文件名}`）
  2. 脚本自带校验：传完匿名 `HEAD` 一次公网地址，必须是 `200 image/png`；同时按原图宽高输出 `<img width height>` 片段
  3. 正文里写 `<img width="N" height="N" alt="image" src="公网地址" />`（或 `![](地址)` 亦可），位置在「实际结果」最后一段之后、`### 我们如何复现问题` 之前；超长截图用 `--max-width 800` 限宽
  4. 端到端已验（2026-12-12）：上传 → 公网 `200` → GitHub `POST /markdown` 渲染出 `camo.githubusercontent.com` 地址 → `curl` 该地址 `200 image/png` 且 MD5 与原图一致
  - **为什么用这个解释器**：本机 `python` 是 3.13（有 Pillow、**无 boto3 且装不上**），`py` 是 3.9（**有 boto3**）。脚本已去掉 Pillow 依赖（纯 Python 读 PNG/JPEG/GIF 宽高），**统一用 `py` 跑**。
  - **凭据**：`.probe/.oss_creds.json`（`.probe/` 已 gitignore，**不入库、不写进 issue 正文**）。青云 `zone=pek3b`、`endpoint=https://s3.pek3b.qingstor.com`、`bucket=kse-test`、前缀 `github-issue`。**桶允许匿名只读**（object 有 `public-read`），这是 GitHub 能抓图的必要条件。
  - **图存哪里**：图片本体在青云 `kse-test/github-issue/` 下，公网地址形如 `https://s3.pek3b.qingstor.com/kse-test/github-issue/2026-12/xxx.png`；不再依赖公众号主体（**公众号注销也不影响**）。本地原图仅留 `attachments/{轮次}/`（不入库，推完可删）。
  - **青云注意点**：桶名不允许 `/`，`kse-test/github-issue` 是「桶 `kse-test` + 前缀 `github-issue/`」；S3 兼容接口**不支持自定义域名**，公网读只能走 `s3.<zone>.qingstor.com/<bucket>/<key>`（path style）。单对象上限 50TB，无 1MB 限制。
  - **旧链路（降级备用）**：公众号图床 `139.198.112.87:32069` + `media/uploadimg`，凭据在 `.probe/.mm_creds.json`；仅当对象存储不可用时回退，单图限 1MB、仅 jpg/png。
  - 兜底方案（两者都不可用时）：已登录 GitHub 的浏览器里开正文编辑器粘贴图片，生成 `user-attachments` 地址；只在草稿里粘贴、未提交创建 issue 的地址会作废（404）。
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
执行记录/issue清单/{模块}.md  ← 待推池（J-xx + 四段式正文），只放活口，一模块一文件
        ↓ 用户 review 清单、直接改正文，说「推 J-xx」
GitHub kubesphere/project     ← 正文与状态唯一归属
        ↓
issues/index.md               ← 已推唯一索引（#80xx + 发现轮次，一行一条）
```

- 没有中间草稿文件：确认清单和确认正文是同一次 review。
- **推完从模块清单整条移除**，不再「原地留一行 #80xx」——已推全在 `issues/index.md`，「这个缺陷哪一轮发现的」由该表的 `发现轮次` 列承接（它同时消解 J 编号跨轮重复的歧义）。
- 模块清单越用越薄；只有 `待推 / 待裁决 / 待环境补齐` 会留在里面。
- `index.md` 只索引不跟状态，回归与关闭去 GitHub 看。
- 并发：多个会话并行时，各自只改自己模块的清单；`index.md` 是唯一共用文件，推送时追加一行即可，属低频动作，相邻行冲突手工保留两侧。

## 归档（`归档/{YYYY-MM}/`）

- 一轮跑完，把 `{模块}-{日期}[-rN]-执行记录.md` 和历史 `-issue清单.md` 整批移进当月目录，**不再回改**。
- 归档内的图片相对路径仍是 `attachments/...`，从归档目录回看需写成 `../../attachments/...`，属正常。**附件不入库，GitHub 上渲染会断图**，这是预期行为——归档 md 只作本地阅读与知识留存，回溯证据去 GitHub issue 正文。
- 归档文件名保留原始轮次命名，不改名，避免历史引用断链。
- 跨月各开一个目录（`归档/2026-12/`、`归档/2027-01/`…），按月翻，不滚动。

## 其他

- 本目录与 `issues/` 同属**非用例产物**，不受用例规约约束（可写死 URL、账号名、条数、镜像 tag），也不进 `lint_cases.py`。
- 截图放 `cases/global/执行记录/attachments/{轮次}/`，文件名用用例编号（`tc-p1-003-1.png`）。**该目录不入 git**（`.gitignore` 已排除），只在本机留存到 issue 推完即可删。
- 执行记录写**当轮实际看到的结果**，不改用例正文；用例要改另起一次用例调整提交。
- 新增模块时只建 `issue清单/{模块}.md` 一个空壳（照现有模板三节：待推 / 环境缺口 / 已裁决不推），不预建归档目录，等首轮跑完再建 `归档/{YYYY-MM}/`。
