import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { open, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const vowels = {
  a: ['अ', ''], ā: ['आ', 'ा'], i: ['इ', 'ि'], ī: ['ई', 'ी'],
  u: ['उ', 'ु'], ū: ['ऊ', 'ू'], e: ['ए', 'े'], o: ['ओ', 'ो'],
};
const consonants = {
  k: 'क', kh: 'ख', g: 'ग', gh: 'घ', ṅ: 'ङ',
  c: 'च', ch: 'छ', j: 'ज', jh: 'झ', ñ: 'ञ',
  ṭ: 'ट', ṭh: 'ठ', ḍ: 'ड', ḍh: 'ढ', ṇ: 'ण',
  t: 'त', th: 'थ', d: 'द', dh: 'ध', n: 'न',
  p: 'प', ph: 'फ', b: 'ब', bh: 'भ', m: 'म',
  y: 'य', r: 'र', l: 'ल', v: 'व', s: 'स', h: 'ह', ḷ: 'ळ',
};
const signs = {
  'ṃ': 'ं', '’': 'ऽ', ' ': ' ', ',': ',', ';': ';',
  ':': ':', '.': '।', '(': '(', ')': ')', '-': '-',
};

const printedReference = {
  '0': '०', '1': '१', '2': '२', '3': '३', '4': '४',
  '5': '५', '6': '६', '7': '७', '8': '८', '9': '९', '§': '§', '…': '…',
};

function toDevanagari(roman, ref, preserveAbbreviations) {
  // In Jacobi §5, “2” stands for the immediately preceding acche parallel.
  const normalized = roman.normalize('NFC');
  const expanded = preserveAbbreviations ? normalized : normalized.replace(
    /\b(app ege [a-zāīūṃṇṭḍḷ]+) abbhe 2(?=[;,.)])/gu,
    '$1 abbhe, $1 acche',
  );
  let text = '';
  let pendingConsonant = false;
  for (let index = 0; index < expanded.length;) {
    const pair = expanded.slice(index, index + 2);
    const token = Object.hasOwn(consonants, pair) ? pair : expanded[index];
    index += token.length;
    if (Object.hasOwn(vowels, token)) {
      text += vowels[token][pendingConsonant ? 1 : 0];
      pendingConsonant = false;
      continue;
    }
    if (pendingConsonant) text += '्';
    pendingConsonant = Object.hasOwn(consonants, token);
    const punctuation = signs[token] ?? (preserveAbbreviations ? printedReference[token] : undefined);
    assert(pendingConsonant || punctuation !== undefined, `${ref}: unsupported character ${JSON.stringify(token)}`);
    text += pendingConsonant ? consonants[token] : punctuation;
  }
  return text + (pendingConsonant ? '्' : '');
}

const [packetArg, mode, ...extra] = process.argv.slice(2);
assert(packetArg && (!mode || mode === '--apply') && extra.length === 0,
  'Usage: node tools/import-prakrit.mjs <source-packet.json> [--apply]');
const packetPath = resolve(packetArg);
const bookPath = fileURLToPath(new URL('../input/book.json', import.meta.url));
const [packetText, bookText] = await Promise.all([packetPath, bookPath].map(path => readFile(path, 'utf8')));
const packet = JSON.parse(packetText);
const book = JSON.parse(bookText);
const volume = [book, book.companion].find(candidate => candidate?.id === packet.edition);
assert(volume, 'Packet targets a different edition');
const chapter = volume.chapters.find(candidate => candidate.number === packet.chapter);
assert(chapter, 'Packet chapter is absent from the reader');
const existingSection = chapter.sections.find(candidate => candidate.number === packet.section);
if (!existingSection) {
  assert.equal(packet.section, (chapter.sections.at(-1)?.number ?? 0) + 1, 'New sections must follow reader order');
  assert(packet.title?.trim(), 'A new section needs a title');
  for (const [index, entry] of packet.units.entries()) {
    assert.equal(entry.n, index + 1, 'New units must be numbered in reader order');
    assert(entry.meaning?.trim(), 'New units need a draft Hindi meaning');
  }
}
const section = existingSection ?? {
  number: packet.section,
  title: packet.title,
  units: packet.units.map(({ n, meaning }) => ({ n, meaning, status: 'draft' })),
};
assert(section.units.length > 0, 'Packet section is empty');
assert.deepEqual(packet.units.map(unit => unit.n), section.units.map(unit => unit.n),
  'Packet must cover the entire section in reader order');

const { label, note, pages } = packet.source;
assert(label?.trim() && note?.trim() && pages?.length, 'Packet needs edition, review note and scanned pages');
const byPage = new Map();
for (const page of pages) {
  assert(Number.isInteger(page.number) && page.number > 0 && !byPage.has(page.number), 'Invalid or duplicate page');
  assert.equal(new URL(page.url).protocol, 'https:', 'Scan link must use HTTPS');
  assert(/^[0-9a-f]{64}$/.test(page.sha256), 'Missing scan checksum');
  assert(/^[\w-]+\.jpg$/.test(page.file), 'Invalid scan filename');
  const scanPath = resolve(dirname(packetPath), 'evidence', page.file);
  const sha256 = createHash('sha256').update(await readFile(scanPath)).digest('hex');
  assert.equal(sha256, page.sha256, `Printed page ${page.number} scan checksum mismatch`);
  byPage.set(page.number, { number: page.number, url: page.url });
}

const changed = [];
for (const [index, entry] of packet.units.entries()) {
  const ref = `${packet.chapter}.${packet.section}.${entry.n}`;
  const unit = section.units[index];
  assert(entry.locator?.trim() && entry.roman?.trim() && entry.pages?.length, `${ref}: missing source text or locator`);
  assert(new Set(entry.pages).size === entry.pages.length, `${ref}: duplicate page`);
  const sourcePages = entry.pages.map(number => {
    assert(byPage.has(number), `${ref}: unknown source page ${number}`);
    return byPage.get(number);
  });
  const prakrit = toDevanagari(entry.roman, ref, packet.source.preserveAbbreviations === true);
  assert(/\p{Script=Devanagari}/u.test(prakrit), `${ref}: missing Devanagari text`);
  const prakritSource = { label, note, locator: entry.locator, pages: sourcePages };
  if (unit.prakrit !== undefined || unit.prakritSource !== undefined) {
    assert.equal(unit.prakrit, prakrit, `${ref}: existing Prakrit differs`);
    assert.deepEqual(unit.prakritSource, prakritSource, `${ref}: existing attribution differs`);
  } else {
    Object.assign(unit, { prakrit, prakritSource });
    changed.push(ref);
  }
}

if (mode === '--apply' && changed.length) {
  if (!existingSection) chapter.sections.push(section);
  const lockPath = bookPath + '.intake.lock';
  const lock = await open(lockPath, 'wx');
  const temporaryPath = bookPath + '.' + process.pid + '.tmp';
  try {
    assert.equal(await readFile(bookPath, 'utf8') === bookText, true, 'Reader corpus changed during validation. Run the import again.');
    try {
      await writeFile(temporaryPath, JSON.stringify(book, null, 1) + '\n', { flag: 'wx' });
      await rename(temporaryPath, bookPath);
    } finally {
      await rm(temporaryPath, { force: true });
    }
  } finally {
    await lock.close();
    await rm(lockPath);
  }
}
console.log(JSON.stringify({ mode: mode === '--apply' ? 'apply' : 'check', validated: packet.units.length, changed }));
