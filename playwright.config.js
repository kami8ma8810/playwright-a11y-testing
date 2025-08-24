// Playwrightの設定関数とデバイス設定をインポート
const { defineConfig, devices } = require('@playwright/test');

// Playwrightのテスト設定をエクスポート
module.exports = defineConfig({
  // テストファイルが格納されているディレクトリ
  testDir: './tests',
  
  // すべてのテストを並列実行（高速化のため）
  fullyParallel: true,
  
  // CI環境では test.only() の使用を禁止（誤ってコミットされることを防ぐ）
  forbidOnly: !!process.env.CI,
  
  // 失敗したテストの再試行回数（CI環境では2回、ローカルでは0回）
  retries: process.env.CI ? 2 : 0,
  
  // 並列実行するワーカー数（CI環境では1つ、ローカルでは自動）
  workers: process.env.CI ? 1 : undefined,
  
  // テスト結果のレポート形式（HTMLレポートを生成）
  reporter: 'html',
  
  // すべてのテストで共通して使用する設定
  use: {
    // テスト対象のWebサイトのベースURL
    baseURL: 'http://localhost:3000',
    
    // テスト失敗時のデバッグ用トレース（最初の再試行時に記録）
    trace: 'on-first-retry',
  },

  // 異なるブラウザでテストを実行するための設定
  projects: [
    {
      name: 'chromium',
      // Chrome/Edgeブラウザの設定を使用
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      // Firefoxブラウザの設定を使用
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      // Safari/WebKitブラウザの設定を使用
      use: { ...devices['Desktop Safari'] },
    },
  ],

  // テスト実行前に自動的にWebサーバーを起動する設定
  webServer: {
    // サーバー起動コマンド
    command: 'npm run serve',
    // サーバーのURL（起動完了を確認するため）
    url: 'http://localhost:3000',
    // ローカル環境では既に起動しているサーバーを再利用
    reuseExistingServer: !process.env.CI,
  },
});