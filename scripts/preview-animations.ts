/// <reference types="node" />
// Tekent van elke oefening de begin-, midden- en eindhouding naar een SVG-overzicht.
// Gebruik: npx tsx scripts/preview-animations.ts > /tmp/preview.svg
import { buildShapes, type Shape } from '../src/animation/figure';
import { EXERCISES } from '../src/data/exercises';

const COLORS = {
  body: '#F2F4F7',
  bodyFar: '#7C8594',
  gear: '#5A6473',
  accent: '#C6F432',
  ground: '#3A414D',
};
const draw = (s: Shape) =>
  s.k === 'line'
    ? `<line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="${COLORS[s.c]}" stroke-width="${s.w}" stroke-linecap="round"/>`
    : s.k === 'circle'
      ? `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="${COLORS[s.c]}"/>`
      : `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="1.5" fill="${COLORS[s.c]}"/>`;

const only = process.argv[2];
const list = only ? EXERCISES.filter((e) => e.id === only) : EXERCISES;
const ts = [0, 0.5, 1];
const cell = 130;
let body = '';
list.forEach((e, row) => {
  ts.forEach((t, col) => {
    body += `<g transform="translate(${col * cell + 5},${row * (cell + 14) + 16})"><rect width="120" height="120" rx="8" fill="#181B21"/>${buildShapes(e.anim, t).map(draw).join('')}</g>`;
  });
  body += `<text x="6" y="${row * (cell + 14) + 12}" fill="#fff" font-size="10" font-family="sans-serif">${e.name}</text>`;
});
console.log(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${ts.length * cell}" height="${list.length * (cell + 14)}"><rect width="100%" height="100%" fill="#0F1115"/>${body}</svg>`,
);
