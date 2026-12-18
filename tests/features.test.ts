/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { EXERCISES, getExercise } from '../src/data/exercises';
import { makeBackup, parseBackup } from '../src/lib/backup';
import { muscleRegions, regionsFor } from '../src/lib/muscles';
import { TEMPLATES, moveItem, sanitizeRoutines, validateRoutineName } from '../src/lib/routines';

const known = (id: string) => getExercise(id) !== undefined;

test('elke spiernaam uit de bibliotheek staat op de lichaamskaart', () => {
  for (const e of EXERCISES) {
    for (const name of [...e.primary, ...e.secondary]) {
      assert.ok(regionsFor(name) !== undefined, `${e.id}: onbekende spier "${name}"`);
    }
    if (e.kind === 'kracht') {
      const r = muscleRegions(e.primary, e.secondary);
      assert.ok(r.primary.size > 0, `${e.id}: geen zone op de lichaamskaart`);
    }
  }
});

test('muscleRegions toont een zone niet dubbel', () => {
  const r = muscleRegions(['Core'], ['Onderrug', 'Biceps']);
  assert.deepEqual([...r.primary].sort(), ['abs', 'lowerback', 'obliques']);
  assert.deepEqual([...r.secondary], ['biceps']);
  assert.equal(regionsFor('bestaat niet'), undefined);
  assert.deepEqual(regionsFor(' Hart en longen '), []);
});

test('voorbeeldschema bevat alleen bestaande oefeningen', () => {
  for (const t of TEMPLATES) {
    assert.ok(t.exerciseIds.length >= 4, t.name);
    assert.equal(new Set(t.exerciseIds).size, t.exerciseIds.length, t.name);
    for (const id of t.exerciseIds) assert.ok(known(id), `${t.name}: ${id}`);
    assert.ok(validateRoutineName(t.name).ok, t.name);
  }
});

test('naam van een schema wordt gecontroleerd en opgeschoond', () => {
  assert.deepEqual(validateRoutineName('  Benen   dag '), { ok: true, name: 'Benen dag' });
  assert.equal(validateRoutineName('   ').ok, false);
  assert.equal(validateRoutineName('x'.repeat(41)).ok, false);
  assert.equal(validateRoutineName('x'.repeat(40)).ok, true);
});

test('moveItem verplaatst binnen de lijst en nooit erbuiten', () => {
  const ids = ['a', 'b', 'c'];
  assert.deepEqual(moveItem(ids, 0, 1), ['b', 'a', 'c']);
  assert.deepEqual(moveItem(ids, 2, -1), ['a', 'c', 'b']);
  assert.equal(moveItem(ids, 0, -1), ids);
  assert.equal(moveItem(ids, 2, 1), ids);
  assert.equal(moveItem(ids, 5, -1), ids);
  assert.deepEqual(ids, ['a', 'b', 'c']);
});

test('sanitizeRoutines gooit ongeldige schema en onbekende oefeningen weg', () => {
  assert.deepEqual(sanitizeRoutines('nee', known), []);
  const out = sanitizeRoutines(
    [
      { id: 'r1', name: ' Push ', exerciseIds: ['squat', 'bestaat-niet', 'squat', 7] },
      { id: 'r1', name: 'Dubbel', exerciseIds: [] },
      { id: 'r2', name: '', exerciseIds: [] },
      { id: 'r3', name: 'Geen lijst' },
      null,
    ],
    known,
  );
  assert.deepEqual(out, [{ id: 'r1', name: 'Push', exerciseIds: ['squat'] }]);
});

test('back-up maken en terug inlezen geeft dezelfde gegevens', () => {
  const data = {
    entries: [
      { id: 'a', exerciseId: 'squat', date: '2026-12-18', ts: 1, weight: 60, reps: 8 },
      { id: 'b', exerciseId: 'bike', date: '2026-12-18', ts: 2, minutes: 20, km: 7.5 },
    ],
    notes: { squat: 'haken op 12' },
    measurements: [{ id: 'm', type: 'weight' as const, date: '2026-12-18', ts: 3, value: 80.5 }],
    routines: [{ id: 'r', name: 'Benen', exerciseIds: ['squat', 'leg-press'] }],
  };
  const text = makeBackup(data, new Date('2026-12-18T10:00:00Z'));
  const back = parseBackup(`  ${text}\n`, known);
  assert.ok(back.ok);
  assert.deepEqual(back.data, data);
});

test('een foute back-up wordt geweigerd met een duidelijke melding', () => {
  for (const bad of [
    '',
    'hallo',
    '{"app":"iets anders"}',
    '[1,2]',
    '{"app":"fitness-app","version":99}',
  ]) {
    const r = parseBackup(bad, known);
    assert.equal(r.ok, false, bad);
    if (!r.ok) assert.ok(r.error.length > 10);
  }
  const partial = parseBackup(
    '{"app":"fitness-app","version":1,"entries":[{"id":1}],"notes":[]}',
    known,
  );
  assert.ok(partial.ok);
  assert.deepEqual(partial.data, { entries: [], notes: {}, measurements: [], routines: [] });
});
