import { test } from 'node:test';
import assert from 'node:assert/strict';
import { browser, phone, tablet, desktop, evidence } from './browser.mjs';
import { serve } from './serve.mjs';

test('prototype first viewport, keyboard navigation and backup cancellation', async () => {
  const server = await serve('prototype', 0);
  const instance = await browser();
  try {
    const page = await instance.newPage({ viewport: phone });
    await page.goto(server.origin, { timeout: 8000 });
    await page.getByText('Sutra 1.1.1', { exact: true }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    const metrics = await page.locator('.reading-text').first().evaluate(element => ({
      top: element.getBoundingClientRect().top,
      bottom: element.getBoundingClientRect().bottom,
      overflows: document.documentElement.scrollWidth > window.innerWidth,
      font: document.fonts.check('24px "Reading Hindi"'),
      nextHeight: document.querySelector('.passages .primary').getBoundingClientRect().height,
    }));
    assert.ok(metrics.top < 420 && metrics.bottom < phone.height);
    assert.equal(metrics.overflows, false);
    assert.equal(metrics.font, true);
    assert.ok(metrics.nextHeight >= 44);
    console.log('390px prototype metrics', metrics);
    await evidence(page, 'prototype-390-read');

    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Skip to content');
    await page.getByRole('link', { name: 'Browse', exact: true }).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('heading', { name: 'Browse chapters' }).waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
    await page.getByText('Chapter 2 ·').click();
    await page.locator('details[open] > .section-list summary').first().click();
    await page.getByRole('button', { name: 'Sutra 2.1.1' }).click();
    await page.getByText('Sutra 2.1.1', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Bookmark', exact: true }).click();

    const settings = page.getByRole('link', { name: 'Settings', exact: true });
    await settings.click();
    const input = page.locator('input[type=file]');
    await input.setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('invalid') });
    await page.getByText('This file is not a prototype backup.', { exact: false }).waitFor();
    await input.setInputFiles({
      name: 'example.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ reading: 5, bookmarks: [6, 7] })),
    });
    await page.getByRole('button', { name: 'Replace study history' }).waitFor();
    await evidence(page, 'prototype-390-backup');
    await page.getByRole('button', { name: 'Cancel' }).click();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'file');
    assert.equal(await page.getByRole('button', { name: 'Replace study history' }).count(), 0);

    await page.getByRole('link', { name: 'Bookmarks', exact: true }).click();
    await page.getByRole('button', { name: 'Read sutra 2.1.1' }).waitFor();
    await page.getByRole('link', { name: 'Listen', exact: true }).click();
    await page.getByRole('heading', { name: 'Audio unavailable' }).waitFor();
    await page.setViewportSize(tablet);
    await evidence(page, 'prototype-768-listen');
    await page.setViewportSize(desktop);
    await page.getByRole('link', { name: 'Read', exact: true }).click();
    await page.getByText('Sutra 2.1.1', { exact: true }).waitFor();
    await evidence(page, 'prototype-1440-read');
  } finally {
    await instance.close();
    server.close();
  }
});
