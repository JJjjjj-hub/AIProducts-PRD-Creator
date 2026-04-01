import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { generatePRD } from './services/prdGenerator';
import { exportRouter } from './routes/export';

// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// 生成 PRD
app.post('/api/generate-prd', async (req, res) => {
  try {
    const { requirement, techStack, platform, agentWorkflow, verificationTests, aiConfig } = req.body;

    if (!requirement || !techStack || !platform) {
      return res.status(400).json({
        error: '缺少必要参数: requirement, techStack, platform'
      });
    }

    // 验证 AI 配置
    if (aiConfig && (!aiConfig.apiKey || !aiConfig.baseURL)) {
      return res.status(400).json({
        error: 'AI 配置不完整，请提供 API Key 和 API 地址'
      });
    }

    const prd = await generatePRD(requirement, techStack, platform, agentWorkflow, verificationTests, aiConfig);
    res.json({ success: true, data: prd });
  } catch (error) {
    console.error('生成 PRD 失败:', error);
    res.status(500).json({
      error: '生成 PRD 失败',
      message: error instanceof Error ? error.message : '未知错误'
    });
  }
});

// 导出功能路由
app.use('/api/export', exportRouter);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 后端服务运行在 http://localhost:${PORT}`);
});
