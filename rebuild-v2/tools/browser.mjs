import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const executablePath = process.env.SHRUT_CHROMIUM ??
  'C:/Users/abhishekj/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe';

export async function browser() {
  await mkdir('evidence', { recursive: true });
  return chromium.launch({ executablePath });
}

export const phone = { width: 390, height: 844 };
export const tablet = { width: 768, height: 1024 };
export const desktop = { width: 1440, height: 900 };

export function evidence(page, name) {
  return page.screenshot({ path: 'evidence/' + name + '.png' });
}
