import { beam, normalFor } from './authored-structure-mesh.mjs';
import { rgb } from './landmark-model-helpers.mjs';

const colors = {
  concrete: rgb('b6bab3'),
  tower: rgb('bcbdb4'),
  deck: rgb('616a6d'),
  marking: rgb('d8d8cc'),
  steel: rgb('9facae'),
  stays: rgb('c0c8c8'),
  glass: rgb('5d8595'),
  trim: rgb('8f9998'),
};

export const bridgeSurfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.97, metallic: 0 },
  tower: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  deck: { slot: 'trim', graph: 'concrete_panel', roughness: 0.98, metallic: 0 },
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.7, metallic: 0.2 },
  stays: { slot: 'trim', graph: 'metal_stainless', roughness: 0.65, metallic: 0.2 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0.08 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.76, metallic: 0.1 },
};

const palette = 'palette:#ffffff';
const segment = (out, surface, a, b, width, depth = width) =>
  beam(out, surface, a, b, width, depth, colors[surface]);

function face(out, surface, points) {
  out.addQuad(
    surface,
    palette,
    points,
    normalFor(...points),
    points.map(([x, y, z]) => [x + z, y]),
    colors[surface],
  );
}

function sweep(out, surface, frames) {
  for (let i = 1; i < frames.length; i++) {
    const start = frames[i - 1];
    const end = frames[i];
    for (let j = 0; j < 4; j++) {
      const next = (j + 1) % 4;
      face(out, surface, [start[j], end[j], end[next], start[next]]);
    }
  }
  face(out, surface, frames[0]);
  face(out, surface, [...frames.at(-1)].reverse());
}

function curve(controls, x) {
  const upper = controls.findIndex(([next]) => x <= next);
  const index = upper < 0 ? controls.length - 1 : Math.max(1, upper);
  const [a, az, ay] = controls[index - 1];
  const [b, bz, by] = controls[index];
  const t = (x - a) / (b - a);
  return [x, ay + (by - ay) * t, az + (bz - az) * t];
}

function deckStrip(out, surface, controls, left, right, topOffset, depth) {
  sweep(
    out,
    surface,
    controls.map(([x, center, y]) => {
      const top = y + topOffset;
      return [
        [x, top, center + left],
        [x, top - depth, center + left],
        [x, top - depth, center + right],
        [x, top, center + right],
      ];
    }),
  );
}

function roadway(out, controls, halfWidth, median, detail) {
  for (const direction of [-1, 1]) {
    const a = direction * halfWidth;
    const b = direction * median;
    const left = Math.min(a, b);
    const right = Math.max(a, b);
    deckStrip(out, 'concrete', controls, left, right, 0, 3.1);
    if (!detail) continue;
    deckStrip(out, 'deck', controls, left + 0.62, right - 0.62, 0.08, 0.1);
    for (const edge of [left, right - 0.42]) {
      deckStrip(out, 'concrete', controls, edge, edge + 0.42, 1.12, 1.14);
      if (detail > 1) deckStrip(out, 'trim', controls, edge + 0.07, edge + 0.35, 1.39, 0.2);
    }
  }
}

function signatureMarkings(out, controls) {
  const first = controls[0][0];
  const last = controls.at(-1)[0];
  const mark = (start, end, offset) => {
    const [a, ay, az] = curve(controls, start);
    const [b, by, bz] = curve(controls, end);
    const halfWidth = 0.075;
    face(out, 'marking', [
      [a, ay + 0.089, az + offset - halfWidth],
      [a, ay + 0.089, az + offset + halfWidth],
      [b, by + 0.089, bz + offset + halfWidth],
      [b, by + 0.089, bz + offset - halfWidth],
    ]);
  };
  for (const side of [-1, 1]) {
    for (const offset of [2.45, 16.7]) {
      for (let i = 1; i < controls.length; i++)
        mark(controls[i - 1][0], controls[i][0], offset * side);
    }
    for (const offset of [5.96, 9.57, 13.18]) {
      for (let start = first + 1.2; start < last - 1.2; start += 10) {
        const end = Math.min(start + 3.25, last - 1.2);
        const bend = controls.find(([station]) => station > start && station < end);
        if (bend) {
          mark(start, bend[0], offset * side);
          mark(bend[0], end, offset * side);
        } else mark(start, end, offset * side);
      }
    }
  }
}

function pier(out, controls, x, lateral, bottom, width, length, detailed) {
  const [, y, z] = curve(controls, x);
  segment(out, 'concrete', [x, bottom, z + lateral], [x, y - 2.7, z + lateral], length, width);
  if (detailed) {
    segment(
      out,
      'concrete',
      [x - 2.6, y - 4.2, z + lateral],
      [x + 2.6, y - 4.2, z + lateral],
      width + 4,
      2.6,
    );
  }
}

function pylonLeg(out, surface, sections) {
  sweep(
    out,
    surface,
    sections.map(([x, y, z, dx, dz]) => [
      [x - dx, y, z - dz],
      [x + dx, y, z - dz],
      [x + dx, y, z + dz],
      [x - dx, y, z + dz],
    ]),
  );
}

function stay(out, top, deck, visibleWidth, detail) {
  if (detail) {
    segment(out, 'stays', top, deck, visibleWidth);
    return;
  }
  const half = visibleWidth * 0.5;
  const fill = (a, b) => [
    top.map((value, i) => value - a[i]),
    deck.map((value, i) => value - b[i]),
    deck.map((value, i) => value + b[i]),
    top.map((value, i) => value + a[i]),
  ];
  for (const points of [fill([0, 0, half], [0, 0, half]), fill([0, half, 0], [0, half, 0])]) {
    face(out, 'stays', points);
    face(out, 'stays', [...points].reverse());
  }
}

export function signatureBridge(controls, out, detail) {
  roadway(out, controls, 17.6, 1.55, detail);
  if (detail) signatureMarkings(out, controls);
  for (const x of [-503, -467, -431, -395, -359, -323, -287, -251, 36, 72]) {
    pier(out, controls, x, 0, -10, 12.5, 5.4, detail > 0);
    if (detail > 0) {
      const [, y] = curve(controls, x);
      segment(out, 'concrete', [x, y - 4.4, -14], [x, y - 4.4, 14], 5.1, 2.3);
    }
  }
  for (const sign of [-1, 1]) {
    pylonLeg(out, 'steel', [
      [-3, -8, sign * 19, 6.6, 3.7],
      [3, 16, sign * 19, 6.1, 3.65],
      [37, 63, sign * 14.8, 7.4, 3.55],
      [31, 103, sign * 7.2, 6.3, 3.3],
      [15, 122, sign * 2.9, 5.8, 3.1],
    ]);
  }
  pylonLeg(out, 'steel', [
    [17, 117, 0, 5.9, 6.05],
    [7, 132, 0, 4.7, 5.2],
  ]);
  pylonLeg(out, 'glass', [
    [7, 132, 0, 4.5, 5.0],
    [-4, 153, 0, 3.3, 3.8],
  ]);
  pylonLeg(out, 'steel', [
    [-4, 153, 0, 3.36, 3.86],
    [-3.6, 154, 0, 3.1, 3.65],
  ]);
  if (detail > 1) {
    for (const sign of [-1, 1]) {
      for (const side of [-1, 1]) {
        segment(
          out,
          'trim',
          [7 + side * 4.53, 132, sign * 5.02],
          [-4 + side * 3.33, 153, sign * 3.82],
          0.28,
        );
      }
    }
    for (let line = 1; line < 5; line++) {
      const fraction = line / 5;
      const x = 7 - 11 * fraction;
      const y = 132 + 21 * fraction;
      const dx = 4.55 - 1.2 * fraction;
      const dz = 5.05 - 1.2 * fraction;
      for (const sign of [-1, 1]) {
        segment(out, 'trim', [x - dx, y, sign * dz], [x + dx, y, sign * dz], 0.17);
      }
    }
  }
  const interval = detail ? 1 : 2;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 15; i += interval) {
      const x = -241 + i * 15.4;
      const [, y] = curve(controls, x);
      stay(
        out,
        [9 + i * 1.75, 130 - i * 4.5, (4.5 + i * 0.8) * side],
        [x, y + 0.4, side * 16.25],
        detail ? 0.34 : 0.83,
        detail,
      );
    }
    for (let i = 0; i < 4; i++) {
      const x = 27 + 10.7 * i;
      const [, y] = curve(controls, x);
      stay(
        out,
        [16 + i * 3.5, 120 - i * 9, side * (6 + i * 2)],
        [x, y + 0.4, side * 15.9],
        detail ? 0.46 : 0.92,
        detail,
      );
    }
  }
}

export function bandraWorliBridge(controls, out, detail) {
  roadway(out, controls, 20, 1, detail);
  const bandra = -619;
  const worli = 1200;
  const channelClearance = (x) => Math.abs(x - bandra) > 255 && Math.abs(x - worli) > 102;
  const span = [230, 110, 50][detail];
  for (let x = controls[0][0] + 41; x < controls.at(-1)[0]; x += span) {
    if (!channelClearance(x)) continue;
    if (detail) {
      for (const side of [-1, 1]) pier(out, controls, x, side * 10.5, -14, 4.25, 3.1, detail > 1);
    } else pier(out, controls, x, 0, -14, 10.2, 5.2, false);
  }
  for (const [x, height, run, legs, cableCount] of [
    [bandra, 126, 248, 28, 18],
    [worli, 53, 83, 13, 9],
  ]) {
    const [, deck, z] = curve(controls, x);
    for (const lateral of [-1, 1]) {
      const center = z + lateral * 10.2;
      const big = height > 100;
      for (const side of [-1, 1]) {
        pylonLeg(out, 'tower', [
          [x + side * legs, -7, center, big ? 5.7 : 3.4, big ? 4.2 : 2.8],
          [x + side * (legs - 2), deck - 2, center, big ? 5.4 : 3.15, big ? 3.6 : 2.5],
          [x + side * (legs * 0.38), height * 0.54, center, big ? 4.7 : 2.75, big ? 2.8 : 2.08],
          [x + side * (legs * 0.08), height * 0.73, center, big ? 3.25 : 2.3, big ? 2.65 : 1.92],
        ]);
      }
      pylonLeg(out, 'tower', [
        [x, height * 0.72, center, big ? 5.3 : 3.12, big ? 2.65 : 1.96],
        [x, height, center, big ? 3.2 : 2.16, big ? 1.85 : 1.45],
      ]);
      for (const direction of [-1, 1]) {
        const count = detail ? cableCount : big ? 4 : 3;
        for (let i = 0; i < count; i++) {
          const fraction = i / (count - 1);
          const ax = x + direction * (run - fraction * (run - legs - 4));
          const [, y, az] = curve(controls, ax);
          for (const face of detail > 1 ? [-1, 1] : [lateral]) {
            stay(
              out,
              [x, height * (0.985 - 0.245 * fraction), center + face * (big ? 1.95 : 1.5)],
              [ax, y + 0.45, az + lateral * 10.2 + face * (big ? 7.1 : 5.8)],
              detail ? (big ? 0.42 : 0.3) : 1.25,
              detail,
            );
          }
        }
      }
    }
  }
}
