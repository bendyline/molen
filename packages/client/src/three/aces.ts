// three's ACES matrices, and the inverse of a small matrix: what undoing the curve takes on either
// backend (display-curve.ts on WebGL, webgpu-display-fog.ts on WebGPU).

/** three's ACES matrices (ToneMappingFunctions.js), as rows. */
export const ACES_INPUT: readonly (readonly number[])[] = [
  [0.59719, 0.35458, 0.04823],
  [0.076, 0.90834, 0.01566],
  [0.0284, 0.13383, 0.83777],
];
export const ACES_OUTPUT: readonly (readonly number[])[] = [
  [1.60475, -0.53108, -0.07367],
  [-0.10208, 1.10813, -0.00605],
  [-0.00327, -0.07276, 1.07602],
];

/** The inverse of a 3×3 matrix given as rows. */
export function invert3(m: readonly (readonly number[])[]): number[][] {
  const [a = 0, b = 0, c = 0] = m[0] ?? [];
  const [d = 0, e = 0, f = 0] = m[1] ?? [];
  const [g = 0, h = 0, i = 0] = m[2] ?? [];
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  return [
    [(e * i - f * h) / det, (c * h - b * i) / det, (b * f - c * e) / det],
    [(f * g - d * i) / det, (a * i - c * g) / det, (c * d - a * f) / det],
    [(d * h - e * g) / det, (b * g - a * h) / det, (a * e - b * d) / det],
  ];
}
