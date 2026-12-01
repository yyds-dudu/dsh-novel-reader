# 发布状态与剩余步骤（2026-12-01）

## 当前状态

| 事项 | 状态 |
|---|---|
| 代码 / 文档 / 截图 | 完成，已提交 `e5ea8ee`、`b063142` 并推送 main |
| GitHub 仓库 `yyds-dudu/dsh-novel-reader` | 已推送，SSH over 443 已验证（`Hi yyds-dudu!`） |
| npm 包 `@yyds-dudu/dsh-novel-reader` | **未发布**。线上只有 `0.0.0-stage`、`1.0.0`（latest=1.0.0） |
| npm 登录态 | `npm whoami` = `yyds-dudu`，有效 |
| npm 发布阻塞 | 每次 publish 都报 `EOTP This operation requires a one-time password`；且 1.2.0 / 1.2.1 / 1.2.2 已被失败的尝试占成「暂存版本」，同号重发报 `E409 Cannot publish over previously staged version` |
| 市场条目 PR | 分支已推到 fork，**只差建 PR** |

因为 1.2.x 三个号都被占位，仓库版本已提前改为 **1.2.3**（`b063142` 之后的提交），拿到凭据即可发布。

## 1. npm 发布（需要你提供凭据，二选一）

### 方式 A：Automation token（推荐，一劳永逸）

1. 打开 https://www.npmjs.com/settings/yyds-dudu/tokens
2. **Generate New Token** → **Classic Token**
3. 类型选 **Automation**（跳过 2FA 交互，专供 CI 与脚本发布）
4. 复制生成的 token（形如 `npm_xxx`）发给我
5. 我执行：`cd 本目录 && npm publish --access public`，随后 `npm view @yyds-dudu/dsh-novel-reader version` 校验

> 注意：npm 页面顶部提示「绕过 2FA 的 token 正在收紧」——账号变更在 2026-08 起限制，直连发布 2027-01 起禁用；现在 Automation token 仍可正常发布。

### 方式 B：一次性密码（最快，30 秒有效期）

1. 我在发布前告诉你「准备发布」
2. 你打开验证器 App，读出当前 6 位码发我
3. 我执行 `npm publish --access public --otp <码>`

> 失败原因说明：浏览器里显示 `Authentication Successful` 只代表拿到了登录态，不等于通过单次发布的一次性校验；npm CLI 在 EOTP 时打印的授权 URL 会被遮成 `***` 并立即退出，无法在非交互 shell 里替你走完。

## 2. 市场 PR（两种收尾，任选）

分支与文件均已就绪：`yyds-dudu/awesome-dsh-plugin` 的 `add-novel-reader` 分支，新增 `data/plugins/yyds-dudu__dsh-novel-reader.yml`（内容 = 本目录 `dsh-catalog-entry.yml`），已跑官方校验 `node scripts/generate-readme.mjs` 通过（13928 条）。

### 方式 A：点一下

打开下面已带参数的比对页，点绿色 **Create pull request**：

https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/compare/main...yyds-dudu:awesome-dsh-plugin:add-novel-reader?expand=1

标题 `feat: add yyds-dudu/dsh-novel-reader`，正文见本目录 `docs/pr-body.md`。

### 方式 B：给我 GitHub PAT，我建 PR

1. 打开 https://github.com/settings/tokens
2. **Fine-grained token**（或 Classic Token，勾 `public_repo`）
3. 权限：至少 `Contents: Read` + `Pull requests: Read and write`（Classic 则只需 `public_repo`）
4. 发我，我用 `POST /repos/awesome-dsh-plugin/awesome-dsh-plugin/pulls` 建 PR 并把链接回贴

> 本机没有 `gh` CLI、没有 `GITHUB_TOKEN`、没有 `~/.git-credentials`；SSH key 只授权推自己的 fork，调不了 API。桌面自动化接管浏览器会干扰你正在使用的 Edge，已停止。

## 3. 仓库 About（你自己改，1 分钟）

仓库描述还是旧文案 `DSH小说阅读器，摸鱼神器`。在 https://github.com/yyds-dudu/dsh-novel-reader → 右侧 About 齿轮 → Description 换成：

> DSH 插件：在输入框旁就地阅读小说的面板，支持自动多源检索、txt 下载与多本书书架

Topics 已有 `dsh-plugin`（市场 CI 硬性要求，无需再加）。仓库创建于 2026-11-30，已满 1 天。

## 4. 本地校验（随时可跑）

```bash
cd /Users/zhangxuan/.dsh/日常对话/dsh-novel-reader
node --check client.js
node --check index.js
python3 -c "import json;[json.load(open(f)) for f in ['package.json','locale/en.json','locale/zh.json']];print('JSON OK')"
npm pack --dry-run        # 预演打包内容（26 files / 1.3MB）
```
