import { spawn } from 'node:child_process';
import { cp, readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

let server, browser, root;
const PORT = '4182';
const BASE = `http://127.0.0.1:${PORT}`;

before(async () => {
  root = await mkdtemp(path.join(tmpdir(), 'sd-update-'));
  await cp('dist/shrutdhara/browser', root, { recursive: true });
  server = spawn(process.execPath, ['scripts/serve.mjs'], { env: { ...process.env, PORT, SERVE_ROOT: root }, stdio: 'ignore' });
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
  if (root) await rm(root, { recursive: true, force: true });
});

describe('app update', () => {
  it('applies a waiting update from the app itself, without closing every window', async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 800 } });
    const page = await context.newPage();
    const base = BASE;
    await page.goto(base + '/settings');
    await page.waitForFunction(async () => (await navigator.serviceWorker.getRegistration())?.active?.state === 'activated');
    await page.waitForTimeout(2000);
    await page.goto(base + '/settings'); // a fresh navigation is controlled by the first worker
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    // A new release: the worker file changes.
    await writeFile(path.join(root, 'sw.js'), (await readFile(path.join(root, 'sw.js'), 'utf8')) + '\n// release 2\n');
    await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update()));
    await page.getByRole('button', { name: 'Get ready to update' }).waitFor();
    await page.evaluate(() => { window.__sameDocument = true; });
    await page.getByRole('button', { name: 'Get ready to update' }).click();
    await page.waitForFunction(() => window.__sameDocument === undefined, null, { timeout: 10000 });
    await page.waitForFunction(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      return !registration.waiting && !!navigator.serviceWorker.controller;
    });
    assert.equal(await page.getByRole('button', { name: 'Get ready to update' }).count(), 0);
    await context.close();
  });
});
