import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(PROJECT_ROOT, 'src');
const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');

function walkFiles(dirPath) {
  const results = [];
  if (!fs.existsSync(dirPath)) return results;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

function loadTsModule(relativePath, customMocks = {}) {
  const absPath = path.join(PROJECT_ROOT, relativePath);
  const source = fs.readFileSync(absPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
    },
  });

  const mod = { exports: {} };
  const localRequire = (specifier) => {
    if (Object.prototype.hasOwnProperty.call(customMocks, specifier)) {
      return customMocks[specifier];
    }
    if (specifier.startsWith('@/')) {
      const target = specifier.slice(2);
      const tsCandidate = path.join('src', `${target}.ts`);
      const tsxCandidate = path.join('src', `${target}.tsx`);
      if (fs.existsSync(path.join(PROJECT_ROOT, tsCandidate))) {
        return loadTsModule(tsCandidate, customMocks);
      }
      if (fs.existsSync(path.join(PROJECT_ROOT, tsxCandidate))) {
        return loadTsModule(tsxCandidate, customMocks);
      }
    }
    return require(specifier);
  };

  const fn = vm.runInThisContext(
    `(function(exports, require, module, __filename, __dirname) {\n${transpiled.outputText}\n})`,
    { filename: absPath }
  );
  fn(mod.exports, localRequire, mod, absPath, path.dirname(absPath));
  return mod.exports;
}

const aiConfigModule = loadTsModule('src/lib/aiConfig.ts');
const monthlyChartModule = loadTsModule('src/components/report/MonthlyTrendChart.tsx', {
  react: {
    __esModule: true,
    default: { createElement: () => null },
    useMemo: (fn) => fn(),
  },
  'lucide-react': {
    Calendar: () => null,
  },
  '@/lib/themeColors': {
    getProfileTheme: () => ({
      bg: '',
      bgLight: '',
      bgSoft: '',
      text: '',
      pill: '',
      highlightText: '',
    }),
  },
});

test('Security scan: zero hardcoded Gemini API keys in src/ and public/', () => {
  const files = [...walkFiles(SRC_DIR), ...walkFiles(PUBLIC_DIR)];
  assert.ok(files.length > 0, 'Expected files in src/ or public/');

  const textExt = new Set([
    '.ts',
    '.tsx',
    '.js',
    '.jsx',
    '.mjs',
    '.cjs',
    '.json',
    '.css',
    '.md',
    '.txt',
    '.svg',
    '.html',
  ]);

  const aizaPattern = /AIza[0-9A-Za-z_-]{20,}/g;
  const aqPattern = /AQ\.[0-9A-Za-z_.-]{15,}/g;

  for (const filePath of files) {
    const ext = path.extname(filePath).toLowerCase();
    if (!textExt.has(ext)) continue;
    const content = fs.readFileSync(filePath, 'utf8');

    const aizaMatches = content.match(aizaPattern);
    assert.equal(
      aizaMatches,
      null,
      `Found hardcoded AIza key pattern in ${path.relative(PROJECT_ROOT, filePath)}`
    );

    const aqMatches = content.match(aqPattern);
    assert.equal(
      aqMatches,
      null,
      `Found hardcoded AQ. key pattern in ${path.relative(PROJECT_ROOT, filePath)}`
    );
  }
});

test('Security scan: no hardcoded Gemini model IDs outside src/lib/aiConfig.ts', () => {
  const files = walkFiles(SRC_DIR);
  const modelLiteralPattern =
    /['"`]gemini-(?:nano-banana|3\.1-flash|3\.8-flash|4-hydrogen|3\.5-transcribe)[^'"`]*['"`]/g;

  for (const filePath of files) {
    const relPath = path.relative(PROJECT_ROOT, filePath).replace(/\\/g, '/');
    if (relPath === 'src/lib/aiConfig.ts') continue;
    const content = fs.readFileSync(filePath, 'utf8');
    const matches = content.match(modelLiteralPattern);
    assert.equal(
      matches,
      null,
      `Found hardcoded model literal (${matches?.join(', ')}) in ${relPath}`
    );
  }
});

test('aiConfig.ts returns exact default model IDs and DAILY_SHARED_LIMIT=60', () => {
  const keys = [
    'IMAGE_MODEL_NAME',
    'GEMINI_IMAGE_MODEL',
    'IMAGE_FALLBACK_MODEL_NAME',
    'GEMINI_IMAGE_FALLBACK_MODEL',
    'TTS_MODEL_NAME',
    'GEMINI_TTS_MODEL',
    'TTS_FALLBACK_MODEL_NAME',
    'GEMINI_TTS_FALLBACK_MODEL',
    'TEXT_MODEL_NAME',
    'GEMINI_TEXT_MODEL',
    'STT_MODEL_NAME',
    'GEMINI_STT_MODEL',
    'DAILY_SHARED_LIMIT',
  ];
  const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));

  try {
    for (const k of keys) delete process.env[k];
    const config = aiConfigModule.getAiConfig();
    assert.equal(config.imageModel, 'gemini-nano-banana-3');
    assert.equal(config.imageFallbackModel, 'gemini-3.1-flash-lite-image');
    assert.equal(config.ttsModel, 'gemini-3.8-flash-lite-tts');
    assert.equal(config.ttsFallbackModel, 'gemini-3.8-flash-lite-tts');
    assert.equal(config.textModel, 'gemini-4-hydrogen');
    assert.equal(config.sttModel, 'gemini-3.5-transcribe');
    assert.equal(config.dailySharedLimit, 60);
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});

test('aiConfig.ts reads environment variable overrides cleanly', () => {
  const keys = [
    'IMAGE_MODEL_NAME',
    'IMAGE_FALLBACK_MODEL_NAME',
    'TTS_MODEL_NAME',
    'TTS_FALLBACK_MODEL_NAME',
    'TEXT_MODEL_NAME',
    'STT_MODEL_NAME',
    'DAILY_SHARED_LIMIT',
  ];
  const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));

  try {
    process.env.IMAGE_MODEL_NAME = 'custom-image-model';
    process.env.IMAGE_FALLBACK_MODEL_NAME = 'custom-image-fallback';
    process.env.TTS_MODEL_NAME = 'custom-tts-model';
    process.env.TTS_FALLBACK_MODEL_NAME = 'custom-tts-fallback';
    process.env.TEXT_MODEL_NAME = 'custom-text-model';
    process.env.STT_MODEL_NAME = 'custom-stt-model';
    process.env.DAILY_SHARED_LIMIT = '85';

    const config = aiConfigModule.getAiConfig();
    assert.equal(config.imageModel, 'custom-image-model');
    assert.equal(config.imageFallbackModel, 'custom-image-fallback');
    assert.equal(config.ttsModel, 'custom-tts-model');
    assert.equal(config.ttsFallbackModel, 'custom-tts-fallback');
    assert.equal(config.textModel, 'custom-text-model');
    assert.equal(config.sttModel, 'custom-stt-model');
    assert.equal(config.dailySharedLimit, 85);
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});

test('getKstDateString formats date accurately in Asia/Seoul (UTC+9)', () => {
  // 2026-12-10T15:30:00Z is 2026-12-11 00:30:00 KST
  const utcCrossing = new Date('2026-12-10T15:30:00.000Z');
  assert.equal(aiConfigModule.getKstDateString(utcCrossing), '2026-12-11');

  // 2026-12-10T14:59:59Z is 2026-12-10 23:59:59 KST
  const justBeforeMidnight = new Date('2026-12-10T14:59:59.000Z');
  assert.equal(aiConfigModule.getKstDateString(justBeforeMidnight), '2026-12-10');
});

test('Dynamic 6-month chart bucketing calculates KST months and counts completed books', () => {
  // Reference: 2026-02-01 KST -> window should cross year boundary: 2025-09 .. 2026-02
  const febRef = new Date('2026-02-01T03:00:00.000Z');
  const months = monthlyChartModule.getRecentKstMonths(6, febRef);
  assert.deepEqual(
    months.map((m) => m.key),
    ['2025-09', '2025-10', '2025-11', '2025-12', '2026-01', '2026-02']
  );
  assert.equal(months[5].isCurrentMonth, true);
  assert.equal(months[4].isCurrentMonth, false);

  // Reference: 2026-12-10 KST -> window 2026-07 .. 2026-12
  const decRef = new Date('2026-12-10T12:00:00.000Z');
  const sampleBooks = [
    { id: '1', status: 'completed', completedDate: '2026-10-15' },
    { id: '2', status: 'completed', completedDate: '2026-10-28' },
    { id: '3', status: 'completed', completedDate: '2026-11-14' },
    { id: '4', status: 'reading', completedDate: '2026-12-01' }, // ignored: not completed
    { id: '5', status: 'completed', completedDate: '2026-05-01' }, // outside 6-month window
    { id: '6', status: 'completed', completedDate: '' }, // undated
  ];

  const series = monthlyChartModule.buildMonthlyCompletionSeries(
    sampleBooks,
    6,
    decRef
  );
  assert.deepEqual(
    series.map((b) => [b.key, b.count]),
    [
      ['2026-07', 0],
      ['2026-08', 0],
      ['2026-09', 0],
      ['2026-10', 2],
      ['2026-11', 1],
      ['2026-12', 0],
    ]
  );
});

test('Static preset cover assets exist and are valid non-empty PNGs', () => {
  const covers = ['cloud_bread.png', 'puppy_dung.png', 'rainbow_fish.png'];
  for (const file of covers) {
    const coverPath = path.join(PUBLIC_DIR, 'covers', file);
    assert.ok(fs.existsSync(coverPath), `Missing cover asset: ${file}`);
    const stat = fs.statSync(coverPath);
    assert.ok(stat.size > 10_000, `Cover asset too small (${stat.size} bytes): ${file}`);
  }
});
