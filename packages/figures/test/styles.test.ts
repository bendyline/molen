import { getComponent, validateByKind } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { faceMorphDeltas } from '../src/client/face-morphs';
import { createFigureDesignerModel } from '../src/designer';
import {
  descriptorKey,
  FIGURE_STYLES,
  type FigureDescriptor,
  generateFigureBody,
  resolveFigureDescriptor,
} from '../src/kernel';
import { figureFromLook, normalizeFigureLook, randomFigureLook } from '../src/look';
import { firstHit } from './helpers/raycast';

const human: FigureDescriptor = { preset: 'human.adult' };
const stylized: FigureDescriptor = { ...human, style: 'stylized1' };

describe('human rendering styles', () => {
  it('accepts only known styles in scenes, descriptors and saved looks', () => {
    const look = randomFigureLook('style');
    for (const style of [...FIGURE_STYLES, 'typo']) {
      const valid = style !== 'typo';
      expect(getComponent('figure')?.zod.safeParse({ ...human, style }).success).toBe(valid);
      expect(validateByKind('figure', { format: 'molen/figure@1', ...human, style }).ok).toBe(
        valid,
      );
      expect(validateByKind('figure-look', { ...look, style }).ok).toBe(valid);
    }
    const repaired = normalizeFigureLook({ ...look, style: 'typo' });
    expect(repaired.look).toEqual(look);
    expect(repaired.issues).toMatchObject([{ path: 'style' }]);
  });

  it('preserves old body keys and lets an individual override the view', () => {
    const classic = resolveFigureDescriptor(human);
    expect(classic).not.toHaveProperty('style');
    expect(resolveFigureDescriptor({ ...human, style: 'classic' }, 'stylized1')).toEqual(classic);
    expect(resolveFigureDescriptor(human, 'stylized1')).toEqual(resolveFigureDescriptor(stylized));
    expect(descriptorKey(resolveFigureDescriptor(stylized))).not.toBe(descriptorKey(classic));
    expect(resolveFigureDescriptor({ preset: 'cat', style: 'stylized1' })).toEqual(
      resolveFigureDescriptor({ preset: 'cat' }),
    );
  });

  it('keeps a chosen style through edits, randomization, uniforms and undo', () => {
    const look = randomFigureLook('style');
    const model = createFigureDesignerModel({ look, randomSeed: () => 'other' });
    model.setStyle('stylized1');
    expect(model.look).toEqual({ ...look, style: 'stylized1' });
    model.undo();
    expect(model.look).toEqual(look);
    model.redo();
    model.setHeight(1.72);
    model.randomize();
    model.outfit = look.outfit;
    expect(model.figure.style).toBe('stylized1');
    expect(figureFromLook(model.look, { style: 'classic' }).style).toBe('classic');
    expect(normalizeFigureLook(model.look).changed).toBe(false);
  });

  it('rounds the head at every tier while preserving the rig and the crowd budgets', () => {
    for (const tier of [0, 1, 2] as const) {
      const a = generateFigureBody(resolveFigureDescriptor(human), tier);
      const b = generateFigureBody(resolveFigureDescriptor(stylized), tier);
      expect(b.rig.joints).toEqual(a.rig.joints);
      expect(b.rig.sockets).toEqual(a.rig.sockets);
      expect(b.buffers.triangleCount).toBeLessThan([6000, 2000, 1050][tier] as number);
      expect(b.buffers.positions.every(Number.isFinite)).toBe(true);
      expect(b.buffers.normals.every(Number.isFinite)).toBe(true);
      if (!a.face || !b.face) throw new Error('Missing face');
      expect(b.face.W / b.face.L).toBeGreaterThan(a.face.W / a.face.L);
      expect(b.face.eye.openUp).toBeGreaterThan(a.face.eye.openUp);
      expect(b.face.mouth.half).toBeLessThan(a.face.mouth.half);
      if (tier !== 2) {
        const deltas = faceMorphDeltas(b);
        if (!deltas) throw new Error('Missing morphs');
        for (const [start, end] of b.face.lids) {
          const dy = deltas.blink.filter((_, i) => i % 3 === 1 && i >= 3 * start && i < 3 * end);
          expect(Math.min(...dy)).toBeLessThan(
            -(b.face.eye.openUp + b.face.eye.openLow) * b.face.L,
          );
        }
      }
    }
  });

  it('keeps the bright point visible over the dark eye, including on a car occupant', () => {
    for (const tier of [0, 1, 2] as const) {
      const { face } = generateFigureBody(resolveFigureDescriptor(stylized), tier);
      if (!face) throw new Error('Missing face');
      const { x, t } = face.eye;
      for (const side of [-1, 1]) {
        const sample = (dx: number, dt: number) =>
          firstHit(
            stylized,
            tier,
            'front',
            side * (x + dx) * face.W,
            face.baseY + (t + dt) * face.L,
          )
            .split(',')
            .map(Number);
        expect(Math.max(...sample(0, 0))).toBeLessThan(30);
        expect(Math.min(...sample(-0.025, 0.029))).toBeGreaterThan(200);
      }
    }
  });
});
