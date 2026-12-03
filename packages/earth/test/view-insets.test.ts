import { describe, expect, it } from 'vitest';
import { ViewInsetsTransition, viewInsetShift } from '../src/client/view-insets';

describe('view insets', () => {
  it('shifts the centre to the middle of the uncovered part', () => {
    expect(viewInsetShift(undefined, 400, 900)).toEqual([0, 0]);
    // A console 270 px tall along the bottom of a portrait phone, a toolbar 70 px along the top.
    expect(viewInsetShift({ top: 70, bottom: 270 }, 440, 956)).toEqual([0, -100]);
    expect(viewInsetShift({ left: 100, right: 20 }, 800, 600)).toEqual([40, 0]);
    // Negative and non-finite edges count as uncovered.
    expect(viewInsetShift({ top: -50, bottom: Number.NaN }, 400, 900)).toEqual([0, 0]);
  });

  it('keeps the centre on the canvas when insets meet or cross', () => {
    const [, y] = viewInsetShift({ top: 0, bottom: 2000 }, 400, 900);
    // Scaled to leave a pixel: the centre half a pixel inside the top edge.
    expect(y).toBeCloseTo(-449.5, 6);
  });

  it('eases from the insets on screen to the new ones', () => {
    const insets = new ViewInsetsTransition();
    insets.set({ bottom: 200 }, 1000, { transitionMs: 200 });
    expect(insets.at(1000).bottom).toBe(0);
    expect(insets.at(1100).bottom).toBeCloseTo(100, 6);
    expect(insets.at(1200).bottom).toBe(200);
    expect(insets.target).toEqual({ top: 0, right: 0, bottom: 200, left: 0 });
    // A new target mid-way starts from where the old transition stood.
    insets.set({ bottom: 400 }, 1300, { transitionMs: 200 });
    insets.set({ bottom: 0 }, 1400, { transitionMs: 200 });
    expect(insets.at(1400).bottom).toBeCloseTo(300, 6);
    // Setting the same insets again leaves the transition running; a jump ends it.
    insets.set({ bottom: 0 }, 1450, { transitionMs: 200 });
    expect(insets.at(1500).bottom).toBeCloseTo(150, 6);
    insets.set({ bottom: 0 }, 1500, { transitionMs: 0 });
    expect(insets.at(1500).bottom).toBe(0);
  });
});
