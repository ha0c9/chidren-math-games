import { randInt, shuffle } from '../util.js';

const LEVELS = {
  easy: { minF: 2, maxF: 5, maxAns: 50, minC: 2, maxC: 20 },
  std: { minF: 2, maxF: 9, maxAns: 100, minC: 2, maxC: 35 },
  hard: { minF: 3, maxF: 9, maxAns: 200, minC: 11, maxC: 59 },
};

function balanced(choices, count) {
  const start = randInt(0, choices.length - 1);
  const arr = [];
  for (let i = 0; i < count; i++) arr.push(choices[(start + i) % choices.length]);
  return shuffle(arr);
}

function makeDouble(op, cfg) {
  let fallback = null;
  for (let t = 0; t < 200; t++) {
    let a = randInt(cfg.minF, cfg.maxF);
    let b = randInt(cfg.minF, cfg.maxF);
    let c = randInt(cfg.minF, cfg.maxF);
    let d = randInt(cfg.minF, cfg.maxF);
    let p1 = a * b;
    let p2 = c * d;

    if (op === '+') {
      const answer = p1 + p2;
      if (answer > cfg.maxAns) continue;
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
  return fallback || { kind: 'double', a: 3, b: 5, c: 2, d: 4, op: '+', p1: 15, p2: 8, answer: 23 };
}

function makeSingle(op, cfg) {
  const a = randInt(cfg.minF, cfg.maxF);
  const b = randInt(cfg.minF, cfg.maxF);
  const p = a * b;
  const mulLeft = Math.random() < 0.5;

  if (op === '+') {
    const hi = Math.max(1, Math.min(cfg.maxC, cfg.maxAns - p));
    const lo = Math.max(1, Math.min(cfg.minC, hi));
    const c = randInt(lo, hi);
    return { kind: mulLeft ? 'mul-op-c' : 'c-op-mul', a, b, c, op: '+', p, answer: p + c };
  }

  if (mulLeft) {
    const hi = Math.max(1, Math.min(cfg.maxC, p - 1));
    const lo = Math.max(1, Math.min(cfg.minC, hi));
    const c = randInt(lo, hi);
    return { kind: 'mul-op-c', a, b, c, op: '-', p, answer: p - c };
  }

  const minDiff = cfg.minF >= 3 ? 5 : 2;
  const lo = p + minDiff;
  const hi = Math.min(cfg.maxAns, p + cfg.maxC);
  if (lo <= hi) {
    const c = randInt(lo, hi);
    return { kind: 'c-op-mul', a, b, c, op: '-', p, answer: c - p };
  }
  const c = randInt(1, Math.max(1, p - 1));
  return { kind: 'mul-op-c', a, b, c, op: '-', p, answer: p - c };
}

function questionKey(q) {
  if (q.kind === 'double') return `d:${q.a}x${q.b}${q.op}${q.c}x${q.d}`;
  if (q.kind === 'mul-op-c') return `mc:${q.a}x${q.b}${q.op}${q.c}`;
  return `cm:${q.c}${q.op}${q.a}x${q.b}`;
}

function mulTerm(a, b) {
  return `<span class="term"><span>${a}</span><span class="op mul-op">×</span><span>${b}</span></span>`;
}

export default {
  id: 'mixed',
  emoji: '🧩',
  title: '混合运算',
  desc: '如 3×5+4×6，先乘后加减',
  intro: '先算乘法，再算加减！比如 3×5 + 4×6，先算 15 和 24，再算 15 + 24 = 39。用数字圆盘填答案，全部填好后点「提交」。',
  colors: ['#8E54FF', '#E04FB5'],
  options: [
    {
      key: 'mode',
      label: '题目类型',
      choices: [
        { value: 'double', label: '双乘加减', hint: '3×5+4×6' },
        { value: 'single', label: '乘加乘减', hint: '3×5+8' },
        { value: 'all', label: '全部混合', hint: '两种都有' },
      ],
    },
    {
      key: 'op',
      label: '加减符号',
      choices: [
        { value: 'add', label: '加法 ➕' },
        { value: 'sub', label: '减法 ➖' },
        { value: 'mix', label: '加减混合' },
      ],
    },
    {
      key: 'level',
      label: '难度范围',
      choices: [
        { value: 'easy', label: '5 以内', hint: '得数≤50' },
        { value: 'std', label: '9 以内', hint: '得数≤100' },
        { value: 'hard', label: '挑战', hint: '不限得数' },
      ],
    },
    {
      key: 'count',
      label: '题目数量',
      choices: [
        { value: 6, label: '6 道' },
        { value: 10, label: '10 道' },
        { value: 15, label: '15 道' },
      ],
    },
  ],
  defaults: { mode: 'double', op: 'mix', level: 'std', count: 10 },
  playTitle(s) {
    const lvl = { easy: '5以内', std: '9以内', hard: '挑战' }[s.level];
    return `混合运算·${lvl}`;
  },
  card: { minW: 260, h: 68, maxCols: 2, emW: 10.6, fsRatio: 0.36, maxFs: 36 },
  pace: { fast: 15, slow: 30 },
  maxLen: 3,
  generate({ mode, op, level, count }) {
    const cfg = LEVELS[level] || LEVELS.std;
    const ops = op === 'mix' ? balanced(['+', '-'], count) : Array(count).fill(op === 'add' ? '+' : '-');
    const modes = mode === 'all' ? balanced(['double', 'single'], count) : Array(count).fill(mode);
    const seen = new Set();
    const qs = [];

    for (let i = 0; i < count; i++) {
      let q = null;
      for (let guard = 0; guard < 200; guard++) {
        q = modes[i] === 'double' ? makeDouble(ops[i], cfg) : makeSingle(ops[i], cfg);
        const key = questionKey(q);
        if (!seen.has(key)) {
          seen.add(key);
          break;
        }
      }
      qs.push(q);
    }
    return qs;
  },
  cardHTML(q) {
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
    const sym = q.op === '+' ? '+' : '−';
    if (q.kind === 'double') return `${q.p1} ${sym} ${q.p2} = ${q.answer}`;
    if (q.kind === 'mul-op-c') return `${q.p} ${sym} ${q.c} = ${q.answer}`;
    return `${q.c} ${sym} ${q.p} = ${q.answer}`;
  },
};
