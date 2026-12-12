// Facial expressions as morph targets: the head records where its face is, every channel moves
// only the front of the face, smiles lift the corners of the mouth, blinks close the upper lids
// onto the lower ones, the left and right halves move alike, and animals have no face.

import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  applyFaceWeights,
  attachFaceMorphs,
  FIGURE_EXPRESSIONS,
  FIGURE_FACE_CHANNELS,
  faceMorphDeltas,
  faceWeightsOf,
} from '../src/client/face-morphs';
import { type FigureBody, generateFigureBody, resolveFigureDescriptor } from '../src/kernel';

const human = (tier: 0 | 1 | 2 = 0): FigureBody =>
  generateFigureBody(resolveFigureDescriptor({ preset: 'human.adult' }), tier);

/** Head units of vertex v. */
function headPoint(body: FigureBody, v: number): { x: number; t: number; z: number } {
  const face = body.face as NonNullable<FigureBody['face']>;
  const p = body.buffers.positions;
  return {
    x: (p[v * 3] as number) / face.W,
    t: ((p[v * 3 + 1] as number) - face.baseY) / face.L,
    z: (p[v * 3 + 2] as number) / face.W,
  };
}

describe('face frame', () => {
  it('records the face of a human head at every tier', () => {
    for (const tier of [0, 1, 2] as const) {
      const body = human(tier);
      const face = body.face;
      expect(face).toBeDefined();
      if (face === undefined) continue;
      expect(face.range[0]).toBeGreaterThanOrEqual(0);
      expect(face.range[1]).toBeGreaterThan(face.range[0]);
      expect(face.range[1]).toBeLessThanOrEqual(body.buffers.vertexCount);
      expect(face.mouth.t).toBeLessThan(face.eye.t);
      expect(face.eye.t).toBeLessThan(face.brow.t);
      // The far tier draws no upper lid.
      expect(face.lids.length).toBe(tier === 2 ? 0 : 2);
      for (const [a, b] of face.lids) {
        expect(a).toBeGreaterThanOrEqual(face.range[0]);
        expect(b).toBeLessThanOrEqual(face.range[1]);
      }
    }
  });

  it('gives animals no face', () => {
    const dog = generateFigureBody(resolveFigureDescriptor({ preset: 'dog' }), 0);
    expect(dog.face).toBeUndefined();
    expect(faceMorphDeltas(dog)).toBeUndefined();
  });
});

describe('face morphs', () => {
  const body = human(0);
  const deltas = faceMorphDeltas(body) as NonNullable<ReturnType<typeof faceMorphDeltas>>;
  const face = body.face as NonNullable<FigureBody['face']>;

  it('moves only the face, and only its front', () => {
    for (const channel of FIGURE_FACE_CHANNELS) {
      const d = deltas[channel];
      expect(d.length).toBe(body.buffers.vertexCount * 3);
      let moved = 0;
      for (let v = 0; v < body.buffers.vertexCount; v++) {
        const len = Math.hypot(d[v * 3] as number, d[v * 3 + 1] as number, d[v * 3 + 2] as number);
        expect(Number.isFinite(len)).toBe(true);
        if (len === 0) continue;
        moved++;
        expect(v).toBeGreaterThanOrEqual(face.range[0]);
        expect(v).toBeLessThan(face.range[1]);
        expect(headPoint(body, v).z).toBeGreaterThan(0.05);
        // A face moves by millimetres: never more than two centimetres.
        expect(len).toBeLessThan(0.02);
      }
      expect(moved, channel).toBeGreaterThan(0);
    }
  });

  it('lifts the corners of the mouth in a smile and lowers them in a frown', () => {
    const near = (v: number): boolean => {
      const p = headPoint(body, v);
      return (
        p.z > 0.3 &&
        Math.abs(Math.abs(p.x) - face.mouth.half) < 0.03 &&
        Math.abs(p.t - face.mouth.t) < 0.03
      );
    };
    let corners = 0;
    for (let v = face.range[0]; v < face.range[1]; v++) {
      if (!near(v)) continue;
      corners++;
      expect(deltas.smile[v * 3 + 1] as number).toBeGreaterThan(0);
      expect(deltas.frown[v * 3 + 1] as number).toBeLessThan(0);
    }
    expect(corners).toBeGreaterThan(0);
  });

  it('moves the two halves of the face alike', () => {
    for (const channel of FIGURE_FACE_CHANNELS) {
      const d = deltas[channel];
      let sumX = 0;
      let sumY = 0;
      for (let v = 0; v < body.buffers.vertexCount; v++) {
        sumX += d[v * 3] as number;
        sumY += Math.abs(d[v * 3 + 1] as number);
      }
      // Sideways movements cancel out across the face; vertical ones do not.
      expect(Math.abs(sumX)).toBeLessThan(1e-3 * Math.max(sumY, 1e-6) + 1e-6);
    }
  });

  it('closes only the upper lids in a blink, down onto the lower lid', () => {
    const inLid = (v: number): boolean => face.lids.some(([a, b]) => v >= a && v < b);
    let margins = 0;
    for (let v = 0; v < body.buffers.vertexCount; v++) {
      const dy = deltas.blink[v * 3 + 1] as number;
      if (!inLid(v)) {
        expect(dy).toBe(0);
        continue;
      }
      expect(dy).toBeLessThanOrEqual(0);
      // A margin closes the whole opening: as far as the lids are apart, and a little more.
      if (dy < -(face.eye.openUp + face.eye.openLow) * face.L * 0.9) margins++;
    }
    expect(margins).toBeGreaterThan(0);
  });
});

describe('expressions', () => {
  it('names mixes of known channels', () => {
    for (const weights of Object.values(FIGURE_EXPRESSIONS))
      for (const channel of Object.keys(weights)) expect(FIGURE_FACE_CHANNELS).toContain(channel);
    expect(faceWeightsOf('neutral')).toEqual(
      Object.fromEntries(FIGURE_FACE_CHANNELS.map((channel) => [channel, 0])),
    );
  });

  it('clamps weights and ignores nonsense', () => {
    const w = faceWeightsOf({ smile: 2, frown: -1, blink: Number.NaN });
    expect(w.smile).toBe(1);
    expect(w.frown).toBe(0);
    expect(w.blink).toBe(0);
  });

  it('attaches targets to a geometry and writes weights into a mesh', () => {
    const body = human(0);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(body.buffers.positions, 3));
    expect(attachFaceMorphs(geometry, body)).toBe(true);
    expect(geometry.morphAttributes.position?.length).toBe(FIGURE_FACE_CHANNELS.length);
    expect(geometry.morphTargetsRelative).toBe(true);
    // A second call keeps what is there.
    const first = geometry.morphAttributes.position;
    expect(attachFaceMorphs(geometry, body)).toBe(true);
    expect(geometry.morphAttributes.position).toBe(first);
    const mesh = new THREE.Mesh(geometry);
    applyFaceWeights(mesh, faceWeightsOf('delighted'));
    expect(mesh.morphTargetInfluences?.[FIGURE_FACE_CHANNELS.indexOf('smile')]).toBe(1);
    expect(mesh.morphTargetInfluences?.[FIGURE_FACE_CHANNELS.indexOf('frown')]).toBe(0);
  });
});
