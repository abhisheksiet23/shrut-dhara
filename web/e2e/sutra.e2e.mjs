import { spawn } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const BASE = 'http://127.0.0.1:4181';
const id = (chapter, section, number) => `acharanga:1:${chapter}:jacobi1884:${section}:${number}`;
const FIRST = id(1, 1, 1);
const book = JSON.parse(await readFile('public/content/acharanga-book1/book.json', 'utf8'));
const readable = book.chapters.filter((chapter) => chapter.sections.length);
const UNIT_COUNT = book.chapters
  .flatMap((chapter) => chapter.sections)
  .reduce((total, section) => total + section.units.length, 0);
const chapterUnits = (number) =>
  book.chapters.find((chapter) => chapter.number === number).sections.reduce((n, s) => n + s.units.length, 0);
let server, browser;

before(async () => {
  server = spawn(process.execPath, ['scripts/serve.mjs'], { env: { ...process.env, PORT: '4181' }, stdio: 'ignore' });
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
  await mkdir('../docs/evidence/sutra-journey', { recursive: true });
});

after(async () => {
  await browser?.close();
  server?.kill();
});

async function open(path = '/', width = 390) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(BASE + path);
  await page.locator('main h1, header h1').first().waitFor();
  return { context, page, errors };
}

async function readSaved(page) {
  return page.evaluate(async () => {
    const request = indexedDB.open('shrutdhara-v1');
    const db = await new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const result = await new Promise((resolve, reject) => {
      const read = db.transaction('personal').objectStore('personal').get('personal');
      read.onsuccess = () => resolve(read.result?.data);
      read.onerror = () => reject(read.error);
    });
    db.close();
    return result;
  });
}

async function until(page, check, label) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const value = await check();
    if (value) return value;
    await page.waitForTimeout(100);
  }
  throw new Error(label);
}

const savedReading = (page, sutraId) =>
  until(page, async () => (await readSaved(page))?.reading?.sutraId === sutraId, `saved place never became ${sutraId}`);

async function scrollToSutra(page, sutraId) {
  // Scrolling before the reader has restored its place is ignored, then overridden by the restore.
  await page.waitForSelector('html[data-restored="true"]');
  await page.evaluate((target) => {
    const element = document.querySelector(`[data-id="${target}"]`);
    window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 60);
  }, sutraId);
}

describe('ShrutDhara reading journey', () => {
  it('opens on a Continue card and lists every chapter, marking the lost one', async () => {
    const { context, page, errors } = await open('/');
    await page.getByRole('link', { name: /Start reading/ }).waitFor();
    assert.equal(await page.getByRole('navigation', { name: 'Main' }).getByRole('link').count(), 3);
    await page.goto(BASE + '/study');
    await page.locator('.chap').first().waitFor();
    assert.equal(await page.locator('.chap').count(), book.chapters.length);
    assert.match(await page.locator('.chap.lost').innerText(), /has not survived/);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
    );
    assert.deepEqual(errors, []);
    await context.close();
  });

  it('shows a whole chapter on one page, Prakrit first then Hindi, with no label box', async () => {
    const { context, page, errors } = await open('/read/' + FIRST);
    await page.locator('.sutra').first().waitFor();
    assert.equal(await page.locator('.sutra').count(), chapterUnits(1));
    assert.equal(await page.getByText('Original Prakrit').count(), 0);
    const order = await page.locator('.sutra').first().evaluate((el) =>
      [...el.children].map((child) => child.className),
    );
    assert.deepEqual(order, ['sutra-head', 'prk', 'hin']);
    const sizes = await page.evaluate(() => ({
      hin: getComputedStyle(document.querySelector('.hin')).fontSize,
      prk: getComputedStyle(document.querySelector('.prk')).fontSize,
    }));
    assert.equal(sizes.hin, '22px');
    assert.equal(sizes.prk, '16px');
    assert.equal(await page.locator('.draft-note').count(), 7);
    await page.screenshot({ path: '../docs/evidence/sutra-journey/reader-phone.png' });
    assert.deepEqual(errors, []);
    await context.close();
  });

  it('saves the sutra you are on as you scroll, and resumes there after reload', async () => {
    const { context, page, errors } = await open('/read/' + FIRST);
    await page.locator('.sutra').first().waitFor();
    const target = id(1, 3, 4);
    await scrollToSutra(page, target);
    await savedReading(page, target);
    assert.equal((await readSaved(page)).reading.offset, 0);
    await page.goto(BASE + '/read');
    await page.locator('.sutra.current').waitFor();
    assert.equal(await page.locator('.sutra.current').getAttribute('data-id'), target);
    const top = await page.locator('.sutra.current').evaluate((el) => el.getBoundingClientRect().top);
    assert.ok(top >= 0 && top < 160, `resumed sutra should sit at the top, was ${top}`);
    await page.goto(BASE + '/');
    assert.match(await page.locator('.continue .where').innerText(), /Sutra 1\.3\.4/);
    assert.deepEqual(errors, []);
    await context.close();
  });

  it('saves a sutra with the small bookmark and lists it under Saved', async () => {
    const { context, page, errors } = await open('/read/' + id(3, 2, 4));
    const mark = page.getByRole('button', { name: 'Save sutra 3.2.4', exact: true });
    await mark.waitFor();
    assert.ok((await mark.boundingBox()).width >= 44 && (await mark.boundingBox()).height >= 44);
    await mark.click();
    await page.getByRole('button', { name: 'Remove from Saved: sutra 3.2.4', exact: true }).waitFor();
    await until(page, async () => (await readSaved(page))?.bookmarks?.some((b) => b.sutraId === id(3, 2, 4)), 'bookmark not saved');
    await page.goto(BASE + '/bookmarks');
    await page.getByText('Sutra 3.2.4').first().waitFor();
    await page.getByRole('button', { name: /Remove saved/ }).click();
    await page.getByText('Nothing saved yet').waitFor();
    assert.deepEqual(errors, []);
    await context.close();
  });

  it('jumps with the outline sheet and continues into the next chapter, skipping the lost one', async () => {
    const { context, page, errors } = await open('/read/' + FIRST);
    await page.locator('.sutra').first().waitFor();
    await page.getByRole('button', { name: 'Outline of this chapter' }).click();
    await page.locator('dialog.sheet[open] .outline-item').nth(2).click();
    await savedReading(page, id(1, 3, 1));
    const last6 = book.chapters.find((c) => c.number === 6);
    const lastSection = last6.sections.at(-1);
    await page.goto(BASE + '/read/' + id(6, lastSection.number, 1));
    await page.getByRole("link", { name: /Continue/ }).click();
    await page.waitForFunction(() => document.querySelector('header h1')?.textContent.includes('विमोक्ष'));
    assert.match(new URL(page.url()).pathname, /acharanga:1:8:jacobi1884:1:1$/);
    assert.deepEqual(errors, []);
    await context.close();
  });

  it('hides the bars on tap, and changes text size and colour for good', async () => {
    const { context, page, errors } = await open('/read/' + FIRST);
    await page.locator('.hin').first().waitFor();
    await page.locator('.hin').first().click();
    await page.locator('.chrome-off').waitFor();
    await page.locator('.hin').first().click();
    await page.locator('.chrome-off').waitFor({ state: 'detached' });
    await page.getByRole('button', { name: 'Text and colour' }).click();
    await page.locator('dialog.sheet[open]').getByRole('button', { name: 'Larger' }).click();
    await page.locator('dialog.sheet[open]').getByRole('button', { name: 'Ratri' }).click();
    await until(page, async () => (await readSaved(page))?.preferences?.theme === 'night', 'theme not saved');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'night');
    await page.keyboard.press('Escape');
    await page.reload();
    await page.locator('.hin').first().waitFor();
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.hin')).fontSize), '28px');
    await page.screenshot({ path: '../docs/evidence/sutra-journey/reader-night.png' });
    assert.deepEqual(errors, []);
    await context.close();
  });

  it('reaches the last chapter of the book and says it is the end', async () => {
    const last = book.chapters.at(-1);
    const section = last.sections.at(-1);
    const { context, page, errors } = await open('/read/' + id(last.number, section.number, section.units.length));
    await page.getByText('End of Book 1').waitFor();
    assert.equal(UNIT_COUNT, 283);
    assert.equal(readable.length, 8);
    assert.deepEqual(errors, []);
    await context.close();
  });

  it('keeps pages within the screen on phone and desktop', async () => {
    for (const width of [360, 1440]) {
      const { context, page, errors } = await open('/read/' + id(9, 1, 5), width);
      await page.locator('.sutra').first().waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `reader ${width}`);
      await page.goto(BASE + '/settings');
      await page.getByRole('heading', { name: 'More', exact: true }).waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `more ${width}`);
      assert.deepEqual(errors, []);
      await context.close();
    }
  });
});
