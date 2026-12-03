import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const ochre = [0.77, 0.548, 0.307];
const rose = [0.6, 0.299, 0.235];
const roseLight = [0.722, 0.436, 0.336];
const terra = [0.48, 0.239, 0.2];
const cream = [0.89, 0.751, 0.548];
const parchment = [0.75, 0.609, 0.415];
const green = [0.471, 0.534, 0.436];
const greyBlue = [0.353, 0.435, 0.467];
const pale = [0.844, 0.695, 0.522];
const brown = [0.48, 0.33, 0.231];
const ref = 'palette:#ffffff';

/** Painted plaster uses the wall's meter frame and many small, flat color shapes. */
export function paletteCanvas(out, facade) {
  const polygon = (points, color, depth = 0.017) => {
    out.addConvexPolygon(
      'paint',
      ref,
      points.map(([u, y]) => facade.point(u, y, depth)),
      facade.normal,
      (p) => [p[0], p[1]],
      color,
    );
  };
  const rect = (u, y, w, h, color, depth) =>
    polygon(
      [
        [u, y],
        [u + w, y],
        [u + w, y + h],
        [u, y + h],
      ],
      color,
      depth,
    );
  const oval = (u, y, a, b, color, phase = 0, segments = 8, height = 0.027) =>
    polygon(
      Array.from({ length: segments }, (_, i) => {
        const t = (i * 2 * Math.PI) / segments + phase;
        return [u + a * Math.cos(t), y + b * Math.sin(t)];
      }),
      color,
      height,
    );
  const stroke = (a, b, width, color, depth = 0.039) => {
    const [x, y] = a,
      [u, v] = b,
      length = Math.hypot(u - x, v - y);
    const dx = ((v - y) * width) / (2 * length),
      dy = ((x - u) * width) / (2 * length);
    const points = [
      [x + dx, y + dy],
      [x - dx, y - dy],
      [u - dx, v - dy],
      [u + dx, v + dy],
    ];
    quad(
      out,
      'paint',
      points.map(([s, h]) => facade.point(s, h, depth)),
      facade.normal,
      color,
    );
  };
  return { polygon, rect, oval, stroke };
}

function volute(c, u, y, r, s, thickness, pigment, level) {
  const steps = level === 1 ? 4 : level === 2 ? 6 : 11;
  const point = (i) => {
    const t = i / steps;
    return [
      u + s * r * (1 - t * 0.82) * Math.cos(t * 1.7 * Math.PI),
      y + r * (1 - t * 0.82) * 0.62 * Math.sin(t * 1.7 * Math.PI),
    ];
  };
  for (let j = 0; j < steps; j++) c.stroke(point(j), point(j + 1), thickness, pigment, 0.042);
}

function column(c, x, bottom, top, level) {
  const shaft = top - bottom;
  c.rect(x - 0.32, bottom - 0.22, 0.64, 0.24, brown, 0.022);
  c.rect(x - 0.27, bottom + 0.02, 0.54, shaft, ochre, 0.022);
  if (level === 0) return;
  c.rect(x - 0.19, bottom + 0.08, 0.33, shaft - 0.14, roseLight, 0.024);
  c.rect(x + 0.13, bottom + 0.02, 0.12, shaft, terra, 0.026);
  c.rect(x - 0.19, bottom + 0.08, 0.074, shaft - 0.14, pale, 0.027);
  c.rect(x - 0.35, top - 0.02, 0.7, 0.13, cream, 0.027);
  c.rect(x - 0.31, top - 0.23, 0.62, 0.16, parchment, 0.026);
  if (level >= 2) {
    volute(c, x - 0.22, top - 0.25, 0.16, -1, 0.056, cream, level);
    volute(c, x + 0.22, top - 0.25, 0.16, 1, 0.055, cream, level);
    for (let i = 1; i < 4; i++) c.rect(x - 0.22 + i * 0.109, top - 0.37, 0.02, 0.25, brown, 0.03);
  }
}

function sashSurround(c, u, y, level) {
  c.rect(u - 0.86, y - 0.075, 1.72, 2.19, ochre, 0.021);
  if (level === 0) return;
  c.rect(u - 0.77, y - 0.013, 1.54, 2.06, cream, 0.023);
  c.rect(u - 0.89, y - 0.16, 1.78, 0.1, terra, 0.03);
  c.rect(u - 0.899, y + 1.91, 1.798, 0.084, rose, 0.032);
  const a = [u - 0.58, y + 2.06],
    b = [u - 0.32, y + 2.185],
    d = [u + 0.29, y + 2.185],
    e = [u + 0.58, y + 2.06];
  for (const [p, q] of [
    [a, b],
    [b, d],
    [d, e],
  ])
    c.stroke(p, q, 0.086, cream, 0.04);
  if (level >= 2) {
    volute(c, u - 0.69, y + 2.04, 0.218, -1, 0.04, cream, level);
    volute(c, u + 0.69, y + 2.04, 0.218, 1, 0.04, cream, level);
    c.oval(u, y + 2.16, 0.23, 0.139, rose, 0.14, 7, 0.042);
  }
}

function drapedFigure(c, x, y, h, side, i, level) {
  const tone = [parchment, cream, pale][i % 3];
  const dress = [greyBlue, roseLight, green][i % 3];
  const place = (u, v) => [x + side * h * u, y + h * v];
  const shape = (points, color, dep) =>
    c.polygon(
      points.map(([u, v]) => place(u, v)),
      color,
      dep,
    );
  const head = place(0.045, 0.88);
  c.oval(...head, 0.12 * h, 0.15 * h, brown, 0, 7, 0.04);
  c.oval(...place(0.061, 0.887), 0.093 * h, 0.125 * h, tone, 0.17, 8, 0.047);
  shape(
    [
      [-0.23, 0.7],
      [-0.05, 0.742],
      [0.21, 0.669],
      [0.19, 0.47],
      [0.29, 0.17],
      [0.14, 0.075],
      [-0.24, 0.11],
      [-0.275, 0.27],
      [-0.15, 0.52],
    ],
    dress,
    0.048,
  );
  shape(
    [
      [-0.17, 0.69],
      [0.04, 0.723],
      [0.22, 0.64],
      [0.07, 0.49],
      [-0.13, 0.53],
    ],
    tone,
    0.049,
  );
  shape(
    [
      [-0.11, 0.56],
      [0.02, 0.47],
      [-0.02, 0.29],
      [0.137, 0.12],
      [-0.18, 0.14],
      [-0.19, 0.35],
    ],
    rose,
    0.051,
  );
  shape(
    [
      [0.057, 0.464],
      [0.191, 0.427],
      [0.273, 0.17],
      [0.08, 0.15],
      [0.035, 0.297],
    ],
    parchment,
    0.052,
  );
  c.stroke(place(-0.13, 0.678), place(-0.33, 0.55), 0.091 * h, tone, 0.061);
  c.stroke(place(-0.33, 0.55), place(-0.37, 0.43), 0.065 * h, tone, 0.061);
  c.stroke(place(0.146, 0.657), place(0.28, 0.535), 0.085 * h, pale, 0.061);
  c.stroke(place(0.28, 0.535), place(0.36, 0.645), 0.065 * h, pale, 0.061);
  if (level === 3) {
    c.stroke(place(0.073, 0.924), place(0.11, 0.917), 0.021 * h, brown, 0.061);
    c.stroke(place(0.128, 0.896), place(0.124, 0.866), 0.018 * h, terra, 0.061);
    for (const s of [-1, 1])
      c.stroke(
        place(-0.08 + s * 0.085, 0.32),
        place(0.014 + s * 0.074, 0.143),
        0.024 * h,
        cream,
        0.062,
      );
  }
}

function paintedScene(c, x, y, i, level) {
  c.oval(x, y + 0.46, 0.8, 0.55, roseLight, i * 0.12, 10, 0.024);
  c.oval(x - 0.3, y + 0.61, 0.62, 0.42, rose, i * 0.29, 9, 0.025);
  c.oval(x + 0.31, y + 0.72, 0.39, 0.42, cream, 0.16, 10, 0.026);
  c.oval(x - 0.43, y + 0.28, 0.48, 0.24, terra, 0.41, 8, 0.027);
  c.oval(x + 0.47, y + 0.24, 0.4, 0.24, parchment, 0.11, 8, 0.029);
  if (level < 2) return;
  const direction = i % 2 === 0 ? 1 : -1;
  drapedFigure(c, x + 0.15 * direction, y + 0.05, 0.92, direction, i, level);
  if (level === 3 && i % 3 !== 2)
    drapedFigure(c, x - 0.54 * direction, y + 0.17, 0.63, -direction, i + 1, level);
  volute(c, x + 0.5, y + 0.85, 0.2, 1, 0.046, cream, level);
  volute(c, x - 0.55, y + 0.42, 0.22, -1, 0.046, pale, level);
  if (level === 3) {
    c.oval(x + 0.02, y + 0.025, 0.41, 0.095, greyBlue, 0, 7, 0.05);
    for (const a of [-1, 1]) {
      c.stroke([x + a * 0.14, y + 0.064], [x + a * 0.27, y + 0.31], 0.034, parchment, 0.062);
      c.stroke([x + a * 0.27, y + 0.31], [x + a * 0.45, y + 0.36], 0.034, cream, 0.062);
    }
  }
}

export function paintHall(out, facade, centers, level, height) {
  const c = paletteCanvas(out, facade);
  const bottom = 4.45,
    top = height - 0.23,
    w = facade.length;
  if (level >= 1) {
    c.rect(0.04, bottom + 0.06, w - 0.08, top - bottom - 0.07, [0.635, 0.493, 0.35], 0.01);
    c.rect(0.072, bottom + 0.07, w - 0.144, 0.28, parchment, 0.018);
    c.rect(0.075, top - 0.26, w - 0.15, 0.26, green, 0.02);
    c.rect(0.09, top - 0.12, w - 0.18, 0.072, brown, 0.022);
  }
  for (const [i, u] of centers.entries()) {
    if (level >= 1) {
      c.rect(
        u - 1.12,
        bottom + 0.31,
        2.24,
        top - bottom - 0.55,
        i % 2 === 0 ? roseLight : rose,
        0.015,
      );
      sashSurround(c, u, 4.99, level);
      sashSurround(c, u, 7.94, level);
      if (level > 1 || i % 2 === 0) paintedScene(c, u, 6.923, i + facade.ordinal, level);
      if (level >= 2) {
        volute(c, u, 4.77, 0.19, 1, 0.04, cream, level);
        for (const s of [-1, 1]) volute(c, u + s * 0.65, 10.31, 0.22, s, 0.04, cream, level);
      }
    }
  }
  const divisions = [
    centers[0] - 1.89,
    ...centers.slice(1).map((x, i) => (x + centers[i]) / 2),
    centers.at(-1) + 1.89,
  ];
  for (const u of divisions.filter((x) => x > 0.36 && x < facade.length - 0.36)) {
    column(c, u, bottom + 0.21, top - 0.12, level);
    if (level >= 2) {
      if (level === 3) paintedScene(c, u, 5.52, Math.floor(u + facade.ordinal), level);
      c.oval(u, bottom + 0.51, 0.22, 0.24, cream, 0.17, 7, 0.044);
    }
  }
}
