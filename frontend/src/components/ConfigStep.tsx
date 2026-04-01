import React, { useState } from 'react';
import { Card, Radio, Button, Space, Typography, Select, Tag, Table, Tabs, Badge, Alert, Tooltip } from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined, DatabaseOutlined, CodeOutlined, RocketOutlined, CheckCircleOutlined, CloseCircleOutlined, InfoCircleOutlined, ThunderboltOutlined, TeamOutlined } from '@ant-design/icons';
import type { Platform, TechStackConfig } from '../types';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

interface ConfigStepProps {
  platform: Platform;
  onPlatformChange: (value: Platform) => void;
  techStack: TechStackConfig;
  onTechStackChange: (value: TechStackConfig) => void;
  onPrev: () => void;
  onNext: () => void;
}

const techStackOptions: TechStackConfig[] = [
  {
    key: 'react-node-mongo',
    name: 'React + Node.js + MongoDB',
    frontend: 'React 18 + TypeScript + Vite + Ant Design / Tailwind CSS',
    backend: 'Node.js + Express + TypeScript',
    database: 'MongoDB + Mongoose',
    other: ['Redis (缓存)', 'JWT (认证)', 'AWS S3 / 阿里云 OSS (文件存储)'],
    pros: [
      '全栈 JavaScript，开发效率高',
      'React 生态丰富，组件库成熟',
      'Node.js 异步性能好，适合 I/O 密集型',
      'MongoDB 灵活的数据模型',
      '大型社区，资源丰富'
    ],
    cons: [
      'Node.js 不适合 CPU 密集型任务',
      'MongoDB 事务支持相对较弱',
      'JavaScript 弱类型问题（需配合 TS）',
      '回调地狱风险（可用 async/await 解决）'
    ],
    bestFor: ['快速原型开发', '实时应用', 'I/O 密集型应用', '中小型项目'],
    learningCurve: 'easy',
    community: 'large'
  },
  {
    key: 'vue-node-postgres',
    name: 'Vue + Node.js + PostgreSQL',
    frontend: 'Vue 3 + TypeScript + Vite + Element Plus',
    backend: 'Node.js + NestJS + TypeScript',
    database: 'PostgreSQL + Prisma ORM',
    other: ['Redis', 'JWT', 'MinIO (对象存储)'],
    pros: [
      'Vue 3 组合式 API，代码组织清晰',
      'NestJS 企业级架构，模块化设计',
      'PostgreSQL 强大的关系型数据库',
      'Prisma 现代化 ORM，类型安全',
      '适合中大型项目'
    ],
    cons: [
      'Vue 生态比 React 略小',
      'NestJS 学习曲线较陡峭',
      'PostgreSQL 配置相对复杂',
      '整体架构较重'
    ],
    bestFor: ['企业级应用', '复杂业务系统', '数据密集型应用', '中大型团队'],
    learningCurve: 'medium',
    community: 'large'
  },
  {
    key: 'next-prisma-postgres',
    name: 'Next.js + tRPC + PostgreSQL',
    frontend: 'Next.js 14 + App Router + TypeScript + Tailwind CSS + shadcn/ui',
    backend: 'Next.js API Routes + tRPC',
    database: 'PostgreSQL + Prisma',
    other: ['NextAuth.js', 'Vercel (部署)', 'Uploadthing (文件上传)'],
    pros: [
      '全栈 React，统一开发体验',
      '服务端渲染 SEO 友好',
      'tRPC 端到端类型安全',
      '文件系统路由，开发便捷',
      'Vercel 部署简单'
    ],
    cons: [
      'Next.js 学习成本较高',
      '服务端渲染增加复杂度',
      '部署平台锁定风险',
      '不适合纯静态展示网站'
    ],
    bestFor: ['内容密集型应用', '需要 SEO 的应用', '全栈 TypeScript 项目', '快速上线'],
    learningCurve: 'medium',
    community: 'large'
  },
  {
    key: 'react-springboot-mysql',
    name: 'React + Spring Boot + MySQL',
    frontend: 'React 18 + TypeScript + Ant Design',
    backend: 'Spring Boot 3 + Java 17 + MyBatis-Plus',
    database: 'MySQL 8.0',
    other: ['Redis', 'Spring Security', 'MinIO'],
    pros: [
      'Java 生态成熟稳定',
      'Spring Boot 企业级标准',
      'MySQL 广泛应用，运维成熟',
      '适合大型分布式系统',
      '并发处理能力强'
    ],
    cons: [
      '开发效率相对较低',
      '内存占用较大',
      '部署配置复杂',
      '学习曲线陡峭',
      '启动时间较长'
    ],
    bestFor: ['大型企业级应用', '金融系统', '高并发系统', '长期维护项目'],
    learningCurve: 'hard',
    community: 'large'
  },
  {
    key: 'react-go-postgres',
    name: 'React + Go + PostgreSQL',
    frontend: 'React 18 + TypeScript + Ant Design',
    backend: 'Go 1.21 + Gin / Echo + GORM',
    database: 'PostgreSQL + GORM',
    other: ['Redis', 'JWT', 'Docker'],
    pros: [
      'Go 性能优异，并发处理强',
      '编译型语言，部署简单',
      '内存占用低',
      '适合微服务架构',
      '静态类型安全'
    ],
    cons: [
      'Go 生态相对较小',
      '错误处理较繁琐',
      '缺少泛型（Go 1.18+ 已支持）',
      'ORM 功能相对简单'
    ],
    bestFor: ['高性能后端', '微服务架构', '云原生应用', 'DevOps 工具'],
    learningCurve: 'medium',
    community: 'medium'
  },
  {
    key: 'vue-django-postgres',
    name: 'Vue + Django + PostgreSQL',
    frontend: 'Vue 3 + TypeScript + Element Plus',
    backend: 'Python 3.11 + Django 4.2 + Django REST Framework',
    database: 'PostgreSQL + Django ORM',
    other: ['Redis', 'Celery (异步任务)', 'MinIO'],
    pros: [
      'Python 语法简洁，开发快',
      'Django 开箱即用，功能齐全',
      'Admin 后台自动生成',
      '适合快速开发',
      'AI/数据科学集成方便'
    ],
    cons: [
      'Python 性能相对较慢',
      'GIL 限制多线程',
      'Django 较重，不够灵活',
      '异步支持相对较新'
    ],
    bestFor: ['快速开发', '内容管理系统', '数据分析应用', 'AI 集成应用'],
    learningCurve: 'easy',
    community: 'large'
  },
  {
    key: 'react-rust-postgres',
    name: 'React + Rust + PostgreSQL',
    frontend: 'React 18 + TypeScript + Tailwind CSS',
    backend: 'Rust + Actix-web / Axum + SQLx',
    database: 'PostgreSQL + SQLx',
    other: ['Redis', 'Tokio (异步运行时)', 'Prometheus (监控)'],
    pros: [
      'Rust 内存安全，零成本抽象',
      '极致性能，媲美 C++',
      '并发安全，编译期检查',
      '适合高并发系统',
      'WebAssembly 支持好'
    ],
    cons: [
      '学习曲线非常陡峭',
      '开发速度较慢',
      '生态相对较小',
      '编译时间较长',
      '调试难度较高'
    ],
    bestFor: ['高性能系统', '系统编程', '区块链应用', '安全关键应用'],
    learningCurve: 'hard',
    community: 'medium'
  },
  {
    key: 'angular-dotnet-sqlserver',
    name: 'Angular + .NET Core + SQL Server',
    frontend: 'Angular 17 + TypeScript + Material UI',
    backend: '.NET 8 + ASP.NET Core + Entity Framework',
    database: 'SQL Server 2022',
    other: ['Azure AD (认证)', 'Azure Blob Storage', 'SignalR (实时通信)'],
    pros: [
      '微软生态，企业级支持',
      'Angular 框架完整，规范统一',
      '.NET 性能持续提升',
      'SQL Server 功能强大',
      'Azure 云服务集成好'
    ],
    cons: [
      'Angular 学习成本高',
      '灵活性不如 React/Vue',
      '主要面向企业市场',
      '开源生态相对封闭'
    ],
    bestFor: ['微软生态企业', '企业级应用', 'Windows 环境', '内部管理系统'],
    learningCurve: 'medium',
    community: 'large'
  }
];

const learningCurveLabels: Record<string, { text: string; color: string }> = {
  easy: { text: '简单', color: 'green' },
  medium: { text: '中等', color: 'orange' },
  hard: { text: '困难', color: 'red' }
};

const communityLabels: Record<string, { text: string; color: string }> = {
  small: { text: '较小', color: 'orange' },
  medium: { text: '中等', color: 'blue' },
  large: { text: '庞大', color: 'green' }
};

const ConfigStep: React.FC<ConfigStepProps> = ({
  platform,
  onPlatformChange,
  techStack,
  onTechStackChange,
  onPrev,
  onNext,
}) => {
  const [activeTab, setActiveTab] = useState('details');

  const comparisonColumns = [
    {
      title: '技术栈',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: TechStackConfig) => (
        <Space direction="vertical" size="small">
          <Text strong>{text}</Text>
          <Space>
            <Badge {...learningCurveLabels[record.learningCurve]} />
            <Badge {...communityLabels[record.community]} />
          </Space>
        </Space>
      )
    },
    {
      title: '优势',
      dataIndex: 'pros',
      key: 'pros',
      render: (pros: string[]) => (
        <ul style={{ margin: 0, paddingLeft: 16 }}>
          {pros.slice(0, 2).map((pro, idx) => (
            <li key={idx}><Text type="success">{pro}</Text></li>
          ))}
        </ul>
      )
    },
    {
      title: '劣势',
      dataIndex: 'cons',
      key: 'cons',
      render: (cons: string[]) => (
        <ul style={{ margin: 0, paddingLeft: 16 }}>
          {cons.slice(0, 2).map((con, idx) => (
            <li key={idx}><Text type="danger">{con}</Text></li>
          ))}
        </ul>
      )
    },
    {
      title: '适用场景',
      dataIndex: 'bestFor',
      key: 'bestFor',
      render: (bestFor: string[]) => (
        <Space wrap size="small">
          {bestFor.map((item, idx) => (
            <Tag key={idx} size="small">{item}</Tag>
          ))}
        </Space>
      )
    }
  ];

  return (
    <div className="config-step">
      <Title level={3} style={{ textAlign: 'center', marginBottom: 32 }}>
        配置技术选项
      </Title>

      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* 平台选择 */}
        <Card title="选择目标平台" className="config-card">
          <Radio.Group
            value={platform}
            onChange={(e) => onPlatformChange(e.target.value)}
            optionType="button"
            buttonStyle="solid"
            size="large"
          >
            <Radio.Button value="web">🌐 Web 网页应用</Radio.Button>
            <Radio.Button value="miniprogram">📱 微信小程序</Radio.Button>
            <Radio.Button value="both">🌐 + 📱 Web + 小程序</Radio.Button>
          </Radio.Group>
          <Paragraph style={{ marginTop: 16 }}>
            <Text type="secondary">
              {platform === 'web' && '适用于桌面和移动浏览器访问的网页应用'}
              {platform === 'miniprogram' && '基于微信生态的小程序应用，无需下载安装'}
              {platform === 'both' && '同时支持 Web 和微信小程序，共享后端服务'}
            </Text>
          </Paragraph>
        </Card>

        {/* 技术栈选择 */}
        <Card title="选择技术栈" className="config-card">
          <Select
            value={techStack.key}
            onChange={(value) => {
              const selected = techStackOptions.find((t) => t.key === value);
              if (selected) onTechStackChange(selected);
            }}
            style={{ width: '100%', marginBottom: 16 }}
            size="large"
          >
            {techStackOptions.map((option) => (
              <Option key={option.key} value={option.key}>
                <Space>
                  {option.name}
                  <Tag color={learningCurveLabels[option.learningCurve].color}>
                    {learningCurveLabels[option.learningCurve].text}
                  </Tag>
                </Space>
              </Option>
            ))}
          </Select>

          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <Tabs.TabPane tab="技术详情" key="details">
              <div className="tech-stack-details">
                <div className="tech-item">
                  <CodeOutlined style={{ color: '#1890ff', marginRight: 8 }} />
                  <Text strong>前端：</Text>
                  <Text>{techStack.frontend}</Text>
                </div>
                <div className="tech-item">
                  <CodeOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                  <Text strong>后端：</Text>
                  <Text>{techStack.backend}</Text>
                </div>
                <div className="tech-item">
                  <DatabaseOutlined style={{ color: '#fa8c16', marginRight: 8 }} />
                  <Text strong>数据库：</Text>
                  <Text>{techStack.database}</Text>
                </div>
                {techStack.other && (
                  <div className="tech-item">
                    <RocketOutlined style={{ color: '#722ed1', marginRight: 8 }} />
                    <Text strong>其他：</Text>
                    <Space wrap>
                      {techStack.other.map((item, index) => (
                        <Tag key={index} color="purple">{item}</Tag>
                      ))}
                    </Space>
                  </div>
                )}
              </div>
            </Tabs.TabPane>

            <Tabs.TabPane tab="优劣势分析" key="pros-cons">
              <Space direction="vertical" style={{ width: '100%' }}>
                <Alert
                  message="技术栈评估"
                  description={
                    <Space>
                      <span>学习曲线：<Badge {...learningCurveLabels[techStack.learningCurve]} /></span>
                      <span>社区规模：<Badge {...communityLabels[techStack.community]} /></span>
                    </Space>
                  }
                  type="info"
                  showIcon
                />

                <Card size="small" title={<><CheckCircleOutlined style={{ color: '#52c41a' }} /> 优势</>}>
                  <ul>
                    {techStack.pros.map((pro, idx) => (
                      <li key={idx}><Text type="success">{pro}</Text></li>
                    ))}
                  </ul>
                </Card>

                <Card size="small" title={<><CloseCircleOutlined style={{ color: '#ff4d4f' }} /> 劣势</>}>
                  <ul>
                    {techStack.cons.map((con, idx) => (
                      <li key={idx}><Text type="danger">{con}</Text></li>
                    ))}
                  </ul>
                </Card>

                <Card size="small" title={<><ThunderboltOutlined style={{ color: '#faad14' }} /> 适用场景</>}>
                  <Space wrap>
                    {techStack.bestFor.map((item, idx) => (
                      <Tag key={idx} color="blue">{item}</Tag>
                    ))}
                  </Space>
                </Card>
              </Space>
            </Tabs.TabPane>

            <Tabs.TabPane tab="技术栈对比" key="comparison">
              <Table
                dataSource={techStackOptions}
                columns={comparisonColumns}
                rowKey="key"
                size="small"
                pagination={false}
                scroll={{ x: 'max-content' }}
              />
            </Tabs.TabPane>
          </Tabs>
        </Card>

        {/* 操作按钮 */}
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

export default ConfigStep;
