import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatCodingHours, formatCompactTokens, formatLine, formatStatsCard } from './formatLine.js';

const LANGUAGE_LINE = 'Python......... 4h 12m .........................42.1%';
const MODEL_LINE = 'Claude-Sonnet...................................48.0%';

test('keeps the language line layout', () => {
  assert.equal(formatLine('Python', 15120, 42.1, false), LANGUAGE_LINE);
});

test('keeps the language bar layout', () => {
  const bar = '\u2588'.repeat(9) + '\u258B' + '\u2591'.repeat(13);
  const expected = [
    'Python'.padEnd(12),
    `\uD83D\uDD53 ${'4h 12m'.padEnd(9)}`,
    bar,
    ' 42.1%',
  ].join(' ');

  assert.equal(formatLine('Python', 15120, 42.1, true), expected);
});

test('still truncates long language names to 10 characters', () => {
  assert.match(formatLine('CoffeeScript', 10, 1, false), /^CoffeeS\.\.\./);
});

test('shows only the model percent and keeps the full name', () => {
  assert.equal(formatLine('Claude-Sonnet', 12400, 48, false, 'lines'), MODEL_LINE);
  assert.equal(
    formatLine('Opus', 37500, 84.4, false, 'lines'),
    `Opus${'.'.repeat(44)}84.4%`
  );
});

test('keeps language and model lines the same width', () => {
  assert.equal(LANGUAGE_LINE.length, MODEL_LINE.length);
  assert.equal(
    formatLine('Python', 15120, 42.1, true).length,
    formatLine('Claude-Sonnet', 12400, 48, true, 'lines').length
  );
});

test('truncates a long model name at the column width', () => {
  assert.match(
    formatLine('claude-opus-4.6-high', 10, 1, false, 'lines'),
    /^claude-opus-\.\.\./
  );
});

test('formats compact token counts with one decimal', () => {
  assert.equal(formatCompactTokens(72702846), '72.7M');
  assert.equal(formatCompactTokens(18651444), '18.7M');
  assert.equal(formatCompactTokens(1500), '1.5K');
  assert.equal(formatCompactTokens(42), '42');
  assert.equal(formatCompactTokens(null), '-');
});

test('formats coding time as whole hours', () => {
  assert.equal(formatCodingHours(180026.927), '50 hrs');
  assert.equal(formatCodingHours(null), '-');
});

test('aligns stats model and editor names and keeps the card width', () => {
  const content = formatStatsCard({
    modelName: 'Opus',
    modelPercent: 91.9,
    editorName: 'Claude Code',
    editorPercent: 94.5,
    totalSeconds: 180026.927,
    aiInputTokens: 72702846,
    aiOutputTokens: 18651444,
  });
  const lines = content.split('\n');

  assert.deepEqual(lines, [
    'Model............... Opus ......................91.9%',
    'Editor.............. Claude Code ...............94.5%',
    'Coding.........................................50 hrs',
    'Tokens in.......................................72.7M',
    'Tokens out......................................18.7M',
  ]);
  assert.equal(lines[0]?.indexOf('Opus'), lines[1]?.indexOf('Claude Code'));
  assert.ok(lines.every((line) => line.length === 53));
});

