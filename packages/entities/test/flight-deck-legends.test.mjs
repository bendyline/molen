import { describe, expect, it } from 'vitest';
import { fitLegend } from '../scripts/aircraft/control-plates.mjs';
import { artText, artTextWidth } from '../scripts/aircraft/gauge-atlas.mjs';

// Glareshield push-lights such as the A320's MASTER WARN: legends at 30% of the lens height inside
// 86% of its width and 78% of its height, as control-plates' lamp() lays them out.
const lens = (w, h, text) => fitLegend(text, w * 0.86, h * 0.78, h * 0.3);
const fits = (w, h, { lines, height }) => {
  for (const line of lines) expect(artTextWidth(line, height)).toBeLessThanOrEqual(w * 0.86 + 1e-9);
  expect(height * (lines.length * 1.4 - 0.4)).toBeLessThanOrEqual(h * 0.78 + 1e-9);
};

describe('flight-deck legends', () => {
  it('measures what artText prints', () => {
    const print = artText('MASTER', 0, 0, 10),
      scale = Number(/scale\(([\d.]+)\)/.exec(print)[1]),
      // The outline is all coordinate pairs: x first.
      xs = / d="([^"]+)"/
        .exec(print)[1]
        .match(/-?\d*\.?\d+/g)
        .map(Number)
        .filter((_, i) => i % 2 === 0),
      drawn = (Math.max(...xs) - Math.min(...xs)) * scale,
      width = artTextWidth('MASTER', 10);
    // The advance holds the letters and the slight space beside the first and last.
    expect(drawn).toBeLessThanOrEqual(width);
    expect(drawn).toBeGreaterThan(width * 0.93);
  });

  it('stacks MASTER over WARN rather than squeezing one line', () => {
    const fit = lens(0.044, 0.026, 'MASTER WARN'),
      widest = (text) => (0.044 * 0.86) / artTextWidth(text, 1);
    expect(fit.lines).toEqual(['MASTER', 'WARN']);
    // As large as the longer word allows, and well over what one line would have left.
    expect(fit.height).toBeCloseTo(Math.min(0.026 * 0.3, widest('MASTER')), 9);
    expect(fit.height).toBeGreaterThan(widest('MASTER WARN') * 1.5);
    fits(0.044, 0.026, fit);
  });

  it('keeps a legend that fits on one line as it was', () => {
    for (const text of ['CHR', 'WARN', 'FIRE'])
      expect(lens(0.04, 0.024, text)).toEqual({ lines: [text], height: 0.024 * 0.3 });
  });

  it('shrinks a single word that is wider than its lens', () => {
    const fit = lens(0.042, 0.024, 'CAUTION');
    expect(fit.lines).toEqual(['CAUTION']);
    expect(fit.height).toBeLessThan(0.024 * 0.3);
    fits(0.042, 0.024, fit);
  });

  it('breaks where the longer line is shortest, and follows an explicit break', () => {
    expect(lens(0.05, 0.03, 'MASTER CAUTION LIGHT').lines).toEqual(['MASTER', 'CAUTION LIGHT']);
    expect(lens(0.05, 0.03, 'NO\nSMOKING').lines).toEqual(['NO', 'SMOKING']);
  });
});
