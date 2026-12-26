import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  buildMohenjoDaro,
  surfaces,
} from '../../../../../structure-catalog/mohenjo-daro-brick-remains.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

const footing = site.footingDepth ?? 0.6;
const wallColors = [rgb('a2846e'), rgb('aa917a'), rgb('b6a186'), rgb('957763')];
const crownColor = rgb('aa917a');
const endColor = rgb('957763');
const skylineJoin = 1.201;
const skylineCrownError = 0.55;

const monumentOnly = { ...site, runs: [] };

// A Skyline wall preserves the plan's long masonry bands and the broad slope. The original
// survey-free 1.2 m interruptions in a band return at District, before individual bays can be seen.
function skylineChains(runs) {
  const bands = new Map();
  for (const [index, run] of runs.entries()) {
    const axis = run.a[0] !== run.b[0] ? 0 : 1;
    const reversed = run.a[axis] > run.b[axis];
    const start = reversed ? run.b : run.a;
    const end = reversed ? run.a : run.b;
    const from = reversed ? run.last : run.first;
    const to = reversed ? run.first : run.last;
    const coordinate = start[1 - axis];
    const key = axis + ':' + coordinate;
    const band = bands.get(key) ?? [];
    band.push({
      index,
      axis,
      coordinate,
      start,
      end,
      from,
      to,
      width: run.w,
      height: run.h,
      startsAtRoute: reversed ? run.endsAtRoute : run.startsAtRoute,
      endsAtRoute: reversed ? run.startsAtRoute : run.endsAtRoute,
    });
    bands.set(key, band);
  }

  const groups = [];
  for (const band of bands.values()) {
    band.sort((a, b) => a.start[a.axis] - b.start[b.axis]);
    let group = [];
    for (const next of band) {
      const previous = group.at(-1);
      if (previous) {
        const { axis } = next;
        const gap = next.start[axis] - previous.end[axis];
        const first = group[0];
        const start = first.start[axis];
        const span = next.end[axis] - start;
        const top = first.from + first.height;
        const rise = next.to + next.height - top;
        const error = Math.max(
          ...[...group, next].flatMap((part) => [
            Math.abs(part.from + part.height - (top + rise * ((part.start[axis] - start) / span))),
            Math.abs(part.to + part.height - (top + rise * ((part.end[axis] - start) / span))),
          ]),
        );
        if (
          previous.endsAtRoute ||
          next.startsAtRoute ||
          gap < -0.01 ||
          gap > skylineJoin ||
          error > skylineCrownError
        ) {
          groups.push(group);
          group = [];
        }
      }
      group.push(next);
    }
    if (group.length) groups.push(group);
  }
  return groups;
}

function skylineWall(out, chain, fullTop) {
  const first = chain[0];
  const last = chain.at(-1);
  const face = wallFace(first.start, last.end);
  const radius = Math.max(...chain.map((part) => part.width)) / 2;
  const color = wallColors[first.index % wallColors.length];
  const a = [
    face.P(0, first.from - footing, -radius),
    face.P(0, first.from - footing, radius),
    face.P(0, first.from + first.height, fullTop ? radius : 0),
    face.P(0, first.from + first.height, -radius),
  ];
  const b = [
    face.P(face.length, last.to - footing, -radius),
    face.P(face.length, last.to - footing, radius),
    face.P(face.length, last.to + last.height, fullTop ? radius : 0),
    face.P(face.length, last.to + last.height, -radius),
  ];
  quad4(out, 'brick', a[1], b[1], b[2], a[2], color);
  if (fullTop) {
    quad4(out, 'brick', a[3], b[3], b[0], a[0], color);
    quad4(out, 'brick', a[2], b[2], b[3], a[3], crownColor);
    quad4(out, 'brick', a[0], a[1], a[2], a[3], endColor);
    quad4(out, 'brick', b[1], b[0], b[3], b[2], endColor);
  } else {
    quad4(out, 'brick', a[2], b[2], b[0], a[0], color);
    tri(out, 'brick', a[0], a[1], a[2], endColor);
    tri(out, 'brick', b[1], b[0], b[2], endColor);
  }
}

export function buildSkyline(out) {
  const bands = skylineChains(site.runs);
  const ranking = [...bands].sort((a, b) => {
    const length = (parts) => parts.at(-1).end[parts[0].axis] - parts[0].start[parts[0].axis];
    const peripheral = (parts) => (Math.abs(parts[0].coordinate) >= 37 ? 100 : 0);
    return length(b) + peripheral(b) - (length(a) + peripheral(a));
  });
  const monumentTriangles = site.stupa ? 160 : 0;
  const topCount = Math.max(0, Math.floor((1000 - monumentTriangles - bands.length * 6) / 4));
  const fullWidths = new Set(ranking.slice(0, topCount));
  for (const band of bands) skylineWall(out, band, fullWidths.has(band));
  if (site.stupa) buildMohenjoDaro(out, monumentOnly, 0);
}

function wall(out, w, detail) {
  const i = w.originalColorIndex;
  const F = wallFace(w.a, w.b);
  const a = w.first - footing;
  const b = w.last - footing;
  const lo = w.first + w.h;
  const hi = w.last + w.h;
  const r = w.w / 2;
  const span = F.length;
  const color = wallColors[i % wallColors.length];
  for (const k of [-1, 1]) {
    const d = k * r;
    const face = [F.P(0, a, d), F.P(span, b, d), F.P(span, hi, d), F.P(0, lo, d)];
    quad4(out, 'brick', ...(k === 1 ? face : face.reverse()), color);
  }
  quad4(
    out,
    'brick',
    F.P(0, lo, r),
    F.P(span, hi, r),
    F.P(span, hi, -r),
    F.P(0, lo, -r),
    crownColor,
  );
  quad4(out, 'brick', F.P(0, a, -r), F.P(0, a, r), F.P(0, lo, r), F.P(0, lo, -r), endColor);
  quad4(
    out,
    'brick',
    F.P(span, b, r),
    F.P(span, b, -r),
    F.P(span, hi, -r),
    F.P(span, hi, r),
    endColor,
  );
  if (detail > 1 && span > 2.1) {
    const count = Math.ceil(span / (detail === 3 ? 2.14 : 4.32));
    for (let j = 0; j < count; j++) {
      const t = (j + 0.08) / count;
      const h = lo + (hi - lo) * t;
      const w = r * (0.77 + ((j + i) % 4) * 0.065);
      fbox(
        out,
        'bed',
        F,
        span * t,
        span * ((j + 0.84) / count),
        h - 0.18,
        h + 0.08,
        -w,
        w,
        crownColor,
      );
    }
  }
}

function buildForeground(mesh, detail) {
  const out = withFootprintCaps(mesh);
  for (const run of site.runs) wall(out, run, detail);
  buildMohenjoDaro(mesh, monumentOnly, detail);
}

export const buildDistrict = (out) => buildForeground(out, 1);
export const buildStreet = (out) => buildForeground(out, 2);
export const buildCloseup = (out) => buildForeground(out, 3);
export const buildMaster = buildCloseup;
