# 🤖 AI PRD 生成器

> 输入一句话需求，自动生成标准化、可开发、可评审、可维护的产品需求文档（PRD）

## ✨ 功能特性

- 📝 **智能生成**：基于 Claude AI，将一句话需求转化为完整 PRD
- 🎯 **多平台支持**：支持 Web 网页应用和微信小程序
- 🛠 **技术栈自选**：提供多种前后端技术组合方案
- 📋 **完整结构**：包含 7 大核心章节：
  1. 产品概述
  2. 核心功能模块
  3. 页面接口清单
  4. 技术选型推荐
  5. 开发优先级
  6. 风险点与应对方案
  7. 验收标准
- 💾 **多格式导出**：支持 Markdown、PDF、Word 格式
- 🔗 **数据库设计**：自动生成数据表结构

## 🚀 快速开始

### 环境要求

- Node.js 18+
- pnpm 或 npm
- Anthropic API Key

### 安装步骤

1. **克隆项目**
```bash
git clone <your-repo-url>
cd ai-prd-generator
```

2. **安装依赖**
```bash
# 安装根依赖
npm install

# 安装后端依赖
cd backend && npm install

# 安装前端依赖
cd ../frontend && npm install
```

3. **配置环境变量**
```bash
cp .env.example backend/.env
# 编辑 backend/.env，添加你的 ANTHROPIC_API_KEY
```

4. **启动开发服务器**
```bash
# 在项目根目录
npm run dev
```

访问 http://localhost:3000 开始使用

## 📖 使用指南

### 1. 输入需求

在首页输入框中描述你的产品需求，例如：
> "开发一个在线学习平台，支持视频课程、作业提交、学习进度跟踪和证书生成"

### 2. 配置选项

- **目标平台**：Web / 微信小程序 / 两者都要
- **技术栈**：React+Node、Vue+Node、Next.js、Spring Boot 等多种组合

### 3. 生成 PRD

点击"生成 PRD"按钮，AI 将自动生成完整的产品需求文档

### 4. 预览与导出

- 在预览页面查看 PRD 的各个章节
- 支持导出为 Markdown、PDF、Word 格式

## 🏗 技术架构

### 前端
- **框架**：React 18 + TypeScript
- **UI 库**：Ant Design 5
- **构建工具**：Vite

### 后端
- **框架**：Node.js + Express
- **AI 集成**：Anthropic Claude API
- **文档生成**：
  - Markdown: 原生实现
  - PDF: Puppeteer
  - Word: docx.js

## 📁 项目结构

```
ai-prd-generator/
├── backend/              # 后端服务
│   ├── src/
│   │   ├── index.ts      # 入口文件
│   │   ├── types/        # 类型定义
│   │   ├── services/     # 业务服务
│   │   │   ├── prdGenerator.ts    # PRD 生成
│   │   │   └── prdToMarkdown.ts   # Markdown 转换
│   │   └── routes/       # 路由
│   └── package.json
├── frontend/             # 前端应用
│   ├── src/
│   │   ├── App.tsx       # 主组件
│   │   ├── components/   # 组件
│   │   │   ├── InputStep.tsx
│   │   │   ├── ConfigStep.tsx
│   │   │   ├── PreviewStep.tsx
│   │   │   └── ExportStep.tsx
│   │   └── types/        # 类型定义
│   └── package.json
└── package.json
```

## 🔧 可用技术栈

| 技术栈 | 前端 | 后端 | 数据库 |
|--------|------|------|--------|
| React + Node + MongoDB | React 18 + TypeScript + Vite + Ant Design | Node.js + Express + TypeScript | MongoDB + Mongoose |
| Vue + Node + PostgreSQL | Vue 3 + TypeScript + Vite + Element Plus | Node.js + NestJS + TypeScript | PostgreSQL + Prisma |
| Next.js + tRPC + PostgreSQL | Next.js 14 + Tailwind CSS + shadcn/ui | Next.js API Routes + tRPC | PostgreSQL + Prisma |
| React + Spring Boot + MySQL | React 18 + TypeScript + Ant Design | Spring Boot 3 + Java 17 | MySQL 8.0 |

## 🔐 环境变量

| 变量名 | 说明 | 必填 |
|--------|------|------|
| `ANTHROPIC_API_KEY` | Anthropic API 密钥 | 是 |
| `PORT` | 后端服务端口 | 否（默认 3001） |

## 📝 API 文档

### 生成 PRD
```http
POST /api/generate-prd
Content-Type: application/json

{
  "requirement": "产品需求描述",
  "techStack": "react-node-mongo",
  "platform": "web"
}
```

### 导出文档
```http
POST /api/export/{format}
Content-Type: application/json

# format: markdown | pdf | word
# body: PRDDocument JSON
```

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📄 License

MIT License