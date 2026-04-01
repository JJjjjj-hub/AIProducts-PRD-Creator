import React, { useState } from 'react';
import { Card, Button, Space, Typography, Radio, message, Spin } from 'antd';
import { ArrowLeftOutlined, DownloadOutlined, FileMarkdownOutlined, FilePdfOutlined, FileWordOutlined } from '@ant-design/icons';
import type { PRDDocument } from '../types';

const { Title, Paragraph, Text } = Typography;

interface ExportStepProps {
  prdDocument: PRDDocument | null;
  onPrev: () => void;
}

type ExportFormat = 'markdown' | 'pdf' | 'word';

const ExportStep: React.FC<ExportStepProps> = ({ prdDocument, onPrev }) => {
  const [format, setFormat] = useState<ExportFormat>('markdown');
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    if (!prdDocument) {
      message.error('没有可导出的 PRD 文档');
      return;
    }

    setExporting(true);
    try {
      const response = await fetch(`/api/export/${format}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prdDocument),
      });

      if (!response.ok) {
        throw new Error('导出失败');
      }

      // 获取文件名
      const contentDisposition = response.headers.get('content-disposition');
      let filename = `${prdDocument.title}_PRD.${format === 'markdown' ? 'md' : format === 'pdf' ? 'pdf' : 'docx'}`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/);
        if (match) filename = match[1];
      }

      // 下载文件
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      message.success('导出成功！');
    } catch (error) {
      message.error('导出失败，请重试');
    } finally {
      setExporting(false);
    }
  };

  const formatOptions = [
    {
      value: 'markdown' as ExportFormat,
      label: 'Markdown',
      icon: <FileMarkdownOutlined />,
      description: '适合在 GitHub、Notion、Typora 等工具中查看和编辑',
      color: '#000000',
    },
    {
      value: 'pdf' as ExportFormat,
      label: 'PDF',
      icon: <FilePdfOutlined />,
      description: '适合打印、邮件发送或正式归档',
      color: '#ff4d4f',
    },
    {
      value: 'word' as ExportFormat,
      label: 'Word',
      icon: <FileWordOutlined />,
      description: '适合在 Microsoft Word 或 WPS 中进一步编辑',
      color: '#2b579a',
    },
  ];

  return (
    <div className="export-step">
      <Title level={3} style={{ textAlign: 'center', marginBottom: 32 }}>
        导出 PRD 文档
      </Title>

      <Paragraph style={{ textAlign: 'center', marginBottom: 32 }}>
        <Text type="secondary">
          选择你希望导出的格式，文件将自动下载到本地
        </Text>
      </Paragraph>

      <Radio.Group
        value={format}
        onChange={(e) => setFormat(e.target.value)}
        style={{ width: '100%' }}
      >
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          {formatOptions.map((option) => (
            <Card
              key={option.value}
              className={`format-card ${format === option.value ? 'selected' : ''}`}
              onClick={() => setFormat(option.value)}
              style={{
                cursor: 'pointer',
                borderColor: format === option.value ? option.color : undefined,
                background: format === option.value ? `${option.color}08` : undefined,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <Radio value={option.value} />
                <div
                  style={{
                    fontSize: 32,
                    color: option.color,
                  }}
                >
                  {option.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <Text strong style={{ fontSize: 16, display: 'block' }}>
                    {option.label}
                  </Text>
                  <Text type="secondary">{option.description}</Text>
                </div>
              </div>
            </Card>
          ))}
        </Space>
      </Radio.Group>

      <div className="action-buttons" style={{ marginTop: 32 }}>
        <Button size="large" onClick={onPrev} icon={<ArrowLeftOutlined />}>
          上一步
        </Button>
        <Button
          type="primary"
          size="large"
          onClick={handleExport}
          loading={exporting}
          icon={<DownloadOutlined />}
          style={{ minWidth: 150 }}
        >
          {exporting ? '导出中...' : '立即导出'}
        </Button>
      </div>
    </div>
  );
};

export default ExportStep;
