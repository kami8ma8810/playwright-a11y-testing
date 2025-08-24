# Playwright アクセシビリティテスト環境

PlaywrightとMCP（Model Context Protocol）を使用したWebアクセシビリティテストの環境構築プロジェクトです。

## 概要

このプロジェクトは、Webサイトやアプリケーションのアクセシビリティ問題を自動的に検出し、WCAG準拠をチェックするためのテスト環境を提供します。

## 必要環境

- Node.js 18以上
- npm または pnpm

## インストール

```bash
# 依存関係のインストール
npm install

# Playwrightブラウザのインストール
npx playwright install
```

## 使用方法

### テストの実行

```bash
# Webサーバーを起動（ターミナル1）
npm run serve

# テストを実行（ターミナル2）
npm test

# UIモードでテスト実行
npm run test:ui

# レポート表示
npm run test:report
```

## プロジェクト構成

```
playwright-a11y-testing/
├── public/                     # サンプルWebページ
│   ├── index-bad.html         # アクセシビリティ問題を含むページ
│   └── index-good.html        # 改善済みページ
├── tests/                      # テストファイル
│   ├── accessibility.spec.js  # 基本的なアクセシビリティテスト
│   └── detailed-report.spec.js # 詳細レポート生成テスト
├── reports/                    # テストレポート（自動生成）
├── claude-desktop-config.json # Claude Desktop用MCP設定
├── playwright.config.js       # Playwright設定
└── package.json               # プロジェクト設定

```

## 機能

- WCAG 2.1レベルA/AAの準拠チェック
- axe-coreを使用した自動アクセシビリティスキャン
- 詳細なHTMLレポート生成
- 問題のスクリーンショット保存
- Playwright MCPサーバー統合

## ライセンス

ISC