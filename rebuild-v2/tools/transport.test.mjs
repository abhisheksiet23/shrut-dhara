import { test } from 'node:test';
import assert from 'node:assert/strict';
import { browser, phone, evidence } from './browser.mjs';
import { serve } from './serve.mjs';

const positionKey = 'shrut-retired-transport-v1';

async function goNearEnd(page) {
  await page.locator('audio').evaluate(player => { player.currentTime = player.duration - 0.12; });
  await page.getByRole('button', { name: 'Play sample', exact: true }).click();
}

async function storedPosition(page) {
  return page.evaluate(key => JSON.parse(localStorage.getItem(key)), positionKey);
}

test('retired samples play, seek, stop at gaps, and reopen from the local cache', async () => {
  const server = await serve('transport', 0);
  const instance = await browser();
  try {
    const context = await instance.newContext({ viewport: phone });
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    await page.goto(server.origin, { timeout: 7000 });
    await page.getByText('Paused', { exact: true }).waitFor();
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await page.getByText('Online-only sample').waitFor();
    const first = page.getByRole('heading', { name: 'Historical sutra 1.1.1' });
    await first.waitFor();
    const audio = page.locator('audio');
    assert.ok(await audio.evaluate(player => player.duration) > 10);

    await page.getByRole('button', { name: 'Play sample', exact: true }).click();
    await page.getByText('Playing historical sutra 1.1.1').waitFor();
    await page.getByRole('button', { name: 'Pause sample' }).click();
    await page.getByText('Paused', { exact: true }).waitFor();
    await audio.evaluate(player => { player.currentTime = 4.25; });
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key))?.seconds >= 4, positionKey);

    await page.route('**/fixtures/u1-s1.mp3', route => route.abort());
    await page.getByRole('button', { name: 'Save sample offline' }).click();
    await page.getByRole('alert').filter({ hasText: 'could not be saved' }).waitFor();
    await page.unroute('**/fixtures/u1-s1.mp3');
    await page.getByRole('button', { name: 'Save sample offline' }).click();
    await page.getByText('Saved for offline playback').waitFor();
    await evidence(page, 'transport-390-saved');

    await context.setOffline(true);
    const reopened = await context.newPage();
    reopened.setDefaultTimeout(7000);
    await reopened.goto(server.origin, { timeout: 7000 });
    await reopened.getByText('Saved for offline playback').waitFor();
    assert.equal(await reopened.locator('audio').evaluate(player => player.paused), true);
    assert.ok(Math.abs(await reopened.locator('audio').evaluate(player => player.currentTime) - 4.25) < 0.2);
    await reopened.getByRole('button', { name: 'Play sample', exact: true }).click();
    await reopened.getByText('Playing historical sutra 1.1.1').waitFor();
    await reopened.getByRole('button', { name: 'Pause sample' }).click();
    await reopened.getByText('Paused', { exact: true }).waitFor();
    const beforeRemoval = await storedPosition(reopened);

    reopened.once('dialog', dialog => dialog.dismiss());
    await reopened.getByRole('button', { name: 'Remove saved sample' }).click();
    await reopened.getByText('Saved for offline playback').waitFor();
    reopened.once('dialog', dialog => dialog.accept());
    await reopened.getByRole('button', { name: 'Remove saved sample' }).click();
    await reopened.getByText('Sample unavailable', { exact: true }).waitFor();
    assert.equal(await reopened.locator('audio').count(), 0);
    assert.deepEqual(await storedPosition(reopened), beforeRemoval);

    await context.setOffline(false);
    await reopened.getByRole('button', { name: 'Play sample', exact: true }).click();
    await reopened.getByText('Playing historical sutra 1.1.1').waitFor();
    await reopened.getByRole('button', { name: 'Replay sample' }).click();
    await reopened.getByText('Playing historical sutra 1.1.1').waitFor();
    assert.ok(await reopened.locator('audio').evaluate(player => player.currentTime) < 1);
    await reopened.getByRole('button', { name: 'Pause sample' }).click();
    await goNearEnd(reopened);
    await reopened.getByText('Playing historical sutra 1.1.2').waitFor();

    for (let sutra = 3; sutra <= 7; sutra += 1) {
      await reopened.getByRole('button', { name: 'Next sutra' }).click();
      await reopened.getByRole('heading', { name: 'Historical sutra 1.1.' + sutra }).waitFor();
      await reopened.getByText('Paused', { exact: true }).waitFor();
    }
    await goNearEnd(reopened);
    await reopened.getByText('Playback stopped. This sutra has no retired sample.').waitFor();
    await reopened.getByRole('heading', { name: 'Historical sutra 1.2.1' }).waitFor();
    assert.equal(await reopened.locator('audio').count(), 0);

    await reopened.goto(server.origin + '/?case=boundary');
    await reopened.getByRole('heading', { name: 'Historical sutra 1.1.7' }).waitFor();
    await reopened.getByText('Paused', { exact: true }).waitFor();
    await goNearEnd(reopened);
    await reopened.getByText('Playback stopped at the chapter boundary.').waitFor();
    await reopened.getByRole('heading', { name: 'Historical sutra 1.1.7' }).waitFor();
    await context.close();
  } finally {
    await instance.close();
    server.close();
  }
});
