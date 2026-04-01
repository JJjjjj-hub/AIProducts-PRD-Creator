import React, { useState } from 'react'
import { Layout, Steps, message } from 'antd'
import { FileTextOutlined, SettingOutlined, TeamOutlined, ToolOutlined, EyeOutlined, DownloadOutlined } from '@ant-design/icons'
import InputStep from './components/InputStep'
import ConfigStep from './components/ConfigStep'
import AgentDesignStep from './components/AgentDesignStep'
import ToolChainSpec from './components/ToolChainSpec'
import PreviewStep from './components/PreviewStep'
import ExportStep from './components/ExportStep'
import type { PRDDocument, Platform, TechStackConfig, AgentPatternType, ToolChainSpec as ToolChainSpecType } from './types'
import './App.css'

const { Content, Header } = Layout

const steps = [
  {
    title: '输入需求',
    icon: <FileTextOutlined />,
  },
  {
    title: '配置选项',
    icon: <SettingOutlined />,
  },
  {
    title: 'Agent 设计',
    icon: <TeamOutlined />,
  },
  {
    title: '工具链规范',
    icon: <ToolOutlined />,
  },
  {
    title: '预览 PRD',
    icon: <EyeOutlined />,
  },
  {
    title: '导出文档',
    icon: <DownloadOutlined />,
  },
]

const defaultTechStack: TechStackConfig = {
  key: 'react-node-mongo',
  name: 'React + Node.js + MongoDB',
  frontend: 'React 18 + TypeScript + Vite + Ant Design',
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
    'JavaScript 弱类型问题（需配合 TS）'
  ],
  bestFor: ['快速原型开发', '实时应用', 'I/O 密集型应用', '中小型项目'],
  learningCurve: 'easy',
  community: 'large'
}

function App() {
  const [currentStep, setCurrentStep] = useState(0)
  const [requirement, setRequirement] = useState('')
  const [platform, setPlatform] = useState<Platform>('web')
  const [techStack, setTechStack] = useState<TechStackConfig>(defaultTechStack)
  const [prdDocument, setPrdDocument] = useState<PRDDocument | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [agentWorkflow, setAgentWorkflow] = useState<{
    pattern: AgentPatternType
    patternName: string
    roles: any[]
    executionOrder: string
    handoffRules: any[]
  } | null>(null)
  const [toolChainSpec, setToolChainSpec] = useState<ToolChainSpecType | null>(null)

  const handleNext = () => {
    if (currentStep === 0 && !requirement.trim()) {
      message.warning('请输入产品需求描述')
      return
    }
    setCurrentStep(prev => Math.min(prev + 1, steps.length - 1))
  }

  const handlePrev = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0))
  }

  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
      const response = await fetch('/api/generate-prd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requirement,
          techStack: techStack.key,
          platform,
          agentWorkflow: agentWorkflow ? {
            ...agentWorkflow,
            toolChainSpec,
          } : undefined,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || '生成失败')
      }

      const result = await response.json()
      setPrdDocument(result.data)
      setCurrentStep(3)
      message.success('PRD 生成成功！')
    } catch (error) {
      message.error(error instanceof Error ? error.message : '生成 PRD 失败')
    } finally {
      setIsGenerating(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <InputStep
            requirement={requirement}
            onChange={setRequirement}
            onNext={handleNext}
          />
        )
      case 1:
        return (
          <ConfigStep
            platform={platform}
            onPlatformChange={setPlatform}
            techStack={techStack}
            onTechStackChange={setTechStack}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        )
      case 2:
        return (
          <AgentDesignStep
            initialWorkflow={agentWorkflow}
            onWorkflowChange={setAgentWorkflow}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        )
      case 3:
        return (
          <ToolChainSpec
            roles={agentWorkflow?.roles || []}
            initialSpec={toolChainSpec}
            onSpecChange={setToolChainSpec}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        )
      case 4:
        return (
          <PreviewStep
            prdDocument={prdDocument}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        )
      case 5:
        return (
          <ExportStep
            prdDocument={prdDocument}
            onPrev={handlePrev}
          />
        )
      default:
        return null
    }
  }

  return (
    <Layout className="app-layout">
      <Header className="app-header">
        <div className="logo">
          <FileTextOutlined style={{ fontSize: 28, marginRight: 12 }} />
          <span className="logo-text">AI PRD 生成器</span>
        </div>
        <div className="header-subtitle">智能产品需求文档生成工具</div>
      </Header>
      <Content className="app-content">
        <div className="steps-container">
          <Steps current={currentStep} items={steps} />
        </div>
        <div className="step-content">
          {renderStepContent()}
        </div>
      </Content>
    </Layout>
  )
}

export default App