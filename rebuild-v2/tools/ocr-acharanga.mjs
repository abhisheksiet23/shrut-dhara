import { execFile } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const curl = promisify(execFile);
const [output, engine, first = '1', last = '139'] = process.argv.slice(2);
const start = Number(first);
const end = Number(last);
if (!output || !engine || !Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end > 139 || start > end) {
  throw new Error('Usage: node tools/ocr-acharanga.mjs OUTPUT ENGINE [FIRST LAST]');
}

const enginePath = resolve(engine);
const { createWorker } = createRequire(join(enginePath, 'package.json'))('tesseract.js');
const outputPath = resolve(output);
const samples = fileURLToPath(new URL('../docs/content-intake/evidence/', import.meta.url));
await mkdir(outputPath, { recursive: true });
const options = ['--silent', '--show-error', '--fail', '--location', '--max-time', '25'];
const pages = Array.from({ length: end - start + 1 }, (_, index) => start + index);

async function existing(path) {
  try {
    return await readFile(path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

async function save(path, data) {
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, data);
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}

function matchesScan(record, sha256) {
  if (!record) return false;
  try {
    const data = JSON.parse(record);
    return data.sha256 === sha256 && typeof data.text === 'string' && data.text.trim().length > 0;
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return false;
  }
}

async function scan(page, source, path) {
  const cached = await existing(path) ?? await existing(join(samples, `jacobi1882-page${page}.jpg`));
  if (cached?.[0] === 0xff && cached[1] === 0xd8 && cached.at(-2) === 0xff && cached.at(-1) === 0xd9) return cached;
  const { stdout } = await curl('curl.exe', [...options, source], { maxBuffer: 4 * 1024 * 1024 });
  const image = stdout.match(/https:\/\/s3\.us-east-2\.wasabisys\.com\/jainqq-hq\/[a-f0-9]{64}\.jpg/)?.[0];
  if (!image) throw new Error('Scan image URL missing from viewer');
  const result = await curl('curl.exe', [...options, image], { encoding: 'buffer', maxBuffer: 8 * 1024 * 1024 });
  if (result.stdout[0] !== 0xff || result.stdout[1] !== 0xd8 || result.stdout.at(-2) !== 0xff || result.stdout.at(-1) !== 0xd9) {
    throw new Error('Expected a complete JPEG scan');
  }
  return result.stdout;
}

const failed = [];
let next = 0;
async function runWorker() {
  const worker = await createWorker('latn', 1, { langPath: enginePath, gzip: false, cacheMethod: 'none' }, {
    load_system_dawg: '0', load_freq_dawg: '0',
  });
  try {
    while (next < pages.length) {
      const page = pages[next++];
      const name = `page-${String(page).padStart(3, '0')}`;
      const source = `https://jainqq.org/explore/011127/${page + 14}`;
      try {
        const image = await scan(page, source, join(outputPath, `${name}.jpg`));
        const sha256 = createHash('sha256').update(image).digest('hex');
        const record = join(outputPath, `${name}.json`);
        const imagePath = join(outputPath, `${name}.jpg`);
        if (matchesScan(await existing(record), sha256) && await existing(imagePath)) continue;
        await save(imagePath, image);
        const { data } = await worker.recognize(image);
        if (!data.text.trim()) throw new Error('OCR returned an empty page');
        await save(record, JSON.stringify({ page, source, sha256, confidence: data.confidence, text: data.text }, null, 2) + '\n');
        console.log(`Page ${page} extracted (${data.confidence}% engine confidence)`);
      } catch (error) {
        failed.push(page);
        console.error(`Page ${page}: ${error.message}`);
      }
    }
  } finally {
    await worker.terminate();
  }
}

await Promise.all(Array.from({ length: Math.min(3, pages.length) }, runWorker));
console.log(`${pages.length - failed.length}/${pages.length} pages available as raw OCR`);
if (failed.length) process.exitCode = 1;
