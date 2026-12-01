# 发布状态与剩余步骤（2026-12-01）

## 当前状态

| 事项 | 状态 |
|---|---|
| 代码 / 文档 / 截图 | 完成，main 分支已推送（最新 `12dcea9`） |
| npm 包 `@yyds-dudu/dsh-novel-reader` | **已发布 1.2.0**（2026-12-01T09:26Z），latest = 1.2.0 |
| 发布包内容 | 与仓库代码逐文件 sha256 一致（client.js / index.js / lib/* / locale），四张新截图齐全 |
| GitHub 仓库 | 已推送，SSH over 443 已验证 |
| 市场条目 PR | 分支已推到 fork，**只差建 PR** |

版本号正式值就是 **1.2.0**，仓库 `package.json` 已与之一致。中途失败的 publish 尝试在 npm 侧留下 1.2.1 / 1.2.2「暂存版本」，不会再出现在版本列表里，也无需理会；以后发新版本请直接用更大的号（如 1.2.4 或 1.3.0）。

## 1. 市场 PR（只差这一步）

分支与文件均已就绪：`yyds-dudu/awesome-dsh-plugin` 的 `add-novel-reader` 分支，新增 `data/plugins/yyds-dudu__dsh-novel-reader.yml`（内容 = 本目录 `dsh-catalog-entry.yml`，已比对一致），已跑官方校验 `node scripts/generate-readme.mjs` 通过（13928 条）。

### 方式 A：点一下（最快）

打开下面已带参数的比对页，点绿色 **Create pull request**：

https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/compare/main...yyds-dudu:awesome-dsh-plugin:add-novel-reader?expand=1

标题 `feat: add yyds-dudu/dsh-novel-reader`，正文见本目录 `docs/pr-body.md`。

### 方式 B：给我 GitHub PAT，我建 PR

1. 打开 https://github.com/settings/tokens
2. **Fine-grained token**（或 Classic Token，勾 `public_repo`）
3. Fine-grained 权限至少：`Contents: Read` + `Pull requests: Read and write`
4. 发我，我用 `POST /repos/awesome-dsh-plugin/awesome-dsh-plugin/pulls` 建 PR 并把链接回贴

> 本机没有 `gh` CLI、没有 `GITHUB_TOKEN`、没有 `~/.git-credentials`；SSH key 只授权推自己的 fork，调不了 API。桌面自动化接管浏览器会干扰你正在使用的 Edge，已停止。

## 2. 仓库 About（你自己改，1 分钟）

仓库描述还是旧文案 `DSH小说阅读器，摸鱼神器`。在 https://github.com/yyds-dudu/dsh-novel-reader → 右侧 About 齿轮 → Description 换成：

> DSH 插件：在输入框旁就地阅读小说的面板，支持自动多源检索、txt 下载与多本书书架

Topics 已有 `dsh-plugin`（市场 CI 硬性要求，无需再加）。仓库创建于 2026-11-30，已满 1 天。

## 3. 以后发新版（给自己留档）

```bash
cd /Users/zhangxuan/.dsh/日常对话/dsh-novel-reader
# 1) 改 package.json 的 version（必须大于 1.2.0 且避开 1.2.1 / 1.2.2）
# 2) 交互式终端里发布，遇到 OTP 直接输验证码
npm publish --access public
# 3) 校验
npm view @yyds-dudu/dsh-novel-reader version
```

> npm CLI 在非交互 shell 里遇到 EOTP 时，会把网页授权链接遮成 `***` 并立即退出，所以发布必须在你自己的交互终端里做（或在 npm 设置里生成 Automation token 后由脚本使用）。

## 4. 本地校验（随时可跑）

```bash
cd /Users/zhangxuan/.dsh/日常对话/dsh-novel-reader
node --check client.js
node --check index.js
python3 -c "import json;[json.load(open(f)) for f in ['package.json','locale/en.json','locale/zh.json']];print('JSON OK')"
npm pack --dry-run
```
