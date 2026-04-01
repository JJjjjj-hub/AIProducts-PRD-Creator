import { PRDDocument, DatabaseTable, PageInterface, RiskItem } from '../types/prd';

export function prdToMarkdown(prd: PRDDocument): string {
  const sections: string[] = [];

  // 标题和元信息
  sections.push(`# ${prd.title}`);
  sections.push('');
  sections.push(`**版本**: ${prd.version}  `);
  sections.push(`**创建日期**: ${prd.createdAt}  `);
  sections.push(`**文档类型**: 产品需求文档 (PRD)`);
  sections.push('');
  sections.push('---');
  sections.push('');

  // 1. 产品概述
  sections.push('## 1. 产品概述');
  sections.push('');
  sections.push('### 1.1 背景');
  sections.push(prd.overview.background);
  sections.push('');
  sections.push('### 1.2 目标用户');
  sections.push(prd.overview.targetUsers);
  sections.push('');
  sections.push('### 1.3 核心价值');
  sections.push(prd.overview.coreValue);
  sections.push('');
  sections.push('### 1.4 成功指标');
  sections.push('');
  prd.overview.successMetrics.forEach(metric => {
    sections.push(`- ${metric}`);
  });
  sections.push('');

  // 2. 核心功能模块
  sections.push('## 2. 核心功能模块');
  sections.push('');
  prd.coreModules.forEach((module, index) => {
    sections.push(`### 2.${index + 1} ${module.name}`);
    sections.push('');
    sections.push(module.description);
    sections.push('');
    sections.push('**子功能列表**：');
    sections.push('');
    module.subFeatures.forEach(feature => {
      sections.push(`- ${feature}`);
    });
    sections.push('');
  });

  // 3. 页面接口清单
  sections.push('## 3. 页面接口清单');
  sections.push('');
  prd.pages.forEach((page, index) => {
    sections.push(renderPageInterface(page, index));
  });

  // 4. 数据库设计
  sections.push('## 4. 数据库设计');
  sections.push('');
  prd.database.forEach((table, index) => {
    sections.push(renderDatabaseTable(table, index));
  });

  // Agent 协作规范（新增）
  if (prd.agentWorkflow) {
    sections.push('## 5. Agent 协作规范');
    sections.push('');
    sections.push(`### 5.1 协作模式`);
    sections.push('');
    sections.push(`**模式名称**: ${prd.agentWorkflow.patternName}`);
    sections.push('');
    sections.push(`**执行顺序**: ${prd.agentWorkflow.executionOrder === 'sequential' ? '顺序执行' : '并行执行'}`);
    sections.push('');

    sections.push('### 5.2 角色定义');
    sections.push('');
    prd.agentWorkflow.roles.forEach((role, index) => {
      sections.push(`#### 5.2.${index + 1} ${role.name}`);
      sections.push('');
      sections.push(`**职责**: ${role.description}`);
      sections.push('');
      sections.push(`**输入格式**: ${role.inputFormat}`);
      sections.push('');
      sections.push(`**输出格式**: ${role.outputFormat}`);
      sections.push('');
      sections.push('**可用工具**:');
      role.allowedTools.forEach(tool => {
        sections.push(`- ${tool}`);
      });
      sections.push('');
      if (role.constraints && role.constraints.length > 0) {
        sections.push('**约束条件**:');
        role.constraints.forEach(constraint => {
          sections.push(`- ${constraint}`);
        });
        sections.push('');
      }
    });

    if (prd.agentWorkflow.handoffRules.length > 0) {
      sections.push('### 5.3 移交规则');
      sections.push('');
      sections.push('| 从 | 到 | 条件 |');
      sections.push('| :--- | :--- | :--- |');
      prd.agentWorkflow.handoffRules.forEach(rule => {
        sections.push(`| ${rule.from} | ${rule.to} | ${rule.condition} |`);
      });
      sections.push('');
    }

    // 工具链规范
    if (prd.agentWorkflow.toolChainSpec) {
      sections.push('### 5.4 工具链规范');
      sections.push('');

      sections.push('#### 5.4.1 全局规则');
      sections.push('');
      sections.push(`- 最大并发工具数: ${prd.agentWorkflow.toolChainSpec.globalRules.maxConcurrentTools}`);
      sections.push(`- 危险操作需确认: ${prd.agentWorkflow.toolChainSpec.globalRules.requireConfirmation ? '是' : '否'}`);
      sections.push(`- 记录所有操作: ${prd.agentWorkflow.toolChainSpec.globalRules.logAllOperations ? '是' : '否'}`);
      sections.push(`- 试运行模式: ${prd.agentWorkflow.toolChainSpec.globalRules.dryRunMode ? '是' : '否'}`);
      sections.push('');

      sections.push('#### 5.4.2 角色工具链');
      sections.push('');
      prd.agentWorkflow.toolChainSpec.roleToolChains.forEach((rtc, rtcIndex) => {
        sections.push(`**${rtcIndex + 1}. ${rtc.roleName}**`);
        sections.push('');

        sections.push('*工具约束*:'
);
        sections.push('');
        rtc.toolConstraints.filter(tc => tc.enabled).forEach(tc => {
          sections.push(`- **${tc.tool}**`);
          if (tc.requireApproval) sections.push(`  - ⚠️ 需要审批`);
          if (tc.timeout) sections.push(`  - 超时: ${tc.timeout}秒`);
          if (tc.retryPolicy) sections.push(`  - 重试: ${tc.retryPolicy.maxRetries}次`);
          if (tc.paramConstraints?.forbiddenPatterns?.length) {
            sections.push(`  - 禁止模式: ${tc.paramConstraints.forbiddenPatterns.join(', ')}`);
          }
          if (tc.paramConstraints?.allowedPaths?.length) {
            sections.push(`  - 允许路径: ${tc.paramConstraints.allowedPaths.join(', ')}`);
          }
          if (tc.paramConstraints?.forbiddenPaths?.length) {
            sections.push(`  - 禁止路径: ${tc.paramConstraints.forbiddenPaths.join(', ')}`);
          }
        });
        sections.push('');

        if (rtc.executionRules.length > 0) {
          sections.push('*执行规则*:'
);
          sections.push('');
          rtc.executionRules.forEach(rule => {
            sections.push(`- ${rule.name} ${rule.mandatory ? '(强制)' : '(可选)'}`);
            if (rule.description) sections.push(`  - ${rule.description}`);
            if (rule.beforeTools.length) sections.push(`  - 前置工具: ${rule.beforeTools.join(', ')}`);
            if (rule.afterTools.length) sections.push(`  - 后置工具: ${rule.afterTools.join(', ')}`);
            if (rule.condition) sections.push(`  - 条件: ${rule.condition}`);
          });
          sections.push('');
        }
      });
    }
  }

  // 6. 技术选型推荐
  sections.push(prd.agentWorkflow ? '## 6. 技术选型推荐' : '## 5. 技术选型推荐');
  sections.push('');
  sections.push(prd.agentWorkflow ? '### 6.1 技术栈' : '### 5.1 技术栈');
  sections.push('');
  sections.push(`**前端**: ${prd.techStack.frontend}`);
  sections.push('');
  sections.push(`**后端**: ${prd.techStack.backend}`);
  sections.push('');
  sections.push(`**数据库**: ${prd.techStack.database}`);
  sections.push('');
  if (prd.techStack.other && prd.techStack.other.length > 0) {
    sections.push(`**其他**: ${prd.techStack.other.join(', ')}`);
    sections.push('');
  }
  sections.push(prd.agentWorkflow ? '### 6.2 优劣势分析' : '### 5.2 优劣势分析');
  sections.push('');
  if (prd.techStack.pros && prd.techStack.pros.length > 0) {
    sections.push('**优势**：');
    sections.push('');
    prd.techStack.pros.forEach(pro => {
      sections.push(`- ✅ ${pro}`);
    });
    sections.push('');
  }
  if (prd.techStack.cons && prd.techStack.cons.length > 0) {
    sections.push('**劣势**：');
    sections.push('');
    prd.techStack.cons.forEach(con => {
      sections.push(`- ⚠️ ${con}`);
    });
    sections.push('');
  }
  if (prd.techStack.bestFor && prd.techStack.bestFor.length > 0) {
    sections.push('**适用场景**：');
    sections.push('');
    prd.techStack.bestFor.forEach(item => {
      sections.push(`- 🎯 ${item}`);
    });
    sections.push('');
  }
  sections.push(prd.agentWorkflow ? '### 6.3 选型理由' : '### 5.3 选型理由');
  sections.push('');
  sections.push(prd.techStackReason);
  sections.push('');

  // 6. 开发优先级
  sections.push(prd.agentWorkflow ? '## 7. 开发优先级' : '## 6. 开发优先级');
  sections.push('');
  prd.priorities.forEach((item, index) => {
    sections.push(prd.agentWorkflow ? `### 7.${index + 1} ${item.phase}` : `### 6.${index + 1} ${item.phase}`);
    sections.push('');
    sections.push(`**预计工期**: ${item.duration}`);
    sections.push('');
    sections.push('**功能列表**：');
    sections.push('');
    item.features.forEach(feature => {
      sections.push(`- ${feature}`);
    });
    sections.push('');
  });

  // 7. 风险点
  sections.push(prd.agentWorkflow ? '## 8. 风险点与应对方案' : '## 7. 风险点与应对方案');
  sections.push('');
  sections.push('| 风险等级 | 风险描述 | 解决方案 |');
  sections.push('| :------: | :------- | :------- |');
  prd.risks.forEach(risk => {
    const levelBadge = risk.level === 'high' ? '🔴 高' : risk.level === 'medium' ? '🟡 中' : '🟢 低';
    sections.push(`| ${levelBadge} | ${risk.description} | ${risk.solution} |`);
  });
  sections.push('');

  // 8. 验收标准
  sections.push(prd.agentWorkflow ? '## 9. 验收标准' : '## 8. 验收标准');
  sections.push('');
  sections.push(prd.agentWorkflow ? '### 9.1 功能验收' : '### 8.1 功能验收');
  sections.push('');
  prd.acceptanceCriteria.functional.forEach(criteria => {
    sections.push(`- [ ] ${criteria}`);
  });
  sections.push('');
  sections.push(prd.agentWorkflow ? '### 9.2 非功能验收' : '### 8.2 非功能验收');
  sections.push('');
  prd.acceptanceCriteria.nonFunctional.forEach(criteria => {
    sections.push(`- [ ] ${criteria}`);
  });
  sections.push('');
  sections.push(prd.agentWorkflow ? '### 9.3 测试场景' : '### 8.3 测试场景');
  sections.push('');
  prd.acceptanceCriteria.testScenarios.forEach(scenario => {
    sections.push(`- ${scenario}`);
  });
  sections.push('');

  // 10. 验证测试规范（新增）
  if (prd.verificationTests) {
    const vt = prd.verificationTests;
    sections.push(prd.agentWorkflow ? '## 10. 验证测试规范' : '## 9. 验证测试规范');
    sections.push('');

    // 测试策略
    sections.push(prd.agentWorkflow ? '### 10.1 测试策略' : '### 9.1 测试策略');
    sections.push('');
    sections.push('**覆盖率目标**：');
    sections.push(`- 单元测试：${vt.globalStrategy.coverageTarget.unit}%`);
    sections.push(`- 集成测试：${vt.globalStrategy.coverageTarget.integration}%`);
    sections.push(`- E2E 测试：${vt.globalStrategy.coverageTarget.e2e}%`);
    sections.push(`- 整体覆盖率：${vt.globalStrategy.coverageTarget.overall}%`);
    sections.push('');
    sections.push(`**自动化率目标**：${vt.globalStrategy.automationTarget}%`);
    sections.push(`**测试模式**：${vt.globalStrategy.testPattern === 'tdd' ? 'TDD（测试驱动开发）' : vt.globalStrategy.testPattern === 'bdd' ? 'BDD（行为驱动开发）' : '传统模式'}`);
    sections.push(`**CI 集成**：${vt.globalStrategy.ciIntegration ? '已启用' : '未启用'}`);
    sections.push('');

    // 测试用例
    if (vt.testCases.length > 0) {
      sections.push(prd.agentWorkflow ? '### 10.2 测试用例' : '### 9.2 测试用例');
      sections.push('');
      vt.testCases.forEach((tc, idx) => {
        sections.push(`#### ${tc.id}: ${tc.name}`);
        sections.push('');
        sections.push(`**类型**：${tc.type === 'unit' ? '单元测试' : tc.type === 'integration' ? '集成测试' : tc.type === 'e2e' ? 'E2E 测试' : tc.type === 'performance' ? '性能测试' : '安全测试'}`);
        sections.push(`**优先级**：${tc.priority === 'critical' ? '关键' : tc.priority === 'high' ? '高' : tc.priority === 'medium' ? '中' : '低'}`);
        sections.push(`**所属模块**：${tc.module}`);
        sections.push(`**自动化**：${tc.automation ? '✅ 是' : '❌ 否'}`);
        sections.push('');
        if (tc.description) {
          sections.push(`**描述**：${tc.description}`);
          sections.push('');
        }
        if (tc.preconditions.length > 0) {
          sections.push('**前置条件**：');
          tc.preconditions.forEach(pre => sections.push(`- ${pre}`));
          sections.push('');
        }
        sections.push('**测试步骤**：');
        tc.steps.forEach((step, sIdx) => sections.push(`${sIdx + 1}. ${step}`));
        sections.push('');
        sections.push(`**预期结果**：${tc.expectedResult}`);
        sections.push('');
        if (tc.testData) {
          sections.push(`**测试数据**：${tc.testData}`);
          sections.push('');
        }
      });
    }

    // 边界场景
    if (vt.boundaryScenarios.length > 0) {
      sections.push(prd.agentWorkflow ? '### 10.3 边界场景' : '### 9.3 边界场景');
      sections.push('');
      sections.push('| 场景 | 描述 | 输入 | 预期行为 | 风险等级 |');
      sections.push('| :--- | :--- | :--- | :--- | :--- |');
      vt.boundaryScenarios.forEach(bs => {
        const riskLabel = bs.risk === 'high' ? '🔴 高' : bs.risk === 'medium' ? '🟡 中' : '🟢 低';
        sections.push(`| ${bs.name} | ${bs.description} | ${bs.input} | ${bs.expectedBehavior} | ${riskLabel} |`);
      });
      sections.push('');
    }

    // 测试数据
    if (vt.testData.length > 0) {
      sections.push(prd.agentWorkflow ? '### 10.4 测试数据需求' : '### 9.4 测试数据需求');
      sections.push('');
      sections.push('| 数据类型 | 类型 | 数量 | 格式 | 敏感数据 | GDPR |');
      sections.push('| :--- | :--- | :--- | :--- | :--- | :--- |');
      vt.testData.forEach(td => {
        const typeLabel = td.type === 'static' ? '静态' : td.type === 'dynamic' ? '动态' : '生成';
        sections.push(`| ${td.name} | ${typeLabel} | ${td.quantity} | ${td.format} | ${td.sensitive ? '是' : '否'} | ${td.gdpr ? '需合规' : '-'} |`);
      });
      sections.push('');
    }

    // 测试工具
    sections.push(prd.agentWorkflow ? '### 10.5 测试工具链' : '### 9.5 测试工具链');
    sections.push('');
    sections.push(`- **单元测试**：${vt.tools.unit}`);
    sections.push(`- **集成测试**：${vt.tools.integration}`);
    sections.push(`- **E2E 测试**：${vt.tools.e2e}`);
    sections.push(`- **覆盖率工具**：${vt.tools.coverage}`);
    sections.push(`- **Mock 工具**：${vt.tools.mock}`);
    sections.push('');
  }

  // 附录
  sections.push('---');
  sections.push('');
  sections.push('*本文档由 AI PRD 生成器自动生成*');

  return sections.join('\n');
}

function renderPageInterface(page: PageInterface, index: number): string {
  const lines: string[] = [];

  lines.push(`### 3.${index + 1} ${page.name}`);
  lines.push('');
  lines.push(`**路由**: \`${page.route}\``);
  lines.push('');
  lines.push(`**描述**: ${page.description}`);
  lines.push('');

  if (page.components.length > 0) {
    lines.push('**页面组件**：');
    lines.push('');
    page.components.forEach(comp => {
      lines.push(`- ${comp}`);
    });
    lines.push('');
  }

  if (page.apis.length > 0) {
    lines.push('**关联接口**：');
    lines.push('');
    page.apis.forEach(api => {
      const methodBadge = getMethodBadge(api.method);
      lines.push(`#### ${methodBadge} ${api.path}`);
      lines.push('');
      lines.push(`**描述**: ${api.description}`);
      lines.push('');
      if (api.request && Object.keys(api.request).length > 0) {
        lines.push('**请求参数**：');
        lines.push('```json');
        lines.push(JSON.stringify(api.request, null, 2));
        lines.push('```');
        lines.push('');
      }
      if (api.response && Object.keys(api.response).length > 0) {
        lines.push('**响应示例**：');
        lines.push('```json');
        lines.push(JSON.stringify(api.response, null, 2));
        lines.push('```');
        lines.push('');
      }
    });
  }

  return lines.join('\n');
}

function getMethodBadge(method: string): string {
  const badges: Record<string, string> = {
    'GET': '🔵 `GET`',
    'POST': '🟢 `POST`',
    'PUT': '🟡 `PUT`',
    'DELETE': '🔴 `DELETE`',
    'PATCH': '🟣 `PATCH`'
  };
  return badges[method] || method;
}

function renderDatabaseTable(table: DatabaseTable, index: number): string {
  const lines: string[] = [];

  lines.push(`### 4.${index + 1} ${table.name}`);
  lines.push('');
  lines.push(`**描述**: ${table.description}`);
  lines.push('');
  lines.push('| 字段名 | 类型 | 必填 | 描述 | 默认值 |');
  lines.push('| :----- | :--- | :--: | :--- | :----- |');

  table.fields.forEach(field => {
    const required = field.required ? '是' : '否';
    const defaultVal = field.default || '-';
    lines.push(`| ${field.name} | ${field.type} | ${required} | ${field.description} | ${defaultVal} |`);
  });

  lines.push('');

  if (table.indexes && table.indexes.length > 0) {
    lines.push('**索引**：');
    lines.push('');
    table.indexes.forEach(idx => {
      lines.push(`- ${idx}`);
    });
    lines.push('');
  }

  return lines.join('\n');
}
