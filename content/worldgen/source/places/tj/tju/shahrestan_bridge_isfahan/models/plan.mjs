// Original named lane and adjacent pedestrian polygon in the retained z15 map.
export const ends = [-52.1025, 52.1025];
export const planeBend = [-7.85, -3.303];
export const pedestalY = -8.2;
export const axisZ = (x) =>
  planeBend[1] *
  Math.max(
    0,
    1 - Math.abs(x - planeBend[0]) / Math.abs(ends[x < planeBend[0] ? 0 : 1] - planeBend[0]),
  );
export const datum = 1565;
export const deckEnds = [1.16, -0.45];
export const crossCamber = 2.65;
export function deckY(x) {
  const t = (x - ends[0]) / (ends[1] - ends[0]);
  return deckEnds[0] + (deckEnds[1] - deckEnds[0]) * t + 4 * crossCamber * t * (1 - t);
}
export const northLanding = { start: 52.04, end: 54.45, endY: -0.025, halfWidth: 1.04 };
