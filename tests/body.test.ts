/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  latestMeasurement,
  measureSeries,
  measurementsFor,
  sanitizeMeasurements,
  upsertMeasurement,
  validateMeasure,
  type Measurement,
} from '../src/lib/body';

let n = 0;
const m = (type: Measurement['type'], date: string, value: number): Measurement => ({
  id: `m${++n}`,
  type,
  date,
  ts: ++n,
  value,
});

test('validateMeasure aanvaardt komma, rondt af op één decimaal en bewaakt de grenzen', () => {
  assert.deepEqual(validateMeasure('weight', '82,45'), { ok: true, value: 82.5 });
  assert.deepEqual(validateMeasure('fat', '18.2'), { ok: true, value: 18.2 });
  assert.equal(validateMeasure('weight', '').ok, false);
  assert.equal(validateMeasure('weight', 'abc').ok, false);
  assert.equal(validateMeasure('weight', '5').ok, false);
  assert.equal(validateMeasure('weight', '900').ok, false);
  assert.equal(validateMeasure('fat', '80').ok, false);
  assert.equal(validateMeasure('waist', '85').ok, true);
});

test('measurementsFor en latestMeasurement: nieuwste eerst, per soort', () => {
  const list = [
    m('weight', '2026-01-01', 84),
    m('fat', '2026-01-02', 20),
    m('weight', '2026-01-03', 83),
  ];
  assert.deepEqual(
    measurementsFor(list, 'weight').map((x) => x.value),
    [83, 84],
  );
  assert.equal(latestMeasurement(list, 'weight')?.value, 83);
  assert.equal(latestMeasurement(list, 'waist'), undefined);
});

test('measureSeries: één punt per dag, oudste eerst, laatste meting van de dag wint', () => {
  const list = [
    m('weight', '2026-01-03', 83),
    m('weight', '2026-01-01', 84),
    m('weight', '2026-01-01', 84.4),
  ];
  assert.deepEqual(measureSeries(list, 'weight'), [
    { date: '2026-01-01', value: 84.4 },
    { date: '2026-01-03', value: 83 },
  ]);
  assert.deepEqual(measureSeries(list, 'fat'), []);
});

test('upsertMeasurement vervangt de meting van dezelfde soort en dag', () => {
  const a = m('weight', '2026-01-01', 84);
  const b = m('fat', '2026-01-01', 20);
  const c = m('weight', '2026-01-01', 83.5);
  const d = m('weight', '2026-01-02', 83);
  let list = upsertMeasurement([], a);
  list = upsertMeasurement(list, b);
  list = upsertMeasurement(list, c);
  list = upsertMeasurement(list, d);
  assert.deepEqual(list, [b, c, d]);
});

test('sanitizeMeasurements gooit beschadigde regels weg', () => {
  const good = { id: 'a', type: 'weight', date: '2026-01-01', ts: 1, value: 80 };
  const raw = [
    good,
    null,
    { ...good, type: 'lengte' },
    { ...good, value: -1 },
    { ...good, value: '80' },
    { ...good, date: 'x' },
  ];
  assert.deepEqual(sanitizeMeasurements(raw), [good]);
  assert.deepEqual(sanitizeMeasurements('kapot'), []);
});
