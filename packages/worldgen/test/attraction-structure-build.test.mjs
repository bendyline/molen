import { expect, test } from 'vitest';
import { buildAttractionModel } from '../scripts/attraction-structure-build.mjs';
import { box, linear, prism, sweep } from '../scripts/attraction-structure-kit.mjs';

const decode = (bytes) => JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString());

/** Signed volume of a closed mesh (positive when every face points outward). */
function volume(mesh) {
  let sum = 0;
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => {
      const v = mesh.indices[i + k] * 3;
      return [mesh.positions[v], mesh.positions[v + 1], mesh.positions[v + 2]];
    });
    sum +=
      a[0] * (b[1] * c[2] - b[2] * c[1]) -
      a[1] * (b[0] * c[2] - b[2] * c[0]) +
      a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  return sum / 6;
}

const plain = { name: 'plain', slot: 'wall', roughness: 0.9, metallic: 0 };
const model = (build, surfaces = { solid: plain }) => ({ id: 'test_model', surfaces, build });

test('prism closes a concave outline with outward faces, in either winding', () => {
  // An L: 4 × 4 with a 2 × 2 notch, 3 m tall; area 12 m², volume 36 m³.
  const outline = [
    [0, 0],
    [4, 0],
    [4, 2],
    [2, 2],
    [2, 4],
    [0, 4],
  ];
  for (const ring of [outline, [...outline].reverse()]) {
    const { mesh } = buildAttractionModel(
      model((out) => prism(out, 'solid', ring, 0, 3, linear('#808080'))),
    );
    expect(volume(mesh)).toBeCloseTo(36, 4);
  }
});

test('sweep extrudes a ramp profile into a closed outward solid', () => {
  // A wedge 2 m long rising 1 m, swept 3 m along X: volume 3 m³, either profile direction.
  const profile = [
    [0, 0],
    [2, 0],
    [2, 1],
  ];
  for (const ring of [profile, [...profile].reverse()]) {
    const { mesh } = buildAttractionModel(
      model((out) => sweep(out, 'solid', ring, -1.5, 1.5, linear('#808080'))),
    );
    expect(volume(mesh)).toBeCloseTo(3, 4);
    // The slope faces up and away from +Z: a walker climbs it toward +Z.
    const up = [];
    for (let i = 0; i < mesh.normals.length; i += 3)
      if (mesh.normals[i + 1] > 0.1 && mesh.normals[i + 1] < 0.99) up.push(mesh.normals[i + 2]);
    expect(up.length).toBeGreaterThan(0);
    expect(up.every((z) => z < 0)).toBe(true);
  }
});

test('sweep restyles the face that ends at a styled profile point', () => {
  const { used } = buildAttractionModel(
    model(
      (out) =>
        sweep(
          out,
          'solid',
          [
            [0, 0],
            [2, 0],
            [2, 1, 'coping'],
          ],
          0,
          1,
          linear('#808080'),
        ),
      { solid: plain, coping: { name: 'coping', slot: 'trim', roughness: 0.4, metallic: 1 } },
    ),
  );
  expect([...used.keys()].sort()).toEqual([
    'trim:palette:#ffffff/coping',
    'wall:palette:#ffffff/plain',
  ]);
});

test('several local materials share a slot, with glass and lamp options in the GLB', () => {
  const { glb, mesh } = buildAttractionModel(
    model(
      (out) => {
        box(out, 'frame', [0, 0, 0], [1, 1, 1], linear('#808080'));
        box(out, 'pane', [2, 0, 0], [3, 1, 0.02], linear('#a0c0d0'));
        box(out, 'lamp', [4, 0, 0], [4.2, 0.2, 0.2], linear('#ffffff'));
      },
      {
        frame: { name: 'frame', slot: 'trim', roughness: 0.6, metallic: 0 },
        pane: {
          name: 'glass',
          slot: 'trim',
          roughness: 0.05,
          metallic: 0,
          alphaMode: 'BLEND',
          baseColorFactor: [1, 1, 1, 0.35],
          doubleSided: true,
        },
        lamp: {
          name: 'lamp',
          slot: 'trim',
          roughness: 0.4,
          metallic: 0,
          extras: { molenNightLight: { kind: 'lamp', color: '#ffd9a0' } },
        },
      },
    ),
  );
  expect(mesh.groups).toHaveLength(3);
  const materials = Object.fromEntries(decode(glb).materials.map((m) => [m.name, m]));
  expect(materials['glass-trim']).toMatchObject({
    alphaMode: 'BLEND',
    doubleSided: true,
    pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 0.35] },
  });
  expect(materials['lamp-trim'].extras).toEqual({
    molenNightLight: { kind: 'lamp', color: '#ffd9a0' },
  });
  expect(materials['frame-trim'].alphaMode).toBe('OPAQUE');
  expect(materials['frame-trim'].extras).toBeUndefined();
});

test('a shared graph keeps molenSurface beside its other extras', () => {
  const { glb } = buildAttractionModel(
    model((out) => box(out, 'wall', [0, 0, 0], [1, 1, 1], linear('#a05040')), {
      wall: {
        graph: 'brick',
        slot: 'wall',
        roughness: 0.9,
        metallic: 0,
        extras: { molenNightLight: { kind: 'window' } },
      },
    }),
  );
  const [material] = decode(glb).materials;
  expect(material.extras.molenSurface.ref).toBe('matgraph:molen.worldgen.material.brick');
  expect(material.extras.molenNightLight).toEqual({ kind: 'window' });
});

test('one material with two finishes is refused', () => {
  expect(() =>
    buildAttractionModel(
      model(
        (out) => {
          box(out, 'a', [0, 0, 0], [1, 1, 1], linear('#808080'));
          box(out, 'b', [2, 0, 0], [3, 1, 1], linear('#808080'));
        },
        {
          a: { name: 'paint', slot: 'trim', roughness: 0.5, metallic: 0 },
          b: { name: 'paint', slot: 'trim', roughness: 0.2, metallic: 0 },
        },
      ),
    ),
  ).toThrow('two finishes');
});
