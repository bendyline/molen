import { beam } from './authored-structure-mesh.mjs';
import { face, mix, palette, surface } from './montreal-museum-pavilion-geometry.mjs';
import earcut from './polygon-triangulation.mjs';

export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.94),
  trim: surface('trim', 'plaster_lime', 0.92),
  stone: surface('foundation', 'stone_granite', 0.96),
  tile: surface('roof', 'tile_ceramic', 0.92),
  wood: surface('door', 'wood_plain', 0.87),
  iron: surface('trim', 'metal_copper', 0.83, 0.06),
};

export function holasoviceBuilding(site) {
  const chapel = site.id.endsWith('_chapel');
  const c = palette(
    chapel
      ? {
          wall: 'eee9df',
          trim: 'c75e46',
          stone: 'aaa099',
          roof: 'b6563e',
          ridge: 'b95d44',
          door: '473528',
          frame: '6b493c',
          iron: '746054',
          black: '303232',
          niche: '8d634b',
          vent: '844635',
        }
      : {
          wall: 'f0be72',
          trim: 'f9ecd9',
          stone: 'a39b91',
          roof: '9c4537',
          ridge: 'ac5243',
          door: '9a5c36',
          frame: '72482f',
          iron: '584436',
          black: '322e28',
          niche: '9a633d',
          vent: '926d53',
        },
  );
  const w = site.width,
    d = site.depth;
  const left = -w / 2,
    right = w / 2,
    front = -d / 2,
    rear = d / 2;
  const eave = site.eave,
    ridge = site.ridge;
  const { right: axisX, back: axisZ } = site.axes;
  const eastSouth = ([x, y, z]) => [x * axisX[0] + z * axisZ[0], y, x * axisX[1] + z * axisZ[1]];
  const north = [0, 0, -1],
    south = [0, 0, 1],
    up = [0, 1, 0];

  function polygon(out, slot, points, normal, color = c[slot]) {
    face(out, slot, points.map(eastSouth), eastSouth(normal), color);
  }
  function plane(out, slot, xy, z, color = c[slot], normal = north) {
    for (const indices of groupedTriangles(earcut(xy.flat()))) {
      polygon(
        out,
        slot,
        indices.map((i) => [...xy[i], z]),
        normal,
        color,
      );
    }
  }
  function groupedTriangles(indices) {
    const rows = [];
    for (let i = 0; i < indices.length; i += 3) rows.push(indices.slice(i, i + 3));
    return rows;
  }
  function rod(out, slot, a, b, wide, deep, color = c[slot]) {
    beam(out, slot, eastSouth(a), eastSouth(b), wide, deep, color);
  }
  function rect(out, slot, x0, y0, x1, y1, z, color = c[slot]) {
    polygon(
      out,
      slot,
      [
        [x0, y0, z],
        [x1, y0, z],
        [x1, y1, z],
        [x0, y1, z],
      ],
      north,
      color,
    );
  }
  function archPoints(cx, center, radius, rise, n) {
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = (i / n) * Math.PI;
      return [cx + Math.cos(t) * radius, center + Math.sin(t) * rise];
    });
  }
  function frontArch(out, profile, detail) {
    const radius = w * (chapel ? 0.183 : 0.266),
      threshold = 0.045,
      spring = chapel ? 1.65 : 1.68;
    const rise = chapel ? 0.29 : 0.93,
      count = [6, 9, 14, 20][detail];
    const edge = archPoints(0, spring, radius, rise, count);
    const opening = [[radius, threshold], ...edge, [-radius, threshold]];
    const shell = [
      [left, site.base],
      ...profile,
      [right, site.base],
      [radius, site.base],
      ...opening,
      [-radius, site.base],
    ];
    plane(out, 'wall', shell, front);
    const recess = front + (chapel ? 0.14 : 0.31);
    plane(out, 'wood', opening, recess, c.door);
    const trim = chapel ? 0.109 : 0.048;
    for (let i = 0; i < opening.length - 1; i++) {
      const [a, b] = opening.slice(i, i + 2);
      polygon(
        out,
        'trim',
        [
          [...a, front],
          [...b, front],
          [...b, recess],
          [...a, recess],
        ],
        a[0] === b[0] ? [Math.sign(-a[0]), 0, 0] : [0, -1, 0],
        chapel ? c.trim : c.niche,
      );
    }
    if (chapel) {
      const trimEdge = archPoints(0, spring, radius + trim, rise + trim, count);
      for (let i = 0; i < count; i++)
        polygon(
          out,
          'trim',
          [
            [...edge[i], front - 0.03],
            [...edge[i + 1], front - 0.03],
            [...trimEdge[i + 1], front - 0.03],
            [...trimEdge[i], front - 0.03],
          ],
          north,
        );
      for (const x of [-radius - trim, radius])
        rect(out, 'trim', x, threshold, x + trim, spring, front - 0.031);
      rect(out, 'wood', -0.015, threshold, 0.015, 1.88, recess - 0.013, c.black);
      if (detail > 1) {
        rect(out, 'iron', -0.22, 0.91, -0.135, 1.014, recess - 0.026);
        rect(out, 'iron', 0.135, 0.91, 0.22, 1.014, recess - 0.026);
      }
    } else if (detail > 0) {
      const span = radius * 0.56;
      rect(out, 'wood', -span, 0.07, span, spring + 0.33, recess - 0.012, c.black);
      const bars = [0, 6, 10, 14][detail];
      for (let i = 0; i <= bars; i++) {
        const x = mix(-span, span, i / bars);
        rect(out, 'wood', x - 0.016, 0.077, x + 0.016, spring + 0.33, recess - 0.029, c.frame);
      }
      for (let i = 0; i <= bars; i++) {
        const y = mix(0.08, spring + 0.32, i / bars);
        rect(out, 'wood', -span, y - 0.016, span, y + 0.016, recess - 0.03, c.frame);
      }
      for (const x of [-radius * 0.83, radius * 0.57])
        rect(out, 'wood', x, 0.07, x + radius * 0.23, 1.87, recess - 0.027, c.door);
    }
    for (const [a, b] of [
      [left, -radius - 0.005],
      [radius + 0.005, right],
    ])
      rect(out, 'stone', a, site.base, b, chapel ? 0.49 : 0.35, front - 0.012);
    polygon(
      out,
      'stone',
      [
        [-radius, 0.042, front - 0.32],
        [radius, 0.042, front - 0.32],
        [radius, 0.042, recess],
        [-radius, 0.042, recess],
      ],
      up,
    );
  }

  function frontWindow(out, cx, y, width, height, detail, arched = false) {
    const z = front - 0.045;
    const xl = cx - width / 2,
      xr = cx + width / 2;
    if (arched) {
      const n = detail > 1 ? 14 : 8;
      plane(
        out,
        'trim',
        [
          [xr + 0.077, y - 0.06],
          ...archPoints(cx, y + height * 0.66, width / 2 + 0.077, height * 0.34 + 0.07, n),
          [xl - 0.077, y - 0.06],
        ],
        z,
      );
      plane(
        out,
        'wood',
        [[xr, y], ...archPoints(cx, y + height * 0.66, width / 2, height * 0.34, n), [xl, y]],
        z - 0.01,
        c.black,
      );
      if (detail > 1) {
        rod(
          out,
          'trim',
          [cx, y + 0.075, z - 0.019],
          [cx, y + height * 0.79, z - 0.019],
          0.087,
          0.035,
          c.niche,
        );
        rod(
          out,
          'trim',
          [cx - 0.07, y + height * 0.52, z - 0.019],
          [cx + 0.07, y + height * 0.52, z - 0.019],
          0.07,
          0.032,
          c.niche,
        );
      }
      return;
    }
    rect(out, 'trim', xl - 0.075, y - 0.07, xr + 0.075, y + height + 0.07, z);
    rect(out, 'wood', xl, y, xr, y + height, z - 0.013, c.black);
    if (detail > 0) rect(out, 'wood', cx - 0.017, y, cx + 0.017, y + height, z - 0.021, c.frame);
    if (detail > 1) {
      for (const frac of [0.23, 0.48, 0.73])
        rect(
          out,
          'wood',
          xl,
          y + height * frac - 0.014,
          xr,
          y + height * frac + 0.014,
          z - 0.024,
          c.frame,
        );
    }
  }

  function side(out, x, normal, detail) {
    const q = (z, y) => [x, y, z];
    polygon(
      out,
      'wall',
      [q(front, site.base), q(rear, site.base), q(rear, eave), q(front, eave)],
      normal,
    );
    const plinth = chapel ? 0.49 : 0.4;
    const skirt = (z, y) => [x + normal[0] * 0.013, y, z];
    polygon(
      out,
      'stone',
      [skirt(front, site.base), skirt(rear, site.base), skirt(rear, plinth), skirt(front, plinth)],
      normal,
    );
    for (const y of [plinth + 0.028, eave - 0.06])
      rod(
        out,
        'trim',
        [x + 0.015 * normal[0], y, front + 0.05],
        [x + 0.015 * normal[0], y, rear + 0.02],
        0.095,
        0.052,
        c.trim,
      );
    if (chapel)
      for (const z of [front + 0.052, rear - 0.092])
        rod(
          out,
          'trim',
          [x + 0.013 * normal[0], plinth, z],
          [x + 0.013 * normal[0], eave, z],
          0.105,
          0.061,
          c.trim,
        );
    const windows = chapel ? [0.0] : [-d * 0.2, d * 0.235];
    for (const z of windows) {
      const half = chapel ? 0.232 : 0.245,
        y = chapel ? 1.94 : 1.06,
        h = chapel ? 0.58 : 0.82;
      const p = (u, v, k) => [x + k * normal[0], v, u];
      const patch = (slot, a, b, base, top, offset, color) =>
        polygon(
          out,
          slot,
          [p(a, base, offset), p(b, base, offset), p(b, top, offset), p(a, top, offset)],
          normal,
          color,
        );
      patch(
        'trim',
        z - half - 0.074,
        z + half + 0.074,
        y - 0.078,
        y + h + 0.078,
        0.042,
        chapel ? c.trim : c.frame,
      );
      patch('wood', z - half, z + half, y, y + h, 0.054, c.black);
      if (detail > 0) patch('wood', z - 0.017, z + 0.017, y, y + h, 0.069, c.frame);
      if (detail > 1)
        patch('wood', z - half, z + half, y + h * 0.48, y + h * 0.48 + 0.032, 0.069, c.frame);
    }
  }

  function roof(out, detail) {
    const roofStart = front + (chapel ? 0.11 : -0.09),
      end = rear + 0.16;
    const hip = chapel ? end - w * 0.34 : end;
    for (const sign of [-1, 1]) {
      const x = sign * (w / 2 + 0.16);
      polygon(
        out,
        'tile',
        [
          [0, ridge, roofStart],
          [x, eave + 0.049, roofStart],
          [x, eave + 0.049, end],
          [0, ridge, hip],
        ],
        up,
        c.roof,
      );
      rod(
        out,
        'trim',
        [x, eave + 0.019, roofStart],
        [x, eave + 0.019, end],
        0.095,
        0.095,
        chapel ? c.trim : c.ridge,
      );
      if (detail > 1) {
        const courses = detail === 3 ? 17 : 9;
        for (let i = 1; i < courses; i++) {
          const t = i / courses;
          const z = mix(hip, end, t),
            y = mix(ridge, eave + 0.049, t) + 0.01;
          const shade = i % 3 === 2 ? c.ridge : c.roof;
          rod(out, 'tile', [t * x, y, roofStart], [t * x, y, z], 0.035, 0.022, shade);
        }
      }
    }
    if (chapel) {
      polygon(
        out,
        'tile',
        [
          [left - 0.16, eave + 0.05, end],
          [right + 0.16, eave + 0.05, end],
          [0, ridge, hip],
        ],
        up,
        c.roof,
      );
      rod(
        out,
        'trim',
        [left - 0.155, eave + 0.021, end],
        [right + 0.155, eave + 0.021, end],
        0.1,
        0.082,
      );
    } else {
      rod(
        out,
        'wall',
        [-0.72, ridge - 0.98, 0.48],
        [-0.72, ridge + 0.41, 0.48],
        0.49,
        0.43,
        c.wall,
      );
      rod(
        out,
        'stone',
        [-0.72, ridge + 0.41, 0.48],
        [-0.72, ridge + 0.47, 0.48],
        0.55,
        0.49,
        c.stone,
      );
      for (const x of [left - 0.16, right + 0.16]) {
        rod(
          out,
          'trim',
          [x, eave + 0.026, roofStart - 0.016],
          [0, ridge, roofStart - 0.016],
          0.133,
          0.09,
          c.trim,
        );
      }
      if (detail > 0) {
        const pipeX = left - 0.037;
        rod(
          out,
          'iron',
          [pipeX, 0.38, front + 0.032],
          [pipeX, eave - 0.2, front + 0.032],
          0.092,
          0.076,
          c.frame,
        );
        rod(
          out,
          'iron',
          [pipeX, eave - 0.2, front + 0.032],
          [left - 0.16, eave, front + 0.12],
          0.082,
          0.074,
          c.frame,
        );
      }
    }
    rod(out, 'tile', [0, ridge + 0.04, roofStart], [0, ridge + 0.04, hip], 0.131, 0.091, c.ridge);
  }

  function chapelTower(out, detail) {
    const z = front + d * 0.32;
    const r = 0.385,
      bottom = 4.44,
      deck = 4.92,
      top = 6.34;
    for (const dx of [-r, r])
      for (const dz of [-r, r])
        rod(out, 'wood', [dx, bottom, z + dz], [dx, top, z + dz], 0.088, 0.105, c.frame);
    for (const sign of [-1, 1]) {
      rod(
        out,
        'wood',
        [-r, top - 0.09, z + sign * r],
        [r, top - 0.09, z + sign * r],
        0.13,
        0.112,
        c.frame,
      );
      rod(
        out,
        'wood',
        [sign * r, top - 0.09, z - r],
        [sign * r, top - 0.09, z + r],
        0.13,
        0.112,
        c.frame,
      );
      if (detail > 0) {
        rod(out, 'wood', [-r, deck, z + sign * r], [r, deck, z + sign * r], 0.083, 0.092, c.frame);
        rod(out, 'wood', [sign * r, deck, z - r], [sign * r, deck, z + r], 0.083, 0.092, c.frame);
      }
    }
    rod(out, 'wood', [-r, 6.12, z], [r, 6.12, z], 0.111, 0.105, c.frame);
    const bell = [
      [5.535, 0.195],
      [5.61, 0.17],
      [5.83, 0.11],
      [5.925, 0.072],
      [6.025, 0.04],
    ];
    const sides = [8, 10, 14, 18][detail];
    for (let j = 0; j < bell.length - 1; j++)
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * 2 * Math.PI,
          b = ((i + 1) / sides) * 2 * Math.PI;
        const p = (k, t) => [Math.cos(t) * bell[k][1], bell[k][0], z + Math.sin(t) * bell[k][1]];
        polygon(
          out,
          'iron',
          [p(j, a), p(j, b), p(j + 1, b), p(j + 1, a)],
          [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)],
        );
      }
    const spire = [
      [6.26, 0.51],
      [6.42, 0.46],
      [6.56, 0.36],
      [8.14, 0.015],
    ];
    for (let j = 0; j < spire.length - 1; j++) {
      const sq = (k) =>
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([x, y]) => [x * spire[k][1], spire[k][0], z + y * spire[k][1]]);
      const a = sq(j),
        b = sq(j + 1);
      for (let i = 0; i < 4; i++) {
        const next = (i + 1) % 4;
        polygon(
          out,
          'iron',
          [a[i], a[next], b[next], b[i]],
          [a[i][0] + a[next][0], 0.24, a[i][2] + a[next][2] - 2 * z],
          i % 2 === 0 ? c.iron : c.frame,
        );
      }
    }
    rod(out, 'iron', [0, 8.06, z], [0, 8.68, z], 0.022, 0.022);
    rod(out, 'iron', [-0.116, 8.55, z], [0.116, 8.55, z], 0.019, 0.019);
    if (detail > 0) rod(out, 'iron', [-0.073, 8.49, z], [0.073, 8.49, z], 0.015, 0.015);
  }

  function forgeRelief(out, detail) {
    // The white stucco anvil, hammer and tongs are visible below the gable vent.
    const z = front - 0.057;
    plane(
      out,
      'trim',
      [
        [-0.29, 4.67],
        [0.25, 4.67],
        [0.18, 4.6],
        [0.08, 4.58],
        [0.07, 4.51],
        [0.17, 4.49],
        [0.17, 4.45],
        [-0.17, 4.45],
        [-0.16, 4.5],
        [-0.08, 4.53],
        [-0.1, 4.58],
      ],
      z,
    );
    rod(out, 'trim', [-0.26, 4.73, z], [-0.43, 4.99, z], 0.033, 0.024, c.trim);
    rod(out, 'trim', [-0.5, 4.95, z], [-0.37, 5.034, z], 0.056, 0.027, c.trim);
    rod(out, 'trim', [0.25, 4.76, z], [0.42, 4.99, z], 0.025, 0.023, c.trim);
    rod(out, 'trim', [0.36, 4.74, z], [0.38, 5.02, z], 0.025, 0.023, c.trim);
    if (detail < 2) return;
    const digits = { 1: [1, 2], 4: [1, 2, 5, 6], 8: [0, 1, 2, 3, 4, 5, 6] };
    const segs = [
      [
        [0, 1],
        [1, 1],
      ],
      [
        [1, 1],
        [1, 0.5],
      ],
      [
        [1, 0.5],
        [1, 0],
      ],
      [
        [1, 0],
        [0, 0],
      ],
      [
        [0, 0],
        [0, 0.5],
      ],
      [
        [0, 0.5],
        [0, 1],
      ],
      [
        [0, 0.5],
        [1, 0.5],
      ],
    ];
    for (const [i, n] of [...'1841'].entries())
      for (const index of digits[n]) {
        const pt = ([x, y]) => [(i - 1.85) * 0.146 + x * 0.088, 4.19 + y * 0.148, z];
        rod(out, 'trim', ...segs[index].map(pt), 0.016, 0.022, c.trim);
      }
  }

  function build(out, detail) {
    const curve = [
      [-0.5, eave],
      [-0.519, 3.47],
      [-0.492, 3.64],
      [-0.431, 3.73],
      [-0.372, 3.92],
      [-0.299, 4.0],
      [-0.237, 4.04],
      [-0.176, 4.173],
      [-0.145, 4.46],
      [-0.087, 4.56],
      [0, 4.77],
    ];
    const crest = chapel
      ? [
          ...curve,
          ...curve
            .slice(0, -1)
            .reverse()
            .map(([x, y]) => [-x, y]),
        ].map(([x, y]) => [x * w, y])
      : [
          [left, eave],
          [0, ridge],
          [right, eave],
        ];
    frontArch(out, crest, detail);
    plane(
      out,
      'wall',
      [
        [left, site.base],
        [left, eave],
        ...(chapel ? [] : [[0, ridge]]),
        [right, eave],
        [right, site.base],
      ],
      rear,
      c.wall,
      south,
    );
    polygon(
      out,
      'stone',
      [
        [left, site.base, rear + 0.014],
        [right, site.base, rear + 0.014],
        [right, chapel ? 0.49 : 0.44, rear + 0.014],
        [left, chapel ? 0.49 : 0.44, rear + 0.014],
      ],
      south,
    );
    for (const x of [left, right]) side(out, x, [Math.sign(x), 0, 0], detail);
    const inset = ([x, y]) => [x * 0.975, y - (chapel ? 0.121 : 0.081)];
    for (const [i, a] of crest.slice(0, -1).entries()) {
      const b = crest[i + 1];
      polygon(
        out,
        'trim',
        [
          [...a, front - 0.024],
          [...b, front - 0.024],
          [...inset(b), front - 0.024],
          [...inset(a), front - 0.024],
        ],
        north,
        c.trim,
      );
      polygon(
        out,
        'wall',
        [
          [...a, front],
          [...b, front],
          [...b, front + 0.145],
          [...a, front + 0.145],
        ],
        up,
      );
    }
    roof(out, detail);
    if (chapel) {
      frontWindow(out, 0, 2.42, 0.43, 0.51, detail);
      frontWindow(out, 0, 3.63, 0.29, 0.44, detail, true);
      frontWindow(out, 0, 4.29, 0.148, 0.188, detail, true);
      chapelTower(out, detail);
    } else {
      rect(out, 'trim', left, eave - 0.12, right, eave + 0.022, front - 0.039);
      for (const x of [-0.88, 0.88]) frontWindow(out, x, 4.08, 0.367, 0.49, detail);
      frontWindow(out, 0, 5.22, 0.17, 0.19, detail, true);
      if (detail > 0) forgeRelief(out, detail);
    }
  }

  const buildSkyline = (out) => build(out, 0);
  const buildDistrict = (out) => build(out, 1);
  const buildStreet = (out) => build(out, 2);
  const buildCloseup = (out) => build(out, 3);
  const buildMaster = buildCloseup;

  return { surfaces, buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster };
}
