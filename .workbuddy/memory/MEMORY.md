# KubeSphere nexus 测试用例 · 长期约定

> 产物：`cases/global/功能用例/*/_*.md`、`接口用例/_*.md`、`执行环境参数.md`。逐日实测/模块细节见 `memory/YYYY-MM-DD.md`，取值看 `执行环境参数.md`。

## 命名与规范
- 功能一菜单一文件；H2 `{主模块} · {子模块}`；H3 `tc-p{0-3}-{类型}：标题`；步骤与预期 1:1；不写死环境值（用 `{占位符}`）；文案不逐字断言；每文件 1 条英文切换 P3。
- 等级 P0 跨模块阻断（现 0）/ P1 主流程 / P2 分支结构 / P3 参数文案。
- 术语：租户 / 命名空间（路由 `/projects`）/ 地域管理（禁「集群组」）/ 平台 nexus。
- 权威 `repo/testcase-guide/1.0.0/`；校验 `lint_cases.py`（0 错 0 警）→ `gen_xmind.py --verify`（≤500 条/次，禁 `--dir`）。
- 命名 `qa-*`（禁 test-/tmp-/demo-）；初始化数据只读；创建入口一律弹窗、无 `/create` 路由。
- **用户清理（#8070，12-18 落用例）**：`_全局管理员-访问控制-功能用例.md` 新增模块 2「用户清理」16 条（32→48）；提醒条与「清理用户」只在平台用户列表，租户空间-成员管理无入口；阈值不写死 180（取 `{清理阈值天数}`，环境基线 10 天）；单个/批量删除复用「删除用户 / 删除多个用户」输入名称确认（批量须输入完整名单，按「, 」连接）；0→1、3651→3650 越界收敛与提示文案已在用例里挂待确认；`platformconfigs/user-cleanup` 配置 12-18 已还原 10 天，当前候选 6 人。
- 体量：容器服务 18 文件 1112 条；平台管理 340 / CICD 616 / 镜像 659 / 巡检 371 / 可观测 169 / 接口 161 / 主机 172。

## 角色与入口
- 角色 cluster-admin / cluster-viewer / admin / operator / viewer（admin≡operator）；容器路径必带 tenants 段；左侧菜单不随权限裁剪（存储类例外）；权限看内容区。
- ns 角色账号 `qs-k8sadmin`；资源组路由 `/tenants/{t}/resource-nodes`；多租户账号 `qa-pm-none-multi`（qa-pm-none 仅 1 租户勿加）。
- 容器服务基准 KSE v4.3.0；CICD/镜像/巡检无 KSE 基线。

## 协作与提交
- issue 回归验证（`kind/need-to-verify`）走 `issue-verify` skill（repo `kubesphere-test-skills/issue-verify/1.0.0`，本地 `~/.workbuddy/skills/kubesphere-issue-verify`）：固定拉 `project:kubesphere/83` + `author:luqiaoshi` + open；范围支持前 N 条 / 全部 / 更新日期 xx 之前 / 指定编号；**评论形态（12-17 用户定）**：通过写 `issue fixed in` + 当天实拉的 `kubectl -n kubesphere-nexus-system get deploy -oyaml | grep image:` 版本代码块 + 真实截图（不动标签，用户核对后自己关）；未通过写 `issue依旧存在，未完成修复。` + `验证版本：` + 同一版本块 + 截图，**然后**移除 `kind/need-to-verify`、打上 `kind/reopen-bug`（`relabel_reopen_bug.py`，先评论后换标、先加后删、回读）；未部署 / 环境不具备判「暂无法验证」（旧结构化评论，不动标签）；评论带 `issue-verify:v1` 标记去重；不关 issue。
- 默认不提交，用户说「提交 / 开 PR」才动 git；PR 只建不合，`dev/{账号}` → base `test/nexus-20261210`，squash；main 由 owner merge 收；三条线都不直推。
- 提交信息中文单行 `类型: 描述`。缺陷只进 issue 清单与 index，不写进用例正文；只有用例过期才改；不改 `repo/`、不改冻结文档。
- 共享文件当轮提交；issue 四段式正文直接写进 J 条目，review 后「推 J-xx」直推，推后移出模块清单并回填 `issues/index.md`。
- 指派人（12-16 用户确认）：主机管理 + 生命周期管理前端均为严琰 `Leioy`，生命周期界面/弹窗/表格问题不要挂 `yazhouio`；仓库有效区域标签是 `area/container-service`（`area/cluster-lifecycle` 不存在）。

## 环境与 API
- nexus `http://172.31.18.4:31880`；租户 `qs-tenant`；账号 `qs-*` / `admin` 密码 `P@88w0rd`；全局管理员仅内置 `admin`；地域 wuhan/beijing/shanghai；KSE 对照 `.7:30880`(wuhan) / `.10:30880`(beijing) / `.4:30880`(global) / `139.198.112.87:20885`。
- 普通账号 Bearer token 调 kapis 一律 403（权限走浏览器会话）；token `POST /oauth/token`（client_id/secret=kubesphere）；取证必须 `KSE_PROFILE=D:/tmp/<新目录>`（防 profile 跳 172.31.19.18）。
- 取证 `tools/kse_probe/case_runner.mjs`（JSON 动作，`--user`，同账号排队；截图坐标 ≠ viewport，先 getBoundingClientRect）；GitHub 私有库走 `mcp__github-pat__*`。
- 主机认证（12-15）：M1–M3 纯密码 `ubuntu/Qcloud@123`，M4 双通，M5–M11 私钥；平台检查走 connector 认证；不预装 kk 依赖，由建集群流程自动装。
- 12-16 累计：主机管理 95=通过70/失败23/阻塞1/未执行1；生命周期 65=通过17/失败16/阻塞2/未执行30。投放走原生 PATCH 注解 `granted-tenants`；`qa-cli-b` 2 节点 Ready；J-116~J-130、J-132 见 issue 清单。

## 跨模块结论（硬规则）
- 裁决顺序：11-23 会议 > 设计稿 > 约定 > 需求 > 实机 > KSE；用户裁决优先。
- 名称列「别名（名称）」+描述；分页 10/20/50/100；深色操作条必须点 ✓；枚举筛选无重置；批量按钮按所选状态动态出现。
- 项目内行菜单移除/删除无危险色（J-31 裁决）；项目管理员仅详情页分配（J-27）；租户项目列表四列（J-28）；用户组授权不生效=J-107。
- KubeConfig 创建者列权限（J-86）；权限变更同步：ns admin→viewer 旧凭证 2s 内改只读、集群管理员移出集群旧凭证 403；**状态列口径（12-16 用户裁决定稿）：只反映签发生命周期、不随授权变更联动，凭证失效后对象仍显示「正常」，不加失效态/提示**；事件告警恒 0 为环境缺口 J-91；事件规则组恒空 J-92；J-93 英文切换已撤。**删除用户（12-17 实测，J-136 → 已推 #8177「nexus 删除用户后未同步清理 KSE 侧用户与 kubeconfig Secret」，`frezes`）：凭证 0s 即 403、账号/策略/CRB 清；但对象与代理 SA/Secret 不清理，同名重建+同授权后旧凭证复活 200；用户排查根因=删用户未同步 KSE（wuhan-host 仍 Active、`kubeconfig-<user>` Secret 残留）**。
- **告警页签口径（12-17 用户裁决，异于 KSE）**：nexus 四页无「告警范围」下拉，改页面顶部两页签——指标告警/事件告警为「集群告警 / 命名空间告警」（菜单页名不是页签），集群页签工具栏右侧仅静态文字「告警范围 集群」，命名空间页签工具栏【命名空间】选择器默认「全部」（含全部+命名空间选项）；规则组页为「集群规则组 / 命名空间规则组」页签，命名空间页签选择具体命名空间过滤，向导内告警范围/命名空间灰底禁用。**J-71 已 12-17 用户裁决收口（用例过期、不推）**：B 类全部按 nexus 实测改写——指标告警 9 列 / 事件告警 8 列 / 两个规则组 5 列（均无告警范围/范围列），列设置 8/7/4/3 项（事件规则组「类型」不可关）；两个规则组向导都有「编辑 YAML」开关（指标规则组骨架 `alerting.kubesphere.io/v2beta1 / ClusterRuleGroup`）；指标告警空态「未发现指标告警」+「当前集群中没有发现指标告警。」+ 页码 1/1；编辑 YAML 底部「取消 / 保存」；指标规则组删除弹窗「删除规则组」；规则状态筛选顺序 已触发/验证中/未触发/已禁用、名称排序无「清除排序」；规则状态为四枚数字计数徽章 + 悬浮四项汇总；自定义规则「告警级别」可编辑下拉；**消息列两行是概要/详情正文本身，无平台预置前缀（前缀来自数据），多语种按当前控制台语言显示**。内置事件规则组来源显示「自定义」缺「重置」→ 拆条 J-137 已推 #8180（12-17，挂 Gentleelephant；重复的 #8182 已改写为 J-120）；消息列表行尾 `⋮`（第 3 点）暂不推。
- 工作负载统一「容器组」(J-106)；调度已保存分散/集中回显成自定义=J-112；节点调度无节点组页签=nodegroup 扩展提供、nexus 不含（J-115 已撤）。
- **应用路由依赖 gateway 扩展（12-17 用户口径）**：nexus 侧未迁移 gateway 相关功能，第一版可能整体隐藏应用路由入口；因此 J-113「编辑注解新增键值保存后值丢失」**暂不推、挂起**（等 gateway 迁移/入口确认后复测再定）；J-114 规则卡片端口 `undefined` 已推 #8178（挂产品 `XiaohuiSept` 决策）。
- 主机：投放即生效（地域×投放）；已入集群不得移出投放；租户接口 POST hosts 仍 201=J-99；向导检查不落 lastProbeTime=J-119；更换区域报地域不符=J-121；YAML `credential:''`=不改凭据（J-100 已撤）；YAML credential 保存前=表单同步明文、保存后空串不回显（J-122 已撤）。
- **客户反馈 #8043 batch-1（12-17，4 条已落用例）**：#8126 界面统一「跳板机」（原「部署主机」，占位符 `{跳板机}`）；#8142 可观测性菜单改名「区域监控 / 区域告警」（文件名同步 `_可观测性-区域监控-功能用例.md` / `_可观测性-区域告警-功能用例.md`，概览页内「全局告警」区块名不变，组件名「全局监控组件 whizard-monitoring-pro」不变）；#8120 UI 统一「Kubeconfig」（菜单/标题/按钮/标签 Kubeconfig，说明与确认正文 kubeconfig，文件名 `_容器服务-KubeConfig-功能用例.md` 与 API `UserKubeconfig` 不动，占位符 `{Kubeconfig样本}`/`{Kubeconfig别名样本}`）；#8119 有效期最长 1 年（默认 1 年，自定义仅天 1~365 / 小时 1~8760，必填星号+范围提示+超限即时红字+步进器上限+切换单位不静默改值，帮助文案「最长支持 1 年」）。batch-2（存储/网关/向导/kubeconfig 权限）、batch-3（网关换实现/可观测保存期限/文档中心）未动。
- 生命周期：状态 操作已完成/创建中/扩容中；**「导入集群」12-17 用户裁决为新增功能（J-117 不推，已补 10 条导入用例 65→75 条，P1 27/P2 35/P3 13）**——生命周期工具栏「导入集群」次按钮 +「创建」主按钮，导入页 `/lifecycle/create?action=import`（粘贴已有集群 Inventory YAML、登记集群不执行安装、无部署进度）；导入校验红条四类（Inventory 通用 / 主机在当前地域不可用或已分配 / `cluster "x" already exists` / `must be between v1.23.0 and v1.37.0`）；成功后节点有控制面 `/etc/kubernetes/admin.conf` →「操作已完成」，无 → 红点「创建失败」（原因 `read kubeconfig … cannot stat`）；单节点 `kube_worker` 为空则该节点同时登记工作节点；多节点「部署主机」= 控制平面主机；基础信息「部署主机 –」「网络插件 –」；行菜单仅扩容/删除 J-116；详情缺项、节点无复选框/无状态列 J-118；J-120 删集群仅「集群删除中」一条通知、主机回未分配 `state=Pending` 自愈不拦再加节点，但**节点旧集群/PKI 未清理**（12-16 复验：残留 Pending 主机 `.27/.28` 新建异名 `qa-cli-c` 后 kubeconfig 名仍 `qa-cli-b`、CA 为旧集群证书）；非租户管理员无入口。**12-17 补证：复用旧节点新建异名集群实际复用旧 apiserver/etcd（节点/命名空间/kubeadm-config 创建时间与 clusterName 均为旧集群），PKI 不轮换、apiserver 证书 SAN 只含旧集群名、旧 cluster-admin 凭证继续有效**；J-120 已推 #8182（12-17，改写原重复的 #8182，挂 redscholar，priority/high）。**12-17 导入 10 条实测：通过 9 / 失败 1（用例断言写错已改：不带 `execution-host` 注解时单/多节点「部署主机」均 `–`，带注解才显示该主机）；删 `qa-cli-b` 释放 `qa-extra-1`（有 admin.conf）作 `{待导入主机}`，其导入成功**。
