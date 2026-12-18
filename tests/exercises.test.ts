/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildShapes, phase } from '../src/animation/figure';
import { EXERCISES, GROUP_ORDER, getExercise } from '../src/data/exercises';

test('elke oefening heeft een unieke id en volledige uitleg', () => {
  const ids = new Set<string>();
  for (const e of EXERCISES) {
    assert.ok(!ids.has(e.id), `dubbele id ${e.id}`);
    ids.add(e.id);
    assert.match(e.id, /^[a-z0-9-]+$/);
    assert.ok(e.name.length > 2, e.id);
    assert.ok(GROUP_ORDER.includes(e.group), `${e.id}: onbekende groep`);
    assert.ok(e.primary.length >= 1, `${e.id}: geen spieren`);
    assert.ok(e.setup.length >= 2, `${e.id}: te weinig instellen`);
    assert.ok(e.steps.length >= 3, `${e.id}: te weinig stappen`);
    assert.ok(e.mistakes.length >= 2, `${e.id}: te weinig fouten`);
    for (const text of [...e.setup, ...e.steps, ...e.mistakes]) {
      assert.ok(text.trim().length > 10 && text.trim().endsWith('.'), `${e.id}: "${text}"`);
    }
  }
  assert.equal(getExercise(EXERCISES[0].id), EXERCISES[0]);
  assert.equal(getExercise('bestaat-niet'), undefined);
});

test('elke animatie tekent binnen het canvas en beweegt echt', () => {
  for (const e of EXERCISES) {
    const frames = [0, 0.25, 0.5, 0.75, 1].map((t) => buildShapes(e.anim, t));
    for (const shapes of frames) {
      assert.ok(shapes.length >= 8, `${e.id}: te weinig vormen`);
      for (const s of shapes) {
        const nums = Object.values(s).filter((v): v is number => typeof v === 'number');
        assert.ok(nums.every(Number.isFinite), `${e.id}: ongeldig getal in ${JSON.stringify(s)}`);
        const pts =
          s.k === 'line'
            ? [
                [s.x1, s.y1],
                [s.x2, s.y2],
              ]
            : s.k === 'circle'
              ? [
                  [s.cx - s.r, s.cy - s.r],
                  [s.cx + s.r, s.cy + s.r],
                ]
              : [
                  [s.x, s.y],
                  [s.x + s.w, s.y + s.h],
                ];
        for (const [x, y] of pts) {
          assert.ok(
            x >= -1 && x <= 121 && y >= -1 && y <= 121,
            `${e.id}: (${x}, ${y}) valt buiten het canvas`,
          );
        }
      }
    }
    assert.notDeepEqual(frames[0], frames[4], `${e.id}: begin en einde zijn gelijk`);
  }
});

test('phase loopt vloeiend van 0 naar 1 en terug', () => {
  assert.ok(Math.abs(phase(0, 2)) < 1e-9);
  assert.ok(Math.abs(phase(1, 2) - 1) < 1e-9);
  assert.ok(Math.abs(phase(2, 2)) < 1e-9);
  assert.ok(Math.abs(phase(0.5, 2) - 0.5) < 1e-9);
});
