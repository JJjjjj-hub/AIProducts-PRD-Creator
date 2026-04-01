# AI PRD 生成器

智能产品需求文档生成工具，基于 AI 将一句话需求转化为完整的可执行开发手册。

![PRD Generator](https://img.shields.io/badge/AI-PRD%20Generator-black)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript)

## ✨ 特性

- 🤖 **AI 驱动** - 基于 Kimi API 智能生成 PRD
- 📝 **完整规范** - 包含产品概述、功能模块、API 接口、数据库设计
- 👥 **Agent 协作** - 定义 AI 角色分工（研究员、架构师、开发者等）
- 🔧 **工具链规范** - 配置 Agent 可用工具及安全约束
- ✅ **验证测试** - 自动生成测试用例和覆盖率目标
- 📄 **多格式导出** - 支持 Markdown、PDF、Word 导出

## 🚀 快速开始

### 方式一：使用 Docker（推荐）

```bash
docker-compose up -d
# 访问 http://localhost:3000
```

### 方式二：手动部署

#### 1. 获取 Kimi API Key

1. 访问 [Kimi 开放平台](https://platform.moonshot.cn/)
2. 注册账号并创建 API Key
3. 复制 API Key（格式：`sk-xxxxxxxx`）

#### 2. 部署后端

**使用 Railway（免费）**

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template)

或者手动：

```bash
cd backend

# 配置环境变量
cp .env.example .env
# 编辑 .env，填入你的 API Key

npm install
npm run dev
# 后端运行在 http://localhost:3001
```

#### 3. 部署前端

**使用 Vercel（免费）**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

或者手动：

```bash
cd frontend

# 配置 API 地址
# 编辑 src/config.ts，修改 API_BASE_URL

npm install
npm run dev
# 前端运行在 http://localhost:3000
```

## 🏗️ 项目结构

```
ai-prd-generator/
├── frontend/          # React + TypeScript 前端
│   ├── src/
│   │   ├── components/
│   │   ├── types/
│   │   └── App.tsx
│   └── package.json
├── backend/           # Node.js + Express 后端
│   ├── src/
│   │   ├── services/
│   │   ├── routes/
│   │   └── index.ts
│   └── package.json
└── docker-compose.yml
```

## 📖 使用指南

### 1. 输入需求

在输入框中描述你的产品需求，例如：

> 一个类似 TikTok 的短视频分享平台，用户可以录制 15-60 秒视频，添加滤镜和音乐，关注其他用户，点赞评论。

### 2. 配置选项

- **目标平台**：Web、小程序、或两者
- **技术栈**：React/Vue + Node.js/Python/Go + 数据库

### 3. Agent 协作设计（可选）

定义 AI 角色分工：
- **研究员** - 分析需求和技术方案
- **架构师** - 设计系统架构
- **开发者** - 编写代码
- **测试员** - 验证功能

### 4. 工具链规范（可选）

配置每个 Agent 可用的工具：
- 读取文件
- 编辑文件
- 执行命令
- 搜索代码
- 安全约束（禁止 `rm -rf` 等）

### 5. 验证测试（可选）

设置测试覆盖率目标：
- 单元测试覆盖率
- 集成测试覆盖率
- E2E 测试覆盖率
- 测试用例管理

### 6. 生成 PRD

点击生成，AI 将输出完整的产品需求文档。

### 7. 导出文档

支持导出为：
- **Markdown** - 适合 GitHub、Notion
- **PDF** - 适合打印、邮件发送
- **Word** - 适合进一步编辑

## 🛠️ 本地开发

### 环境要求

- Node.js 18+
- npm 9+
- Kimi API Key

### 启动开发服务器

```bash
# 终端 1：启动后端
cd backend
npm install
cp .env.example .env
# 编辑 .env 填入 API Key
npm run dev

# 终端 2：启动前端
cd frontend
npm install
npm run dev
```

访问 http://localhost:3000

## 📝 环境变量

### 后端 (.env)

| 变量名 | 说明 | 必填 |
|--------|------|------|
| `ANTHROPIC_API_KEY` | Kimi API Key | ✅ |
| `PORT` | 服务端口号 | 否，默认 3001 |
| `ALLOWED_ORIGIN` | 允许的跨域来源 | 否，默认全部 |

### 前端 (.env)

| 变量名 | 说明 | 必填 |
|--------|------|------|
| `VITE_API_URL` | 后端 API 地址 | 否，默认 /api |

## 🤝 贡献

欢迎提交 Issue 和 PR！

## 📄 许可

MIT License

## 🤖 支持的 AI 提供商

| 提供商 | 特点 | 模型 |
|--------|------|------|
| **Kimi** (月之暗面) | 国产，速度快，中文好 | moonshot-v1-8k/32k/128k |
| **OpenAI** | 国际主流，GPT-4 | gpt-4, gpt-3.5-turbo |
| **Anthropic** | Claude 3，长文本 | claude-3-opus/sonnet/haiku |
| **DeepSeek** | 国产开源，性价比高 | deepseek-chat, deepseek-coder |
| **自定义** | 任何 OpenAI 格式 API | 任意 |

## 🔐 安全说明

- **API Key 存储在浏览器本地** (localStorage)，不会上传到服务器
- 如果使用公共后端，**不会暴露你的 API Key**
- 推荐自建后端以获得最佳安全性和性能

## 🚀 快速开始（用户版）

### 1. 获取 API Key

选择你喜欢的 AI 提供商，注册并获取 API Key：
- [Kimi](https://platform.moonshot.cn/) - 推荐国内用户
- [OpenAI](https://platform.openai.com/) - 推荐国际用户
- [DeepSeek](https://platform.deepseek.com/) - 性价比之选
- [Anthropic](https://console.anthropic.com/) - 长文本处理

### 2. 配置 AI 服务

点击右上角 **"配置 AI"** 按钮，选择提供商并填入 API Key。

### 3. 生成 PRD

输入你的产品需求，点击生成即可。

