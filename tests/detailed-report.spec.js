const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('fs');
const path = require('path');

test.describe('詳細レポート生成テスト', () => {
  test('違反の詳細レポートを生成', async ({ page }) => {
    await page.goto('http://localhost:3000/index-bad.html');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    
    // レポート用のデータを整形
    const report = {
      url: page.url(),
      timestamp: new Date().toISOString(),
      violationSummary: {
        total: accessibilityScanResults.violations.length,
        critical: 0,
        serious: 0,
        moderate: 0,
        minor: 0
      },
      violations: []
    };
    
    // 違反を影響度別に分類
    accessibilityScanResults.violations.forEach(violation => {
      report.violationSummary[violation.impact]++;
      
      report.violations.push({
        id: violation.id,
        impact: violation.impact,
        description: violation.description,
        help: violation.help,
        helpUrl: violation.helpUrl,
        tags: violation.tags,
        nodes: violation.nodes.map(node => ({
          html: node.html,
          target: node.target,
          failureSummary: node.failureSummary
        }))
      });
    });
    
    // レポートディレクトリを作成
    const reportDir = path.join(__dirname, '..', 'reports');
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir);
    }
    
    // JSONレポートを保存
    const reportPath = path.join(reportDir, 'accessibility-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    // HTMLレポートを生成
    const htmlReport = generateHtmlReport(report);
    const htmlReportPath = path.join(reportDir, 'accessibility-report.html');
    fs.writeFileSync(htmlReportPath, htmlReport);
    
    console.log(`レポートを生成しました: ${reportPath}`);
    console.log(`HTMLレポート: ${htmlReportPath}`);
    
    // スクリーンショットも保存
    await page.screenshot({ 
      path: path.join(reportDir, 'page-screenshot.png'),
      fullPage: true 
    });
    
    expect(accessibilityScanResults.violations.length).toBeGreaterThan(0);
  });
});

function generateHtmlReport(report) {
  return `
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <title>アクセシビリティテストレポート</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #333; }
        .summary { background: #f0f0f0; padding: 15px; border-radius: 5px; margin: 20px 0; }
        .violation { border: 1px solid #ddd; margin: 10px 0; padding: 10px; border-radius: 5px; }
        .critical { border-left: 5px solid #d93025; }
        .serious { border-left: 5px solid #ea4335; }
        .moderate { border-left: 5px solid #fbbc05; }
        .minor { border-left: 5px solid #34a853; }
        .impact { display: inline-block; padding: 2px 8px; border-radius: 3px; font-weight: bold; }
        .impact.critical { background: #d93025; color: white; }
        .impact.serious { background: #ea4335; color: white; }
        .impact.moderate { background: #fbbc05; color: black; }
        .impact.minor { background: #34a853; color: white; }
        pre { background: #f5f5f5; padding: 10px; overflow-x: auto; }
        .node { margin: 10px 0; padding: 10px; background: #f9f9f9; }
    </style>
</head>
<body>
    <h1>アクセシビリティテストレポート</h1>
    
    <div class="summary">
        <h2>サマリー</h2>
        <p>URL: ${report.url}</p>
        <p>テスト実行日時: ${new Date(report.timestamp).toLocaleString('ja-JP')}</p>
        <p>総違反数: ${report.violationSummary.total}</p>
        <ul>
            <li>Critical: ${report.violationSummary.critical}</li>
            <li>Serious: ${report.violationSummary.serious}</li>
            <li>Moderate: ${report.violationSummary.moderate}</li>
            <li>Minor: ${report.violationSummary.minor}</li>
        </ul>
    </div>
    
    <h2>違反詳細</h2>
    ${report.violations.map(violation => `
        <div class="violation ${violation.impact}">
            <h3>${violation.id}</h3>
            <span class="impact ${violation.impact}">${violation.impact.toUpperCase()}</span>
            <p>${violation.description}</p>
            <p><strong>修正方法:</strong> ${violation.help}</p>
            <p><a href="${violation.helpUrl}" target="_blank">詳細情報</a></p>
            <p><strong>タグ:</strong> ${violation.tags.join(', ')}</p>
            
            <h4>該当要素 (${violation.nodes.length}件)</h4>
            ${violation.nodes.map(node => `
                <div class="node">
                    <p><strong>セレクタ:</strong> ${node.target.join(', ')}</p>
                    <pre>${escapeHtml(node.html)}</pre>
                    <p><strong>問題:</strong> ${node.failureSummary}</p>
                </div>
            `).join('')}
        </div>
    `).join('')}
</body>
</html>
  `;
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}