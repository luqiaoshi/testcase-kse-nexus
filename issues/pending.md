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

（暂无待审批 issue，下一个编号从 issue-8 开始。）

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

- 控制台显示 KubeSphere `v4.5.0-nenux-20261202`、Kubernetes `v1.28.15`（镜像实际是 `latest` tag，见各 issue 的版本小节）
