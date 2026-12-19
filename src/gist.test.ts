import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatLine } from './formatLine.js';
import {
  cardMeasure,
  emptyCardMessage,
  generateGistContent,
  generateStatsContent,
  generateTitle,
  rowsForCard,
} from './gist.js';
import type { WakaTimeStats } from './types.js';

const EMPTY_STATS: WakaTimeStats = {
  languages: [],
  models: [],
  editors: [],
  totalSeconds: null,
  aiInputTokens: null,
  aiOutputTokens: null,
  isUpToDate: true,
};

test('language title stays the same', () => {
  assert.equal(
    generateTitle('last_7_days', 'Nov 28, 2026', 'languages'),
    'My weekly stack [update Nov 28, 2026]'
  );
});

test('model title names the card', () => {
  assert.equal(
    generateTitle('last_7_days', 'Nov 28, 2026', 'models'),
    'My weekly AI [update Nov 28, 2026]'
  );
  assert.equal(
    generateTitle('last_6_months', 'Nov 28, 2026', 'models'),
    'My 6-month AI [update Nov 28, 2026]'
  );
});

test('stats title names the card', () => {
  assert.equal(
    generateTitle('last_7_days', 'Dec 19, 2026', 'stats'),
    'My weekly stats [update Dec 19, 2026]'
  );
  assert.equal(
    generateTitle('last_year', 'Dec 19, 2026', 'stats'),
    'My yearly stats [update Dec 19, 2026]'
  );
});

test('card measure follows the selected card', () => {
  assert.equal(cardMeasure('languages'), 'time');
  assert.equal(cardMeasure('models'), 'lines');
});

test('empty card messages do not offer to publish', () => {
  assert.match(emptyCardMessage('languages'), /Gist not updated/);
  assert.match(emptyCardMessage('models'), /AI model/);
  assert.match(emptyCardMessage('models'), /Gist not updated/);
});

test('languages card keeps API order and folds Text into Other', () => {
  const rows = rowsForCard({
    ...EMPTY_STATS,
    languages: [
      { name: 'Python', total_seconds: 15120, percent: 40 },
      { name: 'Text', total_seconds: 100, percent: 5 },
      { name: 'Go', total_seconds: 3600, percent: 20 },
    ],
  }, 'languages');

  const content = generateGistContent(rows, 5, false, 'time');
  const names = content.split('\n').map((line) => line.split('.')[0]);

  assert.deepEqual(names, ['Python', 'Go', 'Other']);
  assert.equal(content.split('\n')[0], formatLine('Python', 15120, 40, false));
});

test('models card ranks by lines and keeps a model named Text', () => {
  const rows = rowsForCard({
    ...EMPTY_STATS,
    models: [
      { name: 'Grok', lines: 300 },
      { name: 'Text', lines: 100 },
      { name: 'Opus', lines: 500 },
      { name: ' Opus ', lines: 100 },
      { name: ' ', lines: 80 },
      { name: 'Haiku', lines: 0 },
    ],
  }, 'models');

  assert.deepEqual(rows.map((row) => [row.name, row.amount, row.percent]), [
    ['Opus', 600, 60],
    ['Grok', 300, 30],
    ['Text', 100, 10],
  ]);

  const content = generateGistContent(rows, 5, false, 'lines');
  assert.equal(
    content.split('\n')[0],
    formatLine('Opus', 600, 60, false, 'lines')
  );
  assert.match(content, /^Text/m);
});

test('rounds summed model lines before ranking', () => {
  const rows = rowsForCard({
    ...EMPTY_STATS,
    models: [
      { name: 'Opus', lines: 1.4 },
      { name: 'Opus', lines: 1.4 },
      { name: 'Haiku', lines: 0.4 },
      { name: 'Grok', lines: 1 },
    ],
  }, 'models');

  assert.deepEqual(rows.map((row) => [row.name, row.amount, row.percent]), [
    ['Opus', 3, 75],
    ['Grok', 1, 25],
  ]);
});

test('puts model rows past the limit into Other', () => {
  const rows = rowsForCard({
    ...EMPTY_STATS,
    models: [
      { name: 'Opus', lines: 500 },
      { name: 'Grok', lines: 300 },
      { name: 'Composer', lines: 100 },
      { name: 'Sonnet', lines: 50 },
      { name: 'Cursor', lines: 30 },
      { name: 'GPT', lines: 20 },
    ],
  }, 'models');

  const names = generateGistContent(rows, 5, false, 'lines')
    .split('\n')
    .map((line) => line.split('.')[0]);

  assert.deepEqual(names, ['Opus', 'Grok', 'Composer', 'Sonnet', 'Other']);
});

test('stats card uses the top model, top editor, hours, and uncached tokens', () => {
  const content = generateStatsContent({
    ...EMPTY_STATS,
    models: [
      { name: 'Fable', lines: 1437 },
      { name: 'Opus', lines: 16368 },
    ],
    editors: [
      { name: 'Cursor', total_seconds: 4078, percent: 1.93 },
      { name: 'Claude Code', total_seconds: 199959.949, percent: 94.51 },
    ],
    totalSeconds: 180026.927,
    aiInputTokens: 72702846,
    aiOutputTokens: 18651444,
  });

  assert.equal(content, [
    'Model............... Opus ......................91.9%',
    'Editor.............. Claude Code ...............94.5%',
    'Coding.........................................50 hrs',
    'Tokens in.......................................72.7M',
    'Tokens out......................................18.7M',
  ].join('\n'));
});

test('stats card publishes dashes when summary fields are missing', () => {
  const content = generateStatsContent(EMPTY_STATS);
  const lines = content.split('\n');

  assert.equal(lines.length, 5);
  assert.match(lines[0] ?? '', /^Model\.+ - \.+-$/);
  assert.match(lines[1] ?? '', /^Editor\.+ - \.+-$/);
  assert.equal(lines[2], 'Coding..............................................-');
  assert.equal(lines[3], 'Tokens in...........................................-');
  assert.equal(lines[4], 'Tokens out..........................................-');
});
