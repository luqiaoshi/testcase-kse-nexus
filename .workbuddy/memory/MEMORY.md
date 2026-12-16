# KubeSphere nexus 测试用例项目 · 长期约定

> 产物只有用例文件（`cases/global/功能用例/*/_*.md`、`接口用例/_*.md`）与 `执行环境参数.md`。页面细节看用例文件头，逐日实测/模块细节看 `memory/YYYY-MM-DD.md`，执行取值看 `执行环境参数.md`。

## 命名与规范

- 接口按 swagger tag 11 类、路径写全 `/kapis/...`；功能一菜单一文件，H2 = `{主模块} · {子模块}`，用例 H3 `tc-p{0-3}-{类型}：标题`。
- 术语：租户 / 命名空间（路由仍 `/projects`）/ 地域管理（禁「集群组」）/ 平台称 nexus。
- 权威 `repo/testcase-guide/1.0.0/references/case-standard.md`；校验链 `lint_cases.py`（0 错 0 警）→ review → `gen_xmind.py --verify`（≤500 条/次，禁 `--dir`）。
- 等级 P0 跨模块阻断（现 0）/ P1 主流程正向 / P2 分支结构 / P3 参数文案。步骤与预期 1:1、≤8 步、无前置写「无特殊前置条件」、预期不以动作词开头不写 URL、文案不逐字断言、每文件 1 条英文切换 P3。
- 页面基准：容器服务以 KSE v4.3.0 console 为准；CICD/镜像/巡检无 KSE 基线（设计稿+契约+实机）；交互结论必须实机点一次。
- 命名：助手 `qa-*`；禁 `test-`/`tmp-`/`demo-`；初始化数据只读。创建入口一律弹窗、无 `…/create` 路由；只读权限只看内容区。
- 体量：容器服务 18 文件 1108 条；平台管理 324 / CICD 616 / 镜像 659 / 巡检 371 / 可观测 169 / 接口 161 / 主机管理 172。

## 角色与入口

- 5 角色：cluster-admin / cluster-viewer / admin / operator / viewer（admin 与 operator 界面无差异）。
- 容器服务路径必带 tenants 段；ns 级角色直达 `/overview` 被拒；可观测性服务仅 admin 可见。左侧菜单不随权限裁剪（例外：存储类按角色整菜单消失）。
- 资源组路由 `/tenants/{t}/resource-nodes`（`/resourcenodes` 无效）。
- ns 角色执行账号：配置/服务与网络用 `{命名空间管理员账号}`（qs-k8sadmin）；存储仅 PVC 写路径用 ns 管理员，集群级只读条目用 `{管理员账号}`。
- ns 角色存储侧：左栏只有「持久卷声明」（无存储类）、写路径向导存储类列表加载失败（#8140）。

## 协作与提交

- 默认不提交，攒批等用户 review；说「提交 / 开 PR」才动 git。**PR 只建不合**。
- PR 一律从 `dev/{账号}` 开，base = `test/nexus-20261210`，squash 合入。三条线都不直推（`main` 由 owner 每 3–5 天 merge commit 收）。
- 流程按 skill `kubesphere-nexus-pr-workflow`：校验 → 范围清单 → 精确 add → 中文单行提交（`类型: 描述`）→ push → 只建 PR → 停手。
- git 同步：不裸 `git pull`。未开 PR：`stash → fetch --prune → reset --hard origin/test → stash pop`；PR 待 review：`fetch → merge origin/test → push`，禁 `reset --hard`/`reset --mixed`。判是否同步看 `git diff --stat origin/test HEAD` 是否空。
- 缺陷与用例解耦：缺陷只进 issue 清单与 index，不写进用例正文；只有用例过期才改。不改 `repo/`、不改冻结文档。

## 环境与 API

- nexus `http://172.31.18.4:31880`；租户 `qs-tenant`；账号 `qs-*` 密码 `P@88w0rd`；全局管理员只有内置 `admin`（平台侧入口用 `--user admin`）。
- 地域 wuhan/beijing/shanghai；KSE 对照 console：`.7:30880`(wuhan) / `.10:30880`(beijing) / `.4:30880`(global) / `139.198.112.87:20885`。
- 版本（12-14）：`v4.5.0-nexus-20261202-7-g4647c3d25baa5`；region-wuhan 扩展只装 wuhan-member；巡检/CICD/镜像未安装。
- profile 残留会跳 `172.31.19.18:31880` → 取证必须 `KSE_PROFILE=D:/tmp/<新目录>`。
- 普通账号 Bearer token 调 kapis 一律 403（权限走浏览器会话；个别接口例外见执行记录）。
- token `POST /oauth/token`（client_id/secret=kubesphere + grant_type=password）；集群原生资源走 `/proxy-api/...`。
- 主机重置后初始态（12-15）：公钥只绑 root、ubuntu authorized_keys 空、sshd 首行 `PasswordAuthentication no`；paramiko 旧 ssh-rsa 被拒走 OpenSSH 子进程；不预装 kk 依赖（由平台建集群流程自动安装）。
- 主机认证口径（12-15）：M1–M3 纯密码（ubuntu/Qcloud@123）、M4 密码+公钥双通、M5–M11 私钥/公钥；平台检查连接走 connector 认证（不试公钥）。
- 建集群失败排查：Host connector 缺 password → 提权失败 → CreateFailed 且 Inventory 删不掉。
- 取证：headless Chrome，`tools/kse_probe/case_runner.mjs` 自包含（JSON 动作含 goto/clickExpr/clickAt/fill/eval/setFile/shot）；多账号并行按 `--user` 派生 profile（`D:/tmp/kse-acct-<账号>`）、动态端口、同账号锁排队；截图坐标 ≠ viewport（先 getBoundingClientRect 再 clickAt）；收尾 `stop-chrome.ps1`。
- 路由要点：PVC `…/volumes`；存储类/持久卷 `…/clusters/{c}/storageclasses|persistentvolumes`；GA 路由 `…/gateway-api-routers/http`；GA 网关 `…/gateway-api/gateways`；HPA `…/horizontalpodautoscalers`；网络隔离/白名单已裁撤。
- GitHub 私有库走 `mcp__github-pat__*`（内置 github 返回 404）。

- 主机/生命周期（12-16）：qa-extra-1(.34)/qa-extra-2(.35)/qa-extra-3(.36) 投放 qs-tenant（pwd ubuntu/Qcloud@123），.37 留 key 模式未登记；.22/.23 机器改名 qa-host-c2/qa-host-d 未登记。qa-cli-b 重建后缩容至 2 节点 Ready（qa-extra-1 CP+etcd、qa-extra-2 worker；qa-extra-3 回未分配），建集群前机器零依赖可自动装（正常）。生命周期节点表无复选框/无缩容中状态/CP 缩容置灰无原因说明（J-118/J-127）；主机编辑 YAML 明文显示 credential（J-122）、保存不刷新更新时间（J-123）、认证切私钥回显 privateKey（J-124）、SSH 地址非法仅置灰无提示（J-125）、勾选跨翻页/切回筛选恢复（J-126）；YAML 校验错误统一通用文案且无行号（J-128）、批量检查失败图标深灰蓝非红（J-129）、批量检查进行中无停止检查入口（J-130）；F9/F6 通过（编辑 YAML 改 port 保存生效、密码留空不覆盖凭据）。12-16 累计：主机 95=通过62/失败23/阻塞1/未执行9；生命周期 65=通过17/失败16/阻塞2/未执行30。
## 跨模块结论（硬规则，细节见 daily log）

- 裁决顺序：11-23 会议 > 设计稿 > 项目约定 > 需求 > 实机 > KSE；用户明确裁决优先。
- 名称列第一行「别名（名称）」+ 第二行描述；分页 10/20/50/100；深色操作条必须点右侧 ✓；枚举列筛选无「重置」（条件标签落搜索框条件区）；批量条按钮按所选资源状态动态出现（J-89）。
- 项目内行菜单「移除/删除」无危险色、无分隔线（J-31 裁决不算问题）；危险操作由输入名称弹窗兜底。
- 「项目」≠「命名空间」；项目管理员仅在详情页「操作」菜单分配（J-27 裁决）；租户管理员项目列表四列（J-28 裁决）；`{多租户普通用户账号}`=`qa-pm-none-multi`（qa-pm-none 仅 1 租户勿加）。
- 用户组作授权对象在容器服务侧不生效 = J-107；禁复用 qs-clusterviewer/qs-k8sadmin/qs-k8soperator/qs-k8sviewer/qa-pm-group/qa-group-main 做组授权断言。
- KubeConfig：只 cluster-admin/全局管理员/租户管理员见他人 kubeconfig 与创建者列；只读可下载他人 = J-86。
- 告警：事件告警恒 0 为环境缺口（J-91）；集群角色事件规则组恒空 J-92；英文切换 J-93 已撤（改语言后须点深色条 ✓ 保存）。
- 工作负载「编辑设置」统一叫「容器组」（J-106）；调度规则无「按节点」入口、已保存分散/集中回显成自定义 = J-112；节点调度「选择节点」无页签/节点组下拉 = J-115 待裁决。
- 主机管理：投放即生效、可见性按 地域 × 投放；已入集群主机不得移出投放；租户接口 POST hosts 仍 201 真实创建（J-99/#8156 仍复现）；向导内检查通过不落库 lastProbeTime（J-119）；批量/单台更换区域报「地域与目标地域不符」（J-121 待裁决）；YAML `ssh.credential:''` 为空串=不改凭据（J-100 已撤）。
- 生命周期管理（12-15 首轮）：状态「操作已完成」/创建中/扩容中；工具栏有「导入集群」（J-117）；行菜单仅「扩容/删除」（缺编辑信息/查看 kubeconfig = J-116）；详情缺容器运行时/控制平面地址、节点表无状态列（J-118）；默认 K8s v1.34.0、供应商小写 kubesphere；删除第二段通知未捕获 + 主机 state 残留 Pending（J-120）；集群删除后主机回未分配。
- 非租户管理员（k8sviewer/clusterviewer/k8sadmin/clusteradmin）左栏无主机管理/生命周期、直达被拒、接口 403。

## issue 流水线

- 目标库 `kubesphere/project`，只走 `mcp__github-pat__*`；Type 用 PATCH `{"type":"Bug"}`；正文四段固定骨架（发生了什么=前置条件+操作步骤；您期望发生什么=期望/实际+截图；我们如何复现问题=账号+URL；KubeSphere版本=global 镜像块），禁加粗小标题、不写账号密码/接口链/根因；标签 `kind/bug` + `priority/*` + `area/*`。
- 负责人映射只在 `cases/global/执行记录/README.md`「Assignees 约定」维护；告警按类型分后端（指标 junotx / 事件 Gentleelephant）。
- 截图走青云对象存储：`py tools/oss_upload.py --put <图> --key github-issue/{YYYY-MM}/...`（凭据 `.probe/.oss_creds.json`）；用 `py`（3.9）不用 `python`。

## 已作废口径（勿复用，详见 `memory/archive/`）

- Q 编号 / 待确认台账 / 单独待确认文件（11-27 废，改用例内 `> 待确认` + 文件头复核清单）；规划类文档冻结只追溯。
- 行菜单「删除」红色、术语「集群组」、「4.x」指平台、功能用例 URL 直达 / F5 刷新校验、网络隔离与白名单测试集（12-10 裁撤）。
