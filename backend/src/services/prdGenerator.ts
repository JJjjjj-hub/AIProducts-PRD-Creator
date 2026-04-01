import OpenAI from 'openai';
import { PRDDocument, Platform, TechStack, AgentWorkflow, VerificationTestSpec } from '../types/prd';

// AI 配置类型
export interface AIConfig {
  provider: 'kimi' | 'openai' | 'anthropic' | 'deepseek' | 'custom';
  apiKey: string;
  baseURL: string;
  model: string;
}

// 创建 OpenAI 客户端（支持多种 AI 提供商）
function createOpenAIClient(aiConfig?: AIConfig): OpenAI {
  if (aiConfig) {
    return new OpenAI({
      apiKey: aiConfig.apiKey,
      baseURL: aiConfig.baseURL,
    });
  }

  // 降级：使用环境变量配置（向后兼容）
  return new OpenAI({
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    baseURL: 'https://api.moonshot.cn/v1',
  });
}

// 获取模型名称
function getModelName(aiConfig?: AIConfig): string {
  if (aiConfig?.model) {
    return aiConfig.model;
  }
  // 默认模型
  return 'moonshot-v1-128k';
}

function formatAgentWorkflow(workflow: AgentWorkflow | undefined): string {
  if (!workflow) return '';

  let result = `\n\nAgent 协作模式：${workflow.patternName}\n`;
  result += `执行顺序：${workflow.executionOrder === 'sequential' ? '顺序执行' : '并行执行'}\n\n`;

  result += '角色定义：\n';
  workflow.roles.forEach((role, index) => {
    result += `\n${index + 1}. ${role.name}\n`;
    result += `   职责：${role.description}\n`;
    result += `   输入：${role.inputFormat}\n`;
    result += `   输出：${role.outputFormat}\n`;
    result += `   工具：${role.allowedTools.join(', ')}\n`;
    if (role.constraints?.length) {
      result += `   约束：${role.constraints.join(', ')}\n`;
    }
  });

  if (workflow.handoffRules.length > 0) {
    result += '\n\n移交规则：\n';
    workflow.handoffRules.forEach((rule) => {
      result += `- ${rule.from} → ${rule.to}（条件：${rule.condition}）\n`;
    });
  }

  return result;
}

const techStackOptions: Record<string, TechStack> = {
  'react-node-mongo': {
    frontend: 'React 18 + TypeScript + Vite + Ant Design / Tailwind CSS',
    backend: 'Node.js + Express + TypeScript',
    database: 'MongoDB + Mongoose',
    other: ['Redis (缓存)', 'JWT (认证)', 'AWS S3 / 阿里云 OSS (文件存储)'],
    pros: ['全栈 JavaScript，开发效率高', 'React 生态丰富', 'Node.js 异步性能好', 'MongoDB 灵活数据模型'],
    cons: ['Node.js 不适合 CPU 密集型', 'MongoDB 事务支持较弱', 'JavaScript 弱类型问题'],
    bestFor: ['快速原型开发', '实时应用', 'I/O 密集型应用', '中小型项目'],
    learningCurve: 'easy',
    community: 'large'
  },
  'vue-node-postgres': {
    frontend: 'Vue 3 + TypeScript + Vite + Element Plus',
    backend: 'Node.js + NestJS + TypeScript',
    database: 'PostgreSQL + Prisma ORM',
    other: ['Redis', 'JWT', 'MinIO (对象存储)'],
    pros: ['Vue 3 组合式 API 清晰', 'NestJS 企业级架构', 'PostgreSQL 功能强大', 'Prisma 类型安全'],
    cons: ['Vue 生态比 React 略小', 'NestJS 学习曲线陡峭', '整体架构较重'],
    bestFor: ['企业级应用', '复杂业务系统', '数据密集型应用', '中大型团队'],
    learningCurve: 'medium',
    community: 'large'
  },
  'next-prisma-postgres': {
    frontend: 'Next.js 14 + App Router + TypeScript + Tailwind CSS + shadcn/ui',
    backend: 'Next.js API Routes + tRPC',
    database: 'PostgreSQL + Prisma',
    other: ['NextAuth.js', 'Vercel (部署)', 'Uploadthing (文件上传)'],
    pros: ['全栈 React 统一体验', 'SSR SEO 友好', 'tRPC 端到端类型安全', 'Vercel 部署简单'],
    cons: ['Next.js 学习成本高', 'SSR 增加复杂度', '部署平台锁定风险'],
    bestFor: ['内容密集型应用', '需要 SEO 的应用', '全栈 TypeScript 项目', '快速上线'],
    learningCurve: 'medium',
    community: 'large'
  },
  'react-springboot-mysql': {
    frontend: 'React 18 + TypeScript + Ant Design',
    backend: 'Spring Boot 3 + Java 17 + MyBatis-Plus',
    database: 'MySQL 8.0',
    other: ['Redis', 'Spring Security', 'MinIO'],
    pros: ['Java 生态成熟稳定', 'Spring Boot 企业级标准', 'MySQL 运维成熟', '并发处理能力强'],
    cons: ['开发效率相对较低', '内存占用较大', '部署配置复杂', '学习曲线陡峭'],
    bestFor: ['大型企业级应用', '金融系统', '高并发系统', '长期维护项目'],
    learningCurve: 'hard',
    community: 'large'
  },
  'react-go-postgres': {
    frontend: 'React 18 + TypeScript + Ant Design',
    backend: 'Go 1.21 + Gin / Echo + GORM',
    database: 'PostgreSQL + GORM',
    other: ['Redis', 'JWT', 'Docker'],
    pros: ['Go 性能优异', '编译型语言部署简单', '内存占用低', '适合微服务架构'],
    cons: ['Go 生态相对较小', '错误处理较繁琐', 'ORM 功能相对简单'],
    bestFor: ['高性能后端', '微服务架构', '云原生应用', 'DevOps 工具'],
    learningCurve: 'medium',
    community: 'medium'
  },
  'vue-django-postgres': {
    frontend: 'Vue 3 + TypeScript + Element Plus',
    backend: 'Python 3.11 + Django 4.2 + Django REST Framework',
    database: 'PostgreSQL + Django ORM',
    other: ['Redis', 'Celery (异步任务)', 'MinIO'],
    pros: ['Python 语法简洁开发快', 'Django 开箱即用', 'Admin 后台自动生成', 'AI 集成方便'],
    cons: ['Python 性能相对较慢', 'GIL 限制多线程', 'Django 较重不够灵活'],
    bestFor: ['快速开发', '内容管理系统', '数据分析应用', 'AI 集成应用'],
    learningCurve: 'easy',
    community: 'large'
  },
  'react-rust-postgres': {
    frontend: 'React 18 + TypeScript + Tailwind CSS',
    backend: 'Rust + Actix-web / Axum + SQLx',
    database: 'PostgreSQL + SQLx',
    other: ['Redis', 'Tokio (异步运行时)', 'Prometheus (监控)'],
    pros: ['Rust 内存安全', '极致性能', '并发安全编译期检查', 'WebAssembly 支持好'],
    cons: ['学习曲线非常陡峭', '开发速度较慢', '生态相对较小', '编译时间较长'],
    bestFor: ['高性能系统', '系统编程', '区块链应用', '安全关键应用'],
    learningCurve: 'hard',
    community: 'medium'
  },
  'angular-dotnet-sqlserver': {
    frontend: 'Angular 17 + TypeScript + Material UI',
    backend: '.NET 8 + ASP.NET Core + Entity Framework',
    database: 'SQL Server 2022',
    other: ['Azure AD (认证)', 'Azure Blob Storage', 'SignalR (实时通信)'],
    pros: ['微软生态企业级支持', 'Angular 框架完整规范统一', '.NET 性能持续提升', 'Azure 云服务集成好'],
    cons: ['Angular 学习成本高', '灵活性不如 React/Vue', '主要面向企业市场'],
    bestFor: ['微软生态企业', '企业级应用', 'Windows 环境', '内部管理系统'],
    learningCurve: 'medium',
    community: 'large'
  }
};

function getTechStackConfig(stackKey: string): TechStack {
  return techStackOptions[stackKey] || techStackOptions['react-node-mongo'];
}

function getPlatformDescription(platform: Platform): string {
  const descriptions = {
    web: 'Web 网页应用',
    miniprogram: '微信小程序',
    both: 'Web 网页应用 + 微信小程序'
  };
  return descriptions[platform];
}

export async function generatePRD(
  requirement: string,
  techStackKey: string,
  platform: Platform,
  agentWorkflow?: AgentWorkflow,
  verificationTests?: VerificationTestSpec,
  aiConfig?: AIConfig
): Promise<PRDDocument> {
  const techStack = getTechStackConfig(techStackKey);
  const platformDesc = getPlatformDescription(platform);
  const agentWorkflowDesc = formatAgentWorkflow(agentWorkflow);

  const systemPrompt = `你是一个专业的产品经理和技术架构师，擅长将一句话需求转化为详细、可开发、可评审、可维护的产品需求文档（PRD）。

你需要生成结构化的 PRD，包含以下 7 个核心部分：

1. 产品概述：背景、目标用户、核心价值、成功指标
2. 核心功能模块：功能列表和子功能
3. 页面接口清单：页面路由、API 接口（含请求/响应格式）、组件清单
4. 技术选型推荐：前后端技术栈及选型理由
5. 开发优先级：分阶段开发计划（含时间估算）
6. 风险点：技术/业务风险及应对方案
7. 验收标准：功能验收、非功能验收、测试场景

针对数据库设计，需要包含：
- 表名、描述、字段定义（名称、类型、必填、描述、默认值）
- 索引设计

输出必须是合法的 JSON 格式，严格按照以下结构：

{
  "title": "产品名称",
  "version": "1.0.0",
  "createdAt": "2024-01-01",
  "overview": {
    "background": "背景描述",
    "targetUsers": "目标用户",
    "coreValue": "核心价值",
    "successMetrics": ["指标1", "指标2"]
  },
  "coreModules": [
    {
      "name": "模块名",
      "description": "模块描述",
      "subFeatures": ["子功能1", "子功能2"]
    }
  ],
  "pages": [
    {
      "name": "页面名称",
      "route": "/path",
      "description": "页面描述",
      "apis": [
        {
          "method": "GET",
          "path": "/api/xxx",
          "description": "接口描述",
          "request": {},
          "response": {}
        }
      ],
      "components": ["组件1", "组件2"]
    }
  ],
  "database": [
    {
      "name": "表名",
      "description": "表描述",
      "fields": [
        {
          "name": "字段名",
          "type": "string/number/boolean/datetime",
          "required": true/false,
          "description": "字段描述",
          "default": "默认值"
        }
      ],
      "indexes": ["索引1"]
    }
  ],
  "techStack": {
    "frontend": "前端技术栈",
    "backend": "后端技术栈",
    "database": "数据库",
    "other": ["其他技术"]
  },
  "techStackReason": "技术选型理由",
  "priorities": [
    {
      "phase": "第一阶段",
      "features": ["功能1", "功能2"],
      "duration": "2周"
    }
  ],
  "risks": [
    {
      "level": "high/medium/low",
      "description": "风险描述",
      "solution": "解决方案"
    }
  ],
  "acceptanceCriteria": {
    "functional": ["功能验收1"],
    "nonFunctional": ["非功能验收1"],
    "testScenarios": ["测试场景1"]
  }
}`;

  const userPrompt = `请根据以下需求生成完整的 PRD：

需求描述：${requirement}

目标平台：${platformDesc}

技术栈：
- 前端：${techStack.frontend}
- 后端：${techStack.backend}
- 数据库：${techStack.database}
- 其他：${techStack.other?.join(', ') || '无'}

${agentWorkflowDesc}

要求：
1. 内容要具体、可落地开发，避免空泛描述
2. API 接口要包含完整的请求和响应示例
3. 数据库表结构要包含所有必要字段
4. 风险评估要真实、有针对性
5. 开发优先级要合理、可执行
6. 如果是微信小程序，需要考虑微信特有的接口和限制
${agentWorkflow ? '7. 必须包含 agentWorkflow 字段，使用用户定义的协作模式' : ''}

请直接返回 JSON 数据，不要包含任何其他说明文字。`;

  try {
    const client = createOpenAIClient(aiConfig);
    const model = getModelName(aiConfig);

    const response = await client.chat.completions.create({
      model: model,
      max_tokens: 8000,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    });

    const content = response.choices[0]?.message?.content || '';

    // 提取 JSON 内容
    let jsonStr = content;
    const jsonMatch = content.match(/```json\s*([\s\S]*?)```/) ||
                      content.match(/```\s*([\s\S]*?)```/) ||
                      content.match(/(\{[\s\S]*\})/);

    if (jsonMatch) {
      jsonStr = jsonMatch[1] || jsonMatch[0];
    }

    const prdData = JSON.parse(jsonStr.trim()) as PRDDocument;

    // 确保 techStack 使用用户选择的配置
    prdData.techStack = techStack;
    prdData.createdAt = new Date().toISOString().split('T')[0];

    // 合并用户配置的 Agent 协作模式
    if (agentWorkflow) {
      prdData.agentWorkflow = agentWorkflow;
    }

    // 合并用户配置的验证测试规范
    if (verificationTests) {
      prdData.verificationTests = verificationTests;
    }

    return prdData;
  } catch (error) {
    console.error('Kimi API 调用失败:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`生成 PRD 失败: ${errorMessage}`);
  }
}
