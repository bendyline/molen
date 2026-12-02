import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stucco: { graph: 'stucco', slot: 'wall', roughness: 0.86, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'trim', roughness: 0.84, metallic: 0 },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.91, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'cool glazing',
    slot: 'window',
    roughness: 0.27,
    metallic: 0.15,
  },
};

const white = [0.78, 0.75, 0.67],
  pale = [0.83, 0.81, 0.73],
  stone = [0.56, 0.49, 0.39];
const office = [0.19, 0.29, 0.31],
  crown = [0.12, 0.25, 0.31],
  shade = [0.23, 0.22, 0.19];

function panel(out, slot, side, extent, a, b, lo, hi, x, z, color) {
  const points = [
    [a, lo],
    [b, lo],
    [b, hi],
    [a, hi],
  ].map(([u, h]) => {
    if (side === 0) return [x + u, h, z + extent];
    if (side === 1) return [x + extent, h, z - u];
    if (side === 2) return [x - u, h, z - extent];
    return [x - extent, h, z + u];
  });
  quad(
    out,
    slot,
    points,
    [
      [0, 0, 1],
      [1, 0, 0],
      [0, 0, -1],
      [-1, 0, 0],
    ][side],
    color,
  );
}

function tower(out, middle, detail) {
  const [x, z] = middle;
  const h = 13.05;
  box(out, 'stucco', [x - h, 10.9, z - h], [x + h, 105.8, z + h], white);
  box(out, 'concrete', [x - 11.85, 105.8, z - 11.85], [x + 11.85, 113.9, z + 11.85], pale);
  box(out, 'concrete', [x - 10.75, 113.9, z - 10.75], [x + 10.75, 115, z + 10.75], pale);
  for (let side = 0; side < 4; side++) {
    panel(out, 'glass', side, 11.89, -9.15, 9.15, 108.1, 112.3, x, z, crown);
    if (detail > 1) {
      for (let floor = 0; floor < 23; floor++)
        for (let bay = 0; bay < 7; bay++) {
          const a = -10.96 + bay * 3.29;
          const y = 17.6 + floor * 3.33;
          const tint = 0.85 + ((floor * 3 + bay + side) % 7) * 0.036;
          panel(
            out,
            'glass',
            side,
            h + 0.025,
            a,
            a + 1.8,
            y,
            y + 1.77,
            x,
            z,
            office.map((v) => v * tint),
          );
        }
    } else {
      for (let bay = 0; bay < 7; bay++)
        for (let bank = 0; bank < (detail ? 4 : 1); bank++) {
          const a = -10.96 + bay * 3.29;
          const y = 18 + bank * 19;
          panel(
            out,
            'glass',
            side,
            h + 0.024,
            a,
            a + 1.62,
            y,
            detail ? y + 15.75 : 94,
            x,
            z,
            office,
          );
        }
    }
    for (let row = 0; row < 3; row++)
      for (let cell = -row; cell <= row; cell++) {
        const y = 103.2 - row * 1.78;
        const a = cell * 1.53 + (side % 2 ? 3.57 : -3.57);
        panel(out, 'glass', side, h + 0.03, a - 0.48, a + 0.48, y, y + 0.84, x, z, shade);
      }
    if (detail)
      for (const a of [-6.1, -3.1, 0, 3.1, 6.1])
        panel(out, 'concrete', side, 11.91, a - 0.14, a + 0.15, 108.0, 112.4, x, z, pale);
  }
}

function complex(out, detail) {
  prism(
    out,
    'base',
    [
      [-42, -23],
      [20, -27],
      [43, 2],
      [37, 20],
      [-32, 26],
      [-44, 7],
    ],
    0,
    2.1,
    stone,
  );
  prism(
    out,
    'stucco',
    [
      [-41, -22],
      [22, -25],
      [42, 2],
      [35, 19],
      [-32, 25],
      [-43, 6],
    ],
    2.1,
    14.9,
    white,
  );
  box(out, 'glass', [-31, 3.8, 11.32], [31, 13.3, 23], office);
  box(out, 'concrete', [-33.2, 12.6, 21.7], [33.2, 14.1, 23.6], pale);
  if (detail)
    for (let u = -29; u <= 29; u += 3.4)
      box(out, 'concrete', [u - 0.13, 3.1, 22.9], [u + 0.13, 12.75, 23.1], pale);
  tower(out, [-19.1, 4.4], detail);
  tower(out, [19.1, -6.9], detail);
}

export const buildSkyline = (out) => complex(out, 0);
export const buildDistrict = (out) => complex(out, 1);
export const buildMaster = (out) => complex(out, 2);
