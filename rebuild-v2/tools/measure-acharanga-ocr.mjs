import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const directory = process.argv[2];
if (!directory) throw new Error('Usage: node tools/measure-acharanga-ocr.mjs RAW_OCR_DIRECTORY');

const vowels = { â: 'ā', î: 'ī', û: 'ū' };
function letters(text) {
  return Array.from(text.normalize('NFC').toLowerCase()
    .replace(/[âîû]/g, vowel => vowels[vowel]).replace(/[^\p{L}]/gu, ''));
}

function distanceToBestMatch(reference, page) {
  let previous = new Uint16Array(page.length + 1);
  let current = new Uint16Array(page.length + 1);
  for (let index = 0; index < reference.length; index++) {
    current[0] = index + 1;
    for (let position = 0; position < page.length; position++) {
      current[position + 1] = Math.min(previous[position + 1] + 1, current[position] + 1,
        previous[position] + Number(reference[index] !== page[position]));
    }
    [current, previous] = [previous, current];
  }
  return previous.reduce((best, cost) => Math.min(best, cost), reference.length);
}

for (const [page, filename] of [[2, 'acharanga-1-2.json'], [49, 'acharanga-2-1-1.json']]) {
  const packet = JSON.parse(await readFile(new URL(`../docs/content-intake/${filename}`, import.meta.url), 'utf8'));
  const raw = JSON.parse(await readFile(join(directory, `page-${String(page).padStart(3, '0')}.json`), 'utf8'));
  const reference = letters(packet.units[0].roman);
  const edits = distanceToBestMatch(reference, letters(raw.text));
  console.log(`Page ${page}, first sutra: ${edits}/${reference.length} character edits (${(edits / reference.length * 100).toFixed(1)}%)`);
}
