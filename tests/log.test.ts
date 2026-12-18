/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  dateKey,
  daysThisWeek,
  describeEntry,
  formatClock,
  formatDate,
  formatNumber,
  isNewRecord,
  monthGrid,
  parseNumber,
  personalRecord,
  plural,
  previousSession,
  progressSeries,
  sanitizeEntries,
  sessionsFor,
  stepNumber,
  stepReps,
  stepWeight,
  validateCardio,
  validateStrength,
  weekStart,
  workoutDays,
  type LogEntry,
} from '../src/lib/log';

let n = 0;
const set = (exerciseId: string, date: string, weight: number, reps: number): LogEntry => ({
  id: `e${++n}`,
  exerciseId,
  date,
  ts: ++n,
  weight,
  reps,
});
const cardio = (exerciseId: string, date: string, minutes: number, km?: number): LogEntry => ({
  id: `e${++n}`,
  exerciseId,
  date,
  ts: ++n,
  minutes,
  km,
});

test('dateKey gebruikt de lokale datum met voorloopnullen', () => {
  assert.equal(dateKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(dateKey(new Date(2026, 11, 18, 0, 0)), '2026-12-18');
});

test('formatDate geeft Nederlandse dag en maand', () => {
  assert.equal(formatDate('2026-12-18'), 'vr 18 dec');
  assert.equal(formatDate('2026-03-01', true), 'Zondag 1 mrt 2026');
});

test('parseNumber aanvaardt komma en punt en weigert onzin', () => {
  assert.equal(parseNumber('42,5'), 42.5);
  assert.equal(parseNumber(' 42.5 '), 42.5);
  assert.equal(parseNumber('10'), 10);
  for (const bad of ['', 'abc', '-5', '1,2,3', '1e3', '5kg', ',5', '5,']) {
    assert.equal(parseNumber(bad), undefined, bad);
  }
});

test('formatNumber gebruikt een komma en rondt af', () => {
  assert.equal(formatNumber(42.5), '42,5');
  assert.equal(formatNumber(40), '40');
  assert.equal(formatNumber(2.4999999), '2,5');
});

test('validateStrength', () => {
  assert.deepEqual(validateStrength('40', '10'), { ok: true, weight: 40, reps: 10 });
  assert.deepEqual(validateStrength('', '12'), { ok: true, weight: 0, reps: 12 });
  assert.deepEqual(validateStrength('42,5', '8'), { ok: true, weight: 42.5, reps: 8 });
  assert.equal(validateStrength('40', '').ok, false);
  assert.equal(validateStrength('40', '0').ok, false);
  assert.equal(validateStrength('40', '2,5').ok, false);
  assert.equal(validateStrength('x', '10').ok, false);
  assert.equal(validateStrength('5000', '10').ok, false);
});

test('validateCardio', () => {
  assert.deepEqual(validateCardio('30', '5,2'), { ok: true, minutes: 30, km: 5.2 });
  assert.deepEqual(validateCardio('30', ''), { ok: true, minutes: 30, km: undefined });
  assert.equal(validateCardio('', '5').ok, false);
  assert.equal(validateCardio('0', '5').ok, false);
  assert.equal(validateCardio('30', 'abc').ok, false);
});

test('describeEntry', () => {
  assert.equal(describeEntry(set('a', '2026-01-01', 42.5, 8)), '42,5 kg × 8');
  assert.equal(describeEntry(set('a', '2026-01-01', 0, 12)), '12 herhalingen');
  assert.equal(describeEntry(cardio('a', '2026-01-01', 30, 5.2)), '30 min · 5,2 km');
  assert.equal(describeEntry(cardio('a', '2026-01-01', 30)), '30 min');
});

test('previousSession geeft de laatste dag vóór vandaag', () => {
  const entries = [
    set('squat', '2026-01-01', 50, 8),
    set('squat', '2026-01-05', 55, 8),
    set('squat', '2026-01-05', 55, 6),
    set('squat', '2026-01-09', 60, 5),
    set('curl', '2026-01-08', 10, 12),
  ];
  const prev = previousSession(entries, 'squat', '2026-01-09');
  assert.deepEqual(
    prev.map((e) => [e.weight, e.reps]),
    [
      [55, 8],
      [55, 6],
    ],
  );
  assert.deepEqual(previousSession(entries, 'squat', '2026-01-01'), []);
  assert.deepEqual(previousSession(entries, 'onbekend', '2026-01-09'), []);
});

test('sessionsFor groepeert per dag, nieuwste eerst', () => {
  const entries = [
    set('a', '2026-01-01', 1, 1),
    set('a', '2026-01-03', 2, 1),
    set('a', '2026-01-01', 3, 1),
  ];
  const s = sessionsFor(entries, 'a');
  assert.deepEqual(
    s.map((x) => [x.date, x.entries.length]),
    [
      ['2026-01-03', 1],
      ['2026-01-01', 2],
    ],
  );
});

test('personalRecord kiest zwaarste set en bij gelijk gewicht de meeste herhalingen', () => {
  const entries = [
    set('a', '2026-01-01', 50, 8),
    set('a', '2026-01-02', 60, 3),
    set('a', '2026-01-03', 60, 5),
    set('a', '2026-01-04', 55, 12),
  ];
  assert.deepEqual(personalRecord(entries, 'a', 'kracht'), {
    label: '60 kg × 5',
    date: '2026-01-03',
  });
  assert.equal(personalRecord(entries, 'b', 'kracht'), undefined);
  const runs = [cardio('r', '2026-01-01', 20, 3), cardio('r', '2026-01-02', 45, 7)];
  assert.deepEqual(personalRecord(runs, 'r', 'cardio'), {
    label: '45 min · 7 km',
    date: '2026-01-02',
  });
});

test('progressSeries: zwaarste gewicht per dag, oudste eerst', () => {
  const entries = [
    set('a', '2026-01-03', 60, 5),
    set('a', '2026-01-01', 50, 8),
    set('a', '2026-01-01', 52.5, 6),
  ];
  assert.deepEqual(progressSeries(entries, 'a', 'kracht'), {
    unit: 'kg',
    points: [
      { date: '2026-01-01', value: 52.5 },
      { date: '2026-01-03', value: 60 },
    ],
  });
});

test('progressSeries: herhalingen zonder gewicht, minuten voor cardio, leeg zonder gegevens', () => {
  const body = [
    set('p', '2026-01-01', 0, 8),
    set('p', '2026-01-01', 0, 10),
    set('p', '2026-01-02', 0, 12),
  ];
  assert.deepEqual(
    progressSeries(body, 'p', 'kracht').points.map((p) => p.value),
    [10, 12],
  );
  assert.equal(progressSeries(body, 'p', 'kracht').unit, 'herh.');
  const runs = [cardio('r', '2026-01-01', 20), cardio('r', '2026-01-01', 10)];
  assert.deepEqual(progressSeries(runs, 'r', 'cardio'), {
    unit: 'min',
    points: [{ date: '2026-01-01', value: 30 }],
  });
  assert.deepEqual(progressSeries([], 'x', 'kracht').points, []);
});

test('workoutDays', () => {
  const entries = [
    set('a', '2026-01-01', 1, 1),
    set('b', '2026-01-01', 1, 1),
    set('a', '2026-01-01', 1, 1),
    set('c', '2026-01-02', 1, 1),
  ];
  assert.deepEqual(workoutDays(entries), [
    { date: '2026-01-02', exerciseIds: ['c'], sets: 1 },
    { date: '2026-01-01', exerciseIds: ['a', 'b'], sets: 3 },
  ]);
});

test('weekStart en daysThisWeek rekenen van maandag tot zondag', () => {
  // 18 december 2026 is een vrijdag; de week loopt van ma 14 tot zo 20.
  assert.equal(dateKey(weekStart(new Date(2026, 11, 18))), '2026-12-14');
  assert.equal(dateKey(weekStart(new Date(2026, 11, 20))), '2026-12-14');
  assert.equal(dateKey(weekStart(new Date(2026, 11, 14))), '2026-12-14');
  const entries = [
    set('a', '2026-12-13', 1, 1),
    set('a', '2026-12-14', 1, 1),
    set('a', '2026-12-14', 1, 1),
    set('a', '2026-12-20', 1, 1),
    set('a', '2026-12-21', 1, 1),
  ];
  assert.equal(daysThisWeek(entries, new Date(2026, 11, 18)), 2);
  assert.equal(daysThisWeek([], new Date(2026, 11, 18)), 0);
});

test('sanitizeEntries gooit beschadigde regels weg', () => {
  const good = { id: 'a', exerciseId: 'squat', date: '2026-01-01', ts: 1, weight: 50, reps: 8 };
  const run = { id: 'b', exerciseId: 'run', date: '2026-01-01', ts: 2, minutes: 30, km: 5 };
  const raw = [
    good,
    run,
    null,
    'tekst',
    { ...good, id: 5 },
    { ...good, date: '1 jan' },
    { ...good, reps: -1 },
    { ...good, reps: 'veel' },
    { id: 'c', exerciseId: 'x', date: '2026-01-01', ts: 3 },
    { id: 'd', exerciseId: 'x', date: '2026-01-01', ts: 4, reps: 10 },
  ];
  assert.deepEqual(sanitizeEntries(raw), [
    good,
    run,
    { id: 'd', exerciseId: 'x', date: '2026-01-01', ts: 4, reps: 10, weight: 0 },
  ]);
  assert.deepEqual(sanitizeEntries('kapot'), []);
  assert.deepEqual(sanitizeEntries(undefined), []);
});

test('isNewRecord: zwaarder, of evenveel gewicht met meer herhalingen; eerste keer telt niet', () => {
  const entries = [set('a', '2026-01-01', 50, 8), set('a', '2026-01-02', 60, 5)];
  assert.equal(isNewRecord(entries, 'a', { weight: 62.5, reps: 1 }), true);
  assert.equal(isNewRecord(entries, 'a', { weight: 60, reps: 6 }), true);
  assert.equal(isNewRecord(entries, 'a', { weight: 60, reps: 5 }), false);
  assert.equal(isNewRecord(entries, 'a', { weight: 55, reps: 20 }), false);
  assert.equal(isNewRecord(entries, 'nieuw', { weight: 100, reps: 10 }), false);
  const body = [set('p', '2026-01-01', 0, 10)];
  assert.equal(isNewRecord(body, 'p', { weight: 0, reps: 11 }), true);
  assert.equal(isNewRecord(body, 'p', { weight: 0, reps: 10 }), false);
  const runs = [cardio('r', '2026-01-01', 30)];
  assert.equal(isNewRecord(runs, 'r', { minutes: 31 }), true);
  assert.equal(isNewRecord(runs, 'r', { minutes: 30 }), false);
});

test('monthGrid begint op maandag en vult weken aan', () => {
  // December 2026 begint op een dinsdag en telt 31 dagen.
  const grid = monthGrid(2026, 11);
  assert.deepEqual(grid[0], [
    null,
    '2026-12-01',
    '2026-12-02',
    '2026-12-03',
    '2026-12-04',
    '2026-12-05',
    '2026-12-06',
  ]);
  assert.equal(grid.length, 5);
  assert.deepEqual(grid[4], [
    '2026-12-28',
    '2026-12-29',
    '2026-12-30',
    '2026-12-31',
    null,
    null,
    null,
  ]);
  assert.ok(grid.every((w) => w.length === 7));
  // Februari 2027 begint op een maandag en telt 28 dagen: precies 4 weken.
  assert.equal(monthGrid(2027, 1).length, 4);
  assert.equal(monthGrid(2027, 1)[0][0], '2027-02-01');
  // Schrikkeljaar
  assert.equal(monthGrid(2028, 1).flat().filter(Boolean).length, 29);
});

test('stepWeight en formatClock', () => {
  assert.equal(stepWeight('40', 2.5), '42,5');
  assert.equal(stepWeight('42,5', -2.5), '40');
  assert.equal(stepWeight('', 2.5), '2,5');
  assert.equal(stepWeight('1', -2.5), '0');
  assert.equal(stepWeight('abc', 2.5), '2,5');
  assert.equal(formatClock(90), '1:30');
  assert.equal(formatClock(65), '1:05');
  assert.equal(formatClock(0.2), '0:01');
  assert.equal(formatClock(-3), '0:00');
});

test('stepReps blijft een geheel getal van minstens 1', () => {
  assert.equal(stepReps('8', 1), '9');
  assert.equal(stepReps('8', -1), '7');
  assert.equal(stepReps('1', -1), '1');
  assert.equal(stepReps('', 1), '1');
  assert.equal(stepReps('', -1), '1');
  assert.equal(stepReps('abc', 1), '1');
  assert.equal(stepReps('1000', 1), '1000');
});

test('plural kiest enkelvoud alleen bij 1', () => {
  assert.equal(plural(0, 'training', 'trainingen'), '0 trainingen');
  assert.equal(plural(1, 'training', 'trainingen'), '1 training');
  assert.equal(plural(2, 'gelogde set', 'gelogde sets'), '2 gelogde sets');
});

test('stepNumber houdt minuten en kilometers binnen de grenzen', () => {
  assert.equal(stepNumber('30', 5, 1, 1440), '35');
  assert.equal(stepNumber('3', -5, 1, 1440), '1');
  assert.equal(stepNumber('', 5, 1, 1440), '5');
  assert.equal(stepNumber('1440', 5, 1, 1440), '1440');
  assert.equal(stepNumber('2,5', 0.5, 0, 1000), '3');
  assert.equal(stepNumber('0,5', -0.5, 0, 1000), '0');
  assert.equal(stepNumber('', -0.5, 0, 1000), '0');
});
