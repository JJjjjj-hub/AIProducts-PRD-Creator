import { Router } from 'express';
import puppeteer from 'puppeteer';
import * as docx from 'docx';
import { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Packer } from 'docx';
import { prdToMarkdown } from '../services/prdToMarkdown';
import { PRDDocument } from '../types/prd';

export const exportRouter = Router();

// 导出 Markdown
exportRouter.post('/markdown', (req, res) => {
  try {
    const prd: PRDDocument = req.body;
    console.log('Exporting markdown for:', prd?.title);
    const markdown = prdToMarkdown(prd);

    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    const filename = encodeURIComponent(`${prd.title}_PRD.md`);
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${filename}`);
    res.send(markdown);
  } catch (error) {
    console.error('导出 Markdown 失败:', error);
    res.status(500).json({ error: '导出失败', message: error instanceof Error ? error.message : String(error) });
  }
});

// 导出 PDF
exportRouter.post('/pdf', async (req, res) => {
  try {
    const prd: PRDDocument = req.body;
    const markdown = prdToMarkdown(prd);

    // 转换为 HTML
    const htmlContent = markdownToHTML(markdown, prd.title);

    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
    });

    const page = await browser.newPage();

    // 设置页面内容并等待字体加载
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

    // 等待字体加载完成
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    // 额外等待确保渲染完成
    await new Promise(resolve => setTimeout(resolve, 500));

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20mm', right: '20mm', bottom: '20mm', left: '20mm' },
      preferCSSPageSize: true
    });

    await browser.close();

    res.setHeader('Content-Type', 'application/pdf');
    const pdfFilename = encodeURIComponent(`${prd.title}_PRD.pdf`);
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${pdfFilename}`);
    res.send(pdf);
  } catch (error) {
    console.error('导出 PDF 失败:', error);
    res.status(500).json({ error: '导出 PDF 失败' });
  }
});

// 导出 Word
exportRouter.post('/word', async (req, res) => {
  try {
    const prd: PRDDocument = req.body;
    const doc = prdToWord(prd);

    const buffer = await Packer.toBuffer(doc);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    const wordFilename = encodeURIComponent(`${prd.title}_PRD.docx`);
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${wordFilename}`);
    res.send(buffer);
  } catch (error) {
    console.error('导出 Word 失败:', error);
    res.status(500).json({ error: '导出 Word 失败' });
  }
});

function markdownToHTML(markdown: string, title: string): string {
  // 简单的 Markdown 转 HTML
  let html = markdown
    .replace(/^# (.*$)/gm, '<h1>$1</h1>')
    .replace(/^## (.*$)/gm, '<h2>$1</h2>')
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/^#### (.*$)/gm, '<h4>$1</h4>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^\|(.+)\|$/gm, (match) => {
      const cells = match.split('|').filter(c => c.trim());
      if (cells.every(c => c.match(/^[-:]+$/))) return '';
      return '<tr>' + cells.map(c => `<td>${c.trim()}</td>`).join('') + '</tr>';
    })
    .replace(/^- \[ \] (.*$)/gm, '<li><input type="checkbox" disabled> $1</li>')
    .replace(/^- (.*$)/gm, '<li>$1</li>')
    .replace(/```json\s*([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
    .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
    .replace(/<tr>(.+?)<\/tr>/gs, '<table border="1" cellpadding="5"><tr>$1</tr></table>')
    .replace(/\n/g, '<br>');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&display=swap');
    body {
      font-family: "Noto Sans SC", "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif;
      line-height: 1.8;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    h1 { color: #1a1a1a; border-bottom: 2px solid #000; padding-bottom: 10px; font-size: 24px; font-weight: 700; }
    h2 { color: #2c2c2c; border-left: 4px solid #000; padding-left: 12px; margin-top: 30px; font-size: 18px; font-weight: 600; }
    h3 { color: #3d3d3d; margin-top: 25px; font-size: 16px; font-weight: 600; }
    h4 { color: #4d4d4d; font-size: 14px; font-weight: 600; }
    table { border-collapse: collapse; width: 100%; margin: 15px 0; font-size: 13px; }
    th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
    th { background-color: #f5f5f5; font-weight: 600; }
    code {
      background-color: #f4f4f4;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: "SF Mono", Monaco, Consolas, monospace;
      font-size: 0.85em;
    }
    pre {
      background-color: #f8f8f8;
      padding: 15px;
      border-radius: 5px;
      overflow-x: auto;
      font-size: 13px;
    }
    pre code { background: none; padding: 0; }
    li { margin: 8px 0; }
    hr { border: none; border-top: 1px solid #eee; margin: 30px 0; }
    p { margin: 12px 0; }
  </style>
</head>
<body>
  ${html}
</body>
</html>`;
}

function prdToWord(prd: PRDDocument): Document {
  const children: docx.Paragraph[] = [];

  // 标题
  children.push(new Paragraph({
    text: prd.title,
    heading: HeadingLevel.TITLE,
    alignment: AlignmentType.CENTER
  }));

  children.push(new Paragraph({ text: '' }));
  children.push(new Paragraph({
    children: [
      new TextRun({ text: `版本: ${prd.version}`, bold: true }),
      new TextRun({ text: '    ' }),
      new TextRun({ text: `创建日期: ${prd.createdAt}`, bold: true })
    ],
    alignment: AlignmentType.CENTER
  }));
  children.push(new Paragraph({ text: '' }));

  // 1. 产品概述
  children.push(new Paragraph({ text: '1. 产品概述', heading: HeadingLevel.HEADING_1 }));
  children.push(new Paragraph({ text: '1.1 背景', heading: HeadingLevel.HEADING_2 }));
  children.push(new Paragraph({ text: prd.overview.background }));
  children.push(new Paragraph({ text: '1.2 目标用户', heading: HeadingLevel.HEADING_2 }));
  children.push(new Paragraph({ text: prd.overview.targetUsers }));
  children.push(new Paragraph({ text: '1.3 核心价值', heading: HeadingLevel.HEADING_2 }));
  children.push(new Paragraph({ text: prd.overview.coreValue }));
  children.push(new Paragraph({ text: '1.4 成功指标', heading: HeadingLevel.HEADING_2 }));
  prd.overview.successMetrics.forEach(m => {
    children.push(new Paragraph({ text: `• ${m}`, bullet: { level: 0 } }));
  });

  // 2. 核心功能模块
  children.push(new Paragraph({ text: '2. 核心功能模块', heading: HeadingLevel.HEADING_1 }));
  prd.coreModules.forEach((module, idx) => {
    children.push(new Paragraph({
      text: `2.${idx + 1} ${module.name}`,
      heading: HeadingLevel.HEADING_2
    }));
    children.push(new Paragraph({ text: module.description }));
    children.push(new Paragraph({ text: '子功能列表：', italics: true }));
    module.subFeatures.forEach(f => {
      children.push(new Paragraph({ text: `• ${f}`, bullet: { level: 0 } }));
    });
  });

  // 3. 页面接口清单
  children.push(new Paragraph({ text: '3. 页面接口清单', heading: HeadingLevel.HEADING_1 }));
  prd.pages.forEach((page, idx) => {
    children.push(new Paragraph({
      text: `3.${idx + 1} ${page.name}`,
      heading: HeadingLevel.HEADING_2
    }));
    children.push(new Paragraph({
      children: [
        new TextRun({ text: '路由: ', bold: true }),
        new TextRun({ text: page.route, font: { name: 'Consolas' } })
      ]
    }));
    children.push(new Paragraph({ text: page.description }));

    if (page.components.length > 0) {
      children.push(new Paragraph({ text: '页面组件：', italics: true }));
      page.components.forEach(c => {
        children.push(new Paragraph({ text: `• ${c}`, bullet: { level: 0 } }));
      });
    }

    if (page.apis.length > 0) {
      children.push(new Paragraph({ text: '关联接口：', italics: true }));
      page.apis.forEach(api => {
        children.push(new Paragraph({
          text: `${api.method} ${api.path}`,
          heading: HeadingLevel.HEADING_3
        }));
        children.push(new Paragraph({ text: api.description }));
        if (api.request) {
          children.push(new Paragraph({
            children: [new TextRun({ text: '请求参数:', bold: true })]
          }));
          children.push(new Paragraph({
            text: JSON.stringify(api.request, null, 2),
            style: 'Code'
          }));
        }
        if (api.response) {
          children.push(new Paragraph({
            children: [new TextRun({ text: '响应示例:', bold: true })]
          }));
          children.push(new Paragraph({
            text: JSON.stringify(api.response, null, 2),
            style: 'Code'
          }));
        }
      });
    }
  });

  // 4. 数据库设计
  children.push(new Paragraph({ text: '4. 数据库设计', heading: HeadingLevel.HEADING_1 }));
  prd.database.forEach((table, idx) => {
    children.push(new Paragraph({
      text: `4.${idx + 1} ${table.name}`,
      heading: HeadingLevel.HEADING_2
    }));
    children.push(new Paragraph({ text: table.description }));

    // 创建表格
    const tableRows = [
      new docx.TableRow({
        children: ['字段名', '类型', '必填', '描述', '默认值'].map(h =>
          new docx.TableCell({
            children: [new Paragraph({ text: h, bold: true })],
            shading: { fill: 'F5F5F5' }
          })
        )
      }),
      ...table.fields.map(field =>
        new docx.TableRow({
          children: [
            new docx.TableCell({ children: [new Paragraph({ text: field.name })] }),
            new docx.TableCell({ children: [new Paragraph({ text: field.type })] }),
            new docx.TableCell({ children: [new Paragraph({ text: field.required ? '是' : '否' })] }),
            new docx.TableCell({ children: [new Paragraph({ text: field.description })] }),
            new docx.TableCell({ children: [new Paragraph({ text: field.default || '-' })] })
          ]
        })
      )
    ];

    children.push(new docx.Table({ rows: tableRows }));

    if (table.indexes && table.indexes.length > 0) {
      children.push(new Paragraph({ text: '索引：', italics: true }));
      table.indexes.forEach(idx => {
        children.push(new Paragraph({ text: `• ${idx}`, bullet: { level: 0 } }));
      });
    }
  });

  // 5. 技术选型
  children.push(new Paragraph({ text: '5. 技术选型推荐', heading: HeadingLevel.HEADING_1 }));
  children.push(new Paragraph({ text: '5.1 技术栈', heading: HeadingLevel.HEADING_2 }));
  children.push(new Paragraph({
    children: [new TextRun({ text: '前端: ', bold: true }), new TextRun({ text: prd.techStack.frontend })]
  }));
  children.push(new Paragraph({
    children: [new TextRun({ text: '后端: ', bold: true }), new TextRun({ text: prd.techStack.backend })]
  }));
  children.push(new Paragraph({
    children: [new TextRun({ text: '数据库: ', bold: true }), new TextRun({ text: prd.techStack.database })]
  }));
  if (prd.techStack.other) {
    children.push(new Paragraph({
      children: [new TextRun({ text: '其他: ', bold: true }), new TextRun({ text: prd.techStack.other.join(', ') })]
    }));
  }
  children.push(new Paragraph({ text: '5.2 选型理由', heading: HeadingLevel.HEADING_2 }));
  children.push(new Paragraph({ text: prd.techStackReason }));

  // 6. 开发优先级
  children.push(new Paragraph({ text: '6. 开发优先级', heading: HeadingLevel.HEADING_1 }));
  prd.priorities.forEach((item, idx) => {
    children.push(new Paragraph({
      text: `6.${idx + 1} ${item.phase}`,
      heading: HeadingLevel.HEADING_2
    }));
    children.push(new Paragraph({
      children: [new TextRun({ text: '预计工期: ', bold: true }), new TextRun({ text: item.duration })]
    }));
    children.push(new Paragraph({ text: '功能列表：', italics: true }));
    item.features.forEach(f => {
      children.push(new Paragraph({ text: `• ${f}`, bullet: { level: 0 } }));
    });
  });

  // 7. 风险点
  children.push(new Paragraph({ text: '7. 风险点与应对方案', heading: HeadingLevel.HEADING_1 }));

  const riskTableRows = [
    new docx.TableRow({
      children: ['风险等级', '风险描述', '解决方案'].map(h =>
        new docx.TableCell({
          children: [new Paragraph({ text: h, bold: true })],
          shading: { fill: 'F5F5F5' }
        })
      )
    }),
    ...prd.risks.map(risk =>
      new docx.TableRow({
        children: [
          new docx.TableCell({ children: [new Paragraph({ text: risk.level })] }),
          new docx.TableCell({ children: [new Paragraph({ text: risk.description })] }),
          new docx.TableCell({ children: [new Paragraph({ text: risk.solution })] })
        ]
      })
    )
  ];
  children.push(new docx.Table({ rows: riskTableRows }));

  // 8. 验收标准
  children.push(new Paragraph({ text: '8. 验收标准', heading: HeadingLevel.HEADING_1 }));
  children.push(new Paragraph({ text: '8.1 功能验收', heading: HeadingLevel.HEADING_2 }));
  prd.acceptanceCriteria.functional.forEach(c => {
    children.push(new Paragraph({ text: `☐ ${c}` }));
  });
  children.push(new Paragraph({ text: '8.2 非功能验收', heading: HeadingLevel.HEADING_2 }));
  prd.acceptanceCriteria.nonFunctional.forEach(c => {
    children.push(new Paragraph({ text: `☐ ${c}` }));
  });
  children.push(new Paragraph({ text: '8.3 测试场景', heading: HeadingLevel.HEADING_2 }));
  prd.acceptanceCriteria.testScenarios.forEach(c => {
    children.push(new Paragraph({ text: `• ${c}`, bullet: { level: 0 } }));
  });

  // 附录
  children.push(new Paragraph({ text: '' }));
  children.push(new Paragraph({
    text: '本文档由 AI PRD 生成器自动生成',
    italics: true,
    alignment: AlignmentType.CENTER
  }));

  return new Document({
    sections: [{ children }],
    styles: {
      default: {
        document: {
          run: {
            font: { name: 'Microsoft YaHei', size: 22 }
          }
        }
      },
      paragraphStyles: [
        {
          id: 'Code',
          name: 'Code',
          run: { font: { name: 'Consolas', size: 18 } }
        }
      ]
    }
  });
}
