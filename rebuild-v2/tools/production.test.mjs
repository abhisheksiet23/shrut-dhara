import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { browser, phone, tablet, desktop, evidence } from './browser.mjs';
import { serve } from './serve.mjs';

const storageKey = 'shrut-dhara-study-v1';
const edition = 'acharanga:1:jacobi1884';
const first = { edition, chapter: 1, section: 1, sutra: 1 };
const reference = (chapter, section, sutra) => ({ edition, chapter, section, sutra });
const listening = {
  unit: reference(1, 1, 4),
  recordingId: 'recording:reference-fixture',
  recordingRevision: 'r1',
  seconds: 8.25,
};
const restoreData = {
  format: 'shrut-dhara-study',
  version: 1,
  reading: reference(1, 1, 7),
  listening,
  bookmarks: [reference(2, 1, 1), { edition: 'unknown-edition', chapter: 3, section: 1, sutra: 8 }],
  preferences: { textSize: 'large' },
};

function upload(page, name, data) {
  const bytes = typeof data === 'string' ? data : JSON.stringify(data);
  return page.locator('#backup-file').setInputFiles({
    name,
    mimeType: 'application/json',
    buffer: Buffer.from(bytes),
  });
}

function nav(page, mode) {
  return page.getByRole('navigation', { name: 'Study' }).getByRole('link', { name: mode, exact: true }).click();
}

async function waitForState(page, expected) {
  await page.waitForFunction(({ storageKey, expected }) => {
    const state = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    return Object.entries(expected).every(([field, value]) =>
      JSON.stringify(state[field]) === JSON.stringify(value),
    );
  }, { storageKey, expected });
}

async function capture(page, name) {
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false);
  await evidence(page, name);
}

test('second Ācārāṅga lesson displays Prakrit and the mapped scan pages', async () => {
  const server = await serve('production', 0);
  const instance = await browser();
  try {
    const page = await instance.newPage({ viewport: phone });
    const corpus = await readFile(new URL('../input/book.json', import.meta.url), 'utf8');
    const units = JSON.parse(corpus).chapters[0].sections[1].units;
    assert.equal(units.length, 6);
    await page.goto(server.origin);
    await nav(page, 'Browse');
    await page.getByText('Chapter 1 ·', { exact: false }).first().click();
    await page.locator('details[open] > .section-list summary').nth(1).click();
    await page.getByRole('button', { name: 'Sutra 1.2.1', exact: true }).click();
    for (const unit of units) {
      await page.getByText(`Sutra 1.2.${unit.n}`, { exact: true }).waitFor();
      const original = page.locator('details.original');
      const summary = original.getByText('Original Prakrit', { exact: true });
      if ((await original.getAttribute('open')) === null) await summary.click();
      assert.equal(await original.locator('[lang="pra-Deva"]').innerText(), unit.prakrit);
      assert.match(await original.innerText(), /await qualified review/);
      for (const source of unit.prakritSource.pages) {
        assert.equal(await original.getByRole('link', { name: `Scanned page ${source.number}` }).getAttribute('href'), source.url);
      }
      if (unit.n === 1) await page.screenshot({ path: 'evidence/acharanga-1-2-prakrit.png', fullPage: true });
      if (unit.n < units.length) await page.getByRole('button', { name: 'Next sutra' }).click();
    }
  } finally {
    await instance.close();
    await server.close();
  }
});

test('both Ācārāṅga books have mapped scans and independent bookmarks', async () => {
  const server = await serve('production', 0);
  const instance = await browser();
  try {
    const page = await instance.newPage({ viewport: phone });
    const book = JSON.parse(await readFile(new URL('../input/book.json', import.meta.url), 'utf8'));
    const opening = book.companion.chapters[0].sections[0].units;
    const second = book.companion.chapters[0].sections[1].units;
    assert.equal(opening.length, 14);
    assert.equal(second.length, 7);
    await page.goto(server.origin);
    await page.getByText('Sutra 1.1.1', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Bookmark', exact: true }).click();
    await nav(page, 'Browse');
    assert.equal(await page.getByRole('link', { name: 'Original Prakrit scan · pages 1–48' }).getAttribute('href'), book.facsimile.url);
    const bookTwo = page.locator('section').filter({ has: page.getByRole('link', { name: 'Original Prakrit scan · pages 49–139' }) });
    assert.equal(await bookTwo.getByRole('link', { name: 'Original Prakrit scan · pages 49–139' }).getAttribute('href'), book.companion.facsimile.url);
    await bookTwo.getByText('Chapter 1 ·', { exact: false }).click();
    await bookTwo.getByText('Section 1 ·', { exact: false }).click();
    await bookTwo.getByRole('button', { name: 'Sutra 1.1.1', exact: true }).click();
    await page.getByText('Book II', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Bookmark', exact: true }).click();
    await waitForState(page, { bookmarks: [first, { ...first, edition: book.companion.id }] });
    await page.getByText('Original Prakrit', { exact: true }).click();
    assert.equal(await page.locator('[lang="pra-Deva"]').innerText(), opening[0].prakrit);
    await capture(page, 'acharanga-book2');
    await nav(page, 'Browse');
    await bookTwo.getByText('Chapter 1 ·', { exact: false }).click();
    await bookTwo.getByText('Section 1 ·', { exact: false }).click();
    await bookTwo.getByRole('button', { name: 'Sutra 1.1.14', exact: true }).click();
    const original = page.locator('details.original');
    await original.getByText('Original Prakrit', { exact: true }).click();
    assert.equal(await original.locator('[lang="pra-Deva"]').innerText(), opening[13].prakrit);
    assert.equal(await original.getByRole('link', { name: 'Scanned page 51' }).getAttribute('href'), 'https://jainqq.org/explore/011127/65');
    const next = page.getByRole('button', { name: 'Next sutra' });
    for (const unit of second) {
      await next.click();
      await page.getByText(`Sutra 1.2.${unit.n}`, { exact: true }).waitFor();
      assert.equal(await page.locator('p.reading-text[lang="hi"]').first().innerText(), unit.meaning);
      if ((await original.getAttribute('open')) === null) {
        await original.getByText('Original Prakrit', { exact: true }).click();
      }
      assert.equal(await original.locator('[lang="pra-Deva"]').innerText(), unit.prakrit);
      for (const source of unit.prakritSource.pages) {
        assert.equal(await original.getByRole('link', { name: `Scanned page ${source.number}` }).getAttribute('href'), source.url);
      }
    }
    assert.equal(await next.isDisabled(), true);
  } finally {
    await instance.close();
    await server.close();
  }
});

test('production corpus, recovery, independent positions and offline reopen', async () => {
  const server = await serve('production', 0);
  const instance = await browser();
  try {
    const context = await instance.newContext({ viewport: phone, acceptDownloads: true });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const problems = [];
    page.on('pageerror', problem => problems.push(problem.message));
    await page.goto(server.origin, { timeout: 8000 });
    await page.getByText('Sutra 1.1.1', { exact: true }).waitFor();
    assert.equal(await page.evaluate(key => localStorage.getItem(key), storageKey), null);
    await capture(page, 'production-390-read');

    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Skip to content');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.activeElement.id === 'main');

    await page.getByText('Original Prakrit', { exact: true }).click();
    await page.locator('[lang="pra-Deva"]').waitFor();
    await page.getByRole('button', { name: 'Next sutra' }).click();
    await waitForState(page, { reading: reference(1, 1, 2), listening: null });
    await page.getByRole('button', { name: 'Bookmark', exact: true }).click();
    await waitForState(page, { bookmarks: [reference(1, 1, 2)] });

    await nav(page, 'Browse');
    await page.getByText('Lost chapter', { exact: true }).waitFor();
    await page.getByText('Chapter 2 ·', { exact: false }).first().click();
    await page.getByRole('heading', { name: 'Browse chapters' }).waitFor();
    await waitForState(page, { reading: reference(1, 1, 2), listening: null });
    await page.locator('details[open] > .section-list summary').first().click();
    await page.getByRole('button', { name: 'Sutra 2.1.1', exact: true }).click();
    await waitForState(page, { reading: reference(2, 1, 1) });
    await page.getByText('Original Prakrit is unavailable for this sutra.').waitFor();

    await page.setViewportSize(desktop);
    await capture(page, 'production-1440-read');
    await nav(page, 'Settings');
    await page.getByText('Ready to read offline on this device.').waitFor({ timeout: 13000 });
    const before = await page.evaluate(key => localStorage.getItem(key), storageKey);
    await upload(page, 'invalid.json', 'invalid');
    await page.getByRole('alert').filter({ hasText: 'valid Shrut Dhara' }).waitFor();
    assert.equal(await page.evaluate(key => localStorage.getItem(key), storageKey), before);

    await upload(page, 'valid.json', restoreData);
    await page.getByRole('heading', { name: 'Review backup' }).waitFor();
    await page.setViewportSize(phone);
    await page.locator('.backup-review').scrollIntoViewIfNeeded();
    await capture(page, 'production-390-backup');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.waitForFunction(() => document.activeElement.id === 'backup-file');
    assert.equal(await page.evaluate(key => localStorage.getItem(key), storageKey), before);

    await page.evaluate(() => {
      const fileText = File.prototype.text;
      window.releaseSlowFile = null;
      File.prototype.text = function () {
        if (this.name !== 'slow.json') {
          return fileText.call(this);
        }
        return new Promise(resolve => {
          window.releaseSlowFile = () => resolve(fileText.call(this));
        });
      };
    });
    await upload(page, 'slow.json', { ...restoreData, reading: first });
    await page.getByText('Reading backup…').waitFor();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.evaluate(() => window.releaseSlowFile());
    assert.equal(await page.getByRole('heading', { name: 'Review backup' }).count(), 0);
    await upload(page, 'slow.json', { ...restoreData, reading: first });
    await page.getByText('Reading backup…').waitFor();
    await upload(page, 'fast.json', restoreData);
    await page.getByRole('heading', { name: 'Review backup' }).waitFor();
    await page.evaluate(() => window.releaseSlowFile());
    await page.getByText('Sutra 1.1.7 · ' + edition, { exact: true }).waitFor();

    await page.evaluate(() => {
      window.originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = () => {
        throw new DOMException('Test write failure.', 'QuotaExceededError');
      };
    });
    await page.getByRole('button', { name: 'Replace study history' }).click();
    await page.getByRole('alert').filter({ hasText: 'could not replace study history' }).waitFor();
    assert.equal(await page.evaluate(key => localStorage.getItem(key), storageKey), before);
    await page.evaluate(() => { Storage.prototype.setItem = window.originalSetItem; });

    await page.getByRole('button', { name: 'Replace study history' }).click();
    await page.getByText('Study history replaced.', { exact: false }).waitFor();
    await waitForState(page, restoreData);

    await nav(page, 'Read');
    await page.getByText('Sutra 1.1.7', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Next sutra' }).click();
    await waitForState(page, { reading: reference(1, 2, 1), listening });
    await nav(page, 'Listen');
    await page.getByRole('heading', { name: 'Audio unavailable' }).waitFor();
    await page.getByText('Saved listening place · Paused').waitFor();
    await page.setViewportSize(tablet);
    await capture(page, 'production-768-listen');
    assert.equal(await page.locator('audio').count(), 0);

    await nav(page, 'Bookmarks');
    await page.getByText('Sutra 3.1.8 · Unavailable').waitFor();
    await page.getByRole('button', { name: 'Read sutra 2.1.1' }).click();
    await waitForState(page, { reading: reference(2, 1, 1), listening });
    await nav(page, 'Bookmarks');
    await page.getByRole('button', { name: 'Remove bookmark for sutra 2.1.1' }).click();
    await waitForState(page, { bookmarks: [restoreData.bookmarks[1]] });

    await nav(page, 'Settings');
    const exported = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export study backup' }).click();
    const download = await exported;
    const saved = JSON.parse(await readFile(await download.path(), 'utf8'));
    assert.deepEqual(saved, {
      ...restoreData,
      reading: reference(2, 1, 1),
      bookmarks: [restoreData.bookmarks[1]],
    });

    const secondPage = await context.newPage();
    await secondPage.goto(server.origin);
    await upload(page, 'stale.json', restoreData);
    await page.getByRole('heading', { name: 'Review backup' }).waitFor();
    await secondPage.getByRole('button', { name: 'Next sutra' }).click();
    await waitForState(secondPage, { reading: reference(2, 1, 2), listening });
    await page.getByRole('button', { name: 'Replace study history' }).click();
    await page.getByRole('alert').filter({ hasText: 'changed while this backup was open' }).waitFor();
    await waitForState(page, { reading: reference(2, 1, 2), listening });
    await secondPage.close();

    await context.setOffline(true);
    const reopened = await context.newPage({ viewport: phone });
    await reopened.goto(server.origin + '/#read', { timeout: 8000 });
    await reopened.getByText('Sutra 2.1.2', { exact: true }).waitFor();
    await reopened.evaluate(() => document.fonts.ready);
    assert.equal(await reopened.evaluate(() => document.fonts.check('31px "Reading Hindi"')), true);
    await reopened.getByRole('button', { name: 'Next sutra' }).click();
    await reopened.getByText('Sutra 2.1.3', { exact: true }).waitFor();
    await capture(reopened, 'production-390-offline-enlarged');
    await waitForState(reopened, { reading: reference(2, 1, 3), listening });
    assert.deepEqual(problems, []);
    await context.close();
  } finally {
    await instance.close();
    server.close();
  }
});
