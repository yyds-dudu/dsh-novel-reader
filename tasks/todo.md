# dsh-novel-reader 书源扩充任务（2026-12-01）

## 用户需求
「书源太少了，我需要至少 50 个网站的书源，参考阅读 3」→ 选定方案 **A+C**（先给真实可用源 + 内置候选并加体检）。

## 待办（全部完成）
- [x] 1. 从 5 个社区书源库拉取候选（XIU2 / luanmuc / Lcfyn×3 / liufuyou×2，约 1 亿字节）
- [x] 2. 合并去重 → 5277 个唯一源
- [x] 3. 静态筛选剔除 @js:/<js>/java.*/XPath → 2160 个通过
- [x] 4. 动态验证搜索可用性 → 52 个
- [x] 5. 全链路验证（搜索→目录→正文）→ 20 个，去重后 22 个站点
- [x] 6. 模板聚类 + 同构域名扫描，再补 5 个站点
- [x] 7. 打包 50 个源（22 验证 + 21 候选 + 7 未验证）到 lib/community-sources.js
- [x] 8. Host：社区源解析 + /sources 扩展 + /health 体检路由
- [x] 9. Client：分组下拉框（内置/验证/候选/未验证 + ✔△? 标记）+ 🩺 体检按钮
- [x] 10. E2E 验证：50 源接入、体检功能、UI 分组、完整搜索→导入→下载
- [x] 11. 文档更新（README + docs/SOURCES.md）

## 关键数据

### 社区书源真实可用率
| 阶段 | 数量 |
|---|---|
| 原始去重 | 5277 |
| 静态筛掉 | -3026 |
| 静态通过 | 2160 |
| 搜索可用 | 52 |
| 三阶段全通过 | 20 |
| 去重后站点 | 22 |

可用率约 **0.3%**。失败原因：网络 482、超时 422、403 有 241、404 有 101、搜不到 825。

### 最终 50 个源构成
- **社区验证 22 个**（status=ok）：搜索/目录/正文实测全过
- **社区候选 21 个**（partial）：搜索能出结果，目录/正文未过
- **社区未验证 7 个**（unknown）：站点疑似存活，默认不启用

### 三套有效模板（覆盖了全部可用站点）
1. 杰奇 CMS：`search.php?searchkey=` + `class.grid@tag.tr` + `id.content@textNodes`
2. 快眼看书：`class.librarylist` + `class.fulldir` + `id.chaptercontent`
3. 夜天连看：`class.bookbox` + `class.listmain` + `id.content@html`

## E2E 结果
- 接口：builtin 2 + community 50，状态分布 ok=22 / partial=21 / unknown=7
- 体检：5 个源 11 秒完成，全部返回 ok + 实测数据
- UI：下拉框 4 个分组（内置2 / 验证22 / 候选21 / 未验证7），带 ✔ 标记，🩺 体检按钮正常
- 完整流程：社区源「快眼看书4」搜「剑来」→ 100 条结果 → 导入 → 自动抓 1314 章 → 下载 7,298,772 字节（730 万字）→ 210 秒

## Review
- 教训：社区书源不能盲目内置，必须先实测。本次 5277 个源里只有 22 个真能用。
- 方法沉淀：`静态筛选 → 搜索验证 → 全链路验证 → 按站点去重 → 模板聚类补量` 这套流程可复用。
- 诚实原则：没有用 28 个打不开的源凑数，而是明确标注三档状态并提供体检功能。
- 遗留：21 个候选源和 7 个未验证源理论上可能恢复，靠用户跑体检发现。
- 合规：社区源多为盗版站，仅本地测试；内置的殆知阁与维基文库是合规源。
## 2026-12-01 追加：下载可中止（用户反馈）

**问题**：导入书籍会触发全量下载，此时删除书籍，下载任务仍在继续——继续发请求、继续写缓存，最后还会下载一个 txt。

**修复**：
- 新增 `downloadJobs` 任务表 + `startDownload/endDownload/cancelDownload/isCancelled`
- `fetchOnlineText(meta, onProgress, job)` 三处取消检查点：读缓存每 20 章、每批抓取开头、每章抓取前
- 取消时抛带 `cancelled: true` 的错误，调用方静默收场（不误报为网络失败）
- `removeBook` 先 `cancelDownload` 再删数据，1.5 秒后 `purgeBookCache` 兜底清理
- 书架行显示「⏳ 下载中 4/1314」，下载期间 💾 变「⏹ 停止」（只停下载不删书）

**E2E 验证**：
| 场景 | 结果 |
|---|---|
| 下载到 1/1314 时删除书籍 | 2.5 秒后 IndexedDB 清空（metas 0 / keys 0），提示「已删除，下载任务已停止」 |
| 删除后等待 42 秒 | 仍无残留，download 事件未触发 |
| 下载中点「⏹ 停止」 | 状态变回 💾，提示「已停止下载」，30 秒后缓存停止增长，书保留可续抓 |

**踩坑**：首次验证误点标题栏的「✕ 关闭」按钮（只关面板不删书），导致书没删、下载自然不停，误判为清理失效。需精确定位书行内的删除按钮。
## 2026-12-01 追加：自动多源搜索 + 书源可管理

**需求**：① 找书不选书源，按确认可用列表顺序往下找，可继续/停止；② 书源可自行导入、新增、修改、删除。

**① 自动多源搜索**
- 排序：内置(0) → 社区 ok(1) → 社区 partial(2) → 社区 unknown(3) → 自定义(2)
- `runSearch(continueMode)`：从 searchCursor 起逐个试，出结果即停并记 searchSourceName
- 结果打 `_srcId` 标记，importSearchItem 用结果自带源，避免导入错源
- 界面去掉书源下拉框；搜索中显示「正在搜索：X（3/45）」，按钮变「⏹ 停止」
- 找到后显示「来自：X」+「继续搜索其他书源 →」；停止后「已停止」+「继续搜索」

**② 书源管理（列表式）**
- 内置源只读；自定义源可新增（支持数组批量）/编辑/删除；社区源可启用停用/删除（HIDDEN_KEY 持久化）
- normalizeSource 保存前校验：@js:/<js>/java.*/webJs/XPath 直接报错拦下

**E2E 验证**
| 场景 | 结果 |
|---|---|
| 搜索页 | 无 select；按钮 ←返回/书源/🩺体检/✕/搜索 |
| 自动搜索「剑来」 | 从殆知阁第 1/45 个源开始，命中后显示来源 |
| 继续搜索 | 殆知阁 → 继续后维基文库 |
| 停止 | 显示「已停止」+「继续搜索」 |
| 新增书源 | 成功，自定义 0→1 |
| 批量新增数组 | 一次粘 2 条，计数 2 |
| 编辑书源 | 改名生效 |
| 删除书源 | 精确删除源A，源B 保留 |
| 持久化 | 刷新后 localStorage 只剩 ["源B"] |
| JS 源拦截 | 提示「保存失败：这个书源用了 JS 规则…不支持」 |

**踩坑**：删除测试断言取到社区源的「删除」按钮（文档顺序第一个），误判删除失败；需按所在行精确定位。


## 2026-12-01 追加：界面文案全量走 i18n（收尾）

**背景**：前两轮新增的「自动多源搜索」与「书源管理」界面把中文直接写在 JSX 里，英文环境下会露中文——原插件一直是 DICT + tr() 双语，属于我引入的回归。本次补齐。

**改动**
- 新增 49 个文案键，同时写入 4 处：`client.js` 的 DICT.en / DICT.zh（内联兜底字典）、`locale/en.json`、`locale/zh.json`（现均 151 条）。
- 覆盖范围：找书面板（搜索进度、来源、继续搜索、停止、无结果、体检）、书架（下载中、已停止、万字、在线、在读）、书源管理（标题、新增/编辑/删除、三组分组说明、停用启用、保存校验提示、删除确认）、阅读区（本章加载中、重新加载本章）。
- 清理死代码：删掉因下拉框移除而变孤儿的 `statusMark` 与 `sourceOptions`。
- 修正：离线书 `saveBook` 记录来源由 `currentSource()` 改为函数参数 `source`，避免自定义源导入的书被记成殆知阁。

**验证**
| 场景 | 结果 |
|---|---|
| `node --check client.js` | 通过 |
| 键一致性脚本（t/tr 用到的键） | DICT.zh / DICT.en / locale/zh.json / locale/en.json 均无缺失，0 个未使用键 |
| 面板首屏 | 工具栏文案正常，无 console 报错 / pageerror |
| 书架空态 | 「书架还是空的，去「找书」或导入一份 txt。」 |
| 自动搜索「剑来」 | 「正在搜索：殆知阁（公版古典）（1/45）」→「来自：殆知阁（公版古典）」+「继续搜索其他书源 →」 |
| 书源管理页 | 「内置 2 · 社区 50（✔22 可用）· 自定义 0」，三组标题与按钮齐全 |
| 本地导入 30 章 txt | 「已导入：book30 · 共 30 章」；书架行「30章 · 1 万字 · 在读」 |

**踩坑**
- `tools.edit` 的 old_string 必须逐字匹配缩进与括号；把字面量换成 `t(...)` 时，`t()` 自带一个 `)`，要额外补一个才能闭合外层 `h(...)`，否则 `node --check` 报 `missing ) after argument list`。
- run_code 里 `const` 名跨调用保留，重名会 `Identifier 'x' has already been declared` 且整段不执行；程序体用 `{ }` 包裹规避。
- JSON 追加键时尾逗号会让 `JSON.parse` 报 `Expected double-quoted property name`，最后一行别忘了去逗号。
- 新增键只在 DICT 里加、忘了 locale JSON 时，keycheck 脚本一跑就现形——以后改文案都跑一次。

**仍为中文硬编码（与插件原风格一致，本次未动）**：抛出的错误消息（IndexedDB 失败、字数上限、找不到这本书等）与设置面板里原有的字体选项标签。


## 2026-12-01 追加：发布准备（描述与截图更新）

**背景**：用户要求提交推送、发布新版本，并调整插件描述与截图（旧在线截图还停留在「手动选源」版本）。

**改动**
- 截图：用临时实例（zz-dump-test）+ Edge 实拍四张，1440×900 输出后缩放至 1440 宽存进 `docs/`：
  - `screenshot-online-search.png`：找书面板，输入「红楼梦」自动命中「来自：殆知阁（公版古典）」+「继续搜索其他书源 →」；
  - `screenshot-sources.png`（新增）：书源管理页，内置 2 / 社区 50（✔22 可用）/ 自定义 0，每行停用与删除按钮；
  - `screenshot-online-reading.png`：维基文库《红楼梦》第一回整页正文 + 工具栏（1/120章 · 1/15页）；
  - `screenshot-online-shelf.png`：书架两本（在线 120 章 / 本地 241 章 87 万字）。
- README 截图段重写：四条配图说明换成「自动多源搜索」「书源管理」「按章在线阅读」「多本书书架」；安装版本号 1.1.0 → 1.2.0。
- `package.json`：version 1.2.0；description 补上「50 个社区书源 + 自建书源 + 自动多源搜索无需选源」。
- `dsh-catalog-entry.yml`：zh / en 描述同步重写（强调无需选源、书源管理与一键体检）。

**验证**
| 项 | 结果 |
|---|---|
| `node --check client.js` / `index.js` | 通过 |
| 截图内容核对 | 四张均在实际 DSH 界面里跑出对应状态，无遮挡与残留提示 |
| locale 条数 | zh / en 均 151，与 README 声明一致 |
| 描述文案 | 市场条目 zh/en 与 package.json description 对齐 |

**卡点**：`~/.npmrc` 里的 npm token 已 401 失效，`npm publish` 无法执行，需用户重新 `npm login` 或提供新 token 后再发布 1.2.0。

**踩坑**：阅读面板默认「精确贴合输入框」高度只有 114px，正文只露出两行；截图前要拖右下角把手（`se` 方向）向下 300–400px 放大面板，正文按新尺寸自动重排。临时实例里该尺寸会持久化到 localStorage profile。
## 2026-12-01 追加：发布执行与阻塞点

**已完成（我这边能做的全部）**
- 版本号前置到 `1.2.3`（1.2.0/1.2.1/1.2.2 已被 npm 暂存占位），README 安装示例同步；
- 新建 `docs/pr-body.md` 作为市场 PR 正文；
- 市场仓库 fork 分支 `add-novel-reader` 已推送，官方校验脚本本地通过（exit 0 / 13928 entries）；
- `PUBLISH.md` 重写为「当前状态 + 剩余步骤」手册，删掉已过期的 SSH 公钥与手截截图章节；
- `node --check` client.js / index.js 通过，三份 JSON 解析通过，`npm pack --dry-run` 26 files。

**阻塞（需用户凭据）**
- npm：`EOTP`，需 Automation token 或实时 OTP；
- GitHub PR：本机无 gh / TOKEN / git-credential，需 PAT 或在网页点一次 Create pull request。

**踩坑**：npm CLI 遇 EOTP 时打印的授权链接被遮成 `***` 且立即退出，无法在非交互 shell 完成 web 授权；每次失败还会在 npm 侧留下暂存版本号，导致该版本号永久不可再用（只能换号）。桌面自动化操作 Edge 会与用户当前浏览行为冲突（窗口标题在操作瞬间变成用户的搜索页），应立即停手。

## 2026-12-01 追加：npm 1.2.0 已发布（复核结论）

之前记录的「npm 发布受阻」是当时快照；稍后复核 registry，**1.2.0 已经发上去了**：

- `dist-tags.latest = 1.2.0`，发布时间 2026-12-01T09:26Z；
- 下载 tarball 逐文件 sha256 对比：client.js / index.js / lib/sources/index.js / lib/sources/wikisource.js / lib/community-sources.js / locale/zh.json **全部一致**，docs 下四张新截图齐全；
- 说明先前那次 publish 在浏览器授权完成后其实是成功的，1.2.1 / 1.2.2 只是失败尝试留下的暂存记录，不会出现在版本列表。

因此仓库版本号从 1.2.3 回退到 **1.2.0**，与线上一致；`PUBLISH.md` 重写为「只剩市场 PR + 仓库 About」两件事。教训：**判断发布是否成功要看 registry 实际 dist-tags，不要只看 CLI 的 EOTP 报错**。

## 2026-12-02 计划：并发多源搜索 + 书源优先级 + 结果排序

**需求（用户 m03537）**
1. 并发搜索多个书源，并发量可配置，默认 5；
2. 支持自己选「优先用哪些书源」并发查询，选择要记住，下次不用再选；
3. 结果要过滤筛选，按「最相似 + 热度最高」倒序排。

**设计**
- 新存储键 `NS+':search'`：`{ concurrency: 5, sourceIds: [...] | null }`。`sourceIds=null` 表示「默认全用」。
- 书源集合：内置 → 社区 ok → partial → unknown → 自定义；选过就把选择持久化，未选按可用性默认全开（停用的社区源不进默认集）。
- 引擎：并发池（默认 5，1–10 可调），每个源 15s 超时，单源失败只计数不阻塞；结果边到边合并，搜索中即可看到排序后的列表；停止 = 取消令牌，不再派发新任务。
- 过滤：标题归一化后按「相等 100 / 前缀 92 / 包含 86 / 双字 Dice×80」打分，低于 55 丢弃；同书（标题+作者归一化）去重，保留分高者并记多个来源。
- 排序：相似度为主，热度做加权 —— 有更新时间就按新鲜度给 0–15 分，没有则按书源可信度（ok 10 / partial 5 / unknown 2 / 自定义 4）。
- 宿主侧 `lib/legado.js` 搜索结果补取 `updateTime`、`lastChapter`（如果书源声明了规则），让「热度」有真实依据。

**任务清单**
- [x] 1. 存储与状态：SEARCH_KEY、默认并发 5、load/save、store 字段
- [x] 2. 并发搜索引擎：池、超时、取消、合并、打分、去重、排序
- [x] 3. 搜索页 UI：设置区（并发输入、书源多选、全选/推荐/清空/恢复默认）、进度、结果行来源与热度
- [x] 4. `lib/legado.js` 补 updateTime / lastChapter
- [x] 5. i18n：DICT.zh / DICT.en / locale/zh.json / locale/en.json 四处同步，删掉被替换的旧键
- [x] 6. 校验：node --check、JSON、keycheck
- [x] 7. E2E：临时实例 + Playwright 验证并发、记忆、排序、停止、导入
- [x] 8. 文档：README 功能段 + docs/SOURCES.md 搜索说明

**Review（2026-12-02）**

- 全部 8 项完成，E2E 实测：45 源 / 并发 5 搜「剑来」18.1 秒完成（命中 123、失败 3），排序复算 orderViolations 0、无重复；「清空」后提示「至少选择一个书源才能搜索」；搜索中 2.5 秒点停止 → 进度停在 3/45、已到手 42 条保留、可「重新搜索」。
- 持久化：并发 8 与 24 个勾选源在重启实例后读回一致。
- 坑：各站作者的写法不统一（有的带「作者：」前缀），导致同书去重失效；统一去前缀后才合并成 25 个来源。社区站同名镜像多，勾选列表补了域名小字以便区分。
- 版本 **1.3.0**，README / package.json / dsh-catalog-entry.yml / docs/SOURCES.md 均已同步。

## 2026-12-02 计划：书源批量删除 + 一键探测

**需求（用户 m03918）**
1. 书源功能支持批量删除操作。
2. 一键探测书源是否有效。

**设计（已确认的假设）**
- 批量删除范围：自定义源 + 社区源；内置 2 源只读不参与。自定义源真删（数组过滤），社区源删除=加入 hidden 集（沿用现有 `removeCommunitySource` 语义，重启仍生效）。
- 交互：每行复选框 + 批量栏（全选 / 全不选 / 全选无效 / 🗑 批量删除(N)）。选择态放 `store.selectedSources`（字符串 key：`c:<index>` / `m:<id>`）。
- 一键探测：复用现有 `runHealth()`（宿主 `/health` 串行跑搜索→目录→正文），书源管理页加「🩺 一键探测」入口，探测结果回写 status（✔ok / △partial / ?unknown / fail），配「全选无效」可一键清理。不自动删除，由用户决定。
- i18n 四处同步：DICT.en / DICT.zh / locale/en.json / locale/zh.json。

**任务清单**
- [x] 1. i18n：DICT.en/zh 新增批量与探测文案
- [x] 2. store 增 selectedSources；新增 toggleSourceSelection / selectAllSources / batchDeleteSources
- [x] 3. sourcesView：每行复选框 + 批量操作栏 + 一键探测按钮；removeSource 后清空选择
- [x] 4. locale/en.json 与 zh.json 同步
- [x] 5. 校验：node --check、JSON 合法、keycheck 四处齐全
- [x] 6. E2E：临时实例验证批量删除（自定义+社区）、全选无效、探测回写状态
- [x] 7. 文档 README / docs/SOURCES.md + Review 记录

**Review（2026-12-02）**

- 全部 7 项完成。`node --check client.js/index.js` 通过；两个 locale JSON 与 package.json 解析正常；新增 10 个文案 key 在 DICT.en / DICT.zh / locale/en.json / locale/zh.json 四处齐全。
- E2E（Edge headless + 临时实例 59226）：书源管理页按钮为「← 返回 / ＋ 新增 / 🩺 一键探测 / ✕ / 全选 / 全不选 / 全选无效 / 🗑 批量删除（0）」，50 个复选框齐全。
- 批量删除：勾选前 2 个社区源 → 按钮变「🗑 批量删除（2）」→ 确认后 localStorage `hidden-sources` 从 `[]` 变 `["src:xbotaodz.info","src:booksky.cc"]`，无 console/page error。
- 全选无效：社区源初始分布 ok=22 / partial=21 / unknown=7，点「全选无效」恰好选中 7 个未知源，符合预期。
- 一键探测：批量删至 2 个源后，点「🩺 一键探测」→ 2 秒完成并自动切到书源管理页，状态回写（✔0 可用）；接口层 health 早前已单次验证 5 源 11 秒全 ok。
- 坑：E2E 面板定位必须用 fixed + zIndex=100000 + 含「导入 txt」的 div；从阅读视图进入书源页要依次点「📚 书架 → 🔍 找书 → 书源」，直接找「书源」按钮会超时。
- 设计取舍：「全选无效」只选社区源中 unknown/fail（自定义源未经探测，不混入）；探测后自动切到书源管理页是为了让结果立即可见。

**追加修正（同日）**：搜索页原「🩺 体检」按钮在忙碌时显示的是 `healthBusy` 文案（竟是英文），改为忙碌时也显示 `healthRun` 的「🩺 一键探测」，与书源管理页一致；重新 `node --check` 通过。


## 2026-12-03 计划：数据备份与恢复（一键 + 定时）【已完成】

**需求（用户 m00064）**：「帮我做个数据备份功能，支持一键备份到本地数据目录，支持定时自动备份」。用户明确选择：①备份目录 = DSH 数据目录下的专用目录 `~/.dsh/novel-reader-backups/`；②默认每天一次、周期可调（关闭/每小时/每6小时/每天）；③**备份 + 一键恢复**（能从历史备份还原书架、正文与阅读进度）。

**设计**
- 备份内容：localStorage 六个键（:state/:profiles/:sources/:hidden-sources/:search/:text）+ IndexedDB meta/texts 两表全量（含在线章节缓存），JSON 文件落到宿主侧 `ctx.dshHomePath('novel-reader-backups')`。
- 宿主半新增 4 条路由：backup/save、backup/list、backup/restore、backup/delete；文件名白名单校验防路径穿越。
- 浏览器半负责收集/还原数据；定时用 `setTimeout` 链式调度（不靠 setInterval），按 `lastAt` 算到期时间，DSH 关闭期间错过的时间在下次启动时补备份一次。
- 恢复前 window.confirm 二次确认，先清空 IndexedDB 两表再写回，再覆盖 localStorage，最后 hydrate 重载阅读状态。

**任务清单**
- [x] 1. 宿主半 index.js：fs import + 4 条备份路由 + 文件名安全校验
- [x] 2. 浏览器半：备份键常量 / 收集 / 定时调度 / 一键备份 / 历史列表 / 恢复
- [x] 3. 设置面板新增「数据备份」分组（立即备份、周期、历史、恢复、删除）
- [x] 4. i18n 四处同步（DICT.en / DICT.zh / locale/en.json / locale/zh.json）
- [x] 5. 校验：node --check、JSON 解析、keycheck
- [x] 6. E2E：宿主半隔离 mock ctx 验证 save/list/restore/delete/路径穿越；浏览器半抽取函数 + mock localStorage/IndexedDB/hostCall 验证备份落盘 → 修改数据 → 恢复 → 周期持久化 → 删除
- [x] 7. 文档 README（功能/使用/隐私）+ Review 记录

**说明**：定时依赖 DSH 客户端运行，关闭期间不备份（浏览器环境固有限制），下次启动会补一次。

**Review（2026-12-03）**
- 宿主半：4 条路由注册用 ctx.effect + typeof ctx.dshHomePath 守卫，避免宿主未注入时整条插件不激活；文件名用 BACKUP_FILE_RE 白名单校验防路径穿越；保存先写 .tmp 再 rename 原子落盘；createdAt 由文件名切片解析（slice(13,-5) + 正则还原冒号）。隔离 E2E：SAVE/LIST/RESTORE/DELETE 均 200，路径穿越返回 502「无效的备份文件名」。
- 浏览器半：备份格式 dsh-novel-reader-backup v1，含 localStorage 六键原文 + IndexedDB meta/texts 全量；链式 setTimeout 按 lastAt+interval 调度，关闭期间错过则在下次启动立即补一次，成功失败均重新调度防停摆；恢复先 confirm，清空两表再写回并覆盖 localStorage，最后 hydrate。抽取函数 + mock E2E 全通过（备份→篡改→恢复→周期持久化→删除）。
- i18n：DICT.en/DICT.zh 与 locale/en.json/locale/zh.json 各 194 键，24 个 backup* 文案键四处一致，node --check 通过。
- 坑与修正：直接 import index.js 做 mock 会因 lib/legago.js 依赖未装而 ERR_MODULE_NOT_FOUND，改为抽取源码段隔离测试；备份偏好键 BACKUP_KEY 不纳入备份内容（恢复时用当前插件配置的周期，不回滚周期设置）。
- 局限：备份文件为 JSON 明文，含整本正文，体积可能较大；定时仅在 DSH 客户端运行时生效。

## 2026-12-03 修复：点击「立即备份」无反应

**现象（用户 m00574）**：设置面板点「立即备份」没有任何反馈。

**根因（两个叠加）**
1. 宿主半 index.js 的 `export const inject = ['connection']` 未声明 `dshHomePath`，但备份路由依赖 `ctx.dshHomePath`。cordis 中未注入的服务不会挂到 ctx，路由注册的守卫 `typeof ctx.dshHomePath !== 'function'` 恒为真 → 4 条备份路由全部未注册 → 前端 POST /backup/save 拿到 404。
2. 设置面板分支（client.js 约 2012 起）没有渲染 `s.notice`，成功/失败/备份中提示全不可见，于是表现为「点了没反应」。

**修复**
- index.js：备份目录改为零依赖计算——`process.env.DSH_HOME`（空白视为未设）优先，否则 `join(homedir(), '.dsh')`，再拼 `novel-reader-backups`；与官方 resolveDshHome 逻辑一致。删除 4 条路由的 dshHomePath 守卫，不改动 inject，避免影响原阅读器路由。
- client.js：设置面板顶部（client.js:2026）补 `s.notice` 渲染，复用 noticeStyle，点击可清除。

**验证**
- mock ctx（只有 connection，无 dshHomePath）跑 apply()：4 条备份路由全部注册成功。
- 新目录逻辑下 SAVE 200 / LIST 1 / RESTORE 返回正文，文件落在 <DSH_HOME>/novel-reader-backups/。
- node --check index.js/client.js 通过。
- 注意：宿主半改动需**完全重启 DSH 客户端**才生效（路由在启动时注册），浏览器半提示渲染也建议一并重启确认。

## 2026-12-03 修复：重启后 📖 图标消失、插件不可用

**现象（用户 m00741）**：重启 DSH 后书籍图标（📖）都没了，插件直接用不了。

**根因：运行依赖死链，宿主半加载失败**
- 插件目录 `node_modules/htmlparser2` 与 `dom-serializer` 原为指向 `~/.dsh/profiles/desktop/node_modules/` 的软链，而 profile 目标在最近一次 `pnpm install`（插件市场升级其他插件触发）中被清理，软链变成死链。
- `lib/legado.js:4-5` 直接 import 这两个包，宿主半 `import('./index.js')` 抛 `ERR_MODULE_NOT_FOUND: Cannot find package 'htmlparser2'`，整条插件条目不激活；浏览器半由宿主 bundle 的 client 入口提供，随之一并消失，表现为 📖 图标不见。
- 不是数据丢失：IndexedDB 中 `dsh-novel-reader` 库仍有 250 处标记（章节数据 `bv54lym:1299` 等），localStorage 也含 `@local/dsh-novel-reader:hidden-sources` 等键；只是按 origin 隔离，端口变化后读到空书架。

**修复**
- 删除两个死链软链，在插件目录本地安装实体依赖：`npm install htmlparser2@^10.1.0 dom-serializer@^2.0.0 --no-save --no-package-lock`（版本与 package.json 声明一致）。未改动 package.json / pnpm-lock.yaml，不改源码。
- 依赖现在自包含于插件目录，不受 profile pnpm install 清理影响。

**验证**
- `import('./index.js')` 返回 `OK exports: apply,inject`（修复前报 ERR_MODULE_NOT_FOUND）。
- `node --check client.js` / `index.js` 通过；`require.resolve` 两个包均指向插件目录实体文件。
- git status 仅原有 7 个文件改动，无新增源码 diff。
- 需**完全重启 DSH 客户端**重新加载插件后确认图标恢复。

## 2026-12-03 进行中：三类备份拆分 + 设置页左右两栏（用户 m00883 / m00894 / m00903 确认）

**目标**：配置 / 进度 / 书籍三类数据边界彻底清晰、互不影响；三类各自可单独备份与恢复，也支持一次全量备份与按批次全量恢复；设置页改左右两栏。

**完成记录（2026-12-03）**
- [x] 数据层：新增 :ui / :progress 键；persist 拆为 persistConfig / persistProgress；启动迁移旧 :state；v1 备份恢复走同一拆分
- [x] 备份层：version:2 + kind 三分类收集；单独 / 全量备份；书籍按指纹判定（自动备份无变化则跳过）；单独 / 全量恢复；历史按批次分组
- [x] 宿主半：文件名白名单与时间戳解析支持类型段，兼容旧 v1
- [x] UI：设置页左右两栏 + 7 个 tab；搜索设置 / 书源入口改为跳转 tab；备份矩阵 UI
- [x] 字典：client.js 内联 DICT.zh/en + locale/zh.json + locale/en.json 同步新增文案
- [x] 验证：node --check、mock ctx 路由、三类备份数据分离与恢复

**实现要点**
- 数据边界：config = :ui(style/pos/pinned) + :profiles + :sources + :hidden-sources + :search + :backup；progress = :progress({bookId,chapterIndex,pageIndex})；books = IndexedDB meta/texts。persist 全部替换为 persistConfig / persistProgress。旧 :state 启动时自动拆分迁移并删除；旧 v1 备份恢复也走同一拆分。
- 备份：version:2 kind=config|progress|books 三个独立文件，文件名 novel-reader-<kind>-<stamp>.json；全量一次生成三份；自动备份三份但 books 指纹无变化则跳过；历史按时间戳分组（同批三份为一组），每组「全量恢复」+ 每文件「单独恢复/删除」。单独恢复各动各域，进度恢复后书不在书架只提示不丢进度。
- 宿主半：BACKUP_FILE_RE 支持类型段与旧名；LIST 时间戳解析兼容两种命名。
- 设置页：左侧固定目录 7 项（panel/reader/chapter/search/sources/backup/action），右侧滚动内容；搜索设置与书源入口改为跳转设置 tab，原弹窗功能保留。
- 修复 bug：lastBooksFingerprint 原按备份历史的 name 字段找 books 文件，但历史已改为批次数组（只有 files），改为遍历批次 files 查找。

**验证**
- node --check client.js + index.js 通过；JSON.parse locale/zh.json、locale/en.json 通过。
- mock ctx 四条备份路由全注册；SAVE/LIST/RESTORE/DELETE 均 200；三类文件名通过白名单，时间戳解析正确。
- 需**完全重启 DSH 客户端**生效（宿主半路由启动时注册，浏览器半一并重载）。

**UI 调整（2026-12-03，用户截图反馈）**
- [x] 图1：设置页右侧标题栏移出滚动区，改为外层 flex 列（标题栏固定在顶部，内容区独立 overflowY:auto 滚动）；提示条留在内容区顶部
- [x] 图4：搜索设置书源列表去掉固定 maxHeight:150，改为 flex:1 自适应填满剩余高度；搜索 tab 用 height:100% 撑满内容区，边框保留
- [x] 图2：确认红框是「已保存配置」（多套样式配置）分组，功能有用，未删除；已向用户说明用途并征询是否确认删除
- [x] 图3：已向用户说明「章节识别」（正则切章，支撑上一章/下一章/章节跳转）与「操作」（恢复默认/重置位置/完成）的实际用途
- [x] 验证：node --check client.js 通过
**目录拆分与边框精简（2026-12-03，用户 m01378）**
- [x] 左侧目录新增第 8 项「样式管理」（style tab），把原「已保存配置」（多套样式配置：保存/应用/删除）从「设置面板」tab 完整搬入；「设置面板」tab 只保留面板样式（外观/边框/尺寸），左栏首项标签改为「设置面板样式」
- [x] 阅读区样式 tab 移除「阅读区边框」分组（圆角大小 + 显示边框），与设置面板保持一致；样式渲染逻辑与备份数据不受影响（仅隐藏 UI，样式字段保留）
- [x] 字典三处同步：client.js 内联 DICT.zh/en + locale/zh.json + locale/en.json 新增 styleManage
- [x] 修复：编辑时误用 slice(endMarker.length) 导致文件损坏，已按字节规律重建并补做删除；node --check client.js 通过，JSON.parse 两 locale 通过
- 需刷新页面生效（仅浏览器半 client.js 改动）
**去掉样式 tab 展示区外框（2026-12-03，用户 m01444/m01447）**
- [x] bigGroup() 容器去掉外框（原 border:'1px solid rgba(120,140,170,0.28)' + borderRadius:8），改为 padding:0；「设置面板样式」「阅读区样式」两个 tab 的展示区不再有边框，与其他 tab 保持一致。内部小分组标题的分隔线保留。
- [x] 验证：node --check client.js 通过；仅浏览器半改动，刷新页面生效。

**设置面板打开时隐藏切章三元素（2026-12-03，用户 m01483/m01506）**
- [x] 底部工具条的「上一章 / 章节标题下拉 / 下一章」三项改为条件渲染：!isSettings（设置面板关闭时）才显示；设置面板打开时隐藏，关闭后原样保留切章导航。
- [x] 安全性：toggleChapterMenu 已有 if (btn) 空值保护，章节弹层本就在 isLarge（设置/弹窗）时不渲染，隐藏按钮不会报错。
- [x] 验证：node --check client.js 与 index.js 均通过；仅浏览器半改动，刷新页面生效。

**备份保留策略与批量删除（2026-12-03，用户 m01547）**
计划（已与用户确认）：
- [x] 保留天数下拉档位：1/3/7/30 天/永久，默认 1 天；偏好存 BACKUP_KEY 的 keepDays（0=永久）
- [x] 每次备份（手动/自动）完成后，按批次时间戳删除超过保留天数的旧备份（三类一起清理）；保留天数=0 不自动清理，无法解析时间戳的旧格式跳过避免误删
- [x] 备份 tab 增加「清空全部」按钮（带确认）与每个批次的「删除整批」按钮（带确认）
- [x] 字典四处同步（client.js DICT.en/zh + locale/en.json + locale/zh.json）
- [x] 验证：node --check 两文件 + JSON.parse 两 locale 通过；过期时间判定 7 项用例全部 PASS。仅浏览器半改动，刷新页面生效（备份删除路由本就存在，无需重启 DSH）。

## 备份文件用途标签（2026-12-03，用户反馈看不懂三个文件）
- 用户发图反馈：点一次备份生成三个文件，但没写每个文件是干嘛的。
- 改动 client.js：备份 tab 按钮区上方加用途说明行（backupKindHint，说明配置/进度/书籍三类各存什么）；历史列表每个文件行前加 [配置]/[进度]/[书籍]/[旧格式] 类型标签（按 file.kind 映射）。
- 字典四处同步新增 backupKindHint/backupKindConfig/backupKindProgress/backupKindBooks/backupKindAll（client.js DICT.en/zh + locale/en.json + locale/zh.json）。
- 验证：node --check 两文件 + JSON.parse 两 locale 通过。仅浏览器半改动，刷新生效。

## 备份时间改为北京时间（2026-12-03，用户要求）
- 用户要求：备份时间点改为北京时间，格式 YYYY-MM-DD HH:MM:SS。ask_user_question 确认「文件名和显示都改」。
- client.js 新增 beijingTime(input,sep)（UTC+8，sep='-' 用于文件名）、parseBackupStamp（兼容新北京时间 'YYYY-MM-DD HH-mm-ss' 与旧 UTC 'YYYY-MM-DDTHH-mm-ss-SSSZ'）、formatBackupTime（ISO/文件名 stamp 统一转北京时间显示）。
- 文件名 stamp 由 new Date().toISOString().replace(/[:.]/g,'-') 改为 beijingTime(now,'-')（如 novel-reader-books-2026-12-03 14-09-17.json）；备份完成提示、上次备份时间、批次标签、文件行时间全部走北京时间。
- cleanupOldBackups 用 parseBackupStamp 统一解析批次 key（新旧格式均可）；index.js BACKUP_FILE_RE 增加北京时间格式分支、handleBackupList 把新 stamp 转成带 +08:00 的 ISO，旧 UTC 文件名仍兼容。
- 验证：node --check 两文件 + JSON.parse 两 locale 通过；独立脚本校验北京时间转换/解析/白名单 5 种文件名全 PASS。
- **注意**：index.js 是宿主半，须完全重启 DSH 客户端才生效；若只刷新页面，新北京时间文件名会被旧白名单拒绝保存。旧备份文件（UTC 格式）仍可正常识别、恢复、删除。





## 2026-12-03 发布准备：v1.4.0（用户 m00034 请求）
**需求**：①新增 1.4 版本说明、补版本描述、换最新截图；②代码发布到 GitHub；③插件发布到 npm。
**决策**：版本号升到 1.4.0；截图重截当前最新界面；npm 由用户在交互终端自行发布（本机 token E401 失效）。
**完成项**
- [x] 版本号：package.json 1.3.0→1.4.0，description 补 1.4.0 功能；README 安装示例 1.3.0→1.4.0 并加版本说明
- [x] README：功能特性重写数据备份（三类/保留策略/北京时间）与设置面板（两栏 8 tab）；locale 数 194→214；使用速览、隐私同步；顶部加 v1.4.0 提示
- [x] 文档：PUBLISH.md 重写为 v1.4.0 发布流程（状态/npm/GitHub/市场 PR/校验）；dsh-catalog-entry.yml 中英文描述补 1.4.0
- [x] 截图：docs/screenshot-1.png 重截阅读区（含切章导航、1/233章 · 1/78页），docs/screenshot-2.png 重截数据备份 tab（北京时间 14:08:15、三类标签、保留策略/清空全部）——通过 DSH 窗口 AX 操作 + macOS screencapture 完成
- [x] 校验：node --check client.js/index.js、JSON.parse 三文件、npm pack --dry-run（1.4.0 tarball 28 文件）全通过
- [ ] GitHub：待 git add -A / commit / push origin main
- [ ] npm：待用户交互终端 npm publish --access public
**说明**：本机无 gh CLI/GITHUB_TOKEN，市场 PR 需浏览器手动或用户提供 token；npm token E401 失效且不交互 shell 遇 EOTP 会遮授权链接，故由用户自发布。

## 2026-12-03 追加：GitHub 已推送 + 截图隐私清理（用户 m00304）

**GitHub**：commit `7bcdf1c`（v1.4.0）+ `3930720`（docs 状态更新）已推送 `origin/main`，工作区干净。

**需求（用户 m00304）**：「你的截图中存在我个人信息，这些需要去掉，只保留插件本身的东西即可」，附标注图圈出 DSH 侧边栏。

**审计结论**：个人信息全在 DSH 宿主 UI（左侧栏账号 ID 2112621240、今日费用 ¥1.6531/¥2.4007、昵称「清风定何物”、会话时间戳 12/02 14:39、工作区名；底部状态栏 tok/s、缓存命中、本会话 ¥0.3292、模型名 Hy4 flash）；插件弹窗本身无个人账号。

**处理（全部完成）**
- [x] 用 runtime 自带 Pillow（/Users/zhangxuan/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/bin/python3）按 vision 测得的弹窗矩形裁剪 5 张全屏图：online-search(458,308,1000,898)、sources(287,310,825,890)、search-settings(458,308,1002,898)、online-shelf(284,310,826,890)、online-reading(295,445,1135,860)
- [x] screenshot-1.png 裁掉 y115-145 的 DSH 底部状态栏（保留 1100x115）；screenshot-2.png 裁掉右缘宿主碎片（保留 575x570）
- [x] screenshot-3.png 整张是 DSH 输入框状态栏、无插件内容 → 删除文件并删掉 README.md 第 38-40 行引用
- [x] 删除临时备份目录 docs/.originals（含未裁剪原图，会被 npm pack 打进包）
- [x] 逐张 vision 复核 7 张图：侧边栏/底部状态栏/开始页卡片/输入框四类宿主元素均为「无」
- [x] npm pack --dry-run 确认包内仅含裁剪后截图；grep 确认无 screenshot-3 残留
- [x] commit `dde3b8a` 已推送 origin/main，工作区干净；PUBLISH.md 状态同步更新

**踩坑**：系统 python3 无 Pillow，改用 runtime 内置 python（Pillow 12.3.0）；CUA getScreenshot 在 hy4flash 模型不可用，改用 screencapture -x -R；弹窗边界靠 vision_describe 多次量取才定准（首次并行 6 张 vision 调用 120s 超时，改 2 张/批成功）。

**仍待办**：npm 1.4.0 由用户在交互终端 `npm publish --access public`（本机 token E401）。
