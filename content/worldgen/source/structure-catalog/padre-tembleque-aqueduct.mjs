import {
  facade,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  channel: { slot: 'roof', graph: 'earth_adobe', roughness: 0.97 },
};

const masonry = rgb('a59177');
const roughGrey = rgb('8f8476');
const dressed = rgb('b8a591');
const invert = rgb('887861');
export function aqueductBuilders(site) {
  const frame = facade(site.north, site.axis);
  const p = frame.P;
  const d = site.deckWidth * 0.5;
  const y = (u) => site.deckStart + site.deckSlope * u;
  const n = site.bays.length;

  function deck(out, detail) {
    const edge = (u, v, t, thick) => {
      const a = y(0),
        b = y(site.span);
      const end = site.span;
      quad4(
        out,
        'ashlar',
        p(0, a - thick, v),
        p(end, b - thick, v),
        p(end, b, v),
        p(0, a, v),
        dressed,
      );
      quad4(
        out,
        'ashlar',
        p(end, b - thick, u),
        p(0, a - thick, u),
        p(0, a, u),
        p(end, b, u),
        dressed,
      );
      quad4(out, 'ashlar', p(0, a, v), p(end, b, v), p(end, b, u), p(0, a, u), t);
    };
    if (detail < 2 || site.channelWidth === 0) {
      edge(-d - 0.036, d + 0.036, dressed, 0.32);
      return;
    }
    const mouth = site.channelWidth * 0.5;
    edge(mouth, d + 0.042, dressed, 0.41);
    edge(-d - 0.042, -mouth, dressed, 0.41);
    quad4(
      out,
      'channel',
      p(0, y(0) - 0.4, mouth),
      p(site.span, y(site.span) - 0.4, mouth),
      p(site.span, y(site.span) - 0.4, -mouth),
      p(0, y(0) - 0.4, -mouth),
      invert,
    );
  }

  function span(out, bay, level) {
    const { center, spring, clearWidth, rise } = bay;
    const half = clearWidth / 2;
    const nearCenter = Math.abs(bay.index - site.mainArch) < 20;
    const silhouette = n <= 54 || nearCenter ? 3 : 2;
    const arch = roundArch(half, [silhouette, 5, 9, 14][level]);
    for (let i = 1; i < arch.length; i++) {
      const [du, a] = arch[i - 1],
        [dv, b] = arch[i];
      const u = center + du,
        v = center + dv,
        h = spring + (a / half) * rise,
        k = spring + (b / half) * rise;
      const topU = y(u) - 0.23,
        topV = y(v) - 0.23;
      quad4(out, 'rubble', p(u, h, d), p(v, k, d), p(v, topV, d), p(u, topU, d), masonry);
      quad4(out, 'rubble', p(v, k, -d), p(u, h, -d), p(u, topU, -d), p(v, topV, -d), masonry);
      if (level > 0)
        quad4(out, 'ashlar', p(v, k, d), p(u, h, d), p(u, h, -d), p(v, k, -d), roughGrey);
      if (level > 1) {
        const radius = 0.33 + (bay.index === site.mainArch ? 0.19 : 0);
        const shift = (a) => a * (1 + radius / half);
        for (const side of [-1, 1]) {
          const front = side * (d + 0.041);
          const a0 = p(u, h, front),
            b0 = p(v, k, front);
          const a1 = p(center + shift(du), h + radius * 0.81, front);
          const b1 = p(center + shift(dv), k + radius * 0.81, front);
          if (side > 0) quad4(out, 'ashlar', a0, b0, b1, a1, dressed);
          else quad4(out, 'ashlar', b0, a0, a1, b1, dressed);
        }
      }
    }
  }

  function solidPier(out, left, right, index, level) {
    const base = site.pierBases[index];
    const toe = site.pierHeads[index];
    const toeLeft = left - (index > 0 ? 0.26 : 0),
      toeRight = right + (index < n ? 0.26 : 0);
    const depth = d + (level >= 2 ? 0.39 : 0.2);
    const topL = y(left) - 0.23,
      topR = y(right) - 0.23;
    const lower = (u, v) => p(u, base, v);
    const upper = (u, v) => p(u, toe, v);
    for (const side of [-1, 1]) {
      const face = side * d;
      const wider = side * depth;
      const a = lower(toeLeft, wider),
        b = lower(toeRight, wider),
        c = upper(right, face),
        k = upper(left, face);
      const l = p(left, topL, face),
        r = p(right, topR, face);
      if (level === 0) {
        if (side > 0) quad4(out, 'rubble', a, b, r, l, masonry);
        else quad4(out, 'rubble', b, a, l, r, masonry);
        continue;
      }
      if (side > 0) {
        quad4(out, 'rubble', a, b, c, k, roughGrey);
        quad4(out, 'rubble', k, c, r, l, masonry);
      } else {
        quad4(out, 'rubble', b, a, k, c, roughGrey);
        quad4(out, 'rubble', c, k, l, r, masonry);
      }
    }
    if (level === 0) return;
    quad4(
      out,
      'rubble',
      lower(toeLeft, -depth),
      lower(toeLeft, depth),
      upper(left, d),
      upper(left, -d),
      roughGrey,
    );
    quad4(
      out,
      'rubble',
      lower(toeRight, depth),
      lower(toeRight, -depth),
      upper(right, -d),
      upper(right, d),
      roughGrey,
    );
    quad4(
      out,
      'rubble',
      upper(left, -d),
      upper(left, d),
      p(left, topL, d),
      p(left, topL, -d),
      masonry,
    );
    quad4(
      out,
      'rubble',
      upper(right, d),
      upper(right, -d),
      p(right, topR, -d),
      p(right, topR, d),
      masonry,
    );
    if (level >= 2 && index > 0 && index < n && y((left + right) * 0.5) - base > 9) {
      const h = toe + 0.42;
      fbox(
        out,
        'ashlar',
        frame,
        left - 0.13,
        right + 0.13,
        h - 0.25,
        h + 0.03,
        -d - 0.12,
        d + 0.12,
        dressed,
      );
    }
  }

  function build(out, level) {
    for (const bay of site.bays) span(out, bay, level);
    for (let i = 0; i <= n; i++) {
      const a = i > 0 ? site.bays[i - 1] : undefined;
      const b = i < n ? site.bays[i] : undefined;
      solidPier(
        out,
        a ? a.center + a.clearWidth / 2 : 0,
        b ? b.center - b.clearWidth / 2 : site.span,
        i,
        level,
      );
    }
    deck(out, level);
    if (site.waterBox) {
      const box = site.waterBox;
      const f = facade(box.center, site.axis);
      const h = box.grade + 2.88;
      const foot = box.foundationY ?? box.grade - 0.53;
      fbox(out, 'rubble', f, -2.1, 2.1, foot, h, -1.9, 1.9, masonry);
      fbox(out, 'ashlar', f, -2.23, 2.23, h - 0.13, h + 0.13, -2.03, 2.03, dressed);
      const roof = [
        f.P(-2.12, h + 0.12, 1.96),
        f.P(2.12, h + 0.12, 1.96),
        f.P(2.12, h + 0.12, -1.96),
        f.P(-2.12, h + 0.12, -1.96),
      ];
      for (let i = 0; i < 4; i++)
        tri(out, 'rubble', roof[i], roof[(i + 1) % 4], f.P(0, h + 1.55, 0), roughGrey);
    }
  }

  return {
    buildSkyline: (out) => build(out, 0),
    buildDistrict: (out) => build(out, 1),
    buildStreet: (out) => build(out, 2),
    buildCloseup: (out) => build(out, 3),
    buildMaster: (out) => build(out, 3),
  };
}
