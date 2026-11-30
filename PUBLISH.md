# 发布操作手册（需本机有凭据时执行）

本目录的包身份、README、市场条目与 git 提交均已备好。因当前机器没有 npm / GitHub 凭据，**实际发布命令需你在本机登录后执行**。按顺序：

## 0. 前置：登录

```bash
# npm 登录（会提示浏览器/一次性密码）
npm login

# GitHub：确认能免密推送（任选一种）
ssh-keygen -t ed25519 -C "zhangxuan9@asiainfo.com"   # 若还没有 key
# 把 ~/.ssh/id_ed25519.pub 添加到 https://github.com/settings/keys
ssh -T git@github.com
```

## 1. 推送 GitHub 公开仓库

```bash
cd /Users/zhangxuan/.dsh/日常对话/dsh-novel-reader
git remote add origin git@github.com:yyds-dudu/dsh-novel-reader.git   # 若已存在可跳过
git branch -M main
git push -u origin main
```

> 仓库 `yyds-dudu/dsh-novel-reader` 已存在且为空（默认分支 main），推送会直接填充。

## 2. 发布 npm

注意：**npm 上无 scope 的 `dsh-novel-reader` 已被他人占用**，因此发布名用 scope 包 `@yyds-dudu/dsh-novel-reader`（安装目标 `@yyds-dudu/dsh-novel-reader@1.0.0`）。

```bash
cd /Users/zhangxuan/.dsh/日常对话/dsh-novel-reader
npm publish --access public
# 验证
npm view @yyds-dudu/dsh-novel-reader version
```

## 3. 提交到市场索引（Awesome DSH Plugin）

市场索引仓库：`https://github.com/awesome-dsh-plugin/awesome-dsh-plugin`，投稿方式是 **PR 加一个文件**：`data/plugins/yyds-dudu__dsh-novel-reader.yml`，内容已在本目录的 `dsh-catalog-entry.yml` 备好。

```bash
# 方式 A：GitHub 网页（最简单）
# 1) 打开 https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/fork 先 fork
# 2) 在 fork 里新建文件 data/plugins/yyds-dudu__dsh-novel-reader.yml
#    粘贴本目录 dsh-catalog-entry.yml 的内容
# 3) 发起 Pull Request

# 方式 B：命令行（需已配置 GitHub 凭据）
git clone https://github.com/<你的账号>/awesome-dsh-plugin.git
cd awesome-dsh-plugin
cp /Users/zhangxuan/.dsh/日常对话/dsh-novel-reader/dsh-catalog-entry.yml data/plugins/yyds-dudu__dsh-novel-reader.yml
git checkout -b add-novel-reader
git add data/plugins/yyds-dudu__dsh-novel-reader.yml
git commit -m 'feat: add yyds-dudu/dsh-novel-reader'
git push -u origin add-novel-reader
# 再到 GitHub 网页发起 PR
```

**提交前注意**（来自市场 `contributing.md` 的硬性要求）：
- 仓库需创建满 1 天（当前 2026-11-30 创建，明天之后提交才不会被 CI 自动拒）。
- 给仓库加 `dsh-plugin` topic：`https://github.com/yyds-dudu/dsh-novel-reader` → Settings → Topics。
- 分类已选 `fun`（摸鱼/娱乐）；描述已按「只说功能、不营销」写。
- `package.json` 已含 `dsh.bundle.patch` + `cordis.patch.yml`，满足可安装要求。
- 不要手动编辑市场仓库的两个 README，它们由脚本从 `data/plugins/*.yml` 生成。

## 4. 本地校验（随时可跑）

```bash
cd /Users/zhangxuan/.dsh/日常对话/dsh-novel-reader
node --check client.js
python3 -c "import json;[json.load(open(f)) for f in ['package.json','locale/en.json','locale/zh.json']];print('JSON OK')"
npm pack --dry-run        # 预演打包内容
```
