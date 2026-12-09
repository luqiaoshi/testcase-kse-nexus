# issue 索引

正文、状态、处理过程都在 GitHub，本表只做索引与用例关联。

提交地址：`https://github.com/kubesphere/project/issues` · 待推 issue 的正文在 `cases/global/执行记录/{模块}-{日期}-issue清单.md` 的 J 条目下

| Issue | 标题 | 优先级 | 区域 | Assignee | 关联用例 |
|---|---|---|---|---|---|
| [#8003](https://github.com/kubesphere/project/issues/8003) | 租户管理员进入容器服务的集群后无权限，页面不提示任何错误，只显示空数据 | medium | `area/nexus` | Leioy | — |
| [#8004](https://github.com/kubesphere/project/issues/8004) | 创建租户时「资源范围 → 按地域」显示 0 个地域，同一弹窗「按资源」能列出 2 个地域、4 个集群 | high | `area/nexus` | frezes, XiaohuiSept | — |
| [#8005](https://github.com/kubesphere/project/issues/8005) | 容器服务集群概览页不显示监控数据 | medium | `area/nexus` | frezes | — |
| [#8006](https://github.com/kubesphere/project/issues/8006) | 普通用户进入服务目录，容器服务显示为英文 container-service | low | `area/nexus` | donniean | — |
| [#8007](https://github.com/kubesphere/project/issues/8007) | 租户管理员创建访问策略选择命名空间后保存失败，报 builtinroles "cluster-authenticated" not found | high | `area/nexus` | frezes | J-01 |
| [#8008](https://github.com/kubesphere/project/issues/8008) | 容器服务「已纳管集群」列表供应商显示为空，平台侧集群管理同一集群有供应商 | low | `area/container-service` | frezes | J-08 / `_容器服务-集群管理`、`_容器服务-概览` |
| [#8009](https://github.com/kubesphere/project/issues/8009) | 容器服务集群节点批量勾选后顶部没有操作项，对照环境有「编辑污点」 | low | `area/container-service` | donniean | — |
| [#8014](https://github.com/kubesphere/project/issues/8014) | 租户创建项目报「项目已被其他操作更新」，关掉弹窗后项目其实已创建成功 | medium | `area/nexus` | frezes | — |
| [#8015](https://github.com/kubesphere/project/issues/8015) | 租户项目管理列表的状态、地域、集群、已启用服务四列全部为空 | medium | `area/nexus` | frezes, XiaohuiSept | J-09 |
| [#8016](https://github.com/kubesphere/project/issues/8016) | 创建项目选已被占用的资源组，接口返回 409 提示资源组冲突 | medium | `area/nexus` | frezes | J-28（并入本条） |
| [#8017](https://github.com/kubesphere/project/issues/8017) | 服务管理按名称搜索只匹配资源名，列表中显示的中文名搜不到 | medium | `area/nexus` | frezes | J-02 |
| [#8018](https://github.com/kubesphere/project/issues/8018) | 容器服务详情的「资源分布」统计卡和列表都为空 | high | `area/nexus` | frezes | J-03 |
| [#8019](https://github.com/kubesphere/project/issues/8019) | 服务管理「安装状态」筛选没有「未安装」选项，未启用的服务无法按安装状态筛出 | medium | `area/nexus` | donniean | J-04 |
| [#8020](https://github.com/kubesphere/project/issues/8020) | 项目「添加用户」弹窗的创建时间列全部为空 | low | `area/nexus` | frezes | J-31 |
| [#8021](https://github.com/kubesphere/project/issues/8021) | 租户管理员创建 / 编辑平台用户被 403 阻断，弹窗内露出技术错误文案 | high | `area/nexus` | frezes | J-23 |
| [#8022](https://github.com/kubesphere/project/issues/8022) | 删除项目后项目内访问策略未被清理，孤儿策略仍留在租户访问策略列表 | high | `area/nexus` | frezes | J-16 |
| [#8023](https://github.com/kubesphere/project/issues/8023) | 项目内策略把系统派生的父集群基线当用户配置的规则：详情多出「集群」分块，列表「服务规则」显示 2 | medium | `area/nexus` | donniean | J-14（含 J-15） |
| [#8024](https://github.com/kubesphere/project/issues/8024) | 项目内策略列表行菜单写「编辑访问策略」，实际编辑的是策略规则 | low | `area/nexus` | donniean | J-18 |
| [#8025](https://github.com/kubesphere/project/issues/8025) | 父级项目单元格 hover 不出现「关联项目」浮层 | low | `area/nexus` | donniean | J-29 |
| [#8026](https://github.com/kubesphere/project/issues/8026) | 集群已装 WizTelemetry 告警，「云原生可观测」仍无告警入口 | high | `area/observability` `area/container-service` | yazhouio | 容器服务 J-08 |
| [#8027](https://github.com/kubesphere/project/issues/8027) | 容器服务左栏缺「定制资源定义」菜单，页面 404 | medium | `area/container-service` | donniean | 容器服务 J-09 |
| [#8028](https://github.com/kubesphere/project/issues/8028) | 服务列表多出「服务类型」列、服务详情缺「元数据」页签 | medium | `area/container-service` | donniean | 容器服务 J-03（2026-12-08 复核：J-32 与之重复，已撤销不重提） |
| [#8029](https://github.com/kubesphere/project/issues/8029) | 工作负载模板列表第三列表头为「项目」而非「命名空间」 | low | `area/container-service` | donniean | 容器服务 J-06 |
| [#8030](https://github.com/kubesphere/project/issues/8030) | 集群侧【存储】缺「卷快照」「卷快照类」菜单，直达 404 | medium | `area/container-service` | donniean | 容器服务 J-11 |
| [#8031](https://github.com/kubesphere/project/issues/8031) | 集群侧缺命名空间维度的网络隔离与白名单入口 | medium | `area/container-service` | yieldfly | 容器服务 J-13 |
| [#8032](https://github.com/kubesphere/project/issues/8032) | 命名空间详情页缺「网络配置」页签 | medium | `area/container-service` | yieldfly | 容器服务 J-30 |
| [#8033](https://github.com/kubesphere/project/issues/8033) | 存在关联网关时，网关实现仍可被禁用 | medium | `area/container-service` | junotx | 容器服务 J-18（12-08 的 J-47 同问题，按重复并入本条） |
| [#8034](https://github.com/kubesphere/project/issues/8034) | 集群观察员看不到日志、审计、事件查询，直连返回「拒绝访问」 | medium | `area/observability` | Leioy | 容器服务 J-21（12-08 的 J-40 同问题，按重复并入本条） |
| [#8035](https://github.com/kubesphere/project/issues/8035) | 创建租户的名称校验请求 API group 写成 tenant.kubesphere.io，重名校验失效 | medium | `area/nexus` | yazhouio | 平台管理 J-01 |
| [#8038](https://github.com/kubesphere/project/issues/8038) | 授予命名空间权限后，集群概览全为「-」，工作负载页全部不可用 | medium | `area/container-service` | frezes | 容器服务 J-01 |
| [#8039](https://github.com/kubesphere/project/issues/8039) | 租户视图打开节点终端，连接失败并提示权限不足 | medium | `area/container-service` | frezes | 容器服务 J-02 |
| [#8040](https://github.com/kubesphere/project/issues/8040) | 租户按地域分配资源后，资源范围为空、租户管理员无可用资源 | medium | `area/nexus` | frezes | 平台管理 J-04 |
| [#8041](https://github.com/kubesphere/project/issues/8041) | 租户管理员列表与分配弹窗的状态显示「活跃」，与平台用户的「正常」不一致 | low | `area/nexus` | donniean | 平台管理 J-02 |
| [#8042](https://github.com/kubesphere/project/issues/8042) | 项目目录右栏空态说明写「查看项目资料」，用例与设计稿为「查看项目资源」 | low | `area/nexus` | donniean | 平台管理 J-03 |
| [#8052](https://github.com/kubesphere/project/issues/8052) | 租户管理员在仅成员身份的租户里看不到容器服务，提示却说「此服务尚未启用」 | medium | `area/iam` | Leioy | 容器服务 J-61 |
| [#8053](https://github.com/kubesphere/project/issues/8053) | 用户改为「租户管理员」后，租户管理各页加载失败、容器服务置灰、成员列表角色仍显示「普通用户」 | high | `area/iam` | frezes | 容器服务 J-62 |
| [#8058](https://github.com/kubesphere/project/issues/8058) | 切换每页显示条数后页码不回第 1 页，仍停在原数据位置 | medium | `area/container-service` | yazhouio | 容器服务 J-26 |
| [#8059](https://github.com/kubesphere/project/issues/8059) | 容器表单「容器端口」留空仍可提交，创建出的工作负载端口被丢弃 | medium | `area/container-service` | donniean | 容器服务 J-20 |
| [#8060](https://github.com/kubesphere/project/issues/8060) | 容器组 IP 池详情「命名空间」页签只显示别名，命名空间名称与描述都不显示 | medium | `area/container-service` | yazhouio | 容器服务 J-75 |
| [#8061](https://github.com/kubesphere/project/issues/8061) | 禁用容器组 IP 池时，迁移目标池候选只有池名与网段，缺可用地址数量 | medium | `area/container-service` | yazhouio | 容器服务 J-28 |
| [#8062](https://github.com/kubesphere/project/issues/8062) | 守护进程集选「删除容器组时更新」后，「滚动更新设置」空区块标题仍留在表单里 | low | `area/container-service` | donniean | `_容器服务-工作负载-功能用例.md`「容器组设置无副本设置且更新策略为两项」 |
| [#8063](https://github.com/kubesphere/project/issues/8063) | 创建容器组 IP 池成功后，仍弹出 2 条 unknown field "spec.type" 提示 | medium | `area/container-service` | yazhouio | 容器服务 J-74 |
| [#8065](https://github.com/kubesphere/project/issues/8065) | 删除被应用路由引用的网关没有拦截，删掉后应用路由仍指向一个已不存在的网关 | high | `area/container-service` | junotx | `_容器服务-Gateway API 网关-功能用例.md`「删除被应用路由引用的网关时被拦截」 |
| [#8066](https://github.com/kubesphere/project/issues/8066) | 服务没有就绪后端端点时，详情页整页「页面加载失败。」，重试无法恢复 | high | `area/container-service` | yazhouio | 容器服务 J-77 |
| [#8067](https://github.com/kubesphere/project/issues/8067) | Event Query 四个条件框的说明写成了「搜索容器日志」，和查的事件对不上 | low | `area/observability` | donniean | 英文词条复核（无关联用例） |
| [#8068](https://github.com/kubesphere/project/issues/8068) | 自定义监控两个页签的英文名与左栏「Cluster Monitoring」重名 | low | `area/observability` | yazhouio | 英文词条复核（无关联用例） |
| [#8069](https://github.com/kubesphere/project/issues/8069) | 英文态「创建时间」列名大小写不统一 | low | `area/container-service` | donniean | 英文词条复核（无关联用例） |
| [#8071](https://github.com/kubesphere/project/issues/8071) | 容器水平伸缩「别名」在创建弹窗与编辑信息弹窗的校验规则不一致 | medium | `area/container-service` | donniean | `_容器服务-弹性伸缩-功能用例.md`「创建弹窗展示三步向导与基本信息字段」 |
| [#8073](https://github.com/kubesphere/project/issues/8073) | 容器组「调度信息」的状态信息卡片单列铺满整行，与 KSE 基线两列排布不一致 | low | `area/container-service` | donniean | 容器服务 J-78（无对应用例，建议补 1 条） |

共 48 条：high 9、medium 26、low 13。

## 维护方式

- 推一条 issue 就在表尾加一行，「关联用例」填 `issue清单.md` 里的 `J-xx`，没有就写 `—`。
- 用例定稿后回填：填用例文件名或 `tc-p1-xxx` 编号，用例文件里同步写 `关联缺陷：#80xx`，两头能对上。
- 本表不跟状态、不写处理过程。回归跟进和关闭情况直接去 `kubesphere/project` 看对应的 issue。

## 关联写法

用例正文里加一行：`> 关联缺陷：#8008 已纳管集群供应商列为空`，位置放文件头或该用例预期块之后均可。
