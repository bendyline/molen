import { Group, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { modelSignalDisplacement } from '../../client/dist/instruments.mjs';
import { avionicsSize, avionicsStack, avionicsUnit } from '../scripts/aircraft/avionics-units.mjs';
import { crewSeat } from '../scripts/aircraft/cockpit-seats.mjs';
import { controlToken } from '../scripts/aircraft/console-panels.mjs';
import { dialArt } from '../scripts/aircraft/gauge-faces.mjs';
import { declareDisplays, glassScreen } from '../scripts/aircraft/glass-screens.mjs';
import { instrumentGeometry } from '../scripts/aircraft/instrument-geometry.mjs';
import { detailKit } from '../scripts/aircraft/mesh-kit.mjs';

const triangles = (root) => {
  let count = 0;
  root.traverse((node) => {
    if (node.isMesh)
      count += (node.geometry.index ?? node.geometry.getAttribute('position')).count / 3;
  });
  return count;
};

describe('round gauges', () => {
  const SCALE = [
    [0, -2.4],
    [100, 2.4],
  ];
  it('turns an unsimulated reading by a signal that is simulated', () => {
    const { dial, bindings } = instrumentGeometry(new Group(), 'test');
    dial('oil', [0, 0, 0], 0.03, 'propNormalized', SCALE, [0, 25, 50, 75, 100], 'OIL PSI', {
      reads: [
        [0, 0],
        [0.25, 60],
        [1, 75],
      ],
    });
    const needle = bindings.find((b) => b.node === 'test-oil');
    // At rest on the zero, at idle on 60 of the printed scale, at full speed on 75.
    expect(modelSignalDisplacement(needle, 0)).toBeCloseTo(-2.4, 6);
    expect(modelSignalDisplacement(needle, 0.25)).toBeCloseTo(-2.4 + 0.6 * 4.8, 6);
    expect(modelSignalDisplacement(needle, 1)).toBeCloseTo(-2.4 + 0.75 * 4.8, 6);
  });

  it('leaves out a numeral that would print over another at the ends of a full circle', () => {
    const numerals = (last) =>
      dialArt({
        angle: (value) => (value / last) * Math.PI * 2,
        major: [0, 40, 80, 120, 160, 200, 240].filter((value) => value <= last),
      }).split('<path transform').length;
    // 240 of 240 falls on the zero; of 280 it has its own place.
    expect(numerals(240)).toBe(numerals(280) - 1);
  });
});

describe('screens', () => {
  it('declares each screen in the model frame, however its panel is tilted and placed', () => {
    const model = new Group(),
      panel = new Group();
    panel.position.set(0.3, 1.1, 1.4);
    panel.rotation.x = 0.3;
    model.add(panel);
    glassScreen(panel, 'pfd', { at: [0.1, 0, 0], size: [0.2, 0.15], page: 'pfd', style: 'garmin' });
    const spec = { visual: {} };
    declareDisplays(model, spec);
    const [display] = spec.visual.displays;
    expect(display).toMatchObject({ page: 'pfd', style: 'garmin', size: [0.2, 0.15] });
    expect(display.center[0]).toBeCloseTo(0.4, 4);
    const out = new Vector3(...display.normal),
      up = new Vector3(...display.up);
    expect(out.dot(up)).toBeCloseTo(0, 4);
    expect(out.z).toBeCloseTo(-Math.cos(0.3), 3);
    // Declared once: the tags do not travel into the model.
    expect(declareDisplays(model, { visual: {} })).toEqual([]);
  });

  it('stacks avionics units under one another without overlap', () => {
    const cabin = new Group();
    const height = avionicsStack(cabin, 'radio', ['audio', 'gns430', ['transponder', {}]], {
      at: [0, 1, 0],
    });
    const sizes = ['audio', 'gns430', 'transponder'].map((kind) => avionicsSize(kind)[1]);
    expect(height).toBeGreaterThanOrEqual(sizes.reduce((a, b) => a + b));
    expect(height).toBeLessThan(sizes.reduce((a, b) => a + b) + 0.02);
    expect(() => avionicsUnit(cabin, 'x', 'no-such-box', { at: [0, 0, 0] })).toThrow();
  });
});

describe('console panels', () => {
  it('reads a colour after a slash as a tone and any other slash as part of the label', () => {
    expect(controlToken('k:MODE')).toEqual({ kind: 'k', label: 'MODE', colour: undefined });
    expect(controlToken('b:A/G')).toEqual({ kind: 'b', label: 'A/G', colour: undefined });
    expect(controlToken('b:A/G/red')).toMatchObject({ label: 'A/G', colour: '#b3342a' });
    expect(controlToken('g/#8f2d25')).toMatchObject({ kind: 'g', label: '', colour: '#8f2d25' });
  });
});

describe('crew seats', () => {
  it.each([
    'airline',
    'light',
    'bench',
    'bucket',
    'armoured',
    'vintage',
    'aces',
    'martin',
    'zvezda',
  ])('builds the %s seat within its budget and under the head of its occupant', (style) => {
    const root = new Group(),
      d = detailKit(root, 'seat');
    crewSeat(d, style, { at: [0, 0, 0], floor: 0.35 });
    d.finish();
    expect(triangles(root)).toBeGreaterThan(400);
    expect(triangles(root)).toBeLessThan(2600);
    // Nothing of the seat stands where the occupant's eyes are, 0.78 m above the seat point.
    const eye = new Vector3(0, 0.78, 0.05),
      p = new Vector3();
    let nearest = Infinity;
    root.traverse((node) => {
      if (!node.isMesh) return;
      const position = node.geometry.getAttribute('position');
      for (let i = 0; i < position.count; i++)
        nearest = Math.min(nearest, p.fromBufferAttribute(position, i).distanceTo(eye));
    });
    expect(nearest).toBeGreaterThan(0.08);
  });
});
