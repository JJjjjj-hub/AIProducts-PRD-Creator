import React, { useState, useMemo } from 'react';
import { Button, Tabs, Typography } from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined } from '@ant-design/icons';
import type { PRDDocument } from '../types';

const { Title, Paragraph, Text } = Typography;

interface PreviewStepProps {
  prdDocument: PRDDocument | null;
  onPrev: () => void;
  onNext: () => void;
}

// 简约黑白风格标签
const MonoTag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="mono-tag">{children}</span>
);


const PreviewStep: React.FC<PreviewStepProps> = ({ prdDocument, onPrev, onNext }) => {
  const [activeTab, setActiveTab] = useState('overview');

  const tabItems = useMemo(() => [
    { key: 'overview', label: '概述' },
    { key: 'modules', label: '功能' },
    { key: 'pages', label: '接口' },
    { key: 'database', label: '数据库' },
    { key: 'agent', label: 'Agent' },
    { key: 'tech', label: '技术' },
    { key: 'priority', label: '计划' },
    { key: 'risks', label: '风险' },
    { key: 'verification', label: '测试' },
    { key: 'acceptance', label: '验收' },
  ], []);

  if (!prdDocument) {
    return (
      <div className="preview-step">
        <div className="mono-empty">暂无 PRD</div>
        <Button onClick={onPrev} className="mono-btn secondary">← 返回</Button>
      </div>
    );
  }

  // 简化的渲染函数
  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="mono-section">
            <h4>背景</h4>
            <p>{prdDocument.overview.background}</p>
            <h4>目标用户</h4>
            <p>{prdDocument.overview.targetUsers}</p>
            <h4>核心价值</h4>
            <p>{prdDocument.overview.coreValue}</p>
            <h4>成功指标</h4>
            <ul>
              {prdDocument.overview.successMetrics.map((m, i) => <li key={i}>{m}</li>)}
            </ul>
          </div>
        );

      case 'modules':
        return (
          <div className="mono-list">
            {prdDocument.coreModules.map((m, i) => (
              <div key={i} className="mono-item">
                <h4>{m.name}</h4>
                <p>{m.description}</p>
                <div className="mono-tags">
                  {m.subFeatures.map((f, j) => <MonoTag key={j}>{f}</MonoTag>)}
                </div>
              </div>
            ))}
          </div>
        );

      case 'pages':
        return (
          <div className="mono-list">
            {prdDocument.pages.map((p, i) => (
              <div key={i} className="mono-item">
                <h4>{p.name} <code>{p.route}</code></h4>
                <p>{p.description}</p>
                {p.apis.length > 0 && (
                  <div className="mono-api-list">
                    {p.apis.map((api, j) => (
                      <div key={j} className="mono-api">
                        <span className={`method ${api.method.toLowerCase()}`}>{api.method}</span>
                        <code>{api.path}</code>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        );

      case 'database':
        return (
          <div className="mono-list">
            {prdDocument.database.map((t, i) => (
              <div key={i} className="mono-item">
                <h4>{t.name}</h4>
                <p>{t.description}</p>
                <table className="mono-table">
                  <thead>
                    <tr><th>字段</th><th>类型</th><th>必填</th></tr>
                  </thead>
                  <tbody>
                    {t.fields.map((f, j) => (
                      <tr key={j}>
                        <td>{f.name}</td>
                        <td><code>{f.type}</code></td>
                        <td>{f.required ? '是' : '否'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        );

      case 'agent': {
        const workflow = prdDocument.agentWorkflow;
        if (!workflow || !workflow.roles) {
          return <div className="mono-empty">未配置 Agent 协作模式</div>;
        }
        return (
          <div className="mono-section">
            <div className="mono-meta">
              <span>模式: {workflow.patternName || '默认'}</span>
              <span>执行: {workflow.executionOrder === 'sequential' ? '顺序' : '并行'}</span>
            </div>
            <div className="mono-divider" />
            <div className="mono-roles">
              {workflow.roles.map((role, i) => (
                <div key={i} className="mono-role">
                  <h4>{role.name || '未命名'}</h4>
                  <p>{role.description || '无描述'}</p>
                  {role.allowedTools && role.allowedTools.length > 0 && (
                    <div className="mono-tools">
                      {role.allowedTools.map((t, j) => <MonoTag key={j}>{t}</MonoTag>)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'tech':
        return (
          <div className="mono-section">
            <div className="mono-stack">
              <div><strong>前端</strong> {prdDocument.techStack.frontend}</div>
              <div><strong>后端</strong> {prdDocument.techStack.backend}</div>
              <div><strong>数据库</strong> {prdDocument.techStack.database}</div>
            </div>
            <h4>选型理由</h4>
            <p>{prdDocument.techStackReason}</p>
          </div>
        );

      case 'priority':
        return (
          <div className="mono-timeline">
            {prdDocument.priorities.map((p, i) => (
              <div key={i} className="mono-phase">
                <h4>{p.phase} <span className="mono-time">{p.duration}</span></h4>
                <ul>
                  {p.features.map((f, j) => <li key={j}>{f}</li>)}
                </ul>
              </div>
            ))}
          </div>
        );

      case 'risks':
        return (
          <div className="mono-risks">
            {prdDocument.risks.map((r, i) => (
              <div key={i} className={`mono-risk ${r.level}`}>
                <span className="risk-level">{r.level === 'high' ? '高' : r.level === 'medium' ? '中' : '低'}</span>
                <p>{r.description}</p>
                <small>{r.solution}</small>
              </div>
            ))}
          </div>
        );

      case 'verification':
        const vt = prdDocument.verificationTests;
        if (!vt) return <div className="mono-empty">未配置验证测试</div>;
        return (
          <div className="mono-section">
            <div className="mono-metrics">
              <div>单元: {vt.globalStrategy.coverageTarget.unit}%</div>
              <div>集成: {vt.globalStrategy.coverageTarget.integration}%</div>
              <div>E2E: {vt.globalStrategy.coverageTarget.e2e}%</div>
              <div>整体: {vt.globalStrategy.coverageTarget.overall}%</div>
            </div>
            <h4>测试用例 ({vt.testCases.length})</h4>
            <div className="mono-test-list">
              {vt.testCases.slice(0, 5).map((tc, i) => (
                <div key={i} className="mono-test">
                  <MonoTag>{tc.type}</MonoTag>
                  <span>{tc.name}</span>
                </div>
              ))}
              {vt.testCases.length > 5 && <div className="mono-more">+{vt.testCases.length - 5} 更多</div>}
            </div>
          </div>
        );

      case 'acceptance':
        return (
          <div className="mono-section">
            <h4>功能验收</h4>
            <ul className="mono-checklist">
              {prdDocument.acceptanceCriteria.functional.map((c, i) => (
                <li key={i}><span className="checkbox">☐</span> {c}</li>
              ))}
            </ul>
            <h4>非功能验收</h4>
            <ul className="mono-checklist">
              {prdDocument.acceptanceCriteria.nonFunctional.map((c, i) => (
                <li key={i}><span className="checkbox">☐</span> {c}</li>
              ))}
            </ul>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="preview-step mono-theme">
      <header className="mono-header">
        <h2>{prdDocument.title}</h2>
        <div className="mono-meta-bar">
          <span>v{prdDocument.version}</span>
          <span>{prdDocument.createdAt}</span>
        </div>
      </header>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        className="mono-tabs"
        items={tabItems.map(item => ({
          key: item.key,
          label: item.label,
        }))}
      />

      <div className="mono-content">
        {renderContent()}
      </div>

      <div className="mono-actions">
        <Button onClick={onPrev} className="mono-btn secondary">
          ← 上一步
        </Button>
        <Button onClick={onNext} className="mono-btn primary">
          导出文档 →
        </Button>
      </div>
    </div>
  );
};

export default PreviewStep;
