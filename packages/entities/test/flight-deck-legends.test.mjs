import { describe, expect, it } from 'vitest';
import { fitLegend, textGeometry, textWidth } from '../scripts/aircraft/flight-deck-kit.mjs';

// The A320's glareshield push-lights: 44 x 26 mm lenses, legends at 30% of the lens height inside
// 84% of its width and 80% of its height, as the kit's lamp() lays them out.
const lens = (w, h, text) => fitLegend(text, w * 0.84, h * 0.8, h * 0.3);
const fits = (w, h, { lines, height }) => {
  for (const line of lines) expect(textWidth(line, height)).toBeLessThanOrEqual(w * 0.84 + 1e-9);
  expect(height * (lines.length * 1.4 - 0.4)).toBeLessThanOrEqual(h * 0.8 + 1e-9);
};

describe('flight-deck legends', () => {
  it('measures what textGeometry draws', () => {
    const g = textGeometry('MASTER', 0.01);
    g.computeBoundingBox();
    const { min, max } = g.boundingBox;
    // The last column's run stops 0.15 px short of the advance.
    expect(max.x - min.x).toBeCloseTo(textWidth('MASTER', 0.01) - 0.0003, 6);
  });

  it('stacks MASTER over WARN at full size rather than squeezing one line', () => {
    const fit = lens(0.044, 0.026, 'MASTER WARN');
    expect(fit.lines).toEqual(['MASTER', 'WARN']);
    expect(fit.height).toBeCloseTo(0.026 * 0.3, 9);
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
