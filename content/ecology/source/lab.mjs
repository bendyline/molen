/** CIELAB (D65) of an sRGB hex color and back, for palettes set by measured lightness and chroma. */
const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toEncoded = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
const inverse = (t) => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27));

/** Linear light of `#rrggbb`. */
export const linearFromHex = (hex) =>
  [1, 3, 5].map((i) => toLinear(Number.parseInt(hex.slice(i, i + 2), 16) / 255));

/** `#rrggbb` of linear light, clamped to what sRGB holds. */
export const hexFromLinear = (rgb) =>
  `#${rgb
    .map((v) =>
      Math.round(255 * Math.min(1, Math.max(0, toEncoded(Math.max(v, 0)))))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

/** `[L*, a*, b*]` of `#rrggbb`. */
export function toLab(hex) {
  const [r, g, b] = linearFromHex(hex);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/** `#rrggbb` of `[L*, a*, b*]`, clamped to what sRGB holds. */
export function fromLab([l, a, b]) {
  const y = (l + 16) / 116;
  const X = 0.95047 * inverse(y + a / 500);
  const Y = inverse(y);
  const Z = 1.08883 * inverse(y - b / 200);
  return hexFromLinear([
    3.2406 * X - 1.5372 * Y - 0.4986 * Z,
    -0.9689 * X + 1.8758 * Y + 0.0415 * Z,
    0.0557 * X - 0.204 * Y + 1.057 * Z,
  ]);
}
