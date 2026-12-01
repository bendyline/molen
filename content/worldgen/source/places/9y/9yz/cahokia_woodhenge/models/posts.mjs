import { readFileSync } from 'node:fs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

const { posts } = JSON.parse(readFileSync(new URL('../post-plan.json', import.meta.url)));
const wood = rgb('735144');
const endGrain = rgb('917d67');
const turn = Math.PI * 2;

export const surfaces = {
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.96, metallic: 0 },
};

function build(out, sides, segments) {
  for (const [index, [x, ground, z]] of posts.entries()) {
    const observation = index === 48;
    const phase = index * 1.971;
    const height = observation ? 6.04 : 5.94 + 0.23 * Math.sin(phase + 0.53);
    const radius = observation ? 0.285 : 0.218 + 0.024 * Math.sin(phase * 1.7);
    const lean = observation ? 0.105 : 0.08 + 0.12 * Math.sin(phase * 2.3);
    const circumference = turn * radius;
    const rings = Array.from({ length: segments + 1 }, (_, step) => {
      const t = step / segments;
      const y = ground - 0.32 + t * (height + 0.32);
      const offset = t * lean + 0.043 * Math.sin(t * turn + phase) * Math.sin(t * Math.PI);
      return Array.from({ length: sides }, (_, side) => {
        const angle = phase - (side / sides) * turn;
        const bark =
          1 + 0.075 * Math.sin(3 * angle + phase + t * 5) + 0.027 * Math.sin(7 * angle - t * 25);
        const taper = radius * (1 - 0.47 * t) * bark;
        return [
          x + Math.cos(phase) * offset + taper * Math.cos(angle),
          y + (step === segments ? 0.012 * Math.sin(angle + phase) : 0),
          z + Math.sin(phase) * offset + taper * Math.sin(angle),
        ];
      });
    });
    for (let row = 1; row < rings.length; row++) {
      const previous = rings[row - 1],
        next = rings[row];
      const v = (row / segments) * (height + 0.32),
        last = ((row - 1) / segments) * (height + 0.32);
      for (let i = 0; i < sides; i++) {
        const j = (i + 1) % sides;
        const points = [previous[i], previous[j], next[j], next[i]];
        const u = (i * circumference) / sides,
          u2 = ((i + 1) * circumference) / sides;
        const shade =
          0.91 + 0.086 * Math.sin(phase * 3.8 + i) + 0.036 * Math.sin(row * 1.5 + phase);
        const tint = wood.map((value) => value * shade);
        out.addQuad(
          'timber',
          'metric:uv',
          points,
          normalFor(...points),
          [
            [u, last],
            [u2, last],
            [u2, v],
            [u, v],
          ],
          tint,
        );
      }
    }
    const bottom = rings[0].slice().reverse(),
      top = rings.at(-1);
    for (const [points, color] of [
      [bottom, wood],
      [top, endGrain],
    ]) {
      out.addConvexPolygon(
        'timber',
        'palette:#ffffff',
        points,
        normalFor(...points),
        (p) => [p[0], p[2]],
        color,
      );
    }
  }
}

export const buildSkyline = (out) => build(out, 4, 1);
export const buildDistrict = (out) => build(out, 8, 3);
export const buildStreet = (out) => build(out, 10, 7);
export const buildCloseup = (out) => build(out, 14, 13);
export const buildMaster = buildCloseup;
