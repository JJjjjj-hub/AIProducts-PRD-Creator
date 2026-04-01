export type Platform = 'web' | 'miniprogram' | 'both';

export interface TechStackConfig {
  key: string;
  name: string;
  frontend: string;
  backend: string;
  database: string;
  other?: string[];
  pros: string[];
  cons: string[];
  bestFor: string[];
  learningCurve: 'easy' | 'medium' | 'hard';
  community: 'small' | 'medium' | 'large';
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

export interface AgentRole {
  id: string;
  name: string;
  description: string;
  responsibilities: string[];
  allowedTools: AgentTool[];
  inputFormat: string;
  outputFormat: string;
  constraints?: string[];
  toolChainSpec?: ToolChainSpec;
}

export interface AgentWorkflow {
  roles: AgentRole[];
  executionOrder: 'sequential' | 'parallel' | 'mixed';
  handoffRules: {
    from: string;
    to: string;
    condition: string;
  }[];
}

export type AgentPatternType = 'code_review' | 'requirement_analysis' | 'feature_development' | 'custom';

export interface AgentPattern {
  key: AgentPatternType;
  name: string;
  description: string;
  workflow: AgentWorkflow;
}

export interface PRDDocument {
  title: string;
  version: string;
  createdAt: string;

  overview: {
    background: string;
    targetUsers: string;
    coreValue: string;
    successMetrics: string[];
  };

  coreModules: {
    name: string;
    description: string;
    subFeatures: string[];
  }[];

  pages: PageInterface[];
  database: DatabaseTable[];
  techStack: TechStackConfig;
  techStackReason: string;

  // Agent 协作规范（新增）
  agentWorkflow?: {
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
  };

  priorities: PriorityItem[];
  risks: RiskItem[];

  acceptanceCriteria: {
    functional: string[];
    nonFunctional: string[];
    testScenarios: string[];
  };

  // 验证测试规范（P2 新增）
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
  unit: number; // 百分比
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

// AI 提供商类型
export type AIProvider = 'kimi' | 'openai' | 'anthropic' | 'deepseek' | 'custom';

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  baseURL?: string;
  model: string;
}
