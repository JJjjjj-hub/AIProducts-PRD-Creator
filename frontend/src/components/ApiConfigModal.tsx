import React, { useState, useEffect } from 'react';
import { Modal, Button, Input, Select, Space, Typography, message } from 'antd';
import type { AIProvider } from '../types';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

interface ApiConfigModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (config: AIConfig) => void;
  initialConfig?: AIConfig;
}

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  baseURL?: string;
  model: string;
}

const PROVIDER_OPTIONS: { value: AIProvider; label: string; description: string; baseURL: string; models: string[] }[] = [
  {
    value: 'kimi',
    label: 'Kimi (月之暗面)',
    description: '国产大模型，速度快，适合中文',
    baseURL: 'https://api.moonshot.cn/v1',
    models: ['moonshot-v1-8k', 'moonshot-v1-32k', 'moonshot-v1-128k'],
  },
  {
    value: 'openai',
    label: 'OpenAI',
    description: 'GPT-4 / GPT-3.5，国际主流',
    baseURL: 'https://api.openai.com/v1',
    models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo'],
  },
  {
    value: 'anthropic',
    label: 'Anthropic',
    description: 'Claude 3，擅长长文本',
    baseURL: 'https://api.anthropic.com',
    models: ['claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku'],
  },
  {
    value: 'deepseek',
    label: 'DeepSeek',
    description: '国产开源模型，性价比高',
    baseURL: 'https://api.deepseek.com/v1',
    models: ['deepseek-chat', 'deepseek-coder'],
  },
  {
    value: 'custom',
    label: '自定义',
    description: '支持任何 OpenAI 兼容的 API',
    baseURL: '',
    models: [],
  },
];

const ApiConfigModal: React.FC<ApiConfigModalProps> = ({
  visible,
  onClose,
  onSave,
  initialConfig,
}) => {
  const [provider, setProvider] = useState<AIProvider>(initialConfig?.provider || 'kimi');
  const [apiKey, setApiKey] = useState(initialConfig?.apiKey || '');
  const [baseURL, setBaseURL] = useState(initialConfig?.baseURL || '');
  const [model, setModel] = useState(initialConfig?.model || '');

  useEffect(() => {
    if (visible) {
      const saved = localStorage.getItem('ai-config');
      if (saved) {
        const config: AIConfig = JSON.parse(saved);
        setProvider(config.provider);
        setApiKey(config.apiKey);
        setBaseURL(config.baseURL || '');
        setModel(config.model);
      }
    }
  }, [visible]);

  const selectedProvider = PROVIDER_OPTIONS.find(p => p.value === provider);

  const handleSave = () => {
    if (!apiKey.trim()) {
      message.error('请输入 API Key');
      return;
    }

    if (provider === 'custom' && !baseURL.trim()) {
      message.error('请输入自定义 API 地址');
      return;
    }

    const config: AIConfig = {
      provider,
      apiKey: apiKey.trim(),
      baseURL: provider === 'custom' ? baseURL.trim() : selectedProvider?.baseURL,
      model: model || (selectedProvider?.models[0] || ''),
    };

    localStorage.setItem('ai-config', JSON.stringify(config));
    onSave(config);
    message.success('配置已保存');
    onClose();
  };

  const handleProviderChange = (value: AIProvider) => {
    setProvider(value);
    const p = PROVIDER_OPTIONS.find(opt => opt.value === value);
    if (p && p.models.length > 0) {
      setModel(p.models[0]);
    }
    if (p && value !== 'custom') {
      setBaseURL(p.baseURL);
    }
  };

  return (
    <Modal
      title="配置 AI 服务"
      open={visible}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          取消
        </Button>,
        <Button key="save" type="primary" onClick={handleSave}>
          保存配置
        </Button>,
      ]}
      width={560}
    >
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        <div>
          <Text strong>选择 AI 提供商</Text>
          <Select
            value={provider}
            onChange={handleProviderChange}
            style={{ width: '100%', marginTop: 8 }}
            size="large"
          >
            {PROVIDER_OPTIONS.map(opt => (
              <Option key={opt.value} value={opt.value}>
                <Space direction="vertical" size={0} style={{ padding: '4px 0' }}>
                  <Text strong>{opt.label}</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>{opt.description}</Text>
                </Space>
              </Option>
            ))}
          </Select>
        </div>

        {provider === 'custom' && (
          <div>
            <Text strong>API 地址</Text>
            <Input
              value={baseURL}
              onChange={e => setBaseURL(e.target.value)}
              placeholder="https://api.example.com/v1"
              style={{ marginTop: 8 }}
            />
            <Text type="secondary" style={{ fontSize: 12, marginTop: 4, display: 'block' }}>
              需要兼容 OpenAI 格式
            </Text>
          </div>
        )}

        {selectedProvider && selectedProvider.models.length > 0 && (
          <div>
            <Text strong>模型</Text>
            <Select
              value={model}
              onChange={setModel}
              style={{ width: '100%', marginTop: 8 }}
            >
              {selectedProvider.models.map(m => (
                <Option key={m} value={m}>{m}</Option>
              ))}
            </Select>
          </div>
        )}

        <div>
          <Text strong>API Key</Text>
          <Input.Password
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            placeholder={`从 ${selectedProvider?.label || '服务商'} 获取`}
            style={{ marginTop: 8 }}
          />
          <Text type="secondary" style={{ fontSize: 12, marginTop: 4, display: 'block' }}>
            API Key 仅保存在你的浏览器本地存储中，不会上传到服务器
          </Text>
        </div>

        <div style={{ background: '#f5f5f5', padding: 12, borderRadius: 6 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            <strong>💡 提示：</strong>
            <br />
            • API Key 存储在浏览器本地，请妥善保管
            <br />
            • 推荐直接使用你的 API Key，更安全
            <br />
            • 支持任何 OpenAI 格式的 API（如 OneAPI、Ollama 等）
          </Text>
        </div>
      </Space>
    </Modal>
  );
};

export default ApiConfigModal;
