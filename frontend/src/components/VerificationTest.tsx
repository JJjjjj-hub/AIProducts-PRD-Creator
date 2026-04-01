import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Space,
  Typography,
  Select,
  Tag,
  Input,
  InputNumber,
  Form,
  Collapse,
  List,
  Badge,
  Alert,
  Tabs,
  Progress,
  Tooltip,
  Switch,
  Slider,
  Table,
} from 'antd';
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CheckCircleOutlined,
  ExperimentOutlined,
  SafetyOutlined,
  ThunderboltOutlined,
  BugOutlined,
  DatabaseOutlined,
  CodeOutlined,
  FileProtectOutlined,
} from '@ant-design/icons';
import type {
  TestCase,
  TestType,
  TestPriority,
  VerificationTestSpec,
  BoundaryScenario,
  TestDataRequirement,
  PRDDocument,
} from '../types';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { Panel } = Collapse;
const { TabPane } = Tabs;

interface VerificationTestProps {
  prdDocument: PRDDocument | null;
  initialSpec?: VerificationTestSpec | null;
  onSpecChange: (spec: VerificationTestSpec) => void;
  onPrev: () => void;
  onNext: () => void;
  isGenerating?: boolean;
}

const TEST_TYPE_CONFIG: Record<
  TestType,
  { label: string; color: string; icon: React.ReactNode }
> = {
  unit: { label: '单元测试', color: 'blue', icon: <CodeOutlined /> },
  integration: { label: '集成测试', color: 'green', icon: <ExperimentOutlined /> },
  e2e: { label: 'E2E测试', color: 'purple', icon: <CheckCircleOutlined /> },
  performance: { label: '性能测试', color: 'orange', icon: <ThunderboltOutlined /> },
  security: { label: '安全测试', color: 'red', icon: <SafetyOutlined /> },
};

const PRIORITY_CONFIG: Record<TestPriority, { label: string; color: string }> = {
  critical: { label: '关键', color: 'red' },
  high: { label: '高', color: 'orange' },
  medium: { label: '中', color: 'blue' },
  low: { label: '低', color: 'default' },
};

const DEFAULT_TOOLS = {
  unit: 'Jest / Vitest',
  integration: 'Supertest / TestContainers',
  e2e: 'Playwright / Cypress',
  coverage: 'Istanbul / c8',
  mock: 'MSW / Sinon',
};

const VerificationTest: React.FC<VerificationTestProps> = ({
  prdDocument,
  initialSpec,
  onSpecChange,
  onPrev,
  onNext,
  isGenerating,
}) => {
  const [activeTab, setActiveTab] = useState('strategy');
  const [spec, setSpec] = useState<VerificationTestSpec>(
    initialSpec || {
      globalStrategy: {
        coverageTarget: {
          unit: 80,
          integration: 60,
          e2e: 40,
          overall: 70,
        },
        automationTarget: 80,
        testPattern: 'tdd',
        ciIntegration: true,
      },
      testCases: [],
      coverage: [],
      boundaryScenarios: [],
      testData: [],
      tools: DEFAULT_TOOLS,
    }
  );

  // 根据 PRD 自动生成测试用例
  useEffect(() => {
    if (prdDocument && spec.testCases.length === 0) {
      generateTestCasesFromPRD();
    }
  }, [prdDocument]);

  useEffect(() => {
    onSpecChange(spec);
  }, [spec, onSpecChange]);

  const generateTestCasesFromPRD = () => {
    if (!prdDocument) return;

    const generatedCases: TestCase[] = [];
    let idCounter = 1;

    // 为核心模块生成测试用例
    prdDocument.coreModules.forEach((module) => {
      // 每个模块生成单元测试
      generatedCases.push({
        id: `TC${String(idCounter++).padStart(3, '0')}`,
        name: `${module.name} - 功能单元测试`,
        description: `验证 ${module.description}`,
        type: 'unit',
        priority: 'high',
        module: module.name,
        preconditions: ['模块已部署', '测试数据已准备'],
        steps: module.subFeatures.map((f) => `执行 ${f}`),
        expectedResult: '所有子功能正常执行，无异常',
        automation: true,
      });

      // 集成测试
      generatedCases.push({
        id: `TC${String(idCounter++).padStart(3, '0')}`,
        name: `${module.name} - 模块集成测试`,
        description: `验证 ${module.name} 与其他模块的集成`,
        type: 'integration',
        priority: 'high',
        module: module.name,
        preconditions: ['相关模块已部署', '接口契约已定义'],
        steps: ['调用模块接口', '验证响应数据', '检查副作用'],
        expectedResult: '接口返回正确，数据一致性保持',
        automation: true,
      });
    });

    // 为页面生成 E2E 测试
    prdDocument.pages.forEach((page) => {
      generatedCases.push({
        id: `TC${String(idCounter++).padStart(3, '0')}`,
        name: `${page.name} - 用户流程测试`,
        description: `验证 ${page.description}`,
        type: 'e2e',
        priority: 'critical',
        module: page.name,
        preconditions: ['应用已部署', '用户已登录'],
        steps: [
          `访问 ${page.route}`,
          ...page.components.map((c) => `与 ${c} 交互`),
          '验证页面状态',
        ],
        expectedResult: '页面功能完整，用户操作顺畅',
        automation: true,
      });
    });

    // 生成边界场景
    const boundaryScenarios: BoundaryScenario[] = [
      {
        name: '空数据处理',
        description: '系统处理空输入或空数据集',
        input: '空字符串 / 空数组 / null',
        expectedBehavior: '返回友好的错误提示或默认值',
        risk: 'medium',
      },
      {
        name: '超大负载',
        description: '系统在高并发下的表现',
        input: '1000+ 并发请求',
        expectedBehavior: '服务不崩溃，响应时间在可接受范围内',
        risk: 'high',
      },
      {
        name: '非法输入',
        description: '处理恶意或格式错误的数据',
        input: 'XSS脚本 / SQL注入 / 超长字符串',
        expectedBehavior: '输入被过滤，系统安全不受影响',
        risk: 'high',
      },
    ];

    // 生成测试数据需求
    const testData: TestDataRequirement[] = [
      {
        name: '用户数据',
        type: 'generated',
        quantity: '1000条',
        format: 'JSON / SQL',
        sensitive: true,
        gdpr: true,
      },
      {
        name: '业务数据',
        type: 'static',
        quantity: '50组',
        format: 'JSON',
        sensitive: false,
      },
    ];

    // 生成覆盖率目标
    const coverage = prdDocument.coreModules.map((m) => ({
      module: m.name,
      unit: 80,
      integration: 60,
      e2e: 40,
      requirement: 100,
    }));

    setSpec((prev) => ({
      ...prev,
      testCases: generatedCases,
      boundaryScenarios,
      testData,
      coverage,
    }));
  };

  const updateGlobalStrategy = (updates: Partial<VerificationTestSpec['globalStrategy']>) => {
    setSpec((prev) => ({
      ...prev,
      globalStrategy: { ...prev.globalStrategy, ...updates },
    }));
  };

  const updateTestCase = (id: string, updates: Partial<TestCase>) => {
    setSpec((prev) => ({
      ...prev,
      testCases: prev.testCases.map((tc) => (tc.id === id ? { ...tc, ...updates } : tc)),
    }));
  };

  const addTestCase = () => {
    const newCase: TestCase = {
      id: `TC${String(spec.testCases.length + 1).padStart(3, '0')}`,
      name: '新测试用例',
      description: '',
      type: 'unit',
      priority: 'medium',
      module: '',
      preconditions: [],
      steps: [],
      expectedResult: '',
      automation: false,
    };
    setSpec((prev) => ({
      ...prev,
      testCases: [...prev.testCases, newCase],
    }));
  };

  const deleteTestCase = (id: string) => {
    setSpec((prev) => ({
      ...prev,
      testCases: prev.testCases.filter((tc) => tc.id !== id),
    }));
  };

  const renderStrategy = () => (
    <Card title="测试策略" className="config-card">
      <Space direction="vertical" style={{ width: '100%' }}>
        <Alert
          message="测试覆盖率目标"
          description="设定各层级的覆盖率要求"
          type="info"
          showIcon
        />

        <div>
          <Text>单元测试覆盖率: {spec.globalStrategy.coverageTarget.unit}%</Text>
          <Slider
            value={spec.globalStrategy.coverageTarget.unit}
            onChange={(val) =>
              updateGlobalStrategy({
                coverageTarget: { ...spec.globalStrategy.coverageTarget, unit: val },
              })
            }
            min={0}
            max={100}
          />
        </div>

        <div>
          <Text>集成测试覆盖率: {spec.globalStrategy.coverageTarget.integration}%</Text>
          <Slider
            value={spec.globalStrategy.coverageTarget.integration}
            onChange={(val) =>
              updateGlobalStrategy({
                coverageTarget: { ...spec.globalStrategy.coverageTarget, integration: val },
              })
            }
            min={0}
            max={100}
          />
        </div>

        <div>
          <Text>E2E 测试覆盖率: {spec.globalStrategy.coverageTarget.e2e}%</Text>
          <Slider
            value={spec.globalStrategy.coverageTarget.e2e}
            onChange={(val) =>
              updateGlobalStrategy({
                coverageTarget: { ...spec.globalStrategy.coverageTarget, e2e: val },
              })
            }
            min={0}
            max={100}
          />
        </div>

        <div>
          <Text>自动化率目标: {spec.globalStrategy.automationTarget}%</Text>
          <Progress percent={spec.globalStrategy.automationTarget} status="active" />
          <Slider
            value={spec.globalStrategy.automationTarget}
            onChange={(val) => updateGlobalStrategy({ automationTarget: val })}
            min={0}
            max={100}
          />
        </div>

        <Form layout="vertical">
          <Form.Item label="测试模式">
            <Select
              value={spec.globalStrategy.testPattern}
              onChange={(val) => updateGlobalStrategy({ testPattern: val })}
            >
              <Option value="tdd">TDD - 测试驱动开发</Option>
              <Option value="bdd">BDD - 行为驱动开发</Option>
              <Option value="traditional">传统模式</Option>
            </Select>
          </Form.Item>

          <Form.Item label="CI 集成">
            <Switch
              checked={spec.globalStrategy.ciIntegration}
              onChange={(checked) => updateGlobalStrategy({ ciIntegration: checked })}
              checkedChildren="已启用"
              unCheckedChildren="未启用"
            />
          </Form.Item>
        </Form>
      </Space>
    </Card>
  );

  const renderTestCases = () => (
    <Card
      title="测试用例"
      extra={
        <Button type="primary" onClick={addTestCase}>
          添加用例
        </Button>
      }
      className="config-card"
    >
      <Collapse accordion>
        {spec.testCases.map((tc) => (
          <Panel
            header={
              <Space>
                <Badge {...TEST_TYPE_CONFIG[tc.type]} />
                <Tag color={PRIORITY_CONFIG[tc.priority].color}>
                  {PRIORITY_CONFIG[tc.priority].label}
                </Tag>
                <Text strong>{tc.name}</Text>
                {tc.automation && <Tag color="green">自动化</Tag>}
              </Space>
            }
            key={tc.id}
          >
            <Form layout="vertical">
              <Form.Item label="用例名称">
                <Input
                  value={tc.name}
                  onChange={(e) => updateTestCase(tc.id, { name: e.target.value })}
                />
              </Form.Item>

              <Form.Item label="描述">
                <Input.TextArea
                  value={tc.description}
                  onChange={(e) => updateTestCase(tc.id, { description: e.target.value })}
                  rows={2}
                />
              </Form.Item>

              <Space>
                <Form.Item label="类型">
                  <Select
                    value={tc.type}
                    onChange={(val) => updateTestCase(tc.id, { type: val })}
                    style={{ width: 150 }}
                  >
                    {Object.entries(TEST_TYPE_CONFIG).map(([key, config]) => (
                      <Option key={key} value={key}>
                        {config.label}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item label="优先级">
                  <Select
                    value={tc.priority}
                    onChange={(val) => updateTestCase(tc.id, { priority: val })}
                    style={{ width: 100 }}
                  >
                    {Object.entries(PRIORITY_CONFIG).map(([key, config]) => (
                      <Option key={key} value={key}>
                        {config.label}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item label="自动化">
                  <Switch
                    checked={tc.automation}
                    onChange={(checked) => updateTestCase(tc.id, { automation: checked })}
                  />
                </Form.Item>
              </Space>

              <Form.Item label="前置条件">
                <Select
                  mode="tags"
                  value={tc.preconditions}
                  onChange={(vals) => updateTestCase(tc.id, { preconditions: vals })}
                  placeholder="输入前置条件"
                />
              </Form.Item>

              <Form.Item label="测试步骤">
                <Select
                  mode="tags"
                  value={tc.steps}
                  onChange={(vals) => updateTestCase(tc.id, { steps: vals })}
                  placeholder="输入测试步骤"
                />
              </Form.Item>

              <Form.Item label="预期结果">
                <Input.TextArea
                  value={tc.expectedResult}
                  onChange={(e) => updateTestCase(tc.id, { expectedResult: e.target.value })}
                  rows={2}
                />
              </Form.Item>

              <Form.Item label="测试数据">
                <Input
                  value={tc.testData}
                  onChange={(e) => updateTestCase(tc.id, { testData: e.target.value })}
                  placeholder="描述所需的测试数据"
                />
              </Form.Item>

              <Button type="link" danger onClick={() => deleteTestCase(tc.id)}>
                删除此用例
              </Button>
            </Form>
          </Panel>
        ))}
      </Collapse>

      {spec.testCases.length === 0 && (
        <Alert
          message="暂无测试用例"
          description="点击上方按钮添加，或在前面步骤完善 PRD 以自动生成"
          type="info"
        />
      )}
    </Card>
  );

  const renderBoundaryScenarios = () => (
    <Card title="边界场景" className="config-card">
      <List
        dataSource={spec.boundaryScenarios}
        renderItem={(item, index) => (
          <List.Item>
            <List.Item.Meta
              title={
                <Space>
                  <Text strong>{item.name}</Text>
                  <Tag color={item.risk === 'high' ? 'red' : item.risk === 'medium' ? 'orange' : 'green'}>
                    {item.risk === 'high' ? '高风险' : item.risk === 'medium' ? '中风险' : '低风险'}
                  </Tag>
                </Space>
              }
              description={
                <Space direction="vertical" size="small">
                  <Text type="secondary">{item.description}</Text>
                  <Text>输入: {item.input}</Text>
                  <Text>预期行为: {item.expectedBehavior}</Text>
                </Space>
              }
            />
          </List.Item>
        )}
      />
    </Card>
  );

  const renderTestData = () => (
    <Card title="测试数据需求" className="config-card">
      <Table
        dataSource={spec.testData}
        rowKey="name"
        pagination={false}
        columns={[
          { title: '数据类型', dataIndex: 'name', key: 'name' },
          {
            title: '类型',
            dataIndex: 'type',
            key: 'type',
            render: (type) => (
              <Tag color={type === 'static' ? 'blue' : type === 'dynamic' ? 'green' : 'purple'}>
                {type === 'static' ? '静态' : type === 'dynamic' ? '动态' : '生成'}
              </Tag>
            ),
          },
          { title: '数量', dataIndex: 'quantity', key: 'quantity' },
          { title: '格式', dataIndex: 'format', key: 'format' },
          {
            title: '敏感数据',
            dataIndex: 'sensitive',
            key: 'sensitive',
            render: (sensitive) => (sensitive ? <Tag color="red">是</Tag> : <Tag>否</Tag>),
          },
          {
            title: 'GDPR',
            dataIndex: 'gdpr',
            key: 'gdpr',
            render: (gdpr) => (gdpr ? <Tag color="orange">需合规</Tag> : '-'),
          },
        ]}
      />
    </Card>
  );

  const renderTools = () => (
    <Card title="测试工具链" className="config-card">
      <Form layout="vertical">
        <Form.Item label="单元测试框架">
          <Input
            value={spec.tools.unit}
            onChange={(e) => setSpec((prev) => ({ ...prev, tools: { ...prev.tools, unit: e.target.value } }))}
          />
        </Form.Item>
        <Form.Item label="集成测试工具">
          <Input
            value={spec.tools.integration}
            onChange={(e) =>
              setSpec((prev) => ({ ...prev, tools: { ...prev.tools, integration: e.target.value } }))
            }
          />
        </Form.Item>
        <Form.Item label="E2E 测试工具">
          <Input
            value={spec.tools.e2e}
            onChange={(e) => setSpec((prev) => ({ ...prev, tools: { ...prev.tools, e2e: e.target.value } }))}
          />
        </Form.Item>
        <Form.Item label="覆盖率工具">
          <Input
            value={spec.tools.coverage}
            onChange={(e) =>
              setSpec((prev) => ({ ...prev, tools: { ...prev.tools, coverage: e.target.value } }))
            }
          />
        </Form.Item>
        <Form.Item label="Mock 工具">
          <Input
            value={spec.tools.mock}
            onChange={(e) => setSpec((prev) => ({ ...prev, tools: { ...prev.tools, mock: e.target.value } }))}
          />
        </Form.Item>
      </Form>
    </Card>
  );

  return (
    <div className="verification-test">
      <Title level={3} style={{ textAlign: 'center', marginBottom: 32 }}>
        配置验证测试规范
      </Title>

      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Tabs activeKey={activeTab} onChange={setActiveTab} type="card">
          <TabPane tab="测试策略" key="strategy">
            {renderStrategy()}
          </TabPane>
          <TabPane tab="测试用例" key="testcases">
            {renderTestCases()}
          </TabPane>
          <TabPane tab="边界场景" key="boundary">
            {renderBoundaryScenarios()}
          </TabPane>
          <TabPane tab="测试数据" key="testdata">
            {renderTestData()}
          </TabPane>
          <TabPane tab="工具链" key="tools">
            {renderTools()}
          </TabPane>
        </Tabs>

        <div className="action-buttons">
          <Button size="large" onClick={onPrev} icon={<ArrowLeftOutlined />}>
            上一步
          </Button>
          <Button type="primary" size="large" onClick={onNext} icon={<ArrowRightOutlined />} loading={isGenerating}>
            {isGenerating ? '生成 PRD 中...' : '生成 PRD'}
          </Button>
        </div>
      </Space>
    </div>
  );
};

export default VerificationTest;
