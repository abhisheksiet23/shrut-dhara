import { spawn } from 'node:child_process';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const BASE = 'http://127.0.0.1:4182';
let server, browser;

before(async () => {
  server = spawn(process.execPath, ['scripts/serve.mjs'], { env: { ...process.env, PORT: '4182' }, stdio: 'ignore' });
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      if ((await fetch(BASE)).ok) break;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  browser = await chromium.launch({
    ...(process.env.E2E_CHROME ? { executablePath: process.env.E2E_CHROME } : { channel: 'chrome' }),
    headless: true,
    args: ['--no-sandbox'],
  });
});

after(async () => {
  await browser?.close();
  server?.kill();
});

// Listening is paused until the Hindi meanings are recorded again.
describe('listening is paused', () => {
  it('sends older listening links to Home and offers no Listen tab or player', async () => {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
    await page.goto(BASE + '/listen/commentary');
    await page.getByRole('heading', { name: 'Read at your own pace' }).waitFor();
    assert.equal(new URL(page.url()).pathname, '/');
    assert.equal(await page.getByRole('link', { name: 'Listen' }).count(), 0);
    assert.equal(await page.locator('audio').count(), 0);
    await page.close();
  });
});
