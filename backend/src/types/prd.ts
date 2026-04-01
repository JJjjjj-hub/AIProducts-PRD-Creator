// PRD 类型定义

export interface TechStack {
  frontend: string;
  backend: string;
  database: string;
  other?: string[];
  pros?: string[];
  cons?: string[];
  bestFor?: string[];
  learningCurve?: 'easy' | 'medium' | 'hard';
  community?: 'small' | 'medium' | 'large';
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

// Agent 协作相关类型
export type AgentTool =
  | 'read'
  | 'edit'
  | 'write'
  | 'grep'
  | 'glob'
  | 'bash'
  | 'web_search'
  | 'ask_user';

export interface AgentRole {
  id: string;
  name: string;
  description: string;
  responsibilities: string[];
  allowedTools: AgentTool[];
  inputFormat: string;
  outputFormat: string;
  constraints?: string[];
}

export type AgentPatternType = 'code_review' | 'requirement_analysis' | 'feature_development' | 'custom';

// 工具链规范相关类型
export interface ToolConstraint {
  tool: AgentTool;
  enabled: boolean;
  requireApproval?: boolean;
  preConditions?: string[];
  postActions?: string[];
  paramConstraints?: {
    allowedCommands?: string[];
    forbiddenPatterns?: string[];
    maxFileSize?: number;
    allowedPaths?: string[];
    forbiddenPaths?: string[];
  };
  timeout?: number;
  retryPolicy?: {
    maxRetries: number;
    backoffType: 'fixed' | 'exponential';
  };
}

export interface ToolChainRule {
  id: string;
  name: string;
  description: string;
  beforeTools: AgentTool[];
  afterTools: AgentTool[];
  condition: string;
  mandatory: boolean;
}

export interface ToolChainSpec {
  globalRules: {
    maxConcurrentTools: number;
    requireConfirmation: boolean;
    logAllOperations: boolean;
    dryRunMode: boolean;
  };
  roleToolChains: {
    roleId: string;
    roleName: string;
    toolConstraints: ToolConstraint[];
    executionRules: ToolChainRule[];
  }[];
}

export interface AgentWorkflow {
  pattern: AgentPatternType;
  patternName: string;
  roles: AgentRole[];
  executionOrder: string;
  handoffRules: {
    from: string;
    to: string;
    condition: string;
  }[];
  toolChainSpec?: ToolChainSpec;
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

  // Agent 协作规范（新增）
  agentWorkflow?: AgentWorkflow;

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

  // 验证测试规范（新增）
  verificationTests?: VerificationTestSpec;
}

// 验证测试相关类型
export type TestType = 'unit' | 'integration' | 'e2e' | 'performance' | 'security';
export type TestPriority = 'critical' | 'high' | 'medium' | 'low';

export interface TestCase {
  id: string;
  name: string;
  description: string;
  type: TestType;
  priority: TestPriority;
  module: string;
  preconditions: string[];
  steps: string[];
  expectedResult: string;
  testData?: string;
  automation: boolean;
}

export interface TestCoverage {
  module: string;
  unit: number;
  integration: number;
  e2e: number;
  requirement: number;
}

export interface BoundaryScenario {
  name: string;
  description: string;
  input: string;
  expectedBehavior: string;
  risk: 'high' | 'medium' | 'low';
}

export interface TestDataRequirement {
  name: string;
  type: 'static' | 'dynamic' | 'generated';
  quantity: string;
  format: string;
  sensitive: boolean;
  gdpr?: boolean;
}

export interface VerificationTestSpec {
  globalStrategy: {
    coverageTarget: {
      unit: number;
      integration: number;
      e2e: number;
      overall: number;
    };
    automationTarget: number;
    testPattern: 'tdd' | 'bdd' | 'traditional';
    ciIntegration: boolean;
  };
  testCases: TestCase[];
  coverage: TestCoverage[];
  boundaryScenarios: BoundaryScenario[];
  testData: TestDataRequirement[];
  tools: {
    unit: string;
    integration: string;
    e2e: string;
    coverage: string;
    mock: string;
  };
}

export type Platform = 'web' | 'miniprogram' | 'both';


// AI 配置类型
export interface AIConfig {
  provider: 'kimi' | 'openai' | 'anthropic' | 'deepseek' | 'custom';
  apiKey: string;
  baseURL: string;
  model: string;
}
