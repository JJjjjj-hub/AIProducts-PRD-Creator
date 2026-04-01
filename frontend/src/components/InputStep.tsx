import React from 'react';
import { Card, Input, Button, Typography, Space, Tag } from 'antd';
import { ArrowRightOutlined, BulbOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const { Title, Paragraph, Text } = Typography;

interface InputStepProps {
  requirement: string;
  onChange: (value: string) => void;
  onNext: () => void;
}

const examples = [
  '开发一个在线学习平台，支持视频课程、作业提交、学习进度跟踪和证书生成',
  '做一个社区团购小程序，包含商品展示、下单支付、团长管理和配送跟踪',
  '设计一个企业内部知识库系统，支持文档协作、版本控制、权限管理和全文搜索',
  '开发一个健身打卡App，包含运动计划、饮食记录、体重追踪和社交分享',
];

const InputStep: React.FC<InputStepProps> = ({ requirement, onChange, onNext }) => {
  return (
    <div className="input-step">
      <Title level={3} style={{ textAlign: 'center', marginBottom: 32 }}>
        描述你的产品需求
      </Title>

      <Card className="input-card">
        <Paragraph style={{ marginBottom: 16 }}>
          <BulbOutlined style={{ color: '#1890ff', marginRight: 8 }} />
          <Text type="secondary">
            用一句话描述你想要开发的产品，越详细越好。AI 将基于你的描述生成完整的 PRD。
          </Text>
        </Paragraph>

        <TextArea
          value={requirement}
          onChange={(e) => onChange(e.target.value)}
          placeholder="例如：开发一个在线学习平台..."
          rows={6}
          maxLength={500}
          showCount
          className="requirement-input"
        />

        <div className="examples-section">
          <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
            💡 灵感示例（点击快速填充）：
          </Text>
          <Space wrap>
            {examples.map((example, index) => (
              <Tag
                key={index}
                color="blue"
                style={{ cursor: 'pointer', marginBottom: 8 }}
                onClick={() => onChange(example)}
              >
                {example.slice(0, 20)}...
              </Tag>
            ))}
          </Space>
        </div>

        <div className="action-buttons">
          <Button
            type="primary"
            size="large"
            onClick={onNext}
            disabled={!requirement.trim()}
            icon={<ArrowRightOutlined />}
          >
            下一步
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default InputStep;
