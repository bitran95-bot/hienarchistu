import { test, expect } from '@playwright/test';
import { installFixtures, sanityQuery, siteData } from './support/fixtures';
import { createTestPdf } from './support/testPdf';

test.beforeEach(async ({ page }) => { await installFixtures(page); });

test('every contact entry offers the form and direct Services loads CMS settings', async ({ page }) => {
  await page.route(sanityQuery, route => route.fulfill({ json: { result: { ...siteData, settings: { ...siteData.settings, instagram: 'https://instagram.com/studio_fixture' } } } }));
  await page.goto('/services');
  await page.getByRole('button', { name: 'Contact', exact: true }).filter({ visible: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Contact', exact: true });
  await expect(dialog.getByRole('textbox', { name: 'Email', exact: true })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'studio_fixture' })).toHaveAttribute('href', 'https://instagram.com/studio_fixture');
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await page.goto('/');
  await page.getByRole('button', { name: /^Contact/ }).first().click();
  await expect(dialog.getByRole('textbox', { name: 'Email', exact: true })).toBeVisible();
});

test('project consultation preserves context and only reports a successful API response', async ({ page }) => {
  let submitted: Record<string, unknown> = {};
  await page.route('**/api/contact', route => {
    submitted = route.request().postDataJSON();
    return route.fulfill({ json: { success: true } });
  });
  await page.goto('/projects/courtyard-house');
  await page.getByRole('button', { name: 'Discuss a similar project' }).click();
  const dialog = page.getByRole('dialog', { name: 'Contact', exact: true });
  await expect(dialog.getByRole('textbox', { name: 'Message', exact: true })).toHaveValue(/Courtyard House/);
  await dialog.getByRole('textbox', { name: 'Full name', exact: true }).fill('Preview Test');
  await dialog.getByRole('textbox', { name: 'Email', exact: true }).fill('preview@example.com');
  await dialog.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(dialog.getByRole('alert')).toContainText(/successfully/i);
  expect(submitted.project).toBe('Courtyard House');
  expect(submitted.page).toBe('/projects/courtyard-house');
});

test('Back dismisses the expanded photo before leaving a project', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Fullscreen photos are opened from the mobile viewer.');
  await page.route(sanityQuery, route => route.fulfill({ json: { result: { ...siteData, projects: [{ ...siteData.projects[0], gallery: [{ _type: 'image', asset: { _ref: 'image-bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb-1x1-png' } }] }] } } }));
  await page.goto('/projects');
  await page.getByRole('button', { name: 'View details: Courtyard House' }).click();
  const viewer = page.getByRole('dialog', { name: 'Courtyard House', exact: true });
  await viewer.getByRole('button', { name: 'Next image' }).click();
  await viewer.getByRole('button', { name: 'Zoom in' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(2);
  await page.goBack();
  await expect(page).toHaveURL(/\/projects\/courtyard-house$/);
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await page.goBack();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('PDF can be enlarged, panned, reset and navigated without breaking its URL', async ({ page }) => {
  await page.route(sanityQuery, route => route.fulfill({ json: { result: { ...siteData, projects: [{ ...siteData.projects[0], image: undefined, pdfFileUrl: '/sample.pdf' }] } } }));
  await page.route('**/sample.pdf', route => route.fulfill({ contentType: 'application/pdf', body: createTestPdf() }));
  await page.goto('/projects/courtyard-house?media=pdf-1');
  const viewer = page.getByRole('dialog', { name: 'Courtyard House' });
  const canvas = viewer.getByRole('img', { name: 'PDF page 1' }).locator('canvas');
  await expect(canvas).toBeVisible();
  const width = (await canvas.boundingBox())!.width;
  await viewer.getByRole('button', { name: 'Zoom in PDF', exact: true }).click();
  await expect.poll(async () => (await canvas.boundingBox())?.width).toBeGreaterThan(width * 1.4);
  await expect(viewer.getByRole('link', { name: 'Original PDF' })).toHaveAttribute('href', '/sample.pdf');
  await viewer.getByRole('button', { name: 'Fit PDF' }).click();
  await expect.poll(async () => (await canvas.boundingBox())?.width).toBeLessThan(width + 2);
  await viewer.getByRole('button', { name: 'Next image' }).click();
  await expect(page).toHaveURL(/media=pdf-2$/);
});

test('Services mobile stack changes phase from tabs and horizontal swipes', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Swipeable stack is the compact layout.');
  await page.goto('/services');
  const tab = page.getByRole('tab', { name: /02 Concept Design/ });
  await tab.click();
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  const panel = page.getByRole('tabpanel');
  await expect(panel.getByRole('heading', { level: 2 })).toHaveText('Concept Design');
  const stack = page.locator('svg.process-stack--compact');
  await stack.scrollIntoViewIfNeeded();
  const swipe = (fromX: number, toX: number) => stack.evaluate((svg, [a, b]) => {
    const box = svg.getBoundingClientRect();
    const host = svg.parentElement!;
    const y = box.top + box.height / 2;
    const touch = (x: number) => new Touch({ identifier: 1, target: host, clientX: box.left + x, clientY: y });
    host.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [touch(a)], changedTouches: [touch(a)] }));
    host.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [touch(b)] }));
  }, [fromX, toX]);
  await swipe(220, 60);
  await expect(page.getByRole('tab', { name: /03 Design Contract Signing/ })).toHaveAttribute('aria-selected', 'true');
  await expect(panel.getByRole('heading', { level: 2 })).toHaveText('Design Contract Signing');
  await swipe(60, 220);
  await expect(tab).toHaveAttribute('aria-selected', 'true');
});

test('Services desktop process fits one 1920x1080 screen and lights layers on hover and click', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The full stack is the desktop layout.');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/services');
  const screen = page.locator('[data-process-screen]');
  await expect(screen).toBeVisible();
  // Đo sau khi hiệu ứng vào trang (trượt lên) chạy xong.
  await page.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished)));
  const box = await screen.boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(1080);
  const stack = await page.locator('svg.process-stack--full').boundingBox();
  expect(stack!.y).toBeGreaterThanOrEqual(0);
  expect(stack!.y + stack!.height).toBeLessThanOrEqual(1080);
  const detail = page.locator('#desktop-step-detail');
  const layer = (i: number) => page.locator(`svg.process-stack--full [data-layer="${i}"]`);
  await expect(layer(0)).toHaveAttribute('data-state', 'active');
  await layer(3).focus();
  await expect(layer(3)).toHaveAttribute('data-state', 'active');
  await expect(detail.getByRole('heading', { level: 2 })).toHaveText('Detailed 3D Rendering');
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(1080);
  await layer(3).blur();
  await expect(layer(3)).toHaveAttribute('data-state', 'active');
  await expect(layer(1)).toHaveAttribute('data-state', 'done');
  // Lăn chuột chuyển giai đoạn
  await page.mouse.move(1500, 500);
  await page.mouse.wheel(0, 120);
  await expect(layer(4)).toHaveAttribute('data-state', 'active');
  await expect(detail.getByRole('heading', { level: 2 })).toHaveText('Technical Construction Drawings');
  await page.waitForTimeout(500);
  await page.mouse.wheel(0, -120);
  await expect(layer(3)).toHaveAttribute('data-state', 'active');
});

test('reduced motion leaves project titles visible and complete', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/courtyard-house');
  await expect(page.getByRole('heading', { name: 'Courtyard House', exact: true, level: 2 })).toBeVisible();
  const words = page.locator('.editorial-heading .reveal-word > span');
  await expect(words.last()).toHaveCSS('animation-name', 'none');
});
