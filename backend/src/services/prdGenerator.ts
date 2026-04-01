import OpenAI from 'openai';
import { PRDDocument, Platform, TechStack, AgentWorkflow } from '../types/prd';

let openai: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openai) {
    openai = new OpenAI({
      apiKey: process.env.ANTHROPIC_API_KEY || '',
      baseURL: 'https://api.moonshot.cn/v1',
    });
  }
  return openai;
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
    other: ['Redis (缓存)', 'JWT (认证)', 'AWS S3 / 阿里云 OSS (文件存储)']
  },
  'vue-node-postgres': {
    frontend: 'Vue 3 + TypeScript + Vite + Element Plus',
    backend: 'Node.js + Express/NestJS + TypeScript',
    database: 'PostgreSQL + Prisma ORM',
    other: ['Redis', 'JWT', 'MinIO (对象存储)']
  },
  'next-prisma-postgres': {
    frontend: 'Next.js 14 + App Router + TypeScript + Tailwind CSS + shadcn/ui',
    backend: 'Next.js API Routes + tRPC',
    database: 'PostgreSQL + Prisma',
    other: ['NextAuth.js', 'Vercel (部署)', 'Uploadthing (文件上传)']
  },
  'react-springboot-mysql': {
    frontend: 'React 18 + TypeScript + Ant Design',
    backend: 'Spring Boot 3 + Java 17 + MyBatis-Plus',
    database: 'MySQL 8.0',
    other: ['Redis', 'Spring Security', 'MinIO']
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
  agentWorkflow?: AgentWorkflow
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
    const response = await getOpenAIClient().chat.completions.create({
      model: 'moonshot-v1-128k',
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

    return prdData;
  } catch (error) {
    console.error('Kimi API 调用失败:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`生成 PRD 失败: ${errorMessage}`);
  }
}
