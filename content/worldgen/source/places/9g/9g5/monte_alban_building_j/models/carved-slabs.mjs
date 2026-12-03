import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

/** Abstract pecked marks evoke documented slabs without assigning glyph readings. */
export function carvePanels(out, walls, level) {
  if (level === 0) return;
  const stoneTones = [
    [0.625, 0.551, 0.44],
    [0.57, 0.574, 0.503],
    [0.643, 0.617, 0.516],
    [0.515, 0.502, 0.413],
  ];
  const deep = [0.32, 0.299, 0.242];
  const warm = [0.414, 0.367, 0.278];
  const relief = [0.742, 0.683, 0.545];
  for (const [wallIndex, wall] of walls.entries()) {
    const count = wall.length > 6 ? 4 : 2;
    for (let i = 0; i < count; i++) {
      const sample = wallIndex * 19 + i * 7;
      const center = (i + 0.52) / count;
      const width = 0.64 + (sample % 4) * 0.105;
      const y = wall.base + 0.24 + (sample % 5) * 0.073;
      const h = 0.65 + ((sample * 7) % 6) * 0.052;
      const point = (u, v, d) => wall.at(center + ((u - 0.5) * width) / wall.length, y + v * h, d);
      const patch = (name, pts, color, d) =>
        quad(
          out,
          name,
          pts.map(([u, v]) => point(u, v, d)),
          wall.normal,
          color,
        );
      patch(
        'slab',
        [
          [0.04, 0.0],
          [1, 0.05],
          [0.955, 0.97],
          [0.08, 1],
        ],
        stoneTones[(sample + 1) % stoneTones.length],
        0.021,
      );
      if (level === 1) continue;
      const line = (a, b, w, color = deep) => {
        const [u, v] = a,
          [m, n] = b;
        const d = Math.hypot(u - m, v - n);
        const dx = ((n - v) * w) / d,
          dy = ((u - m) * w) / d;
        patch(
          'slab',
          [
            [u - dx, v - dy],
            [m - dx, n - dy],
            [m + dx, n + dy],
            [u + dx, v + dy],
          ],
          color,
          0.037,
        );
      };
      const sketch = [
        [
          [0.19, 0.34],
          [0.25, 0.48],
          [0.39, 0.48],
          [0.39, 0.64],
          [0.57, 0.65],
          [0.69, 0.57],
          [0.71, 0.37],
          [0.54, 0.32],
          [0.44, 0.4],
        ],
        [
          [0.18, 0.68],
          [0.34, 0.7],
          [0.34, 0.58],
          [0.57, 0.58],
          [0.57, 0.66],
          [0.77, 0.65],
          [0.79, 0.48],
          [0.69, 0.38],
          [0.53, 0.4],
          [0.53, 0.26],
        ],
        [
          [0.23, 0.36],
          [0.36, 0.33],
          [0.49, 0.48],
          [0.68, 0.46],
          [0.78, 0.55],
          [0.71, 0.68],
          [0.54, 0.69],
          [0.46, 0.62],
          [0.52, 0.54],
        ],
      ][sample % 3];
      for (let k = 0; k < sketch.length - 1; k++) {
        const a = sketch[k],
          b = sketch[k + 1];
        line(a, b, 0.024, k % 3 === 0 ? warm : deep);
        if (level === 3 && k % 3 !== 0)
          line([a[0], a[1] - 0.034], [b[0], b[1] - 0.034], 0.009, relief);
      }
      if (level === 3)
        for (let k = 0; k < 3 + (i % 3); k++) {
          const x = 0.27 + k * 0.138,
            y = 0.19 + ((sample + k) % 2) * 0.04;
          patch(
            'slab',
            [
              [x - 0.014, y],
              [x, y - 0.02],
              [x + 0.024, y],
              [x, y + 0.023],
            ],
            warm,
            0.037,
          );
        }
    }
  }
}
