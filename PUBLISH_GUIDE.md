# 🚀 GitHub 发布指南

## 方法一：使用 GitHub CLI（推荐，2分钟完成）

### 1. 安装 GitHub CLI

**macOS:**
```bash
brew install gh
```

**Windows:**
```powershell
winget install --id GitHub.cli
```

### 2. 登录 GitHub

```bash
gh auth login
# 按提示选择：HTTPS / Y / Login with a web browser
```

### 3. 创建仓库并上传

```bash
# 进入项目目录
cd /Users/mac/ai-prd-generator

# 初始化 Git
git init

# 添加所有文件（除了 .gitignore 中排除的）
git add .

# 提交
git commit -m "🎉 Initial commit: AI PRD Generator"

# 在 GitHub 创建仓库（会提示你输入仓库名）
gh repo create

# 按提示选择：
# ? What would you like to do? Push an existing local repository to GitHub
# ? Path to local repository: （直接回车）
# ? Repository name: ai-prd-generator
# ? Repository owner: （你的用户名）
# ? Description: 智能产品需求文档生成工具
# ? Visibility: Public
# ? Would you like to add a .gitignore? No（我们已经有啦）
# ? Would you like to add a license? No（我们已经有啦）
# ? This will add the "origin" remote... Yes
```

✅ 完成！你的代码已经在 GitHub 上了。

---

## 方法二：手动上传（5分钟）

### 1. 在 GitHub 网页创建仓库

1. 打开 https://github.com/new
2. 填写信息：
   - **Repository name**: `ai-prd-generator`
   - **Description**: 智能产品需求文档生成工具
   - **Public** ✅（选中）
   - **Add a README file**: ❌（不选，我们已有）
   - **Add .gitignore**: ❌（不选，我们已有）
   - **Choose a license**: ❌（不选，我们已有）
3. 点击 **Create repository**

### 2. 本地推送到 GitHub

```bash
cd /Users/mac/ai-prd-generator

# 初始化 Git
git init

# 添加远程仓库（将 YOUR_USERNAME 替换为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/ai-prd-generator.git

# 添加所有文件
git add .

# 提交
git commit -m "🎉 Initial commit: AI PRD Generator"

# 推送到 GitHub
git push -u origin main
# 如果报错说 main 不存在，先执行：git branch -m master main
```

✅ 完成！

---

## 方法三：GitHub Desktop（图形界面）

1. 下载 [GitHub Desktop](https://desktop.github.com/)
2. File → Add local repository
3. 选择 `/Users/mac/ai-prd-generator` 文件夹
4. 填写提交信息，点击 Commit
5. 点击 Publish repository
6. 选择 Public，点击 Publish

---

## 🔒 安全检查清单

上传前确保以下文件**不会被提交**：

- [x] `backend/.env` - 已添加到 .gitignore
- [x] `frontend/.env` - 已添加到 .gitignore
- [x] `node_modules/` - 已添加到 .gitignore
- [x] 任何包含 API Key 的文件

### 验证方法

```bash
# 检查即将提交的文件
git status

# 确保没有 .env 文件
# 确保没有 node_modules 文件夹

# 如果发现有不该提交的文件
git rm --cached 文件名
echo "文件名" >> .gitignore
```

---

## 📝 发布后配置

### 1. 设置仓库信息

在 GitHub 仓库页面：
- 点击 ⚙️ Settings
- 勾选：
  - [x] Issues（允许用户反馈问题）
  - [x] Discussions（允许讨论）
- 取消勾选：
  - [ ] Wikis（不需要）
  - [ ] Projects（不需要）

### 2. 添加 Topics（标签）

在仓库页面右侧，点击齿轮添加标签：
- `prd`
- `ai`
- `product-management`
- `documentation`
- `kimi`
- `react`
- `typescript`

### 3. 发布 Release（可选）

```bash
# 打标签
git tag -a v1.0.0 -m "First stable release"
git push origin v1.0.0
```

然后在 GitHub 页面 → Releases → Create a new release

---

## 🎉 完成后的样子

你的仓库地址将是：
```
https://github.com/YOUR_USERNAME/ai-prd-generator
```

README 会显示：
- 📖 项目介绍
- 🚀 快速开始
- 📷 使用截图（如果你添加了）
- 📝 详细文档

---

## 💡 后续维护

当别人使用你的项目时：

1. **Issue 反馈** - 用户会在 Issues 页面提交 bug 或建议
2. **Pull Request** - 其他人可能会贡献代码改进
3. **Star 数量** - 衡量项目受欢迎程度

---

## ❓ 常见问题

### Q: 我的 API Key 会不会泄露？
A: 不会，因为：
- `.env` 文件已在 `.gitignore` 中
- 提交前已通过安全检查

### Q: 别人用我的代码需要付 API 费用吗？
A: 是的，每个用户需要自己注册 Kimi 并获取 API Key。

### Q: 我想添加截图到 README 怎么办？
A: 
1. 截图保存到仓库的 `screenshots/` 文件夹
2. 在 README 中使用相对路径：
   ```markdown
   ![界面截图](./screenshots/demo.png)
   ```

### Q: 如何更新已发布的代码？
A:
```bash
# 修改代码后
git add .
git commit -m "描述你的修改"
git push
```

---

需要帮助？随时问我！
