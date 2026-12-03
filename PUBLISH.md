# 发布状态与剩余步骤（2026-12-03 更新，截图隐私清理）

## 当前状态

| 事项 | 状态 |
|---|---|
| 代码 / 文档 / 截图 | v1.4.0 已完成并推送；截图已清理宿主 UI 个人信息（`7bcdf1c`、`dde3b8a`） |
| 版本号 | `package.json` / README 安装示例均为 **1.4.0**；线上 npm latest 仍为 1.2.0 |
| npm 包 `@yyds-dudu/dsh-novel-reader` | **待由用户在交互终端发布 1.4.0**（本机 npm token 401 失效，非交互 shell 遇 EOTP 会把授权链接遮成 `***` 并退出） |
| GitHub 仓库 | SSH over 443 已验证；`7bcdf1c`（v1.4.0）+ `dde3b8a`（截图隐私清理）均已推送到 `origin/main`，工作区干净 |
| 市场条目 PR | fork 分支 `add-novel-reader` 此前已就绪；若条目描述需同步 v1.4.0，用本目录 `dsh-catalog-entry.yml` 更新后再建 PR |

v1.4.0 主要内容：配置 / 进度 / 书籍三类独立备份与恢复、备份保留策略（1/3/7/30 天或永久）、北京时间显示、批量删除书源与一键探测、设置页左右两栏 8 个 tab。

## 1. 发布 npm（你在交互终端执行）

本机 npm token 已失效（`npm whoami` 返回 E401），这一步只能你在自己的交互终端做：

```bash
cd /Users/zhangxuan/.dsh/日常对话/dsh-novel-reader
# 若已重新登录可跳过；未登录则先 npm login（可能需要浏览器 OTP）
npm publish --access public
npm view @yyds-dudu/dsh-novel-reader version   # 期望输出 1.4.0
```

> 注意：每次失败的 publish 尝试可能在 npm 侧留下不可再用的暂存版本号，若发布失败，下次请换更大的号（如 1.4.1）。

## 2. GitHub（已完成）

v1.4.0 提交 `7bcdf1c`（feat: v1.4.0 三类备份、保留策略、北京时间与设置面板两栏）已推送到 `origin/main`；SSH over 443 已验证可用。

## 3. 市场 PR（待办）

分支与文件此前已就绪：`yyds-dudu/awesome-dsh-plugin` 的 `add-novel-reader` 分支，新增 `data/plugins/yyds-dudu__dsh-novel-reader.yml`（内容 = 本目录 `dsh-catalog-entry.yml`）。本轮 `dsh-catalog-entry.yml` 已更新 v1.4.0 描述，若 PR 尚未合并，请把新版内容同步到该分支文件后再建 PR：

https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/compare/main...yyds-dudu:awesome-dsh-plugin:add-novel-reader?expand=1

标题 `feat: add yyds-dudu/dsh-novel-reader`，正文见本目录 `docs/pr-body.md`。本机没有 `gh` CLI / `GITHUB_TOKEN`，SSH key 只授权推自己的 fork，调不了 GitHub API；建 PR 请在浏览器点一下，或给我 Fine-grained token（至少 `Contents: Read` + `Pull requests: Read and write`）。

## 4. 仓库 About（你自己改，1 分钟）

在 https://github.com/yyds-dudu/dsh-novel-reader → 右侧 About 齿轮 → Description 换成：

> DSH 插件：在输入框旁就地阅读小说的面板，支持并发多源检索、三类备份与恢复、txt 下载与多本书书架

Topics 保留 `dsh-plugin`（市场 CI 硬性要求）。

## 5. 本地校验（随时可跑）

```bash
cd /Users/zhangxuan/.dsh/日常对话/dsh-novel-reader
node --check client.js
node --check index.js
python3 -c "import json;[json.load(open(f)) for f in ['package.json','locale/en.json','locale/zh.json']];print('JSON OK')"
npm pack --dry-run
```
