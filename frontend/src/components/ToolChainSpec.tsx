import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Space,
  Typography,
  Select,
  Tag,
  Switch,
  Input,
  InputNumber,
  Form,
  Collapse,
  List,
  Badge,
  Tooltip,
  Alert,
  Tabs,
  Divider,
} from 'antd';
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  ToolOutlined,
  SafetyOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  SettingOutlined,
  FileProtectOutlined,
} from '@ant-design/icons';
import type {
  AgentRole,
  AgentTool,
  ToolConstraint,
  ToolChainSpec,
  ToolChainRule,
} from '../types';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { Panel } = Collapse;
const { TabPane } = Tabs;

interface ToolChainSpecProps {
  roles: AgentRole[];
  initialSpec?: ToolChainSpec | null;
  onSpecChange: (spec: ToolChainSpec) => void;
  onPrev: () => void;
  onNext: () => void;
}

const TOOL_DETAILS: Record<
  AgentTool,
  {
    label: string;
    color: string;
    description: string;
    risks: string[];
    paramTypes: string[];
  }
> = {
  read: {
    label: '读取文件',
    color: 'blue',
    description: '读取文件内容',
    risks: ['读取敏感文件', '越权访问'],
    paramTypes: ['filePath', 'offset', 'limit'],
  },
  edit: {
    label: '编辑文件',
    color: 'green',
    description: '修改文件内容',
    risks: ['误删代码', '破坏性修改', '格式错误'],
    paramTypes: ['filePath', 'oldString', 'newString'],
  },
  write: {
    label: '创建文件',
    color: 'cyan',
    description: '创建新文件',
    risks: ['覆盖已有文件', '创建危险文件', '磁盘占满'],
    paramTypes: ['filePath', 'content'],
  },
  grep: {
    label: '代码搜索',
    color: 'purple',
    description: '搜索代码内容',
    risks: ['搜索范围过大', '性能问题'],
    paramTypes: ['pattern', 'path', 'glob'],
  },
  glob: {
    label: '文件匹配',
    color: 'orange',
    description: '匹配文件路径',
    risks: ['匹配过多文件', '性能问题'],
    paramTypes: ['pattern'],
  },
  bash: {
    label: '命令执行',
    color: 'red',
    description: '执行 shell 命令',
    risks: ['rm -rf', '数据泄露', '系统破坏', '网络攻击'],
    paramTypes: ['command', 'timeout'],
  },
  web_search: {
    label: '网络搜索',
    color: 'magenta',
    description: '搜索网络内容',
    risks: ['泄露敏感信息', '依赖外部服务'],
    paramTypes: ['query', 'maxResults'],
  },
  ask_user: {
    label: '询问用户',
    color: 'gold',
    description: '向用户确认',
    risks: ['频繁打扰用户'],
    paramTypes: ['question'],
  },
};

const FORBIDDEN_PATTERNS = [
  { pattern: 'rm -rf /', desc: '删除根目录' },
  { pattern: 'rm -rf /*', desc: '删除所有文件' },
  { pattern: '> /dev/sda', desc: '破坏硬盘' },
  { pattern: ':(){ :|:& };:', desc: 'fork 炸弹' },
  { pattern: 'curl.*\|.*bash', desc: '管道执行远程脚本' },
  { pattern: 'wget.*\|.*sh', desc: '管道执行远程脚本' },
  { pattern: 'eval\(.*\)', desc: '执行动态代码' },
  { pattern: 'exec\(.*\)', desc: '执行系统命令' },
];

const ToolChainSpecComponent: React.FC<ToolChainSpecProps> = ({
  roles,
  initialSpec,
  onSpecChange,
  onPrev,
  onNext,
}) => {
  const [activeRoleId, setActiveRoleId] = useState<string>(
    roles[0]?.id || ''
  );
  const [spec, setSpec] = useState<ToolChainSpec>(
    initialSpec || {
      globalRules: {
        maxConcurrentTools: 3,
        requireConfirmation: true,
        logAllOperations: true,
        dryRunMode: false,
      },
      roleToolChains: roles.map((role) => ({
        roleId: role.id,
        roleName: role.name,
        toolConstraints: role.allowedTools.map((tool) => ({
          tool,
          enabled: true,
          requireApproval: tool === 'bash' || tool === 'write' || tool === 'edit',
          preConditions: [],
          postActions: [],
          paramConstraints: {
            forbiddenPatterns:
              tool === 'bash'
                ? ['rm -rf /', 'rm -rf /*', ':(){ :|:& };:']
                : [],
            allowedPaths: tool === 'read' || tool === 'edit' || tool === 'write' ? [] : undefined,
            forbiddenPaths: tool === 'bash' ? ['/etc', '/usr/bin'] : undefined,
          },
          timeout: tool === 'bash' ? 30 : tool === 'web_search' ? 10 : undefined,
          retryPolicy: {
            maxRetries: 3,
            backoffType: 'exponential',
          },
        })),
        executionRules: [],
      })),
    }
  );

  useEffect(() => {
    onSpecChange(spec);
  }, [spec, onSpecChange]);

  const updateToolConstraint = (
    roleId: string,
    tool: AgentTool,
    updates: Partial<ToolConstraint>
  ) => {
    setSpec((prev) => ({
      ...prev,
      roleToolChains: prev.roleToolChains.map((rtc) =>
        rtc.roleId === roleId
          ? {
              ...rtc,
              toolConstraints: rtc.toolConstraints.map((tc) =>
                tc.tool === tool ? { ...tc, ...updates } : tc
              ),
            }
          : rtc
      ),
    }));
  };

  const updateGlobalRules = (updates: Partial<ToolChainSpec['globalRules']>) => {
    setSpec((prev) => ({
      ...prev,
      globalRules: { ...prev.globalRules, ...updates },
    }));
  };

  const addExecutionRule = (roleId: string) => {
    const newRule: ToolChainRule = {
      id: `rule_${Date.now()}`,
      name: '新规则',
      description: '',
      beforeTools: [],
      afterTools: [],
      condition: '',
      mandatory: true,
    };
    setSpec((prev) => ({
      ...prev,
      roleToolChains: prev.roleToolChains.map((rtc) =>
        rtc.roleId === roleId
          ? { ...rtc, executionRules: [...rtc.executionRules, newRule] }
          : rtc
      ),
    }));
  };

  const updateExecutionRule = (
    roleId: string,
    ruleId: string,
    updates: Partial<ToolChainRule>
  ) => {
    setSpec((prev) => ({
      ...prev,
      roleToolChains: prev.roleToolChains.map((rtc) =>
        rtc.roleId === roleId
          ? {
              ...rtc,
              executionRules: rtc.executionRules.map((rule) =>
                rule.id === ruleId ? { ...rule, ...updates } : rule
              ),
            }
          : rtc
      ),
    }));
  };

  const deleteExecutionRule = (roleId: string, ruleId: string) => {
    setSpec((prev) => ({
      ...prev,
      roleToolChains: prev.roleToolChains.map((rtc) =>
        rtc.roleId === roleId
          ? {
              ...rtc,
              executionRules: rtc.executionRules.filter(
                (rule) => rule.id !== ruleId
              ),
            }
          : rtc
      ),
    }));
  };

  const renderGlobalRules = () => (
    <Card title="全局规则" className="config-card">
      <Space direction="vertical" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text>最大并发工具数</Text>
          <InputNumber
            min={1}
            max={10}
            value={spec.globalRules.maxConcurrentTools}
            onChange={(val) =>
              updateGlobalRules({ maxConcurrentTools: val || 1 })
            }
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text>危险操作需要确认</Text>
          <Switch
            checked={spec.globalRules.requireConfirmation}
            onChange={(checked) =>
              updateGlobalRules({ requireConfirmation: checked })
            }
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text>记录所有操作日志</Text>
          <Switch
            checked={spec.globalRules.logAllOperations}
            onChange={(checked) =>
              updateGlobalRules({ logAllOperations: checked })
            }
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text>
            <Tooltip title="只模拟执行，不真正修改">
              试运行模式 <ExclamationCircleOutlined />
            </Tooltip>
          </Text>
          <Switch
            checked={spec.globalRules.dryRunMode}
            onChange={(checked) =>
              updateGlobalRules({ dryRunMode: checked })
            }
          />
        </div>
      </Space>
    </Card>
  );

  const renderToolConstraints = (roleId: string) => {
    const roleChain = spec.roleToolChains.find((r) => r.roleId === roleId);
    if (!roleChain) return null;

    return (
      <Collapse accordion>
        {roleChain.toolConstraints.map((tc) => {
          const toolDetail = TOOL_DETAILS[tc.tool];
          return (
            <Panel
              header={
                <Space>
                  <Badge
                    status={tc.enabled ? 'success' : 'default'}
                    text={
                      <Tag color={toolDetail.color}>{toolDetail.label}</Tag>
                    }
                  />
                  {tc.requireApproval && (
                    <Tag color="warning" icon={<SafetyOutlined />}>
                      需审批
                    </Tag>
                  )}
                  {tc.paramConstraints?.forbiddenPatterns?.length > 0 && (
                    <Tag color="error" icon={<ExclamationCircleOutlined />}>
                      有禁项
                    </Tag>
                  )}
                </Space>
              }
              key={tc.tool}
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Text strong>启用该工具</Text>
                  <Switch
                    checked={tc.enabled}
                    onChange={(checked) =>
                      updateToolConstraint(roleId, tc.tool, {
                        enabled: checked,
                      })
                    }
                  />
                </div>

                {tc.enabled && (
                  <>
                    <Divider />

                    <Alert
                      message="工具说明"
                      description={toolDetail.description}
                      type="info"
                      showIcon
                      style={{ marginBottom: 16 }}
                    />

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 16,
                      }}
                    >
                      <Text>
                        <SafetyOutlined /> 危险操作需人工确认
                      </Text>
                      <Switch
                        checked={tc.requireApproval}
                        onChange={(checked) =>
                          updateToolConstraint(roleId, tc.tool, {
                            requireApproval: checked,
                          })
                        }
                      />
                    </div>

                    {tc.tool === 'bash' && (
                      <Alert
                        message="安全警告"
                        description={
                          <ul style={{ margin: 0, paddingLeft: 20 }}>
                            {toolDetail.risks.map((risk, idx) => (
                              <li key={idx}>{risk}</li>
                            ))}
                          </ul>
                        }
                        type="warning"
                        showIcon
                        style={{ marginBottom: 16 }}
                      />
                    )}

                    <Form layout="vertical">
                      <Form.Item label="超时时间（秒）">
                        <InputNumber
                          min={1}
                          max={300}
                          value={tc.timeout}
                          onChange={(val) =>
                            updateToolConstraint(roleId, tc.tool, {
                              timeout: val || undefined,
                            })
                          }
                          style={{ width: 200 }}
                        />
                      </Form.Item>

                      <Form.Item label="最大重试次数">
                        <InputNumber
                          min={0}
                          max={10}
                          value={tc.retryPolicy?.maxRetries}
                          onChange={(val) =>
                            updateToolConstraint(roleId, tc.tool, {
                              retryPolicy: {
                                maxRetries: val || 0,
                                backoffType:
                                  tc.retryPolicy?.backoffType || 'fixed',
                              },
                            })
                          }
                          style={{ width: 200 }}
                        />
                      </Form.Item>

                      {tc.tool === 'bash' && (
                        <Form.Item label="禁止的命令模式">
                          <Select
                            mode="tags"
                            value={tc.paramConstraints?.forbiddenPatterns}
                            onChange={(values) =>
                              updateToolConstraint(roleId, tc.tool, {
                                paramConstraints: {
                                  ...tc.paramConstraints,
                                  forbiddenPatterns: values,
                                },
                              })
                            }
                            placeholder="输入禁止的命令模式"
                            style={{ width: '100%' }}
                          >
                            {FORBIDDEN_PATTERNS.map((fp) => (
                              <Option key={fp.pattern} value={fp.pattern}>
                                {fp.desc} ({fp.pattern})
                              </Option>
                            ))}
                          </Select>
                        </Form.Item>
                      )}

                      {(tc.tool === 'read' ||
                        tc.tool === 'edit' ||
                        tc.tool === 'write') && (
                        <>
                          <Form.Item label="允许的目录">
                            <Select
                              mode="tags"
                              value={tc.paramConstraints?.allowedPaths}
                              onChange={(values) =>
                                updateToolConstraint(roleId, tc.tool, {
                                  paramConstraints: {
                                    ...tc.paramConstraints,
                                    allowedPaths: values,
                                  },
                                })
                              }
                              placeholder="如: /src, /docs"
                              style={{ width: '100%' }}
                            />
                          </Form.Item>

                          <Form.Item label="禁止的目录">
                            <Select
                              mode="tags"
                              value={tc.paramConstraints?.forbiddenPaths}
                              onChange={(values) =>
                                updateToolConstraint(roleId, tc.tool, {
                                  paramConstraints: {
                                    ...tc.paramConstraints,
                                    forbiddenPaths: values,
                                  },
                                })
                              }
                              placeholder="如: /etc, /usr/bin"
                              style={{ width: '100%' }}
                            />
                          </Form.Item>
                        </>
                      )}

                      <Form.Item label="前置条件">
                        <Select
                          mode="tags"
                          value={tc.preConditions}
                          onChange={(values) =>
                            updateToolConstraint(roleId, tc.tool, {
                              preConditions: values,
                            })
                          }
                          placeholder="执行此工具前必须满足的条件"
                          style={{ width: '100%' }}
                        />
                      </Form.Item>

                      <Form.Item label="后置操作">
                        <Select
                          mode="tags"
                          value={tc.postActions}
                          onChange={(values) =>
                            updateToolConstraint(roleId, tc.tool, {
                              postActions: values,
                            })
                          }
                          placeholder="执行此工具后必须执行的操作"
                          style={{ width: '100%' }}
                        />
                      </Form.Item>
                    </Form>
                  </>
                )}
              </Space>
            </Panel>
          );
        })}
      </Collapse>
    );
  };

  const renderExecutionRules = (roleId: string) => {
    const roleChain = spec.roleToolChains.find((r) => r.roleId === roleId);
    if (!roleChain) return null;

    return (
      <Card
        title="执行规则"
        extra={
          <Button
            type="primary"
            size="small"
            onClick={() => addExecutionRule(roleId)}
          >
            添加规则
          </Button>
        }
        className="config-card"
      >
        {roleChain.executionRules.length === 0 ? (
          <Alert
            message="暂无执行规则"
            description="添加规则来定义工具调用顺序和依赖关系"
            type="info"
          />
        ) : (
          <List
            dataSource={roleChain.executionRules}
            renderItem={(rule) => (
              <List.Item
                actions={[
                  <Button
                    type="text"
                    danger
                    onClick={() => deleteExecutionRule(roleId, rule.id)}
                  >
                    删除
                  </Button>,
                ]}
              >
                <List.Item.Meta
                  title={
                    <Space>
                      <Input
                        value={rule.name}
                        onChange={(e) =>
                          updateExecutionRule(roleId, rule.id, {
                            name: e.target.value,
                          })
                        }
                        style={{ width: 200 }}
                      />
                      <Switch
                        checkedChildren="强制"
                        unCheckedChildren="可选"
                        checked={rule.mandatory}
                        onChange={(checked) =>
                          updateExecutionRule(roleId, rule.id, {
                            mandatory: checked,
                          })
                        }
                      />
                    </Space>
                  }
                  description={
                    <Space direction="vertical" style={{ width: '100%', marginTop: 8 }}>
                      <Input.TextArea
                        value={rule.description}
                        onChange={(e) =>
                          updateExecutionRule(roleId, rule.id, {
                            description: e.target.value,
                          })
                        }
                        placeholder="规则描述"
                        rows={2}
                      />
                      <Space>
                        <Text type="secondary">前置工具:</Text>
                        <Select
                          mode="multiple"
                          value={rule.beforeTools}
                          onChange={(values) =>
                            updateExecutionRule(roleId, rule.id, {
                              beforeTools: values as AgentTool[],
                            })
                          }
                          style={{ width: 200 }}
                          size="small"
                        >
                          {roleChain.toolConstraints
                            .filter((tc) => tc.enabled)
                            .map((tc) => (
                              <Option key={tc.tool} value={tc.tool}>
                                {TOOL_DETAILS[tc.tool].label}
                              </Option>
                            ))}
                        </Select>
                        <Text type="secondary">后置工具:</Text>
                        <Select
                          mode="multiple"
                          value={rule.afterTools}
                          onChange={(values) =>
                            updateExecutionRule(roleId, rule.id, {
                              afterTools: values as AgentTool[],
                            })
                          }
                          style={{ width: 200 }}
                          size="small"
                        >
                          {roleChain.toolConstraints
                            .filter((tc) => tc.enabled)
                            .map((tc) => (
                              <Option key={tc.tool} value={tc.tool}>
                                {TOOL_DETAILS[tc.tool].label}
                              </Option>
                            ))}
                        </Select>
                      </Space>
                      <Input
                        value={rule.condition}
                        onChange={(e) =>
                          updateExecutionRule(roleId, rule.id, {
                            condition: e.target.value,
                          })
                        }
                        placeholder="触发条件"
                        size="small"
                      />
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>
    );
  };

  const renderSpecPreview = () => (
    <Card title="规范预览" className="config-card">
      <Collapse ghost>
        <Panel header="全局配置" key="1">
          <ul>
            <li>最大并发: {spec.globalRules.maxConcurrentTools}</li>
            <li>需确认: {spec.globalRules.requireConfirmation ? '是' : '否'}</li>
            <li>记录日志: {spec.globalRules.logAllOperations ? '是' : '否'}</li>
            <li>试运行: {spec.globalRules.dryRunMode ? '是' : '否'}</li>
          </ul>
        </Panel>
        {spec.roleToolChains.map((rtc) => (
          <Panel header={`${rtc.roleName} 工具链`} key={rtc.roleId}>
            <ul>
              {rtc.toolConstraints
                .filter((tc) => tc.enabled)
                .map((tc) => (
                  <li key={tc.tool}>
                    <Badge
                      status={tc.requireApproval ? 'warning' : 'success'}
                      text={`${TOOL_DETAILS[tc.tool].label}${
                        tc.requireApproval ? ' (需审批)' : ''
                      }`}
                    />
                    {tc.paramConstraints?.forbiddenPatterns?.length > 0 && (
                      <ul>
                        {tc.paramConstraints.forbiddenPatterns.map(
                          (fp, idx) => (
                            <li key={idx} style={{ color: '#ff4d4f' }}>
                              禁止: {fp}
                            </li>
                          )
                        )}
                      </ul>
                    )}
                  </li>
                ))}
            </ul>
            {rtc.executionRules.length > 0 && (
              <>
                <Text strong>执行规则:</Text>
                <ul>
                  {rtc.executionRules.map((rule) => (
                    <li key={rule.id}>
                      {rule.name} {rule.mandatory ? '(强制)' : '(可选)'}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Panel>
        ))}
      </Collapse>
    </Card>
  );

  return (
    <div className="tool-chain-spec">
      <Title level={3} style={{ textAlign: 'center', marginBottom: 32 }}>
        配置工具链规范
      </Title>

      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {renderGlobalRules()}

        <Card title="角色工具链配置" className="config-card">
          <Tabs
            activeKey={activeRoleId}
            onChange={setActiveRoleId}
            type="card"
          >
            {roles.map((role) => (
              <TabPane tab={role.name} key={role.id}>
                <Space
                  direction="vertical"
                  size="large"
                  style={{ width: '100%' }}
                >
                  <Alert
                    message={role.description}
                    type="info"
                    showIcon
                    icon={<FileProtectOutlined />}
                  />
                  {renderToolConstraints(role.id)}
                  {renderExecutionRules(role.id)}
                </Space>
              </TabPane>
            ))}
          </Tabs>
        </Card>

        {renderSpecPreview()}

        <div className="action-buttons">
          <Button size="large" onClick={onPrev} icon={<ArrowLeftOutlined />}>
            上一步
          </Button>
          <Button
            type="primary"
            size="large"
            onClick={onNext}
            icon={<ArrowRightOutlined />}
          >
            下一步
          </Button>
        </div>
      </Space>
    </div>
  );
};

export default ToolChainSpecComponent;
