// PRD 类型定义

export interface TechStack {
  frontend: string;
  backend: string;
  database: string;
  other?: string[];
}

export interface PageInterface {
  name: string;
  route: string;
  description: string;
  apis: APIEndpoint[];
  components: string[];
}

export interface APIEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  description: string;
  request?: Record<string, any>;
  response?: Record<string, any>;
}

export interface DatabaseTable {
  name: string;
  description: string;
  fields: DatabaseField[];
  indexes?: string[];
}

export interface DatabaseField {
  name: string;
  type: string;
  required: boolean;
  description: string;
  default?: string;
}

export interface RiskItem {
  level: 'high' | 'medium' | 'low';
  description: string;
  solution: string;
}

export interface PriorityItem {
  phase: string;
  features: string[];
  duration: string;
}

export interface PRDDocument {
  title: string;
  version: string;
  createdAt: string;

  // 1. 产品概述
  overview: {
    background: string;
    targetUsers: string;
    coreValue: string;
    successMetrics: string[];
  };

  // 2. 核心功能模块
  coreModules: {
    name: string;
    description: string;
    subFeatures: string[];
  }[];

  // 3. 页面接口清单
  pages: PageInterface[];

  // 数据库设计
  database: DatabaseTable[];

  // 4. 技术选型推荐
  techStack: TechStack;
  techStackReason: string;

  // 5. 开发优先级
  priorities: PriorityItem[];

  // 6. 风险点
  risks: RiskItem[];

  // 7. 验收标准
  acceptanceCriteria: {
    functional: string[];
    nonFunctional: string[];
    testScenarios: string[];
  };
}

export type Platform = 'web' | 'miniprogram' | 'both';
