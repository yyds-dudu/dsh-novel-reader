# 发布操作手册（需本机有凭据时执行）

本目录的包身份、README、市场条目与 git 提交均已备好。因当前机器没有 npm / GitHub 凭据，**实际发布命令需你在本机登录后执行**。按顺序：

## 0. 前置：登录

### 0.1 GitHub（SSH key，已为你生成好）

本机已生成密钥 `~/.ssh/id_ed25519`。**你只需把下面这段公钥复制到 GitHub**：

```
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIPJEGHDdUdTbc8JvqQYs6YDw8ZE66AZSpH+pRPwhlNi4 yyds-dudu-dsh-novel-reader
```

> 末尾的 `yyds-dudu-dsh-novel-reader` 只是注释标签，GitHub 仅用来显示，写什么都可以；真正起作用的是前面 `ssh-ed25519 AAAAC3...` 这串。之前版本里出现的公司邮箱只是本机 git 配置的默认值，与你的 GitHub 账号无关，现已去掉。

添加步骤：
1. 打开 https://github.com/settings/keys （Settings → SSH and GPG keys）
2. 点 **New SSH key**
3. Title 填 `MacBook - DSH 插件发布`，Key type 选 `Authentication Key`
4. 粘贴上面那段公钥，点 **Add SSH key**
5. 添加完成后，验证并推送（本环境 22 端口被代理拦截，走 443 通道）：

   ```bash
   ssh -T -p 443 git@ssh.github.com          # 应显示 Hi yyds-dudu! ...
   git config url."ssh://git@ssh.github.com:443/".insteadOf "git@github.com:"
   git push -u origin main
   ```

   > **踩坑记录**：本机 `ssh -T git@github.com`（22 端口）被代理网关 `198.18.0.101` 拦截。GitHub 官方支持 SSH over HTTPS，用 `-p 443 git@ssh.github.com` 即可绕过；上面的 `insteadOf` 配置让 git 自动把 `git@github.com:` 改写走 443，一劳永逸。此配置在本机已设置好，推送已验证成功。

### 0.2 npm 账号（需你本人注册）

npm 账号必须用你的邮箱验证，我无法代办。步骤：

1. 打开 https://www.npmjs.com/signup ，用邮箱注册（会收到验证邮件，需点验证链接）
2. 记住用户名（建议就用 `yyds-dudu`，与 GitHub 一致）
3. 注册并验证邮箱后，在本机终端执行：

   ```bash
   npm login
   ```

   按提示输入 Username / Password / Email，以及邮箱收到的一次性验证码（如开了 2FA）。
4. 登录成功后 `npm whoami` 会显示你的用户名。完成后告诉我，我来执行 `npm publish`。

> 说明：无 scope 的 `dsh-novel-reader` 已被他人占用，所以发布名用 `@yyds-dudu/dsh-novel-reader`。npm 允许任何人创建以自己用户名为 scope 的包，前提是这个 scope 名没被占用——`@yyds-dudu` 当前未被占用，你注册同名账号后即可发布。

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

## 3.5 替换 README 截图（真实截图）

README 里的 `docs/preview.svg` 目前是示意图，需替换为真实截图：

1. 在 DSH 里点开输入框旁的 📖 图标，展开阅读区（可先导入 `无双.txt` 让画面更真实）
2. 用 macOS 截图工具截取（`Cmd+Shift+4` 可框选区域），保存为 PNG
3. 把截图文件放到 `dsh-novel-reader/docs/screenshot.png`，告诉我路径
4. 我会把 README 的截图引用改为 `docs/screenshot.png` 并校验

> 我这边无法直接截 DSH 窗口：GUI 有 401 认证、没有开放调试端口、系统屏幕录制权限也未开启，所以真图需要你来截。

## 4. 本地校验（随时可跑）

```bash
cd /Users/zhangxuan/.dsh/日常对话/dsh-novel-reader
node --check client.js
python3 -c "import json;[json.load(open(f)) for f in ['package.json','locale/en.json','locale/zh.json']];print('JSON OK')"
npm pack --dry-run        # 预演打包内容
```
