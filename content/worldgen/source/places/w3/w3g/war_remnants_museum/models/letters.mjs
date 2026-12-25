/**
 * Bold block capitals for signs, with the marks of Vietnamese. letters() lays a line of text between two
 * places and hands every stroke of every letter to `stroke(points)`, a convex polygon counterclockwise in
 * (u, y); with `plain` one rectangle per word. A letter is drawn in a cell five wide and seven high.
 */
const [S, T] = [1.45, 1.05]; // widths of an upright and of a level stroke
const box = (a, b, y, Y) => [[a, y], [b, y], [b, Y], [a, Y]],
  stem = (x, y = 0, Y = 7) => box(x, x + S, y, Y),
  level = (y, a = S, b = 5 - S) => box(a, b, y, y + T),
  slope = (x, y, X, Y, w = S) => [[x, y], [x + w, y], [X + w, Y], [X, Y]];
const R = 5 - S,
  M = (7 - T) / 2,
  topLeft = [[0, 7 - T], [S, 7 - T], [S, 7], [0.85, 7]],
  topRight = [[R, 7 - T], [5, 7 - T], [4.15, 7], [R, 7]],
  footLeft = [[0.85, 0], [S, 0], [S, T], [0, T]],
  footRight = [[R, 0], [4.15, 0], [5, T], [R, T]];
const round = [topLeft, topRight, footLeft, footRight, level(0), level(7 - T)];
const bowl = [stem(0), level(7 - T), topRight, stem(R, M + T, 7 - T), level(M), [[R, M], [4.3, M], [5, M + T], [R, M + T]]];
const GLYPHS = {
  A: [slope(0, 0, 1.75, 7, 1.5), slope(3.5, 0, 1.75, 7, 1.5), level(1.5, 1.2, 3.8)],
  B: [stem(0), level(7 - T), level(M, S, R + 0.4), level(0), topRight, footRight, stem(R, T, M), stem(R, M + T, 7 - T), [[R, M], [4.4, M + T / 2], [R, M + T]], [[4.4, M + T / 2], [R, M], [5, M]], [[4.4, M + T / 2], [5, M + T], [R, M + T]]],
  C: [...round, stem(0, T, 7 - T), stem(R, T, 2.4), stem(R, 4.6, 7 - T)],
  D: [stem(0), level(7 - T), level(0), topRight, footRight, stem(R, T, 7 - T)],
  E: [stem(0), level(7 - T, S, 4.8), level(M, S, 4.2), level(0, S, 4.8)],
  F: [stem(0), level(7 - T, S, 4.8), level(M, S, 4.2)],
  G: [...round, stem(0, T, 7 - T), stem(R, T, 3.5), stem(R, 4.6, 7 - T), level(3.5 - T, 2.6, R)],
  H: [stem(0), stem(R), level(M)],
  I: [stem((5 - S) / 2), level(7 - 0.75, 1, 4), box(1, 4, 0, 0.75)],
  K: [stem(0), slope(S - 0.3, 2.6, R, 7), slope(R, 0, 1.6, 4)],
  L: [stem(0), level(0, S, 4.8)],
  M: [stem(0, 0, 7), stem(R, 0, 7), slope(1.9, 2.2, 0.6, 7, 1.2), slope(1.9, 2.2, 3.2, 7, 1.2)],
  N: [stem(0), stem(R), slope(R - 0.3, 0, 0.3, 7)],
  O: [...round, stem(0, T, 7 - T), stem(R, T, 7 - T)],
  P: bowl,
  R: [...bowl, slope(R, 0, 2.1, M)],
  S: [...round, stem(0, T, 2.2), stem(0, M + T / 2, 7 - T), stem(R, T, M + T / 2), stem(R, 4.8, 7 - T), level(M)],
  T: [stem((5 - S) / 2), level(7 - T, 0, 5)],
  U: [stem(0, T), stem(R, T), level(0), footLeft, footRight],
  V: [slope(1.75, 0, 0, 7, 1.5), slope(1.75, 0, 3.5, 7, 1.5)],
  W: [slope(0.7, 0, 0, 7, 1.2), slope(0.7, 0, 1.9, 5.6, 1.2), slope(3.1, 0, 1.9, 5.6, 1.2), slope(3.1, 0, 3.8, 7, 1.2)],
  Y: [stem((5 - S) / 2, 0, 3), slope((5 - S) / 2, 3, 0, 7), slope((5 - S) / 2, 3, 3.55, 7)],
};
// Marks over the letter's top (7) or under its foot (0).
const ACUTE = [slope(2, 7.6, 3, 9.2, 0.9)],
  GRAVE = [slope(2.1, 7.6, 1.1, 9.2, 0.9)],
  HOOK = [box(1.7, 3.3, 8.6, 9.3), box(2.5, 3.3, 7.7, 8.6)],
  TILDE = [slope(0.9, 7.8, 1.7, 8.8, 0.9), slope(2.4, 7.8, 1.7, 8.8, 0.9), slope(2.4, 7.8, 3.3, 8.8, 0.9)],
  ROOF = [slope(0.9, 7.5, 1.9, 8.6, 0.9), slope(3.2, 7.5, 2.2, 8.6, 0.9)],
  HORN = [box(5, 5.8, 6, 7.4)],
  DOT = [box(2, 3, -1.7, -0.7)];
const up = (list, k, x = 0) => list.map((p) => p.map(([a, y]) => [a + x, y + k]));
const MARKED = {
  Ả: ['A', HOOK], À: ['A', GRAVE], Á: ['A', ACUTE], Ứ: ['U', HORN, ACUTE], Ữ: ['U', HORN, TILDE], Í: ['I', ACUTE], Ì: ['I', GRAVE], Ị: ['I', DOT],
  Ế: ['E', ROOF, up(ACUTE, 0.9, 1)], Ể: ['E', ROOF, up(HOOK, 1.1, 1)], Ò: ['O', GRAVE], Ợ: ['O', HORN, DOT], Đ: ['D', [box(-0.8, 2.2, 3, 4)]],
};
const turned = (p) => (p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0) < 0 ? [...p].reverse() : p);

export function letters(stroke, text, u0, u1, y0, y1, plain = false) {
  // Letters are five cells wide with a little over one between them; a space takes three.
  const list = [...text],
    width = list.reduce((s, c) => s + (c === ' ' ? 3 : 6), -1),
    [w, h] = [(u1 - u0) / width, (y1 - y0) / 7],
    put = (u, p) => stroke(turned(p.map(([x, y]) => [u0 + (u + x) * w, y0 + y * h])));
  let u = 0,
    word = 0;
  for (const c of [...list, ' ']) {
    if (c === ' ') {
      if (plain) put(0, box(word, u - 1, 0, 7));
      u += 3;
      word = u;
      continue;
    }
    if (!plain) {
      const [base, ...marks] = MARKED[c] ?? [c];
      for (const p of [...GLYPHS[base], ...marks.flat()]) put(u, p);
    }
    u += 6;
  }
}
