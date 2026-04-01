import React, { useState, useEffect } from 'react';
import {
  Card,
  Radio,
  Button,
  Space,
  Typography,
  Select,
  Tag,
  Steps,
  List,
  Form,
  Input,
  Tooltip,
  Badge,
  Empty,
  Divider,
  Collapse,
} from 'antd';
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  TeamOutlined,
  ToolOutlined,
  SwapRightOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import type {
  AgentRole,
  AgentPattern,
  AgentPatternType,
  AgentTool,
} from '../types';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { Panel } = Collapse;

interface AgentDesignStepProps {
  initialWorkflow?: {
    pattern: AgentPatternType;
    roles: AgentRole[];
    executionOrder: string;
    handoffRules: {
      from: string;
      to: string;
      condition: string;
    }[];
  } | null;
  onWorkflowChange: (workflow: {
    pattern: AgentPatternType;
    patternName: string;
    roles: AgentRole[];
    executionOrder: string;
    handoffRules: {
      from: string;
      to: string;
      condition: string;
    }[];
  }) => void;
  onPrev: () => void;
  onNext: () => void;
}

const AVAILABLE_TOOLS: { key: AgentTool; label: string; color: string }[] = [
  { key: 'read', label: '读取文件', color: 'blue' },
  { key: 'edit', label: '编辑文件', color: 'green' },
  { key: 'write', label: '创建文件', color: 'cyan' },
  { key: 'grep', label: '代码搜索', color: 'purple' },
  { key: 'glob', label: '文件匹配', color: 'orange' },
  { key: 'bash', label: '命令执行', color: 'red' },
  { key: 'web_search', label: '网络搜索', color: 'magenta' },
  { key: 'ask_user', label: '询问用户', color: 'gold' },
];

const PREDEFINED_PATTERNS: AgentPattern[] = [
  {
    key: 'code_review',
    name: '代码审查模式',
    description: '分层代码审查：语法检查 → 逻辑检查 → 安全检查',
    workflow: {
      roles: [
        {
          id: 'syntax_checker',
          name: 'SyntaxChecker',
          description: '检查代码语法、类型、格式问题',
          responsibilities: [
            '检查 TypeScript/JavaScript 语法错误',
            '验证类型定义',
            '检查代码风格一致性',
          ],
          allowedTools: ['read', 'grep'],
          inputFormat: '代码文件路径或代码片段',
          outputFormat: '语法问题列表（行号、问题描述、建议修复）',
          constraints: ['不修改业务逻辑', '仅报告不修复'],
        },
        {
          id: 'logic_checker',
          name: 'LogicChecker',
          description: '审查业务逻辑正确性和边界条件',
          responsibilities: [
            '分析业务逻辑正确性',
            '识别潜在边界条件问题',
            '检查错误处理完整性',
          ],
          allowedTools: ['read', 'grep', 'ask_user'],
          inputFormat: '代码文件 + 需求描述',
          outputFormat: '逻辑问题报告（严重程度、位置、建议）',
          constraints: ['需理解业务上下文'],
        },
        {
          id: 'security_checker',
          name: 'SecurityChecker',
          description: '检查安全漏洞和风险',
          responsibilities: [
            '识别常见安全漏洞（XSS、SQL注入等）',
            '检查敏感数据处理',
            '验证权限控制',
          ],
          allowedTools: ['read', 'grep', 'web_search'],
          inputFormat: '代码文件',
          outputFormat: '安全风险报告（CVSS等级、修复建议）',
        },
      ],
      executionOrder: 'sequential',
      handoffRules: [
        {
          from: 'SyntaxChecker',
          to: 'LogicChecker',
          condition: '语法检查通过',
        },
        {
          from: 'LogicChecker',
          to: 'SecurityChecker',
          condition: '逻辑审查完成',
        },
      ],
    },
  },
  {
    key: 'requirement_analysis',
    name: '需求分析模式',
    description: '需求理解 → 架构设计 → 任务规划',
    workflow: {
      roles: [
        {
          id: 'researcher',
          name: 'Researcher',
          description: '分析需求、调研技术方案',
          responsibilities: [
            '深入理解用户需求',
            '调研现有技术方案',
            '识别潜在风险和约束',
          ],
          allowedTools: ['read', 'grep', 'web_search', 'ask_user'],
          inputFormat: '用户原始需求描述',
          outputFormat: '需求分析报告（功能点、约束、风险）',
        },
        {
          id: 'architect',
          name: 'Architect',
          description: '设计系统架构和技术选型',
          responsibilities: [
            '设计系统整体架构',
            '选择合适的技术栈',
            '定义模块接口',
          ],
          allowedTools: ['read', 'write', 'web_search'],
          inputFormat: '需求分析报告',
          outputFormat: '架构设计文档（组件图、接口定义）',
        },
        {
          id: 'planner',
          name: 'Planner',
          description: '制定详细的开发计划',
          responsibilities: [
            '分解任务为可执行单元',
            '估算工时和依赖关系',
            '制定开发顺序',
          ],
          allowedTools: ['write', 'ask_user'],
          inputFormat: '架构设计文档',
          outputFormat: '开发计划（任务列表、优先级、工时）',
        },
      ],
      executionOrder: 'sequential',
      handoffRules: [
        {
          from: 'Researcher',
          to: 'Architect',
          condition: '需求分析确认',
        },
        {
          from: 'Architect',
          to: 'Planner',
          condition: '架构评审通过',
        },
      ],
    },
  },
  {
    key: 'feature_development',
    name: '功能开发模式',
    description: '规划 → 编码 → 测试 → 审查',
    workflow: {
      roles: [
        {
          id: 'coder',
          name: 'Coder',
          description: '实现功能代码',
          responsibilities: [
            '按照规范编写代码',
            '实现单元测试',
            '编写代码注释',
          ],
          allowedTools: ['read', 'edit', 'write', 'bash'],
          inputFormat: '任务描述 + 接口定义',
          outputFormat: '实现代码 + 单元测试',
          constraints: ['遵循代码规范', '测试覆盖率 > 80%'],
        },
        {
          id: 'tester',
          name: 'Tester',
          description: '验证功能正确性',
          responsibilities: [
            '执行测试用例',
            '验证边界条件',
            '报告 Bug',
          ],
          allowedTools: ['read', 'bash', 'ask_user'],
          inputFormat: '功能代码 + 测试用例',
          outputFormat: '测试报告（通过率、Bug列表）',
        },
        {
          id: 'reviewer',
          name: 'Reviewer',
          description: '代码审查和质量把控',
          responsibilities: [
            '审查代码质量',
            '验证功能符合需求',
            '批准合并',
          ],
          allowedTools: ['read', 'grep', 'ask_user'],
          inputFormat: '代码 + 测试报告',
          outputFormat: '审查意见（通过/需修改）',
        },
      ],
      executionOrder: 'sequential',
      handoffRules: [
        {
          from: 'Coder',
          to: 'Tester',
          condition: '代码提交',
        },
        {
          from: 'Tester',
          to: 'Reviewer',
          condition: '测试通过',
        },
      ],
    },
  },
];

const AgentDesignStep: React.FC<AgentDesignStepProps> = ({
  initialWorkflow,
  onWorkflowChange,
  onPrev,
  onNext,
}) => {
  const [selectedPattern, setSelectedPattern] = useState<AgentPatternType>(
    initialWorkflow?.pattern || 'feature_development'
  );
  const [customRoles, setCustomRoles] = useState<AgentRole[]>(
    initialWorkflow?.roles || PREDEFINED_PATTERNS[2].workflow.roles
  );
  const [editingRole, setEditingRole] = useState<AgentRole | null>(null);
  const [isCustomizing, setIsCustomizing] = useState(false);

  // 当选择模板时更新角色
  useEffect(() => {
    if (!isCustomizing) {
      const pattern = PREDEFINED_PATTERNS.find((p) => p.key === selectedPattern);
      if (pattern) {
        setCustomRoles(pattern.workflow.roles);
      }
    }
  }, [selectedPattern, isCustomizing]);

  // 通知父组件变更
  useEffect(() => {
    const pattern = PREDEFINED_PATTERNS.find((p) => p.key === selectedPattern);
    const patternName = pattern?.name || '自定义模式';
    const executionOrder = pattern?.workflow.executionOrder || 'sequential';
    const handoffRules = pattern?.workflow.handoffRules || [];

    onWorkflowChange({
      pattern: selectedPattern,
      patternName,
      roles: customRoles,
      executionOrder,
      handoffRules,
    });
  }, [selectedPattern, customRoles, onWorkflowChange]);

  const handleAddRole = () => {
    const newRole: AgentRole = {
      id: `role_${Date.now()}`,
      name: 'NewRole',
      description: '新角色描述',
      responsibilities: ['职责1'],
      allowedTools: ['read'],
      inputFormat: '输入格式说明',
      outputFormat: '输出格式说明',
    };
    setCustomRoles([...customRoles, newRole]);
    setEditingRole(newRole);
    setIsCustomizing(true);
  };

  const handleDeleteRole = (roleId: string) => {
    setCustomRoles(customRoles.filter((r) => r.id !== roleId));
    if (editingRole?.id === roleId) {
      setEditingRole(null);
    }
  };

  const handleUpdateRole = (updatedRole: AgentRole) => {
    setCustomRoles(
      customRoles.map((r) => (r.id === updatedRole.id ? updatedRole : r))
    );
    setEditingRole(null);
  };

  const handleMoveRole = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === customRoles.length - 1)
    ) {
      return;
    }
    const newRoles = [...customRoles];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newRoles[index], newRoles[targetIndex]] = [
      newRoles[targetIndex],
      newRoles[index],
    ];
    setCustomRoles(newRoles);
  };

  const renderPatternSelector = () => (
    <Card title="选择协作模式" className="config-card">
      <Radio.Group
        value={selectedPattern}
        onChange={(e) => {
          setSelectedPattern(e.target.value);
          setIsCustomizing(false);
        }}
        optionType="button"
        buttonStyle="solid"
        size="large"
        style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
      >
        {PREDEFINED_PATTERNS.map((pattern) => (
          <Radio.Button
            key={pattern.key}
            value={pattern.key}
            style={{ height: 'auto', padding: 16, textAlign: 'left' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <TeamOutlined style={{ fontSize: 24, color: '#1890ff' }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 16 }}>
                  {pattern.name}
                </div>
                <div style={{ fontSize: 14, color: '#666', marginTop: 4 }}>
                  {pattern.description}
                </div>
              </div>
            </div>
          </Radio.Button>
        ))}
        <Radio.Button
          value="custom"
          style={{ height: 'auto', padding: 16, textAlign: 'left' }}
          onClick={() => setIsCustomizing(true)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <EditOutlined style={{ fontSize: 24, color: '#722ed1' }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>自定义模式</div>
              <div style={{ fontSize: 14, color: '#666', marginTop: 4 }}>
                完全自定义角色和工作流程
              </div>
            </div>
          </div>
        </Radio.Button>
      </Radio.Group>
    </Card>
  );

  const renderRoleEditor = () => (
    <Card
      title={
        <Space>
          <TeamOutlined />
          <span>角色定义</span>
          {isCustomizing && (
            <Tag color="purple">自定义中</Tag>
          )}
        </Space>
      }
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAddRole}
          size="small"
        >
          添加角色
        </Button>
      }
      className="config-card"
    >
      <Steps direction="vertical" size="small">
        {customRoles.map((role, index) => (
          <Steps.Step
            key={role.id}
            title={
              <Space>
                <Text strong>{role.name}</Text>
                {isCustomizing && (
                  <Space size="small">
                    <Button
                      type="text"
                      size="small"
                      icon={<EditOutlined />}
                      onClick={() => setEditingRole(role)}
                    />
                    <Button
                      type="text"
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => handleDeleteRole(role.id)}
                    />
                  </Space>
                )}
              </Space>
            }
            description={
              <div style={{ marginTop: 8 }}>
                <Paragraph type="secondary" style={{ marginBottom: 8 }}>
                  {role.description}
                </Paragraph>
                <Space wrap size={[4, 4]}>
                  {role.allowedTools.map((tool) => {
                    const toolInfo = AVAILABLE_TOOLS.find(
                      (t) => t.key === tool
                    );
                    return (
                      <Tag
                        key={tool}
                        color={toolInfo?.color || 'default'}
                        size="small"
                      >
                        <ToolOutlined style={{ marginRight: 4 }} />
                        {toolInfo?.label || tool}
                      </Tag>
                    );
                  })}
                </Space>
                {index < customRoles.length - 1 && (
                  <div style={{ marginTop: 8, color: '#1890ff' }}>
                    <SwapRightOutlined /> 移交至{' '}
                    {customRoles[index + 1].name}
                  </div>
                )}
              </div>
            }
          />
        ))}
      </Steps>

      {customRoles.length === 0 && (
        <Empty description="暂无角色，请点击添加" />
      )}
    </Card>
  );

  const renderRoleEditModal = () => {
    if (!editingRole) return null;

    return (
      <Card
        title={`编辑角色: ${editingRole.name}`}
        style={{ marginTop: 16 }}
        extra={
          <Button type="primary" onClick={() => handleUpdateRole(editingRole)}>
            保存
          </Button>
        }
      >
        <Form layout="vertical">
          <Form.Item label="角色名称">
            <Input
              value={editingRole.name}
              onChange={(e) =>
                setEditingRole({ ...editingRole, name: e.target.value })
              }
            />
          </Form.Item>
          <Form.Item label="角色描述">
            <Input.TextArea
              value={editingRole.description}
              onChange={(e) =>
                setEditingRole({
                  ...editingRole,
                  description: e.target.value,
                })
              }
              rows={2}
            />
          </Form.Item>
          <Form.Item label="职责列表">
            <Select
              mode="tags"
              value={editingRole.responsibilities}
              onChange={(value) =>
                setEditingRole({
                  ...editingRole,
                  responsibilities: value,
                })
              }
              placeholder="输入职责并按回车"
            />
          </Form.Item>
          <Form.Item label="可用工具">
            <Select
              mode="multiple"
              value={editingRole.allowedTools}
              onChange={(value) =>
                setEditingRole({
                  ...editingRole,
                  allowedTools: value as AgentTool[],
                })
              }
            >
              {AVAILABLE_TOOLS.map((tool) => (
                <Option key={tool.key} value={tool.key}>
                  <Tag color={tool.color}>{tool.label}</Tag>
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item label="输入格式">
            <Input
              value={editingRole.inputFormat}
              onChange={(e) =>
                setEditingRole({
                  ...editingRole,
                  inputFormat: e.target.value,
                })
              }
            />
          </Form.Item>
          <Form.Item label="输出格式">
            <Input
              value={editingRole.outputFormat}
              onChange={(e) =>
                setEditingRole({
                  ...editingRole,
                  outputFormat: e.target.value,
                })
              }
            />
          </Form.Item>
          <Form.Item label="约束条件">
            <Select
              mode="tags"
              value={editingRole.constraints || []}
              onChange={(value) =>
                setEditingRole({
                  ...editingRole,
                  constraints: value,
                })
              }
              placeholder="输入约束并按回车"
            />
          </Form.Item>
        </Form>
      </Card>
    );
  };

  const renderWorkflowPreview = () => (
    <Card title="协作流程预览" className="config-card">
      <Collapse ghost>
        <Panel header="执行流程" key="1">
          <List
            dataSource={customRoles}
            renderItem={(role, index) => (
              <List.Item>
                <Badge count={index + 1} style={{ marginRight: 12 }} />
                <List.Item.Meta
                  title={role.name}
                  description={
                    <Space direction="vertical" size="small">
                      <Text type="secondary">{role.description}</Text>
                      <Text type="secondary">
                        输入: {role.inputFormat}
                      </Text>
                      <Text type="secondary">
                        输出: {role.outputFormat}
                      </Text>
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        </Panel>
        <Panel header="工具权限矩阵" key="2">
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ padding: 8, borderBottom: '2px solid #eee' }}>
                    角色
                  </th>
                  {AVAILABLE_TOOLS.map((tool) => (
                    <th
                      key={tool.key}
                      style={{
                        padding: 8,
                        borderBottom: '2px solid #eee',
                        textAlign: 'center',
                      }}
                    >
                      <Tag color={tool.color} size="small">
                        {tool.label}
                      </Tag>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {customRoles.map((role) => (
                  <tr key={role.id}>
                    <td style={{ padding: 8, borderBottom: '1px solid #f0f0f0' }}>
                      {role.name}
                    </td>
                    {AVAILABLE_TOOLS.map((tool) => (
                      <td
                        key={tool.key}
                        style={{
                          padding: 8,
                          borderBottom: '1px solid #f0f0f0',
                          textAlign: 'center',
                        }}
                      >
                        {role.allowedTools.includes(tool.key) ? (
                          <CheckCircleOutlined style={{ color: '#52c41a' }} />
                        ) : (
                          <span style={{ color: '#d9d9d9' }}>—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </Collapse>
    </Card>
  );

  return (
    <div className="agent-design-step">
      <Title level={3} style={{ textAlign: 'center', marginBottom: 32 }}>
        设计 Agent 协作模式
      </Title>

      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {renderPatternSelector()}
        {renderRoleEditor()}
        {editingRole && renderRoleEditModal()}
        {!editingRole && renderWorkflowPreview()}

        <div className="action-buttons">
          <Button size="large" onClick={onPrev} icon={<ArrowLeftOutlined />}>
            上一步
          </Button>
          <Button
            type="primary"
            size="large"
            onClick={onNext}
            icon={<ArrowRightOutlined />}
            disabled={customRoles.length === 0}
          >
            下一步
          </Button>
        </div>
      </Space>
    </div>
  );
};

export default AgentDesignStep;
