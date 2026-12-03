import {
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const reveal = rgb('9c9889'),
  paper = rgb('e5dfd2');
function face(out, slot, F, l, r, lo, hi, d, color) {
  if (r - l <= 0.001 || hi - lo <= 0.001) return;
  quad4(out, slot, F.P(l, lo, d), F.P(r, lo, d), F.P(r, hi, d), F.P(l, hi, d), color);
}

function window(out, F, { width, center, low, high, door }, lod, shade, overlay) {
  const l = center - width / 2,
    r = center + width / 2,
    depth = overlay ? 0.028 : lod > 1 ? -0.16 : 0.019;
  const d = door ? 0.15 : 0.11;
  const tone = door ? shade.timber : shade.glass;
  const trim = 0.091;
  const slot = door ? 'timber' : 'glazing';
  face(out, slot, F, l, r, low, high, depth, tone);
  if (lod < 2) return;
  if (!overlay) {
    for (const [a, b, y, Y] of [
      [l, r, low, low],
      [r, r, low, high],
      [r, l, high, high],
      [l, l, high, low],
    ]) {
      quad4(
        out,
        'dressings',
        F.P(a, y),
        F.P(b, Y),
        F.P(b, Y, depth - 0.003),
        F.P(a, y, depth - 0.003),
        reveal,
      );
    }
  }
  for (const [a, b, y, Y] of [
    [l - trim, l + 0.034, low - 0.07, high + 0.09],
    [r - 0.034, r + trim, low - 0.07, high + 0.09],
    [l + 0.025, r - 0.025, high - 0.036, high + trim],
    [l - 0.18, r + 0.18, low - 0.088, low + 0.038],
  ]) {
    if (lod === 2) face(out, 'dressings', F, a, b, y, Y, overlay ? 0.037 : 0.038, paper);
    else fbox(out, 'dressings', F, a, b, y, Y, 0.017, d, paper);
  }
  const strip = door ? 0.028 : 0.035,
    bar = low + (high - low) * (door ? 0.75 : 0.65);
  face(
    out,
    'timber',
    F,
    center - strip,
    center + strip,
    low + 0.033,
    high - 0.032,
    depth + 0.011,
    door ? shade.steps : paper,
  );
  face(out, 'timber', F, l + 0.031, r - 0.031, bar - 0.036, bar + 0.036, depth + 0.012, paper);
  if (lod === 3 && !door) {
    face(
      out,
      'timber',
      F,
      l + 0.024,
      r - 0.023,
      low + (high - low) * 0.37 - 0.022,
      low + (high - low) * 0.37 + 0.022,
      depth + 0.012,
      paper,
    );
  }
}

export function buildBays(out, F, windows, lod, base, eave, shade, { overlay = false } = {}) {
  const skin = (a, b, l, h) => face(out, 'wall', F, a, b, l, h, 0, shade.body);
  if (overlay) {
    for (const w of windows) window(out, F, w, lod, shade, true);
    return;
  }
  if (lod < 2) {
    skin(0, F.length, base, eave);
    if (lod === 1) for (const w of windows) window(out, F, w, lod, shade, false);
    return;
  }
  let rest = base;
  for (const band of [windows.filter((w) => w.low < 4.5), windows.filter((w) => w.low >= 4.5)]) {
    if (!band.length) continue;
    const lo = Math.min(...band.map((w) => w.low)),
      hi = Math.max(...band.map((w) => w.high)) + 0.03;
    skin(0, F.length, rest, lo);
    let previous = 0;
    for (const w of band.sort((a, b) => a.center - b.center)) {
      const l = w.center - w.width / 2,
        r = w.center + w.width / 2;
      skin(previous, l, lo, hi);
      skin(l, r, lo, w.low);
      skin(l, r, w.high, hi);
      window(out, F, w, lod, shade, false);
      previous = r;
    }
    skin(previous, F.length, lo, hi);
    rest = hi;
  }
  skin(0, F.length, rest, eave);
}
