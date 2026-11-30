import { describe, expect, it } from 'vitest';
import {
  deriveRig,
  figureHusk,
  generateFigureBody,
  resolveFigureDescriptor,
  socketBindPosition,
} from '../src/kernel';

const PRESETS = ['human.adult', 'human.elder', 'human.child'] as const;

describe('figure husks', () => {
  it('keeps the body above the hip, as a small rigid mesh', () => {
    for (const preset of PRESETS) {
      const descriptor = resolveFigureDescriptor({ preset, seed: `husk-${preset}` });
      const body = generateFigureBody(descriptor, 2).buffers;
      const { buffers } = figureHusk(descriptor);
      expect(buffers.joints).toBeUndefined();
      expect(buffers.weights).toBeUndefined();
      expect(buffers.triangleCount).toBeGreaterThan(150);
      expect(buffers.triangleCount).toBeLessThan(body.triangleCount * 0.75);
      expect(buffers.indices.length).toBe(buffers.triangleCount * 3);
      expect(buffers.positions.length).toBe(buffers.vertexCount * 3);
      expect(buffers.colors.length).toBe(buffers.vertexCount * 3);
      for (const index of buffers.indices) expect(index).toBeLessThan(buffers.vertexCount);
      const indexed = buffers.groups.reduce((sum, group) => sum + group.count, 0);
      expect(indexed).toBe(buffers.indices.length);
    }
  });

  it('puts the eye at the origin, with the head just above it and no legs below the seat', () => {
    for (const preset of PRESETS) {
      const descriptor = resolveFigureDescriptor({ preset, seed: `husk-${preset}` });
      const rig = deriveRig(descriptor);
      const eye = socketBindPosition(rig, 'eye') as [number, number, number];
      const { bounds, drop } = figureHusk(descriptor, {}, rig);
      // The crown of the head, a hat included: under any car roof above its seat's eye point.
      expect(bounds.max[1]).toBeGreaterThan(0.02 - drop);
      expect(bounds.max[1]).toBeLessThan(0.3);
      // Cut at the hip: nothing hangs below the cushion.
      const hipBelowEye = eye[1] - rig.hipHeight;
      expect(bounds.min[1]).toBeGreaterThanOrEqual(-hipBelowEye - drop - 1e-4);
      // Arms at rest hang close: the shoulders fit between a seat's bolster and its door.
      expect(bounds.max[0]).toBeLessThan(0.4);
      expect(bounds.min[0]).toBeGreaterThan(-0.4);
    }
  });

  it('seats a short figure lower, never higher, than the seat names', () => {
    const child = figureHusk(resolveFigureDescriptor({ preset: 'human.child', seed: 'husk' }));
    expect(child.drop).toBeGreaterThan(0.02);
    const adult = resolveFigureDescriptor({ preset: 'human.adult', seed: 'husk' });
    expect(figureHusk(adult, { sittingEye: 0 }).drop).toBe(0);
    const lowered = figureHusk(adult, { sittingEye: 2 });
    expect(lowered.drop).toBeGreaterThan(1);
    expect(lowered.bounds.max[1]).toBeLessThan(0);
  });

  it('is deterministic, and rounder from the medium body', () => {
    const descriptor = resolveFigureDescriptor({ preset: 'human.adult', seed: 'husk' });
    const a = figureHusk(descriptor);
    const b = figureHusk(descriptor);
    expect(a.buffers.positions).toEqual(b.buffers.positions);
    expect(a.buffers.indices).toEqual(b.buffers.indices);
    expect(a.buffers.colors).toEqual(b.buffers.colors);
    const medium = figureHusk(descriptor, { tier: 1 });
    expect(medium.buffers.joints).toBeUndefined();
    expect(medium.buffers.triangleCount).toBeGreaterThan(a.buffers.triangleCount);
  });
});
