import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from './site-controls.json' with { type: 'json' };

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  panel: { slot: 'wall', graph: 'metal_stainless_beadblasted', roughness: 0.62, metallic: 0.14 },
  soffit: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.08 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.11 },
  window: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Great Hall glazing',
    roughness: 0.29,
    metallic: 0.14,
  },
};
const concrete = rgb('a19e99');
const roof = ['9fa6a4', 'acb0ad', 'a5aba8', 'abb2af'].map(rgb);
const silver = ['b8c1c1', 'c4cdca', 'ccd1ce', 'b2bcbd'].map(rgb);
const soffit = rgb('7c8585');
const dark = rgb('5e6869');
const glazing = ['526e77', '536c72', '577982', '5b7279'].map(rgb);
const baseDepth = -4.8;
export const museumOutline = controls.shell.outline;
export const ribbonOutline = controls.ribbon.outline;
export const lowMuseumParts = controls.low.map((p) => p.outline);
export const groundLevelOutlines = controls.groundRegions.map((p) => p.outline);
const soffitY = controls.overhangY;

function slab(out, shape, material, yAt, tint, reverse = false) {
  for (const indices of shape.roofTriangles) {
    const p = indices.map((i) => [shape.outline[i][0], yAt(i), shape.outline[i][1]]);
    if (reverse) tri(out, material, p[2], p[1], p[0], tint);
    else tri(out, material, p[0], p[1], p[2], tint);
  }
}
function wallBand(out, material, a, b, a0, b0, a1, b1, tint) {
  quad4(
    out,
    material,
    [a[0], a0, a[1]],
    [b[0], b0, b[1]],
    [b[0], b1, b[1]],
    [a[0], a1, a[1]],
    tint,
  );
}
function mainShell(out, detail) {
  const data = controls.shell;
  const ring = outwardRing(data.outline);
  const skyline = detail === 'skyline';
  const near = detail === 'street' || detail === 'closeup';
  const fine = detail === 'closeup';
  for (let n = 0; n < ring.length; n++) {
    const a = ring[n],
      b = ring[(n + 1) % ring.length];
    const fa = wallFace(a, b);
    const greatHall = Math.max(a[1], b[1]) > 64;
    const exposedExterior =
      (fa.normal[0] > 0.32 && a[0] > 36) || (fa.normal[0] < -0.38 && a[0] < -46);
    const bandStart = (p) => {
      if (greatHall) return 13.7 + 2.8 * Math.sin((p[0] + 11) * 0.047) + 0.032 * (p[1] - 80);
      return 7.55 + 2.5 * Math.sin((p[1] + 62) * 0.022);
    };
    const bandA = Math.max(soffitY + 0.6, bandStart(a)),
      bandB = Math.max(soffitY + 0.6, bandStart(b));
    wallBand(
      out,
      greatHall || exposedExterior ? 'window' : 'soffit',
      a,
      b,
      soffitY,
      soffitY,
      bandA,
      bandB,
      greatHall || exposedExterior ? glazing[n % 4] : soffit,
    );
    wallBand(out, 'panel', a, b, bandA, bandB, 20, 20, silver[n % 4]);
    if (skyline || fa.length < 0.6) continue;
    const min = Math.min(bandA, bandB);
    for (const y of greatHall ? [4.25, 8.58, 12.72] : near ? [bandA + 1.8, 16.83] : [16.72]) {
      const isSloped = y < 13 && !greatHall;
      const right = isSloped ? y + bandB - bandA : y;
      if (Math.max(y, right) > 19.6 || Math.min(y, right) < soffitY + 0.1) continue;
      beam(
        out,
        'soffit',
        fa.P(0.015, y, 0.07),
        fa.P(fa.length - 0.015, right, 0.07),
        near ? 0.12 : 0.23,
        0.12,
        dark,
      );
    }
    if (greatHall && fa.length > 1.1) {
      const count = Math.max(1, Math.round(fa.length / (near ? 2.52 : 5.65)));
      for (let j = 0; j < count; j++) {
        const u = (fa.length * (j + 0.08)) / count;
        const fraction = u / fa.length;
        const sill = soffitY + 0.045;
        const head = bandA + (bandB - bandA) * fraction - 0.03;
        beam(
          out,
          'panel',
          fa.P(u, sill, 0.055),
          fa.P(u, head, 0.076),
          near ? 0.105 : 0.2,
          0.17,
          silver[n % 4],
        );
      }
    }
    if (fine && greatHall && fa.length > 2.0) {
      const topA = bandA + 0.43;
      const topB = bandB + 0.43;
      beam(
        out,
        'panel',
        fa.P(0.045, topA, 0.092),
        fa.P(fa.length - 0.045, topB, 0.092),
        0.115,
        0.12,
        silver[3],
      );
    }
    if (near && exposedExterior && fa.length > 3.9) {
      const holeA = fa.length * (0.14 + (n % 3) * 0.07),
        holeB = fa.length * (0.88 - (n % 2) * 0.11);
      const y = min + 1.87 + (n % 5) * 0.64;
      quad4(
        out,
        'window',
        fa.P(holeA, y, 0.075),
        fa.P(holeB, y + 0.1, 0.075),
        fa.P(holeB, y + 0.28, 0.075),
        fa.P(holeA, y + 0.18, 0.075),
        glazing[n % 4],
      );
    }
  }
  slab(out, data, 'roof', () => 20, roof[2]);
  slab(out, data, 'soffit', () => soffitY, soffit, true);
  for (const wing of controls.low) {
    const ring = outwardRing(wing.outline);
    for (let n = 0; n < ring.length; n++) {
      const a = ring[n],
        b = ring[(n + 1) % ring.length];
      wallBand(out, 'panel', a, b, soffitY, soffitY, 13, 13, silver[1]);
    }
    slab(out, wing, 'roof', () => 13, roof[0]);
    slab(out, wing, 'soffit', () => soffitY, soffit, true);
  }
}

function recessedGroundFloor(out, detail) {
  const near = detail === 'street' || detail === 'closeup';
  for (const ground of controls.groundRegions) {
    const ring = outwardRing(ground.outline);
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      const lowA = ground.grade[ground.outline.indexOf(a)] + 0.27;
      const lowB = ground.grade[ground.outline.indexOf(b)] + 0.27;
      const glassHall = Math.max(a[1], b[1]) > 38 || Math.abs((a[0] + b[0]) / 2) > 38;
      wallBand(out, 'base', a, b, baseDepth, baseDepth, lowA, lowB, concrete);
      wallBand(
        out,
        glassHall ? 'window' : 'soffit',
        a,
        b,
        lowA,
        lowB,
        soffitY,
        soffitY,
        glassHall ? glazing[i % 4] : soffit,
      );
      const face = wallFace(a, b);
      if (glassHall && Math.min(a[1],b[1])>60 && Math.max(a[1],b[1])<62 && face.length>10){
        const m=face.length/2, y=(lowA+lowB)/2;
        for(const u of [-3,-1.5,0,1.5,3])beam(out,'panel',face.P(m+u,y-.13,.19),face.P(m+u,y+3.37,.19),.11,.11,silver[2]);
        beam(out,'panel',face.P(m-3.05,y+3.35,.19),face.P(m+3.05,y+3.35,.19),.22,.21,silver[2]);
      }
      if (!near || !glassHall || face.length < 1.8) continue;
      const count = Math.max(1, Math.round(face.length / 2.65));
      for (let bay = 0; bay < count; bay++) {
        const t = (bay + 0.08) / count;
        const u = t * face.length;
        const y = lowA + (lowB - lowA) * t;
        beam(
          out,
          'panel',
          face.P(u, y, 0.052),
          face.P(u, soffitY, 0.052),
          0.086,
          0.12,
          silver[i % 4],
        );
      }
    }
  }
}

function elevatedRibbon(out, detail) {
  const data = controls.ribbon;
  const ring = outwardRing(data.outline);
  const rise = data.outline.map(
    ([x, z]) =>
      20.8 + 8.77 * Math.cos((Math.PI * 0.5 * (z - 82.7)) / 19.0) + 0.23 * Math.sin(x * 0.33),
  );
  const max = Math.max(...rise);
  const yAt = (i) => rise[i] + 30 - max;
  const soffitAt = (i) => (i>=1 && i<=4) ? 19.87 : 19.82 + 0.15 * Math.sin(((data.outline[i][1] - 65) / 34) * Math.PI);
  for (let n = 0; n < ring.length; n++) {
    const a = ring[n],
      b = ring[(n + 1) % ring.length];
    const ia = data.outline.indexOf(a),
      ib = data.outline.indexOf(b);
    const la = soffitAt(ia),
      lb = soffitAt(ib),
      ha = yAt(ia),
      hb = yAt(ib);
    wallBand(out, 'panel', a, b, la, lb, ha, hb, silver[n % 4]);
    if (detail !== 'skyline' && Math.hypot(a[0] - b[0], a[1] - b[1]) > 1.1) {
      const face = wallFace(a, b);
      for (const z of detail === 'closeup'
        ? [0.14, 0.26, 0.36, 0.64, 0.76, 0.84]
        : [0.14, 0.36, 0.64, 0.84]) {
        const left = la + (ha - la) * z,
          right = lb + (hb - lb) * z;
        beam(
          out,
          'soffit',
          face.P(0.02, left, 0.06),
          face.P(face.length - 0.02, right, 0.06),
          0.064,
          0.1,
          soffit,
        );
      }
    }
  }
  // Tie the overhang into the curved hall with a tapered soffit over the forecourt.
  const inner = [1, 2, 3, 4];
  const seats = [[-6.914,99.8737],[-.6,92.1],[5.42,84.9],[12.03,61.1]];
  const deck = (j) => [...data.outline[inner[j]]];
  for(let j=1;j<inner.length;j++){
    const a=deck(j-1),b=deck(j),l=seats[j-1],r=seats[j];
    if(j===1)tri(out,'soffit',[a[0],19.87,a[1]],[r[0],19.87,r[1]],[b[0],19.87,b[1]],silver[1]);
    else quad4(out,'soffit',[a[0],19.87,a[1]],[l[0],19.87,l[1]],[r[0],19.87,r[1]],[b[0],19.87,b[1]],silver[1]);
    if(j===1)tri(out,'roof',[a[0],20.08,a[1]],[b[0],20.08,b[1]],[r[0],20.08,r[1]],roof[1]);
    else quad4(out,'roof',[a[0],20.08,a[1]],[b[0],20.08,b[1]],[r[0],20.08,r[1]],[l[0],20.08,l[1]],roof[1]);
    if(j===3)quad4(out,'panel',[b[0],19.87,b[1]],[r[0],19.87,r[1]],[r[0],20.08,r[1]],[b[0],20.08,b[1]],silver[0]);
    if(detail!=='skyline')beam(out,'panel',[b[0],19.92,b[1]],[r[0],19.92,r[1]],.32,.44,silver[2]);
  }
  slab(out, data, 'roof', yAt, roof[1]);
  slab(out, data, 'soffit', soffitAt, soffit, true);
}

function build(out, detail) {
  recessedGroundFloor(out, detail);
  mainShell(out, detail);
  elevatedRibbon(out, detail);
}
export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
