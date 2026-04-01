import React, { useState } from 'react';
import { Card, Button, Empty, Tabs, Typography, Spin, Tag, Table, Collapse, Space, Badge } from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined, CheckCircleOutlined, FileTextOutlined, DatabaseOutlined, ApiOutlined, WarningOutlined, RocketOutlined, TeamOutlined } from '@ant-design/icons';
import type { PRDDocument } from '../types';

const { Title, Paragraph, Text } = Typography;
const { Panel } = Collapse;

interface PreviewStepProps {
  prdDocument: PRDDocument | null;
  onPrev: () => void;
  onNext: () => void;
}

const PreviewStep: React.FC<PreviewStepProps> = ({ prdDocument, onPrev, onNext }) => {
  const [activeTab, setActiveTab] = useState('overview');

  if (!prdDocument) {
    return (
      <div className="preview-step">
        <Empty
          description="暂无生成的 PRD"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        >
          <Button type="primary" onClick={onPrev}>
            返回重新生成
          </Button>
        </Empty>
      </div>
    );
  }

  const tabItems = [
    { key: 'overview', label: '产品概述', icon: <FileTextOutlined /> },
    { key: 'modules', label: '功能模块', icon: <RocketOutlined /> },
    { key: 'pages', label: '页面接口', icon: <ApiOutlined /> },
    { key: 'database', label: '数据库', icon: <DatabaseOutlined /> },
    { key: 'agent', label: 'Agent 协作', icon: <TeamOutlined /> },
    { key: 'tech', label: '技术选型', icon: <CheckCircleOutlined /> },
    { key: 'priority', label: '开发计划', icon: <RocketOutlined /> },
    { key: 'risks', label: '风险点', icon: <WarningOutlined /> },
    { key: 'acceptance', label: '验收标准', icon: <CheckCircleOutlined /> },
  ];

  const renderOverview = () => (
    <div className="tab-content">
      <Title level={4}>产品背景</Title>
      <Paragraph>{prdDocument.overview.background}</Paragraph>

      <Title level={4}>目标用户</Title>
      <Paragraph>{prdDocument.overview.targetUsers}</Paragraph>

      <Title level={4}>核心价值</Title>
      <Paragraph>{prdDocument.overview.coreValue}</Paragraph>

      <Title level={4}>成功指标</Title>
      <ul>
        {prdDocument.overview.successMetrics.map((metric, idx) => (
          <li key={idx}>{metric}</li>
        ))}
      </ul>
    </div>
  );

  const renderModules = () => (
    <div className="tab-content">
      <Collapse accordion>
        {prdDocument.coreModules.map((module, idx) => (
          <Panel header={`${idx + 1}. ${module.name}`} key={idx}>
            <Paragraph>{module.description}</Paragraph>
            <Title level={5}>子功能</Title>
            <ul>
              {module.subFeatures.map((feature, fIdx) => (
                <li key={fIdx}>{feature}</li>
              ))}
            </ul>
          </Panel>
        ))}
      </Collapse>
    </div>
  );

  const renderPages = () => (
    <div className="tab-content">
      <Collapse accordion>
        {prdDocument.pages.map((page, idx) => (
          <Panel
            header={`${page.name} - ${page.route}`}
            key={idx}
          >
            <Paragraph>{page.description}</Paragraph>

            {page.components.length > 0 && (
              <>
                <Title level={5}>页面组件</Title>
                <Space wrap>
                  {page.components.map((comp, cIdx) => (
                    <Tag key={cIdx} color="blue">{comp}</Tag>
                  ))}
                </Space>
              </>
            )}

            {page.apis.length > 0 && (
              <>
                <Title level={5} style={{ marginTop: 16 }}>关联接口</Title>
                <Collapse ghost>
                  {page.apis.map((api, aIdx) => (
                    <Panel
                      header={
                        <Space>
                          <Tag color={
                            api.method === 'GET' ? 'blue' :
                            api.method === 'POST' ? 'green' :
                            api.method === 'PUT' ? 'orange' :
                            api.method === 'DELETE' ? 'red' : 'purple'
                          }>{api.method}</Tag>
                          <Text code>{api.path}</Text>
                        </Space>
                      }
                      key={aIdx}
                    >
                      <Paragraph>{api.description}</Paragraph>
                      {api.request && Object.keys(api.request).length > 0 && (
                        <>
                          <Text strong>请求参数：</Text>
                          <pre>{JSON.stringify(api.request, null, 2)}</pre>
                        </>
                      )}
                      {api.response && Object.keys(api.response).length > 0 && (
                        <>
                          <Text strong>响应示例：</Text>
                          <pre>{JSON.stringify(api.response, null, 2)}</pre>
                        </>
                      )}
                    </Panel>
                  ))}
                </Collapse>
              </>
            )}
          </Panel>
        ))}
      </Collapse>
    </div>
  );

  const renderDatabase = () => (
    <div className="tab-content">
      <Collapse accordion>
        {prdDocument.database.map((table, idx) => (
          <Panel header={table.name} key={idx}>
            <Paragraph>{table.description}</Paragraph>
            <Table
              dataSource={table.fields}
              rowKey="name"
              size="small"
              pagination={false}
              columns={[
                { title: '字段名', dataIndex: 'name', key: 'name' },
                { title: '类型', dataIndex: 'type', key: 'type' },
                { title: '必填', dataIndex: 'required', key: 'required', render: v => v ? '是' : '否' },
                { title: '描述', dataIndex: 'description', key: 'description' },
                { title: '默认值', dataIndex: 'default', key: 'default', render: v => v || '-' },
              ]}
            />
            {table.indexes && table.indexes.length > 0 && (
              <>
                <Title level={5} style={{ marginTop: 16 }}>索引</Title>
                <Space wrap>
                  {table.indexes.map((idx, i) => (
                    <Tag key={i} color="cyan">{idx}</Tag>
                  ))}
                </Space>
              </>
            )}
          </Panel>
        ))}
      </Collapse>
    </div>
  );

  const renderAgentWorkflow = () => {
    if (!prdDocument.agentWorkflow) {
      return (
        <Empty description="未配置 Agent 协作模式" />
      );
    }

    const { patternName, executionOrder, roles, handoffRules, toolChainSpec } = prdDocument.agentWorkflow;

    return (
      <div className="tab-content">
        <Card size="small" style={{ marginBottom: 16 }}>
          <Paragraph>
            <Text strong>协作模式：</Text>{patternName}
          </Paragraph>
          <Paragraph>
            <Text strong>执行顺序：</Text>{executionOrder === 'sequential' ? '顺序执行' : '并行执行'}
          </Paragraph>
        </Card>

        <Title level={4}>角色定义</Title>
        <Collapse accordion>
          {roles.map((role, idx) => (
            <Panel header={`${idx + 1}. ${role.name}`} key={idx}>
              <Paragraph><Text strong>职责：</Text>{role.description}</Paragraph>
              <Paragraph><Text strong>输入格式：</Text>{role.inputFormat}</Paragraph>
              <Paragraph><Text strong>输出格式：</Text>{role.outputFormat}</Paragraph>

              <Title level={5}>可用工具</Title>
              <Space wrap>
                {role.allowedTools.map((tool: string, tIdx: number) => (
                  <Tag key={tIdx} color="blue">{tool}</Tag>
                ))}
              </Space>

              {role.constraints && role.constraints.length > 0 && (
                <>
                  <Title level={5} style={{ marginTop: 16 }}>约束条件</Title>
                  <ul>
                    {role.constraints.map((constraint: string, cIdx: number) => (
                      <li key={cIdx}>{constraint}</li>
                    ))}
                  </ul>
                </>
              )}
            </Panel>
          ))}
        </Collapse>

        {handoffRules.length > 0 && (
          <>
            <Title level={4} style={{ marginTop: 24 }}>移交规则</Title>
            <Table
              dataSource={handoffRules}
              rowKey={(r, idx) => idx?.toString() || ''}
              pagination={false}
              columns={[
                { title: '从', dataIndex: 'from', key: 'from' },
                { title: '到', dataIndex: 'to', key: 'to' },
                { title: '条件', dataIndex: 'condition', key: 'condition' },
              ]}
            />
          </>
        )}

        {toolChainSpec && (
          <>
            <Title level={4} style={{ marginTop: 24 }}>工具链规范</Title>
            <Card size="small" title="全局规则" style={{ marginBottom: 16 }}>
              <Paragraph>最大并发工具数：{toolChainSpec.globalRules.maxConcurrentTools}</Paragraph>
              <Paragraph>危险操作需确认：{toolChainSpec.globalRules.requireConfirmation ? '是' : '否'}</Paragraph>
              <Paragraph>记录所有操作：{toolChainSpec.globalRules.logAllOperations ? '是' : '否'}</Paragraph>
              <Paragraph>试运行模式：{toolChainSpec.globalRules.dryRunMode ? '是' : '否'}</Paragraph>
            </Card>

            <Collapse accordion>
              {toolChainSpec.roleToolChains.map((rtc, idx) => (
                <Panel header={`${rtc.roleName} 工具链`} key={`chain-${idx}`}>
                  <Title level={5}>工具约束</Title>
                  <List
                    dataSource={rtc.toolConstraints.filter(tc => tc.enabled)}
                    renderItem={tc => (
                      <List.Item>
                        <List.Item.Meta
                          title={
                            <Space>
                              <Tag color={tc.requireApproval ? 'warning' : 'success'}>{tc.tool}</Tag>
                              {tc.timeout && <Tag>超时: {tc.timeout}s</Tag>}
                              {tc.retryPolicy && <Tag>重试: {tc.retryPolicy.maxRetries}次</Tag>}
                            </Space>
                          }
                          description={
                            <>
                              {tc.paramConstraints?.forbiddenPatterns && tc.paramConstraints.forbiddenPatterns.length > 0 && (
                                <div style={{ color: '#ff4d4f', marginTop: 8 }}>
                                  禁止模式: {tc.paramConstraints.forbiddenPatterns.join(', ')}
                                </div>
                              )}
                              {tc.paramConstraints?.allowedPaths && tc.paramConstraints.allowedPaths.length > 0 && (
                                <div style={{ marginTop: 8 }}>
                                  允许路径: {tc.paramConstraints.allowedPaths.join(', ')}
                                </div>
                              )}
                              {tc.paramConstraints?.forbiddenPaths && tc.paramConstraints.forbiddenPaths.length > 0 && (
                                <div style={{ color: '#ff4d4f', marginTop: 8 }}>
                                  禁止路径: {tc.paramConstraints.forbiddenPaths.join(', ')}
                                </div>
                              )}
                            </>
                          }
                        />
                      </List.Item>
                    )}
                  />

                  {rtc.executionRules.length > 0 && (
                    <>
                      <Title level={5} style={{ marginTop: 16 }}>执行规则</Title>
                      <List
                        dataSource={rtc.executionRules}
                        renderItem={rule => (
                          <List.Item>
                            <List.Item.Meta
                              title={`${rule.name} ${rule.mandatory ? '(强制)' : '(可选)'}`}
                              description={
                                <>
                                  {rule.description && <div>{rule.description}</div>}
                                  {rule.beforeTools.length > 0 && <div>前置: {rule.beforeTools.join(', ')}</div>}
                                  {rule.afterTools.length > 0 && <div>后置: {rule.afterTools.join(', ')}</div>}
                                  {rule.condition && <div>条件: {rule.condition}</div>}
                                </>
                              }
                            />
                          </List.Item>
                        )}
                      />
                    </>
                  )}
                </Panel>
              ))}
            </Collapse>
          </>
        )}
      </div>
    );
  };

  const renderTech = () => (
    <div className="tab-content">
      <Title level={4}>技术栈配置</Title>
      <Card size="small" style={{ marginBottom: 16 }}>
        <p><strong>前端：</strong>{prdDocument.techStack.frontend}</p>
        <p><strong>后端：</strong>{prdDocument.techStack.backend}</p>
        <p><strong>数据库：</strong>{prdDocument.techStack.database}</p>
        {prdDocument.techStack.other && (
          <p><strong>其他：</strong>{prdDocument.techStack.other.join(', ')}</p>
        )}
      </Card>

      <Title level={4}>选型理由</Title>
      <Paragraph>{prdDocument.techStackReason}</Paragraph>
    </div>
  );

  const renderPriority = () => (
    <div className="tab-content">
      {prdDocument.priorities.map((priority, idx) => (
        <Card
          key={idx}
          title={`${priority.phase}（${priority.duration}）`}
          style={{ marginBottom: 16 }}
        >
          <ul>
            {priority.features.map((feature, fIdx) => (
              <li key={fIdx}>{feature}</li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );

  const renderRisks = () => (
    <div className="tab-content">
      <Table
        dataSource={prdDocument.risks}
        rowKey={(r, idx) => idx?.toString() || ''}
        pagination={false}
        columns={[
          {
            title: '风险等级',
            dataIndex: 'level',
            key: 'level',
            render: (level: string) => (
              <Badge
                status={level === 'high' ? 'error' : level === 'medium' ? 'warning' : 'success'}
                text={level === 'high' ? '高' : level === 'medium' ? '中' : '低'}
              />
            )
          },
          { title: '风险描述', dataIndex: 'description', key: 'description' },
          { title: '解决方案', dataIndex: 'solution', key: 'solution' },
        ]}
      />
    </div>
  );

  const renderAcceptance = () => (
    <div className="tab-content">
      <Title level={4}>功能验收</Title>
      <ul>
        {prdDocument.acceptanceCriteria.functional.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>

      <Title level={4}>非功能验收</Title>
      <ul>
        {prdDocument.acceptanceCriteria.nonFunctional.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>

      <Title level={4}>测试场景</Title>
      <ul>
        {prdDocument.acceptanceCriteria.testScenarios.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'modules': return renderModules();
      case 'pages': return renderPages();
      case 'database': return renderDatabase();
      case 'agent': return renderAgentWorkflow();
      case 'tech': return renderTech();
      case 'priority': return renderPriority();
      case 'risks': return renderRisks();
      case 'acceptance': return renderAcceptance();
      default: return null;
    }
  };

  return (
    <div className="preview-step">
      <Title level={3} style={{ textAlign: 'center', marginBottom: 8 }}>
        {prdDocument.title}
      </Title>
      <Paragraph style={{ textAlign: 'center', marginBottom: 24 }}>
        <Tag>版本: {prdDocument.version}</Tag>
        <Tag>创建日期: {prdDocument.createdAt}</Tag>
      </Paragraph>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={tabItems.map(item => ({ key: item.key, label: item.label, icon: item.icon }))}
        tabPosition="left"
        style={{ minHeight: 500 }}
      />

      <div className="tab-content-wrapper" style={{ marginTop: 24 }}>
        {renderTabContent()}
      </div>

      <div className="action-buttons" style={{ marginTop: 24 }}>
        <Button size="large" onClick={onPrev} icon={<ArrowLeftOutlined />}>
          上一步
        </Button>
        <Button
          type="primary"
          size="large"
          onClick={onNext}
          icon={<ArrowRightOutlined />}
        >
          导出文档
        </Button>
      </div>
    </div>
  );
};

export default PreviewStep;
