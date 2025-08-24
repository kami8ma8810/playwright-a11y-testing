const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

test.describe('アクセシビリティテスト', () => {
  test('問題のあるページのアクセシビリティ違反を検出', async ({ page }) => {
    await page.goto('http://localhost:3000/index-bad.html');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    
    console.log('検出された違反:');
    accessibilityScanResults.violations.forEach(violation => {
      console.log(`- ${violation.id}: ${violation.description}`);
      console.log(`  影響: ${violation.impact}`);
      console.log(`  対象要素数: ${violation.nodes.length}`);
    });
    
    // 違反が存在することを確認（デモ用）
    expect(accessibilityScanResults.violations.length).toBeGreaterThan(0);
  });

  test('改善済みページのアクセシビリティチェック', async ({ page }) => {
    await page.goto('http://localhost:3000/index-good.html');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    
    if (accessibilityScanResults.violations.length > 0) {
      console.log('残っている違反:');
      accessibilityScanResults.violations.forEach(violation => {
        console.log(`- ${violation.id}: ${violation.description}`);
      });
    }
    
    // 違反がないことを確認
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('特定の要素のアクセシビリティチェック', async ({ page }) => {
    await page.goto('http://localhost:3000/index-good.html');
    
    // フォーム部分のみをチェック
    const accessibilityScanResults = await new AxeBuilder({ page })
      .include('form')
      .analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('特定のルールを除外したチェック', async ({ page }) => {
    await page.goto('http://localhost:3000/index-bad.html');
    
    // color-contrastルールを除外してチェック
    const accessibilityScanResults = await new AxeBuilder({ page })
      .disableRules(['color-contrast'])
      .analyze();
    
    console.log(`color-contrast以外の違反数: ${accessibilityScanResults.violations.length}`);
    
    // color-contrast以外の違反を確認
    const hasColorContrastViolation = accessibilityScanResults.violations.some(
      v => v.id === 'color-contrast'
    );
    expect(hasColorContrastViolation).toBe(false);
  });
});