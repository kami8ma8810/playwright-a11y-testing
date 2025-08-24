// Playwrightのテスト機能をインポート
const { test, expect } = require('@playwright/test');
// axe-coreのPlaywright用ビルダー
const AxeBuilder = require('@axe-core/playwright').default;
// Node.jsのファイルシステムモジュール（ファイル読み書き用）
const fs = require('fs');
// Node.jsのパス操作モジュール（ファイルパスの結合や操作用）
const path = require('path');

test.describe('詳細レポート生成テスト', () => {
  test('違反の詳細レポートを生成', async ({ page }) => {
    // 問題のあるページに移動
    await page.goto('http://localhost:3000/index-bad.html');
    
    // アクセシビリティスキャンを実行
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    
    // レポート用のデータ構造を作成
    const report = {
      url: page.url(),  // 現在のページURL
      timestamp: new Date().toISOString(),  // テスト実行日時（ISO形式）
      violationSummary: {  // 違反の概要統計
        total: accessibilityScanResults.violations.length,
        critical: 0,  // 重大度：致命的
        serious: 0,   // 重大度：深刻
        moderate: 0,  // 重大度：中程度
        minor: 0      // 重大度：軽微
      },
      violations: []  // 違反の詳細リスト
    };
    
    // 各違反を処理し、影響度別にカウント
    accessibilityScanResults.violations.forEach(violation => {
      // 影響度別のカウンタをインクリメント
      report.violationSummary[violation.impact]++;
      
      // 違反の詳細情報を構造化して追加
      report.violations.push({
        id: violation.id,                    // 違反のID（例：'color-contrast'）
        impact: violation.impact,            // 影響度
        description: violation.description,  // 違反の説明
        help: violation.help,                // 修正方法の簡潔な説明
        helpUrl: violation.helpUrl,          // 詳細情報へのURL
        tags: violation.tags,                // 関連するタグ（WCAG基準など）
        nodes: violation.nodes.map(node => ({  // 違反が見つかった要素
          html: node.html,                     // 要素のHTML
          target: node.target,                 // CSSセレクタ
          failureSummary: node.failureSummary  // 失敗理由の要約
        }))
      });
    });
    
    // レポート保存用ディレクトリを作成
    // __dirname: 現在のファイルのディレクトリパス
    // path.join: OSに依存しないパス結合
    const reportDir = path.join(__dirname, '..', 'reports');
    // ディレクトリが存在しない場合のみ作成
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir);
    }
    
    // JSONレポートをファイルに保存
    const reportPath = path.join(reportDir, 'accessibility-report.json');
    // JSON.stringify の第3引数(2)でインデントを指定（読みやすさのため）
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    // HTMLレポートを生成してファイルに保存
    const htmlReport = generateHtmlReport(report);
    const htmlReportPath = path.join(reportDir, 'accessibility-report.html');
    fs.writeFileSync(htmlReportPath, htmlReport);
    
    console.log(`レポートを生成しました: ${reportPath}`);
    console.log(`HTMLレポート: ${htmlReportPath}`);
    
    // ページ全体のスクリーンショットを保存
    // Playwrightのscreenshot機能を使用
    await page.screenshot({ 
      path: path.join(reportDir, 'page-screenshot.png'),
      fullPage: true  // ページ全体をキャプチャ（スクロール領域含む）
    });
    
    expect(accessibilityScanResults.violations.length).toBeGreaterThan(0);
  });
});

// HTMLレポートを生成する関数
// JavaScriptのテンプレートリテラル（``）を使用してHTML文字列を生成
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

// HTMLの特殊文字をエスケープする関数
// XSS（クロスサイトスクリプティング）攻撃を防ぐため
function escapeHtml(text) {
  // エスケープが必要な文字とその置換文字の対応表
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}