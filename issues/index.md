# issue 索引

正文、状态、处理过程都在 GitHub，本表只做索引与用例关联。

提交地址：`https://github.com/kubesphere/project/issues` · 待推 issue 的正文在 `cases/global/执行记录/issue清单/{模块}.md` 的 J 条目下；`发现轮次` 指向 `执行记录/归档/{年月}/{轮次}.md`，用于消解「J 编号跨轮次重复」的歧义（J 编号只在模块内、单轮内唯一）。

| Issue | 标题 | 优先级 | 区域 | Assignee | 关联用例 | 发现轮次 |
|---|---|---|---|---|---|---|
| [#8003](https://github.com/kubesphere/project/issues/8003) | 租户管理员进入容器服务的集群后无权限，页面不提示任何错误，只显示空数据 | medium | `area/nexus` | Leioy | — | — |
| [#8004](https://github.com/kubesphere/project/issues/8004) | 创建租户时「资源范围 → 按地域」显示 0 个地域，同一弹窗「按资源」能列出 2 个地域、4 个集群 | high | `area/nexus` | frezes, XiaohuiSept | — | — |
| [#8005](https://github.com/kubesphere/project/issues/8005) | 容器服务集群概览页不显示监控数据 | medium | `area/nexus` | frezes | — | — |
| [#8006](https://github.com/kubesphere/project/issues/8006) | 普通用户进入服务目录，容器服务显示为英文 container-service | low | `area/nexus` | donniean | — | — |
| [#8007](https://github.com/kubesphere/project/issues/8007) | 租户管理员创建访问策略选择命名空间后保存失败，报 builtinroles "cluster-authenticated" not found | high | `area/nexus` | frezes | 平台管理 J-01 | 平台管理-2026-12-04 |
| [#8008](https://github.com/kubesphere/project/issues/8008) | 容器服务「已纳管集群」列表供应商显示为空，平台侧集群管理同一集群有供应商 | low | `area/container-service` | frezes | 容器服务 J-08 / `_容器服务-集群管理`、`_容器服务-概览` | 容器服务-2026-12-07 |
| [#8009](https://github.com/kubesphere/project/issues/8009) | 容器服务集群节点批量勾选后顶部没有操作项，对照环境有「编辑污点」 | low | `area/container-service` | donniean | — | — |
| [#8014](https://github.com/kubesphere/project/issues/8014) | 租户创建项目报「项目已被其他操作更新」，关掉弹窗后项目其实已创建成功 | medium | `area/nexus` | frezes | — | — |
| [#8015](https://github.com/kubesphere/project/issues/8015) | 租户项目管理列表的状态、地域、集群、已启用服务四列全部为空 | medium | `area/nexus` | frezes, XiaohuiSept | 平台管理 J-09 | 平台管理-2026-12-04 |
| [#8016](https://github.com/kubesphere/project/issues/8016) | 创建项目选已被占用的资源组，接口返回 409 提示资源组冲突 | medium | `area/nexus` | frezes | J-28（并入本条） | — |
| [#8017](https://github.com/kubesphere/project/issues/8017) | 服务管理按名称搜索只匹配资源名，列表中显示的中文名搜不到 | medium | `area/nexus` | frezes | 平台管理 J-02 | 平台管理-2026-12-04 |
| [#8018](https://github.com/kubesphere/project/issues/8018) | 容器服务详情的「资源分布」统计卡和列表都为空 | high | `area/nexus` | frezes | 平台管理 J-03 | 平台管理-2026-12-04 |
| [#8019](https://github.com/kubesphere/project/issues/8019) | 服务管理「安装状态」筛选没有「未安装」选项，未启用的服务无法按安装状态筛出 | medium | `area/nexus` | donniean | 平台管理 J-04 | 平台管理-2026-12-04 |
| [#8020](https://github.com/kubesphere/project/issues/8020) | 项目「添加用户」弹窗的创建时间列全部为空 | low | `area/nexus` | frezes | 平台管理 J-31 | 平台管理-2026-12-04 |
| [#8021](https://github.com/kubesphere/project/issues/8021) | 租户管理员创建 / 编辑平台用户被 403 阻断，弹窗内露出技术错误文案 | high | `area/nexus` | frezes | 平台管理 J-23 | 平台管理-2026-12-04 |
| [#8022](https://github.com/kubesphere/project/issues/8022) | 删除项目后项目内访问策略未被清理，孤儿策略仍留在租户访问策略列表 | high | `area/nexus` | frezes | 平台管理 J-16 | 平台管理-2026-12-04 |
| [#8023](https://github.com/kubesphere/project/issues/8023) | 项目内策略把系统派生的父集群基线当用户配置的规则：详情多出「集群」分块，列表「服务规则」显示 2 | medium | `area/nexus` | donniean | 平台管理 J-14（含 J-15） | 平台管理-2026-12-04 |
| [#8024](https://github.com/kubesphere/project/issues/8024) | 项目内策略列表行菜单写「编辑访问策略」，实际编辑的是策略规则 | low | `area/nexus` | donniean | 平台管理 J-18 | 平台管理-2026-12-04 |
| [#8025](https://github.com/kubesphere/project/issues/8025) | 父级项目单元格 hover 不出现「关联项目」浮层 | low | `area/nexus` | donniean | 平台管理 J-29 | 平台管理-2026-12-04 |
| [#8026](https://github.com/kubesphere/project/issues/8026) | 集群已装 WizTelemetry 告警，「云原生可观测」仍无告警入口 | high | `area/observability` `area/container-service` | yazhouio | 容器服务 J-08 | 容器服务-2026-12-05 |
| [#8027](https://github.com/kubesphere/project/issues/8027) | 容器服务左栏缺「定制资源定义」菜单，页面 404 | medium | `area/container-service` | donniean | 容器服务 J-09 | 容器服务-2026-12-05 |
| [#8028](https://github.com/kubesphere/project/issues/8028) | 服务列表多出「服务类型」列、服务详情缺「元数据」页签 | medium | `area/container-service` | donniean | 容器服务 J-03（J-32 / J-34 与之重复，已并入） | 容器服务-2026-12-05 |
| [#8029](https://github.com/kubesphere/project/issues/8029) | 工作负载模板列表第三列表头为「项目」而非「命名空间」 | low | `area/container-service` | donniean | 容器服务 J-06 | 容器服务-2026-12-05 |
| [#8030](https://github.com/kubesphere/project/issues/8030) | 集群侧【存储】缺「卷快照」「卷快照类」菜单，直达 404 | medium | `area/container-service` | donniean | 容器服务 J-11 | 容器服务-2026-12-05 |
| [#8031](https://github.com/kubesphere/project/issues/8031) | 集群侧缺命名空间维度的网络隔离与白名单入口 | medium | `area/container-service` | yieldfly | 容器服务 J-13 | 容器服务-2026-12-05 |
| [#8032](https://github.com/kubesphere/project/issues/8032) | 命名空间详情页缺「网络配置」页签 | medium | `area/container-service` | yieldfly | 容器服务 J-16（12-07 的 J-30 同问题） | 容器服务-2026-12-06 |
| [#8033](https://github.com/kubesphere/project/issues/8033) | 存在关联网关时，网关实现仍可被禁用 | medium | `area/container-service` | junotx | 容器服务 J-18（12-08 的 J-47 同问题，按重复并入本条） | 容器服务-2026-12-06 |
| [#8034](https://github.com/kubesphere/project/issues/8034) | 集群观察员看不到日志、审计、事件查询，直连返回「拒绝访问」 | medium | `area/observability` | Leioy | 容器服务 J-21（12-08 的 J-40 同问题，按重复并入本条） | 容器服务-2026-12-06 |
| [#8035](https://github.com/kubesphere/project/issues/8035) | 创建租户的名称校验请求 API group 写成 tenant.kubesphere.io，重名校验失效 | medium | `area/nexus` | yazhouio | 平台管理 J-01 | 平台管理-2026-12-07 |
| [#8038](https://github.com/kubesphere/project/issues/8038) | 授予命名空间权限后，集群概览全为「-」，工作负载页全部不可用 | medium | `area/container-service` | frezes | 容器服务 J-01 | 容器服务-2026-12-07 |
| [#8039](https://github.com/kubesphere/project/issues/8039) | 租户视图打开节点终端，连接失败并提示权限不足 | medium | `area/container-service` | frezes | 容器服务 J-02 | 容器服务-2026-12-07 |
| [#8040](https://github.com/kubesphere/project/issues/8040) | 租户按地域分配资源后，资源范围为空、租户管理员无可用资源 | medium | `area/nexus` | frezes | 平台管理 J-04 | 平台管理-2026-12-07 |
| [#8041](https://github.com/kubesphere/project/issues/8041) | 租户管理员列表与分配弹窗的状态显示「活跃」，与平台用户的「正常」不一致 | low | `area/nexus` | donniean | 平台管理 J-02 | 平台管理-2026-12-07 |
| [#8042](https://github.com/kubesphere/project/issues/8042) | 项目目录右栏空态说明写「查看项目资料」，用例与设计稿为「查看项目资源」 | low | `area/nexus` | donniean | 平台管理 J-03 | 平台管理-2026-12-07 |
| [#8052](https://github.com/kubesphere/project/issues/8052) | 租户管理员在仅成员身份的租户里看不到容器服务，提示却说「此服务尚未启用」 | medium | `area/iam` | Leioy | 容器服务 J-61 | 容器服务-2026-12-07 |
| [#8053](https://github.com/kubesphere/project/issues/8053) | 用户改为「租户管理员」后，租户管理各页加载失败、容器服务置灰、成员列表角色仍显示「普通用户」 | high | `area/iam` | frezes | 容器服务 J-62 | 容器服务-2026-12-07 |
| [#8058](https://github.com/kubesphere/project/issues/8058) | 切换每页显示条数后页码不回第 1 页，仍停在原数据位置 | medium | `area/container-service` | yazhouio | 容器服务 J-26 | 容器服务-2026-12-07 |
| [#8059](https://github.com/kubesphere/project/issues/8059) | 容器表单「容器端口」留空仍可提交，创建出的工作负载端口被丢弃 | medium | `area/container-service` | donniean | 容器服务 J-20 | 容器服务-2026-12-07 |
| [#8060](https://github.com/kubesphere/project/issues/8060) | 容器组 IP 池详情「命名空间」页签只显示别名，命名空间名称与描述都不显示 | medium | `area/container-service` | yazhouio | 容器服务 J-75 | 容器服务-2026-12-07 |
| [#8061](https://github.com/kubesphere/project/issues/8061) | 禁用容器组 IP 池时，迁移目标池候选只有池名与网段，缺可用地址数量 | medium | `area/container-service` | yazhouio | 容器服务 J-28 | 容器服务-2026-12-07 |
| [#8062](https://github.com/kubesphere/project/issues/8062) | 守护进程集选「删除容器组时更新」后，「滚动更新设置」空区块标题仍留在表单里 | low | `area/container-service` | donniean | 容器服务 J-17 / `_容器服务-工作负载-功能用例.md`「容器组设置无副本设置且更新策略为两项」 | 容器服务-2026-12-07 |
| [#8063](https://github.com/kubesphere/project/issues/8063) | 创建容器组 IP 池成功后，仍弹出 2 条 unknown field "spec.type" 提示 | medium | `area/container-service` | yazhouio | 容器服务 J-74 | 容器服务-2026-12-07 |
| [#8065](https://github.com/kubesphere/project/issues/8065) | 删除被应用路由引用的网关没有拦截，删掉后应用路由仍指向一个已不存在的网关 | high | `area/container-service` | junotx | 容器服务 J-50 / `_容器服务-Gateway API 网关-功能用例.md`「删除被应用路由引用的网关时被拦截」 | 容器服务-2026-12-07 |
| [#8066](https://github.com/kubesphere/project/issues/8066) | 服务没有就绪后端端点时，详情页整页「页面加载失败。」，重试无法恢复 | high | `area/container-service` | yazhouio | 容器服务 J-77 | 容器服务-2026-12-07 |
| [#8067](https://github.com/kubesphere/project/issues/8067) | Event Query 四个条件框的说明写成了「搜索容器日志」，和查的事件对不上 | low | `area/observability` | donniean | 容器服务 J-55（英文词条复核，无关联用例） | 容器服务-2026-12-07 |
| [#8068](https://github.com/kubesphere/project/issues/8068) | 自定义监控两个页签的英文名与左栏「Cluster Monitoring」重名 | low | `area/observability` | yazhouio | 容器服务 J-59（英文词条复核，无关联用例） | 容器服务-2026-12-07 |
| [#8069](https://github.com/kubesphere/project/issues/8069) | 英文态「创建时间」列名大小写不统一 | low | `area/container-service` | donniean | 容器服务 J-60（英文词条复核，无关联用例） | 容器服务-2026-12-07 |
| [#8071](https://github.com/kubesphere/project/issues/8071) | 容器水平伸缩「别名」在创建弹窗与编辑信息弹窗的校验规则不一致 | medium | `area/container-service` | donniean | 容器服务 J-79 / `_容器服务-弹性伸缩-功能用例.md`「创建弹窗展示三步向导与基本信息字段」 | 容器服务-2026-12-07 |
| [#8073](https://github.com/kubesphere/project/issues/8073) | 容器组「调度信息」的状态信息卡片单列铺满整行，与 KSE 基线两列排布不一致 | low | `area/container-service` | donniean | 容器服务 J-78（无对应用例，建议补 1 条） | 容器服务-2026-12-07 |
| [#8074](https://github.com/kubesphere/project/issues/8074) | 超出每用户 10 条 KubeConfig 配额时，失败提示直接展示后端 403 英文原文，中文界面下不可读 | low | `area/container-service` | XiaohuiSept | 容器服务 J-63（无对应用例，建议补 1 条） | 容器服务-2026-12-08 |
| [#8077](https://github.com/kubesphere/project/issues/8077) | KubeConfig 列表「已过期」状态圆点为橙色，与设计稿的灰点不符 | low | `area/container-service` | Leioy | 容器服务 J-66 | 容器服务-2026-12-08 |
| [#8078](https://github.com/kubesphere/project/issues/8078) | Server 地址不在 apiserver 证书 SANs 内时，下载的 kubeconfig 没有自动补 tls-server-name | medium | `area/container-service` | junotx | 容器服务 J-71（12-08） | 容器服务-2026-12-08 |
| [#8079](https://github.com/kubesphere/project/issues/8079) | KubeConfig 编辑信息时清空别名与描述保存无效，旧值仍在 | low | `area/container-service` | Leioy | 容器服务 J-72（同现象的 #8075 已关，以本条为准） | 容器服务-2026-12-08 |
| [#8080](https://github.com/kubesphere/project/issues/8080) | KubeConfig 名称列超长时既不显示省略号，悬浮也没有完整名称提示 | low | `area/container-service` | Leioy | 容器服务 J-68 | 容器服务-2026-12-08 |
| [#8086](https://github.com/kubesphere/project/issues/8086) | KubeConfig 详情页「不包含有效凭证」提示与下载文件实际可用相反，需移除该文案 | low | `area/container-service` | Leioy | 容器服务 J-64 | 容器服务-2026-12-08 |
| [#8081](https://github.com/kubesphere/project/issues/8081) | 服务目录把「主机管理」列为独立服务入口，点击打不开，需移除该入口 | low | `area/host-management` | Leioy | 容器服务 J-80 | 容器服务-2026-12-09 |
| [#8082](https://github.com/kubesphere/project/issues/8082) | 租户「配置资源范围」弹窗的「主机管理」页签为空，无法给租户投放主机资源 | medium | `area/host-management` | frezes | 容器服务 J-81 | 容器服务-2026-12-09 |
| [#8083](https://github.com/kubesphere/project/issues/8083) | 集群侧用户进入容器服务，左栏显示本应隐藏的主机管理与生命周期管理入口 | medium | `area/host-management` | Leioy | 容器服务 J-82 | 容器服务-2026-12-09 |
| [#8084](https://github.com/kubesphere/project/issues/8084) | 租户访问主机管理 / 生命周期管理页面，接口返回 403，页面显示「资源加载失败」 | medium | `area/host-management` | redscholar | 容器服务 J-83 | 容器服务-2026-12-09 |
| [#8089](https://github.com/kubesphere/project/issues/8089) | KubeConfig 过期后已下发的凭证不是即时失效，实测延迟约 1 分钟 | medium | `area/container-service` | junotx | 容器服务 J-84 | 容器服务-2026-12-09 |
| [#8090](https://github.com/kubesphere/project/issues/8090) | 集群观察者可下载他人（含全局管理员）的 kubeconfig，构成权限升级 | high | `area/container-service` | junotx | 容器服务 J-86 / `_容器服务-KubeConfig`「只读角色不可下载他人创建的凭证」 | 容器服务-2026-12-09 |
| [#8102](https://github.com/kubesphere/project/issues/8102) | 主机管理列表「连接状态」取值超出设计稿，没有「正常」状态 | low | `area/host-management` | Leioy | `_容器服务-主机管理` A3 | 容器服务-2026-12-10 |
| [#8103](https://github.com/kubesphere/project/issues/8103) | 主机管理列表「连接状态」列头只提供排序，无法按状态筛选 | medium | `area/host-management` | Leioy | `_容器服务-主机管理` B6 | 容器服务-2026-12-10 |
| [#8107](https://github.com/kubesphere/project/issues/8107) | 容器水平伸缩列表的「状态信息」浮层正文是黑字压在深色底上，长消息单行冲出浮层边界 | medium | `area/container-service` | donniean | 容器服务 J-96 / `_容器服务-弹性伸缩`「状态列区分正常与异常并查看状态信息」 | 容器服务-2026-12-11 |
| [#8108](https://github.com/kubesphere/project/issues/8108) | 英文界面配置字典的创建 / 删除弹窗标题把 `ConfigMap` 写成 `Configmap` | low | `area/container-service` | donniean | 容器服务 J-57 | 容器服务-2026-12-07 |
| [#8109](https://github.com/kubesphere/project/issues/8109) | 部署详情页创建容器水平伸缩时，基本信息未自动带出，向导样式与 KSE 不一致 | medium | `area/container-service` | donniean | 容器服务 J-97 / `_容器服务-弹性伸缩`「部署详情快捷入口打开当前工作负载的策略面板」 | 容器服务-2026-12-11 |
| [#8110](https://github.com/kubesphere/project/issues/8110) | 英文界面容器水平伸缩列表里「当前」值的冒号是中文全角 | low | `area/container-service` | donniean | 容器服务 J-58 | 容器服务-2026-12-07 |
| [#8111](https://github.com/kubesphere/project/issues/8111) | 项目管理员在项目内创建访问策略：服务名称显示英文，子资源类型选「命名空间」后资源树加载失败 | high | `area/nexus` | frezes | 平台管理 J-08 / `_租户-项目管理` tc-p1「配置策略规则后项目内创建策略成功」 | 平台管理-2026-12-11 |
| [#8112](https://github.com/kubesphere/project/issues/8112) | 撤销主机投放不生效：从「配置资源范围」移除主机后，租户的主机管理列表仍显示该主机 | medium | `area/host-management` | redscholar | 容器服务 J-98 / `_容器服务-主机管理`「取消投放后该主机不再出现」 | 容器服务-2026-12-11 |
| [#8113](https://github.com/kubesphere/project/issues/8113) | 项目详情页删除项目成功后，页面同时弹出「项目已删除」与 NotFound 404 错误提示 | medium | `area/nexus` | donniean | 平台管理 J-09 / `_租户-项目管理` tc-p2「详情页「操作」菜单删除项目」 | 平台管理-2026-12-12 |
| [#8114](https://github.com/kubesphere/project/issues/8114) | 租户成员管理-用户组列表与详情不显示所属项目，租户级与项目用户组混排无法区分 | medium | `area/nexus` | donniean | 平台管理 J-10 / `_租户-成员管理` tc-p1「用户组列表渲染正确」 | 平台管理-2026-12-12 |
| [#8115](https://github.com/kubesphere/project/issues/8115) | 登录态超时后在页面内切页不跳登录页，只显示「无法加载可选的地域。」 | medium | `area/nexus` | Leioy | 平台管理 J-13 / 无对应用例（建议补 1 条「登录态失效后继续操作应跳转登录页」） | 平台管理-2026-12-13 |
| [#8116](https://github.com/kubesphere/project/issues/8116) | 登录态无法续期时接口返回 500（响应体 code 为 401），通用的重新登录处理无法生效 | medium | `area/nexus` | frezes | 平台管理 J-14 / 无对应用例（与 J-13 同源：J-13 前端不跳转，本条后端状态码给错） | 平台管理-2026-12-13 |

共 73 条：high 11、medium 39、low 23。

## 维护方式

- 推一条 issue 就在表尾加一行：「关联用例」填 `执行记录/issue清单/{模块}.md` 里的 `J-xx`（带模块名前缀），「发现轮次」填 `{模块}-{YYYY-MM-DD}`（多轮加 `-rN`），没有就写 `—`。
- 用例定稿后回填：填用例文件名或 `tc-p1-xxx` 编号，用例文件里同步写 `关联缺陷：#80xx`，两头能对上。
- 本表不跟状态、不写处理过程。回归跟进和关闭情况直接去 `kubesphere/project` 看对应的 issue。
- 现在按模块拆了活清单（`执行记录/issue清单/{模块}.md`），**本表是唯一的已推总索引**，推送时只在这里追加，别在模块清单里再抄一份已推记录。

## 关联写法

用例正文里加一行：`> 关联缺陷：#8008 已纳管集群供应商列为空`，位置放文件头或该用例预期块之后均可。
