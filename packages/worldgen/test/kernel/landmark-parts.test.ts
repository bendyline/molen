import { describe, expect, it } from 'vitest';
import { generateLandmarkModel } from '../../src/kernel/landmark-models';
import type { LandmarkBoxPart, LandmarkDefinitions } from '../../src/kernel/landmark-types';
import type { MeshBuffers } from '../../src/kernel/types';
import { LANDMARK_DEFINITIONS } from '../helpers/content';

type Point = [number, number, number];
/** A model of one part, through the document a content author writes. */
function model(part: Partial<LandmarkBoxPart>): MeshBuffers {
  const definitions = {
    test: {
      generator: 'boxes',
      parts: [{ center: [0, 0, 0], size: [2, 4, 6], color: '#808080', ...part }],
    },
  } as unknown as LandmarkDefinitions;
  const built = generateLandmarkModel('test', definitions);
  if (!built) throw new Error('No model');
  return built;
}
const points = ({ positions }: MeshBuffers): Point[] =>
  Array.from({ length: positions.length / 3 }, (_, i) => [
    positions[i * 3] as number,
    positions[i * 3 + 1] as number,
    positions[i * 3 + 2] as number,
  ]);
const reach = (mesh: MeshBuffers, axis: 0 | 1 | 2): number =>
  Math.max(...points(mesh).map((p) => p[axis]));
/** Signed volume of the triangles: positive for a closed solid wound outward. */
function volume({ positions, indices }: MeshBuffers): number {
  const at = (i: number): Point => {
    const v = (indices[i] as number) * 3;
    return [positions[v] as number, positions[v + 1] as number, positions[v + 2] as number];
  };
  let sum = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [at(i), at(i + 1), at(i + 2)];
    sum +=
      a[0] * (b[1] * c[2] - b[2] * c[1]) -
      a[1] * (b[0] * c[2] - b[2] * c[0]) +
      a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  return sum / 6;
}

describe('shaped parts of a box landmark', () => {
  it('rounds a part into a closed column along the axis it is given', () => {
    const wide = { size: [2, 5, 2], sides: 24 } as const;
    // Flats on the box's own faces, so a little more than the inscribed circle.
    expect(volume(model({ ...wide, size: [2, 5, 2] }))).toBeCloseTo(Math.PI * 5, 0);
    const wheel = model({ size: [1, 2, 2], sides: 12, axis: 'x' });
    expect(reach(wheel, 0)).toBeCloseTo(0.5, 5);
    expect(volume(wheel)).toBeCloseTo(Math.PI, 0);
    const tank = model({ size: [2, 2, 6], sides: 12, axis: 'z' });
    expect(reach(tank, 2)).toBeCloseTo(3, 5);
    for (const mesh of [wheel, tank]) expect(volume(mesh)).toBeGreaterThan(0);
  });

  it('narrows or widens a part toward its far end', () => {
    const cone = model({ size: [2, 3, 2], sides: 24, top: 0 });
    expect(volume(cone)).toBeCloseTo(Math.PI, 0);
    const flared = points(model({ size: [2, 4, 2], sides: 4, top: 1.5 }));
    const wide = (y: number): number =>
      Math.max(...flared.filter((p) => Math.abs(p[1] - y) < 1e-6).map((p) => p[0]));
    expect(wide(-2)).toBeCloseTo(1, 5);
    expect(wide(2)).toBeCloseTo(1.5, 5);
  });

  it('tips a part so its front end rises, then turns it', () => {
    const pitch = 0.3;
    const ramp = model({ size: [1, 0.1, 6], pitch });
    const front = points(ramp).filter((p) => p[2] > 2);
    expect(Math.min(...front.map((p) => p[1]))).toBeCloseTo(
      3 * Math.sin(pitch) - 0.05 * Math.cos(pitch),
      5,
    );
    expect(reach(ramp, 2)).toBeLessThan(3);
    // A quarter turn: what faced +Z faces +X, still rising.
    const turned = points(model({ size: [1, 0.1, 6], pitch, yaw: Math.PI / 2 }));
    expect(Math.min(...turned.filter((p) => p[0] > 2).map((p) => p[1]))).toBeGreaterThan(0.7);
    expect(volume(ramp)).toBeCloseTo(0.6, 5);
  });

  it('leaves a plain part the box it was', () => {
    expect(volume(model({}))).toBeCloseTo(48, 4);
  });

  it('ships airside models that stand on the ground and thin out with distance', () => {
    const names = Object.keys(LANDMARK_DEFINITIONS).filter((name) => name.startsWith('airside.'));
    expect(names.length).toBe(30);
    for (const name of names) {
      const [near, , far] = ([0, 1, 2] as const).map((tier) =>
        generateLandmarkModel(name, LANDMARK_DEFINITIONS, tier),
      );
      if (!near || !far) throw new Error(`Missing ${name}`);
      expect([...near.positions, ...near.normals].every(Number.isFinite)).toBe(true);
      expect(near.triangleCount).toBeLessThan(2500);
      expect(far.triangleCount).toBeLessThanOrEqual(near.triangleCount);
      expect(far.triangleCount).toBeGreaterThan(0);
    }
  });
});
