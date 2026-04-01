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

  priorities: PriorityItem[];
  risks: RiskItem[];

  acceptanceCriteria: {
    functional: string[];
    nonFunctional: string[];
    testScenarios: string[];
  };
}
