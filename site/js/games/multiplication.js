// SPDX-License-Identifier: LicenseRef-MITNC-1.0
// Copyright (c) 2026 ha0c9

import { randInt, shuffle } from '../util.js';

const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const MAX_ANS = 100;
const MIN_F = 2;
const MAX_F = 9;
const MIN_C = 2;
const MAX_C = 35;

function cnNumber(n) {
  if (n < 10) return CN[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  return `${CN[t]}十${u ? CN[u] : ''}`;
}

// Traditional 口诀 phrasing, e.g. 3×7 → 三七二十一, 2×3 → 二三得六.
export function koujue(a, b) {
  const [x, y] = a <= b ? [a, b] : [b, a];
  const p = x * y;
  return `${CN[x]}${CN[y]}${p < 10 ? '得' : ''}${cnNumber(p)}`;
}

const ALL_TABLE = [];
for (let a = 1; a <= 9; a++) {
  for (let b = 1; b <= 9; b++) {
    ALL_TABLE.push({ kind: 'mul', a, b, p: a * b, blank: 'p', answer: a * b });
  }
}

function balanced(choices, count) {
  const start = randInt(0, choices.length - 1);
  const arr = [];
  for (let i = 0; i < count; i++) arr.push(choices[(start + i) % choices.length]);
  return shuffle(arr);
}

function generateSheet(count) {
  const base = shuffle(ALL_TABLE).slice(0, count);
  const blanks = balanced(['a', 'b', 'p'], count);
  return base.map((item, i) => {
    const blank = blanks[i];
    const answer = blank === 'a' ? item.a : blank === 'b' ? item.b : item.p;
    return { kind: 'mul', a: item.a, b: item.b, p: item.p, blank, answer };
  });
}

function makeDouble(op) {
  let fallback = null;
  for (let t = 0; t < 200; t++) {
    let a = randInt(MIN_F, MAX_F);
    let b = randInt(MIN_F, MAX_F);
    let c = randInt(MIN_F, MAX_F);
    let d = randInt(MIN_F, MAX_F);
    let p1 = a * b;
    let p2 = c * d;

    if (op === '+') {
      const answer = p1 + p2;
      if (answer > MAX_ANS) continue;
      fallback = { kind: 'double', a, b, c, d, op: '+', p1, p2, answer };
      if (a === c && b === d) continue;
      return fallback;
    }

    if (p1 === p2) continue;
    if (p1 < p2) {
      [a, b, c, d] = [c, d, a, b];
      [p1, p2] = [p2, p1];
    }
    return { kind: 'double', a, b, c, d, op: '-', p1, p2, answer: p1 - p2 };
  }
  return fallback || { kind: 'double', a: 3, b: 5, c: 4, d: 6, op: '+', p1: 15, p2: 24, answer: 39 };
}

function makeSingle(op) {
  const a = randInt(MIN_F, MAX_F);
  const b = randInt(MIN_F, MAX_F);
  const p = a * b;
  const mulLeft = Math.random() < 0.5;

  if (op === '+') {
    const hi = Math.max(1, Math.min(MAX_C, MAX_ANS - p));
    const lo = Math.max(1, Math.min(MIN_C, hi));
    const c = randInt(lo, hi);
    return { kind: mulLeft ? 'mul-op-c' : 'c-op-mul', a, b, c, op: '+', p, answer: p + c };
  }

  if (mulLeft) {
    const hi = Math.max(1, Math.min(MAX_C, p - 1));
    const lo = Math.max(1, Math.min(MIN_C, hi));
    const c = randInt(lo, hi);
    return { kind: 'mul-op-c', a, b, c, op: '-', p, answer: p - c };
  }

  const lo = p + 2;
  const hi = Math.min(MAX_ANS, p + MAX_C);
  if (lo <= hi) {
    const c = randInt(lo, hi);
    return { kind: 'c-op-mul', a, b, c, op: '-', p, answer: c - p };
  }
  const c = randInt(1, Math.max(1, p - 1));
  return { kind: 'mul-op-c', a, b, c, op: '-', p, answer: p - c };
}

function mixedKey(q) {
  if (q.kind === 'double') return `d:${q.a}x${q.b}${q.op}${q.c}x${q.d}`;
  if (q.kind === 'mul-op-c') return `mc:${q.a}x${q.b}${q.op}${q.c}`;
  return `cm:${q.c}${q.op}${q.a}x${q.b}`;
}

function generateMixed(count) {
  const ops = balanced(['+', '-'], count);
  const shapes = balanced(['double', 'single'], count);
  const seen = new Set();
  const qs = [];

  for (let i = 0; i < count; i++) {
    let q = null;
    for (let guard = 0; guard < 200; guard++) {
      q = shapes[i] === 'double' ? makeDouble(ops[i]) : makeSingle(ops[i]);
      const key = mixedKey(q);
      if (!seen.has(key)) {
        seen.add(key);
        break;
      }
    }
    qs.push(q);
  }
  return qs;
}

function mulTerm(a, b) {
  return `<span class="term"><span>${a}</span><span class="op mul-op">×</span><span>${b}</span></span>`;
}

const MODE_TITLES = {
  table: '乘法口诀',
  sheet: '乘法口算单',
  mixed: '混合运算',
};

export default {
  id: 'mul',
  emoji: '🧮',
  title: '乘法计算',
  desc: '乘法口诀、口算单与混合运算',
  intro: '选「乘法口诀」随机练九九乘法，选「乘法口算单」在等号左右任意位置填空（如 5×□=20），或选「混合运算」练习 100 以内加减乘混合。',
  colors: ['#FF8A5B', '#FF5E8A'],
  options: [
    {
      key: 'mode',
      label: '题目类型',
      choices: [
        { value: 'table', label: '乘法口诀', hint: '九九乘法随机' },
        { value: 'sheet', label: '乘法口算单', hint: '如 5×□ = 20' },
        { value: 'mixed', label: '混合运算', hint: '100以内加减乘' },
      ],
    },
    {
      key: 'count',
      label: '题目数量',
      choices: [
        { value: 10, label: '10 道' },
        { value: 20, label: '20 道' },
        { value: 30, label: '30 道' },
      ],
    },
  ],
  defaults: { mode: 'table', count: 10 },
  playTitle: (s) => MODE_TITLES[s.mode] || MODE_TITLES.table,
  card: (s) => {
    if (s.mode === 'mixed') return { minW: 260, h: 68, maxCols: 2, emW: 10.6, fsRatio: 0.36, maxFs: 36 };
    if (s.mode === 'sheet') return { minW: 160, h: 64, emW: 6.6, fsRatio: 0.42, maxFs: 44 };
    return { minW: 150, h: 64, emW: 6, fsRatio: 0.42, maxFs: 46 };
  },
  pace: (s) => {
    if (s.mode === 'mixed') return { fast: 15, slow: 30 };
    if (s.mode === 'sheet') return { fast: 8, slow: 16 };
    return { fast: 6, slow: 12 };
  },
  maxLen: (s) => (s.mode === 'mixed' ? 3 : 2),
  generate({ mode, count }) {
    if (mode === 'mixed') return generateMixed(count);
    if (mode === 'sheet') return generateSheet(count);
    return shuffle(ALL_TABLE).slice(0, count);
  },
  cardHTML(q) {
    if (q.kind === 'mul') {
      const aSlot = q.blank === 'a' ? '<span class="ans" data-ans></span>' : `<span>${q.a}</span>`;
      const bSlot = q.blank === 'b' ? '<span class="ans" data-ans></span>' : `<span>${q.b}</span>`;
      const pSlot = q.blank === 'p' ? '<span class="ans" data-ans></span>' : `<span>${q.p}</span>`;
      return `<div class="eq">${aSlot}<span class="op">×</span>${bSlot}<span class="op">=</span>${pSlot}</div>`;
    }
    const sym = q.op === '+' ? '+' : '−';
    if (q.kind === 'double') {
      return `<div class="eq">${mulTerm(q.a, q.b)}<span class="op">${sym}</span>${mulTerm(q.c, q.d)}<span class="op">=</span><span class="ans" data-ans></span></div>`;
    }
    if (q.kind === 'mul-op-c') {
      return `<div class="eq">${mulTerm(q.a, q.b)}<span class="op">${sym}</span><span>${q.c}</span><span class="op">=</span><span class="ans" data-ans></span></div>`;
    }
    return `<div class="eq"><span>${q.c}</span><span class="op">${sym}</span>${mulTerm(q.a, q.b)}<span class="op">=</span><span class="ans" data-ans></span></div>`;
  },
  explain(q) {
    if (q.kind === 'mul') return koujue(q.a, q.b);
    const sym = q.op === '+' ? '+' : '−';
    if (q.kind === 'double') return `${q.p1} ${sym} ${q.p2} = ${q.answer}`;
    if (q.kind === 'mul-op-c') return `${q.p} ${sym} ${q.c} = ${q.answer}`;
    return `${q.c} ${sym} ${q.p} = ${q.answer}`;
  },
};
