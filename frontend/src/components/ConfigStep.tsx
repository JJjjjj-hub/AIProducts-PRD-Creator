import React from 'react';
import { Card, Radio, Button, Space, Typography, Select, Tag, Spin } from 'antd';
import { ArrowLeftOutlined, RocketOutlined, DatabaseOutlined, CodeOutlined } from '@ant-design/icons';
import type { Platform, TechStackConfig } from '../types';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

interface ConfigStepProps {
  platform: Platform;
  onPlatformChange: (value: Platform) => void;
  techStack: TechStackConfig;
  onTechStackChange: (value: TechStackConfig) => void;
  onPrev: () => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

const techStackOptions: TechStackConfig[] = [
  {
    key: 'react-node-mongo',
    name: 'React + Node.js + MongoDB',
    frontend: 'React 18 + TypeScript + Vite + Ant Design / Tailwind CSS',
    backend: 'Node.js + Express + TypeScript',
    database: 'MongoDB + Mongoose',
    other: ['Redis (缓存)', 'JWT (认证)', 'AWS S3 / 阿里云 OSS (文件存储)'],
  },
  {
    key: 'vue-node-postgres',
    name: 'Vue + Node.js + PostgreSQL',
    frontend: 'Vue 3 + TypeScript + Vite + Element Plus',
    backend: 'Node.js + NestJS + TypeScript',
    database: 'PostgreSQL + Prisma ORM',
    other: ['Redis', 'JWT', 'MinIO (对象存储)'],
  },
  {
    key: 'next-prisma-postgres',
    name: 'Next.js + tRPC + PostgreSQL',
    frontend: 'Next.js 14 + App Router + TypeScript + Tailwind CSS + shadcn/ui',
    backend: 'Next.js API Routes + tRPC',
    database: 'PostgreSQL + Prisma',
    other: ['NextAuth.js', 'Vercel (部署)', 'Uploadthing (文件上传)'],
  },
  {
    key: 'react-springboot-mysql',
    name: 'React + Spring Boot + MySQL',
    frontend: 'React 18 + TypeScript + Ant Design',
    backend: 'Spring Boot 3 + Java 17 + MyBatis-Plus',
    database: 'MySQL 8.0',
    other: ['Redis', 'Spring Security', 'MinIO'],
  },
];

const ConfigStep: React.FC<ConfigStepProps> = ({
  platform,
  onPlatformChange,
  techStack,
  onTechStackChange,
  onPrev,
  onGenerate,
  isGenerating,
}) => {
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
                {option.name}
              </Option>
            ))}
          </Select>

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
        </Card>

        {/* 操作按钮 */}
        <div className="action-buttons">
          <Button size="large" onClick={onPrev} icon={<ArrowLeftOutlined />}>
            上一步
          </Button>
          <Button
            type="primary"
            size="large"
            onClick={onGenerate}
            loading={isGenerating}
            icon={<RocketOutlined />}
            disabled={isGenerating}
          >
            {isGenerating ? 'AI 正在生成 PRD...' : '生成 PRD'}
          </Button>
        </div>
      </Space>
    </div>
  );
};

export default ConfigStep;
