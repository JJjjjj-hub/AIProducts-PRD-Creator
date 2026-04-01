export type Platform = 'web' | 'miniprogram' | 'both';

export interface TechStackConfig {
  key: string;
  name: string;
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
  };

  priorities: PriorityItem[];
  risks: RiskItem[];

  acceptanceCriteria: {
    functional: string[];
    nonFunctional: string[];
    testScenarios: string[];
  };
}
