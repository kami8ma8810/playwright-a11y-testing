// Playwrightのテスト機能とアサーション機能をインポート
// test: テストケースを定義するための関数
// expect: テスト結果を検証するためのアサーション関数
const { test, expect } = require('@playwright/test');

// axe-coreのPlaywright用ビルダーをインポート
// axe-coreはWebアクセシビリティテストの業界標準ツール
const AxeBuilder = require('@axe-core/playwright').default;

// test.describe: 関連するテストをグループ化する関数
test.describe('アクセシビリティテスト', () => {
  // test: 個別のテストケースを定義
  // async/await: 非同期処理を同期的に書くためのJavaScript構文
  // { page }: Playwrightが提供するブラウザページオブジェクト
  test('問題のあるページのアクセシビリティ違反を検出', async ({ page }) => {
    // page.goto: 指定したURLに移動する
    // Playwrightが自動的にページの読み込み完了を待つ
    await page.goto('http://localhost:3000/index-bad.html');
    
    // AxeBuilder: axe-coreを使用してアクセシビリティスキャンを実行
    // new AxeBuilder({ page }): 現在のページに対してスキャナーを初期化
    const accessibilityScanResults = await new AxeBuilder({ page })
      // withTags: チェックするWCAGレベルを指定
      // wcag2a/wcag2aa: WCAG 2.0のレベルA/AA
      // wcag21a/wcag21aa: WCAG 2.1のレベルA/AA
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      // analyze(): 実際にスキャンを実行し、結果を返す
      .analyze();
    
    // 検出された違反をコンソールに出力（デバッグ用）
    console.log('検出された違反:');
    // violations配列: 検出されたすべてのアクセシビリティ違反
    accessibilityScanResults.violations.forEach(violation => {
      // violation.id: 違反の識別子（例: "color-contrast"）
      // violation.description: 違反の説明
      console.log(`- ${violation.id}: ${violation.description}`);
      // violation.impact: 違反の深刻度（critical/serious/moderate/minor）
      console.log(`  影響: ${violation.impact}`);
      // violation.nodes: 違反が見つかった要素のリスト
      console.log(`  対象要素数: ${violation.nodes.length}`);
    });
    
    // expect: テストアサーション - 期待する結果を検証
    // toBeGreaterThan(0): 違反が1つ以上存在することを確認
    // 通常は違反が0であることを期待するが、これはデモ用のテスト
    expect(accessibilityScanResults.violations.length).toBeGreaterThan(0);
  });

  // 2つ目のテスト: 改善済みページをチェック
  test('改善済みページのアクセシビリティチェック', async ({ page }) => {
    // 改善済みのページに移動
    await page.goto('http://localhost:3000/index-good.html');
    
    // 同じ設定でアクセシビリティスキャンを実行
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    
    if (accessibilityScanResults.violations.length > 0) {
      console.log('残っている違反:');
      accessibilityScanResults.violations.forEach(violation => {
        console.log(`- ${violation.id}: ${violation.description}`);
      });
    }
    
    // toEqual([]): 配列が空であることを確認
    // 改善済みページには違反がないことを期待
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  // 3つ目のテスト: ページの特定部分のみをテスト
  test('特定の要素のアクセシビリティチェック', async ({ page }) => {
    await page.goto('http://localhost:3000/index-good.html');
    
    // include('form'): フォーム要素のみをスキャン対象に限定
    // ページ全体ではなく特定の要素のみをテストしたい場合に使用
    const accessibilityScanResults = await new AxeBuilder({ page })
      .include('form')  // CSSセレクタで対象を指定
      .analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  // 4つ目のテスト: 特定のルールを除外してテスト
  test('特定のルールを除外したチェック', async ({ page }) => {
    await page.goto('http://localhost:3000/index-bad.html');
    
    // disableRules: 特定のルールを無効化
    // 既知の問題や意図的なデザイン選択を除外したい場合に使用
    const accessibilityScanResults = await new AxeBuilder({ page })
      .disableRules(['color-contrast'])  // 色のコントラストチェックを無効化
      .analyze();
    
    console.log(`color-contrast以外の違反数: ${accessibilityScanResults.violations.length}`);
    
    // Array.some(): 配列内に条件を満たす要素が1つでもあればtrueを返す
    // color-contrastの違反が除外されていることを確認
    const hasColorContrastViolation = accessibilityScanResults.violations.some(
      v => v.id === 'color-contrast'
    );
    // toBe(false): 厳密等価（===）での比較
    expect(hasColorContrastViolation).toBe(false);
  });
});