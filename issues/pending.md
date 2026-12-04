# KubeSphere 内部 issue · 待审批

更新时间：2026-12-03 · 提交仓库：`https://github.com/kubesphere/project/issues`

本文件只放**待审批**的草稿。推送到 GitHub 后整节删除，只在 `index.md` 留一行索引（链接 + 状态），正文不复制。

## 流程

1. 新问题写进本文件，按 `## issue-N` 分节，编号接着往下排，不要复用。
2. 你 review 这里的内容，可以直接改文字，但别动 `## issue-N` 和「标题」两行，提交时靠它们切分。
3. 你说「推 issue-N」我才提交到 GitHub，只推指定编号。
4. 提交后整节从本文件删除，编号不复用。已提交的 issue 只在 `issues/index.md` 留一行索引，
   正文和状态以 GitHub 为准，本仓库不再存副本。

## 待审批总览

| 编号 | 标题 | 优先级 | 区域 | Assignees |
|---|---|---|---|---|
| issue-8 | 租户创建项目报「项目已被其他操作更新」，关掉弹窗后项目其实已创建成功 | medium | `area/nexus` | `donniean` |
| issue-9 | 租户项目管理列表的状态、地域、集群、已启用服务四列全部为空 | medium | `area/nexus` | `frezes` |
| issue-10 | 创建项目选已被占用的资源组，接口 409 说资源组冲突，前端提示「项目已被其他操作更新」 | medium | `area/nexus` | `frezes` |

## 正文格式

三个小标题固定，内容按下面三段填，不写长编号流程、不写推测性结论：

```
### 发生了什么
前置条件：<账号 / 环境状态>
操作步骤：
1. ...
2. ...

### 您期望发生什么
期望结果：<一两句>
实际结果：<看到的现象，可引用界面原文>

### 我们如何复现问题
<console URL + 一句登录账号>

### KubeSphere版本
<问题所在层服务器的镜像输出>
```

有独立 URL 的 issue，复现只给 URL；弹窗类没有独立 URL 的，补一句入口地址和走到哪一步。不写「其他信息」小节。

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

新服务按 `area/<英文短名>` 命名，颜色用 `ededed`，与现有 area/* 保持一致。

## Assignees 约定

- 一个 issue 只挂一个人：先判断前端还是后端，再决定挂谁。
- 判断依据写在该 issue 元数据的 `Assignees` 行括号里，方便核对。
- global 层：
  - 权限相关（403 / RBAC / 无权访问 / 权限被吞成空数据）：前端 `Leioy`，后端 `frezes`
  - 其他功能与渲染问题：前端 `donniean`，后端 `frezes`
- 判断顺序：先看是不是权限问题，是就按权限那组找人；不是再看是前端渲染还是后端数据。

## 提交时的技术约定

- 「标题」→ issue 标题，正文 → issue body；标题不加 `【Bug】` 前缀，类型用 Type 字段表达（`PATCH /repos/{owner}/{repo}/issues/{n}` 带 `{"type":"Bug"}`）。
- 标签和 Assignees 随创建一次性带上，用 PAT 通道（内置 GitHub 连接对该仓库 404）。
- 账号密码不写进正文，只写账号名，需要时单独给研发。
- 截图无法经 API 上传，需在页面上手动拖入；Projects 看板同理手动 Add。
- 版本按问题所在层贴镜像命令输出，global 层查 `kubesphere-nexus-system`。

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

- **每天从 global 集群实拉一次，不要沿用前一天的值**。2026-12-04 实测：
  - `kubesphere-nexus-system` 镜像 tag 全部为 `nightly-20261204`（apiserver / console / controller-manager / services-museum）
  - 平台 apiserver 自报 `v1.0.0-beta.0-20-g6451b70a`（buildDate 2026-12-04T01:53:51Z）
  - 平台集群 Kubernetes `v1.33.13`（global-host1/2/3，Ubuntu 22.04.1）
- 取数方式（本机没有 kubectl / SSH，走已登录的 admin token）：
  `curl -H "Authorization: Bearer $TOKEN" http://172.31.18.4:31880/apis/apps/v1/namespaces/kubesphere-nexus-system/deployments`，
  镜像取 `spec.template.spec.containers[].image`；节点版本取 `/api/v1/nodes` 的 `status.nodeInfo.kubeletVersion`

---

## issue-8

- **标题**：租户创建项目报「项目已被其他操作更新」，关掉弹窗后项目其实已创建成功
- **状态**：待确认
- **标签**：`kind/bug`、`priority/medium`、`area/nexus`
- **Assignees**：`donniean`（前端：409 被统一映射成「项目已被其他操作更新」，创建成功后仍把错误提示留在弹窗里）
- **截图**：有（创建项目弹窗底部红字 + 列表里 order-service 已存在）

### 发生了什么

前置条件：
租户管理员 `qs-tenant` 登录，租户下已有资源组 `rg-order-service`（订单服务），此前没有项目占用。

操作步骤：
1.进入【项目管理】，点右上角【创建】
2.名称填 `order-service`，别名「订单服务项目」，资源组选 `rg-order-service`（订单服务），项目管理员选 `qs-tenant`，点【创建】

### 您期望发生什么

期望结果：
项目创建成功后弹窗关闭并提示成功。

实际结果：
弹窗没有关闭，底部红字提示「项目已被其他操作更新，请关闭弹窗重新打开后编辑。」。不关弹窗再点一次【创建】，提示变成「已存在同名项目，请使用其他名称。」。

关掉弹窗刷新列表，`order-service` 已经创建成功。

### 我们如何复现问题

`qs-tenant` 登录后打开：
`http://172.31.18.4:31880/tenants/qs-tenant/projects?sortBy=createTime&ascending=false&page=1&limit=10`

点右上角【创建】，按上面的字段填完点【创建】。等弹窗报错后关掉，看列表里的 `order-service`。

### KubeSphere版本

Global 层（nexus，172.31.18.4）`kubesphere-nexus-system` 下镜像：

```
root@global-host1:~# kubectl -n kubesphere-nexus-system get deploy -oyaml | grep image:
          image: hub.kubesphere.com.cn/kubesphere/kubesphere-nexus-apiserver:nightly-20261204
        - image: hub.kubesphere.com.cn/kubesphere/kubesphere-nexus-console:nightly-20261204
          image: hub.kubesphere.com.cn/kubesphere/kubesphere-nexus-controller-manager:nightly-20261204
        - image: hub.kubesphere.com.cn/kubesphere/services-museum:nightly-20261204
```

---

## issue-9

- **标题**：租户项目管理列表的状态、地域、集群、已启用服务四列全部为空
- **状态**：待确认
- **标签**：`kind/bug`、`priority/medium`、`area/nexus`
- **Assignees**：`frezes`（后端：`projects` 接口返回的 Project 对象没有 `status`，也不返回地域、集群、已启用服务的聚合信息，前端拿不到东西可渲染）
- **截图**：有（项目列表 8 条记录，四列为 `-`）

### 发生了什么

前置条件：
租户管理员 `qs-tenant` 登录，租户下存在项目

操作步骤：
1.进入【租户管理】-【项目管理】-【项目列表】

### 您期望发生什么

期望结果：
【状态】【地域】【集群】【已启用服务】四列显示项目实际的状态和资源范围。

实际结果：
项目的这四列全是 `-`，只有【名称】【父项目】【创建时间】有值；

接口返回里也没有这些数据：`GET /kapis/tenant.nexus.kubesphere.io/v1alpha1/tenants/qs-tenant/projects` 的 Project 对象只有 `spec.tenantRef`、`spec.resourceNodeRef.name`、`spec.managers`、`spec.parentProject`，没有 `status` 字段。项目绑定的资源组 `rg-order-service` 上其实有 `spec.serviceResources`（`FleetProjection` `region-wuhan`、`ClusterProjection` `wuhan-member-250f39e0dc50659d`），但列表接口不返回也不做聚合。

### 我们如何复现问题

`qs-tenant` 登录后打开：
`http://172.31.18.4:31880/tenants/qs-tenant/projects?sortBy=createTime&ascending=false&page=1&limit=10`

### KubeSphere版本

Global 层（nexus，172.31.18.4）`kubesphere-nexus-system` 下镜像：

```
root@global-host1:~# kubectl -n kubesphere-nexus-system get deploy -oyaml | grep image:
          image: hub.kubesphere.com.cn/kubesphere/kubesphere-nexus-apiserver:nightly-20261204
        - image: hub.kubesphere.com.cn/kubesphere/kubesphere-nexus-console:nightly-20261204
          image: hub.kubesphere.com.cn/kubesphere/kubesphere-nexus-controller-manager:nightly-20261204
        - image: hub.kubesphere.com.cn/kubesphere/services-museum:nightly-20261204
```

---

## issue-10

- **标题**：创建项目选已被占用的资源组，接口返回 409 提示资源组冲突，前端显示「项目已被其他操作更新」
- **状态**：待确认
- **标签**：`kind/bug`、`priority/medium`、`area/nexus`
- **Assignees**：`frezes`（后端：错误原因和校验都在后端，先由后端判断是否在资源组列表里过滤掉已被占用的，再给前端结论）
- **截图**：有（创建弹窗报「项目已被其他操作更新」）

### 发生了什么

前置条件：
租户管理员 `qs-tenant` 登录，资源组 `rg-order-service`（订单服务）已经被项目 `order-service` 占用。

操作步骤：
1.进入【租户管理】-【项目管理】，点右上角【创建】
2.资源组选 `rg-order-service`，填一个不同的项目名，点【创建】

### 您期望发生什么

期望结果：
提示资源组已被占用，例如「资源组 rg-order-service 已被项目 order-service 使用」。创建弹窗的资源组下拉里最好直接不出现已被占用的资源组。

实际结果：
接口返回 409，`message` 原文是：

```
projects "order-service" and "probe-rg-conflict-1" reference the same resource node "rg-order-service"
```

（`probe-rg-conflict-1` 是探测时随便填的项目名）

页面显示的却是「项目已被其他操作更新，请关闭弹窗重新打开后编辑。」，跟真实原因对不上，用户会以为是并发冲突、重试就能成功。

### 我们如何复现问题

`qs-tenant` 登录后打开：
`http://172.31.18.4:31880/tenants/qs-tenant/projects?sortBy=createTime&ascending=false&page=1&limit=10`

点右上角【创建】，资源组选已被 `order-service` 占用的 `rg-order-service`，填别的项目名后点【创建】。

### KubeSphere版本

Global 层（nexus，172.31.18.4）`kubesphere-nexus-system` 下镜像：

```
root@global-host1:~# kubectl -n kubesphere-nexus-system get deploy -oyaml | grep image:
          image: hub.kubesphere.com.cn/kubesphere/kubesphere-nexus-apiserver:nightly-20261204
        - image: hub.kubesphere.com.cn/kubesphere/kubesphere-nexus-console:nightly-20261204
          image: hub.kubesphere.com.cn/kubesphere/kubesphere-nexus-controller-manager:nightly-20261204
        - image: hub.kubesphere.com.cn/kubesphere/services-museum:nightly-20261204
```
