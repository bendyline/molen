import { quad4, roundArch } from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

/** The roof of the passage rises between native wall intersections at each transverse slice. */
export function passageRoof(out, F, passage, grade, segments, material) {
  const { plane, clip, width, spring, rise, header } = passage;
  const r = width / 2;
  const ring = roundArch(r, segments);
  const ends = (d) => {
    const hits = plane.flatMap((a, i) => {
      const b = plane[(i + 1) % plane.length];
      if (a[1] > d === b[1] > d) return [];
      const x = a[0] + ((d - a[1]) * (b[0] - a[0])) / (b[1] - a[1]);
      return !clip || (x >= clip[0] && x <= clip[1]) ? [x] : [];
    });
    if (hits.length !== 2)
      throw new Error('Suomenlinna passage does not cross the perimeter twice');
    return [Math.min(...hits), Math.max(...hits)];
  };
  for (let i = 0; i < segments; i++) {
    const [d, a] = ring[i],
      [e, b] = ring[i + 1];
    const [L, R] = ends(d),
      [M, N] = ends(e);
    const A = grade + spring + (a / r) * rise,
      B = grade + spring + (b / r) * rise;
    const Y = grade + header;
    const [p, q, s, t] = [F.P(L, A, d), F.P(M, B, e), F.P(N, B, e), F.P(R, A, d)];
    quad4(out, material.wall, p, q, F.P(M, Y, e), F.P(L, Y, d), material.wallColor);
    quad4(out, material.wall, s, t, F.P(R, Y, d), F.P(N, Y, e), material.wallColor);
    quad4(out, material.vault, q, p, t, s, material.vaultColor);
  }
  return ends;
}
