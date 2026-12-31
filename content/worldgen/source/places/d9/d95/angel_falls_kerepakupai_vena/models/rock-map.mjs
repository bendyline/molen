/** The size of the drawn rock (rock-texture.mjs) on the ground, and its mean color in linear light. */
export const ROCK_WIDTH = 128;
export const ROCK_HEIGHT = 96;
export const rockTint = [0.4755, 0.4701, 0.4612];

/** Where a face that stands by itself lies on the drawn rock: seen along the axis it faces most. */
export function rockMap([x, y, z], normal) {
  const [a, b, c] = normal.map(Math.abs);
  if (b > a && b > c) return [x / ROCK_WIDTH, z / ROCK_HEIGHT];
  return [(a > c ? z : x) / ROCK_WIDTH, -y / ROCK_HEIGHT];
}
