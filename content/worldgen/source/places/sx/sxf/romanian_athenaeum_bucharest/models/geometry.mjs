import {
  abox, extrude, facade, fan, fbox, gableRoof, lathe, opening, outwardRing, quad4,
  rgb, tri, wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beamPath, loft, radialRing } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { lettering } from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { plan } from './plan.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.85 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.76 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.89 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.65, metallic: 0.26 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.57, metallic: 0.21 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.10 },
  accents: { localRef: 'palette:#ffffff', name: 'Architectural insets', slot: 'trim', roughness: 0.87 },
};
const stone = rgb('d2c7ae');
const pale = rgb('e8e0c8');
const cream = rgb('ddd0b5');
const plinth = rgb('b9b3a5');
const stairs = rgb('cbc5b4');
const graphite = rgb('5d6766');
const zinc = rgb('849296');
const seam = rgb('697779');
const shadow = rgb('565549');
const windowTint = rgb('4f6064');
const doors = rgb('654b3d');
const mosaics = [rgb('9a7c53'), rgb('826449'), rgb('82725e'), rgb('a28864'), rgb('906d50')];
const { body, rear, front, dome, cupolas, footing, stair } = plan;

function band(out, F, low, high, depth, tint = pale) {
  fbox(out, 'trim', F, 0, F.length, low, high, -0.085, depth, tint);
}
function roofCap(out, ring, y, tint) {
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map(j => ring[j]);
    const upward = (b[1] - a[1]) * (c[0] - a[0]) > (b[0] - a[0]) * (c[1] - a[1]);
    tri(out, 'roof', ...(upward ? [a, b, c] : [a, c, b]).map(([x, z]) => [x, y, z]), tint);
  }
}
function mainShell(out, detail) {
  extrude(out, 'base', body, footing, 0.78, plinth, { top: false });
  extrude(out, 'wall', body, 0.78, 14.73, stone, { top: false });
  roofCap(out, body, 14.73, zinc);
  const ring = outwardRing(body);
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (F.length < 1.2) continue;
    band(out, F, 13.79, 14.69, 0.33);
    if (detail === 0) continue;
    band(out, F, 0.59, 0.88, 0.16, plinth);
    band(out, F, 7.15, 7.43, 0.18, cream);
    const frontSide = Math.min(ring[i][1], ring[(i + 1) % ring.length][1]) > 22;
    const bays = Math.max(2, Math.round(F.length / 5.4));
    const span = F.length / bays;
    for (let k = 0; k < bays; k++) {
      const u = span * (k + 0.5);
      const [x] = F.P(u, 0);
      if (frontSide && Math.abs(x - front.x) < 10.9) continue;
      if (detail > 1) {
        fbox(out, 'trim', F, u - span * 0.43, u - span * 0.34, 1.02, 13.86, 0.019, 0.34, cream);
        fbox(out, 'trim', F, u - span * 0.47, u - span * 0.30, 13.47, 13.84, 0.032, 0.40, pale);
      }
      for (const [y, height] of [[2.98, 3.68], [8.38, 3.65]])
        opening(out, F, u, y, detail > 1 ? 1.92 : 1.66, height, {
          head: detail > 1 ? 'round' : 'flat', glass: windowTint, frame: pale,
          frameWidth: detail > 1 ? 0.14 : 0, frameDepth: 0.17,
          mullions: detail > 1 ? 1 : 0, transoms: detail === 3 ? 1 : 0, d: 0.045,
        });
    }
  }
  extrude(out, 'wall', rear, 14.65, 15.88, cream, { top: false });
  roofCap(out, rear, 15.88, graphite);
}
function steps(out, detail) {
  const { toeProfile, centre, left, right, frontZ, toeZ, deck } = stair;
  const riseX = u => {
    const next = toeProfile.findIndex(p => p.u >= u);
    if (next === -1) return toeProfile.at(-1).y;
    if (next === 0) return toeProfile[0].y;
    const a = toeProfile[next - 1], b = toeProfile[next], f = (u - a.u) / (b.u - a.u);
    return a.y + f * (b.y - a.y);
  };
  const divisions = detail === 0 ? 5 : stair.steps;
  const points = detail < 2 ? [left, 0, right] : [left, ...toeProfile.map(p => p.u), right];
  const tread = n => toeZ + (frontZ - toeZ) * n / divisions;
  const level = (u, n) => riseX(u) + (deck - riseX(u)) * n / divisions;
  const position = (u, y, z) => [centre + u, y, z];
  for (let i = 0; i < divisions; i++) {
    const z0 = tread(i), z1 = tread(i + 1);
    for (let k = 0; k < points.length - 1; k++) {
      const a = points[k], b = points[k + 1], ay = level(a, i), by = level(b, i);
      quad4(out, 'base', position(a, ay, z0), position(b, by, z0), position(b, by, z1), position(a, ay, z1), stairs);
      const aBase = i === 0 ? footing : level(a, i - 1), bBase = i === 0 ? footing : level(b, i - 1);
      quad4(out, 'base', position(a, aBase, z0), position(b, bBase, z0), position(b, by, z0), position(a, ay, z0), plinth);
    }
    for (const u of [left, right]) {
      const y = level(u, i);
      const corners = [position(u, footing, z0), position(u, y, z0), position(u, y, z1), position(u, footing, z1)];
      if (u > 0) corners.reverse();
      quad4(out, 'base', ...corners, plinth);
    }
  }
  const half = front.width / 2;
  abox(out, 'base', [front.x - half, footing, front.frontWall - 0.03], [front.x + half, deck, front.z], stairs, { bottom: false });
}
function roundInset(out, slot, F, u, y, r, depth, tint, segments) {
  const circle = Array.from({ length: segments }, (_, i) => {
    const a = i * 2 * Math.PI / segments;
    return F.P(u + r * Math.cos(a), y + r * Math.sin(a), depth);
  });
  fan(out, slot, circle, tint);
}
function ionicColumn(out, x, z, detail) {
  const y = stair.deck;
  const rings = detail === 0 ? [[y, 0.76], [y + 11.78, 0.59]] : [
    [y + 0.24, 0.76], [y + 0.37, 0.77], [y + 0.57, 0.65],
    [y + 0.83, 0.61], [y + 10.92, 0.53], [y + 11.06, 0.58],
    [y + 11.28, 0.67], [y + 11.45, 0.76], [y + 11.76, 0.77],
  ];
  const n = [8, 10, 14, 36][detail];
  const profile = detail === 1 ? rings.filter((_, i) => i % 2 === 0) : rings;
  if (detail < 3) lathe(out, 'trim', [x, z], profile.map(([y, r]) => [y, r, r]), n, pale);
  else {
    const surface = profile.map(([height, radius], i) => radialRing(height, radius, radius, n, [x, z]).map(([rx, ry, rz], j) => {
      const factor = (i === 3 || i === 4) && j % 2 === 1 ? 0.954 : 1;
      return [x + (rx - x) * factor, ry, z + (rz - z) * factor];
    }));
    loft(out, 'trim', surface, pale);
  }
  if (detail === 0) return;
  abox(out, 'trim', [x - 0.83, y, z - 0.80], [x + 0.83, y + 0.25, z + 0.80], cream);
  abox(out, 'trim', [x - 0.91, y + 11.62, z - 0.73], [x + 0.91, y + 12, z + 0.73], pale);
  if (detail < 2) return;
  const F = facade([x, z], [1, 0]);
  for (const u of [-0.6, 0.6]) {
    roundInset(out, 'trim', F, u, y + 11.47, 0.258, 0.79, pale, 10);
    roundInset(out, 'accents', F, u, y + 11.47, 0.098, 0.797, cream, 8);
  }
}
function portico(out, detail) {
  const { x, z, frontWall, width } = front;
  const lo = x - width / 2, hi = x + width / 2;
  const y = stair.deck;
  for (const fraction of [-0.44, -0.264, -0.088, 0.088, 0.264, 0.44])
    ionicColumn(out, x + width * fraction, z - 0.94, detail);
  const beamsill = y + 11.87;
  abox(out, 'trim', [lo - 0.18, beamsill, frontWall - 0.36], [hi + 0.18, beamsill + 0.39, z + 0.12], pale);
  abox(out, 'wall', [lo - 0.22, beamsill + 0.39, frontWall - 0.39], [hi + 0.22, beamsill + 1.41, z + 0.16], cream);
  abox(out, 'trim', [lo - 0.44, beamsill + 1.39, frontWall - 0.51], [hi + 0.44, beamsill + 1.72, z + 0.40], pale);
  const roofBase = beamsill + 1.64;
  const ridge = roofBase + 4.43;
  gableRoof(out, 'roof', [x, frontWall - 0.1], [x, z + 0.05], width + 0.68, roofBase, ridge, graphite,
    { overhang: 0.24, endSlot: 'wall', endColor: cream, ends: [false, true] });
  const gable = [
    [lo - 0.43, roofBase + 0.04, z + 0.18], [x, ridge + 0.09, z + 0.18], [hi + 0.43, roofBase + 0.04, z + 0.18],
  ];
  beamPath(out, 'trim', gable, 0.30, 0.33, pale);
  const frontPlane = facade([x, frontWall], [1, 0]);
  for (const u of [-5.57, 0, 5.57]) {
    opening(out, frontPlane, u, y + 0.06, 2.57, 5.16, {
      head: detail > 0 ? 'round' : 'flat', glass: doors, frame: pale, frameWidth: detail > 0 ? 0.20 : 0,
      frameDepth: 0.28, mullions: detail > 1 ? 1 : 0, transoms: detail > 2 ? 1 : 0, d: 0.071, sill: false,
    });
  }
  if (detail === 0) return;
  for (const [i, u] of [-7.75, -3.875, 0, 3.875, 7.75].entries()) {
    roundInset(out, 'trim', frontPlane, u, beamsill - 3.05, 0.89, 0.11, pale, 12);
    roundInset(out, 'accents', frontPlane, u, beamsill - 3.05, 0.685, 0.13, mosaics[i], 12);
  }
  if (detail > 1) {
    const shift = p => p.map(([u, y, z]) => [u + x, y, z]);
    const moved = {
      addQuad: (s, r, p, n, uv, t) => out.addQuad(s, r, shift(p), n, uv, t),
      addConvexPolygon: (s, r, p, n, uv, t) => out.addConvexPolygon(s, r, shift(p), n, uv, t),
    };
    lettering(moved, 'ATHENEUL ROMAN', { width: 8.52, height: 0.52, y: beamsill + 0.64, z: z + 0.19, color: shadow, slot: 'accents', stroke: 0.055 });
  }
}
function crown(out, detail) {
  const { centre, radius: r, base, drum, top } = dome;
  const n = [16, 24, 48, 64][detail];
  const wallRings = detail === 0 ? [[base, r - 0.36], [drum, r - 0.25], [drum + 0.27, r]] : [
    [base, r - 0.39], [base + 1.02, r - 0.39], [base + 1.42, r],
    [base + 1.80, r], [base + 2.02, r - 0.34], [drum - 0.78, r - 0.34],
    [drum - 0.55, r + 0.16], [drum - 0.19, r + 0.16], [drum + 0.19, r - 0.05],
  ];
  lathe(out, 'wall', centre, wallRings.map(([y, r]) => [y, r, r]), n, cream);
  const profile = [[24.60,15.43],[25.39,15.53],[27.22,15.10],[29.20,14.34],[31.38,12.95],[33.57,10.61],[35.32,7.62],[36.48,4.96],[37.03,2.12]];
  lathe(out, 'roof', centre, (detail === 0 ? profile.filter((_, i) => i % 2 === 0) : profile).map(([y,r]) => [y,r,r]), n, zinc);
  const lantern = [[36.81,2.35],[37.18,2.49],[37.47,2.17],[38.29,1.79],[38.61,1.60],[39.14,1.26],[39.54,.55],[39.72,.24],[top,0.085]];
  const lanternRings=detail===0?lantern.filter((_,i)=>i%2===0):lantern;
  lathe(out, 'metal', centre, lanternRings.map(([y,r]) => [y,r,r]), detail > 0 ? 14 : 8, graphite);
  if (detail === 0) return;
  for (let i = 0; i < 20; i++) {
    const a = i * Math.PI / 10;
    const wallR = r - (detail === 1 ? 0.25 : 0.31);
    const origin = [centre[0] + wallR * Math.cos(a), centre[1] + wallR * Math.sin(a)];
    const F = facade(origin, [Math.sin(a), -Math.cos(a)]);
    const y = drum - 2.54;
    roundInset(out, 'trim', F, 0, y, 1.29, 0.135, pale, detail >= 2 ? 12 : 8);
    roundInset(out, 'glass', F, 0, y, 1.055, 0.16, windowTint, detail >= 2 ? 12 : 8);
    if (detail > 1) {
      fbox(out, 'trim', F, 1.72, 2.11, 17.08, 23.16, -0.11, 0.19, pale);
      fbox(out, 'trim', F, -1.03, 1.03, 19, 19.24, -0.052, 0.206, cream);
    }
  }
  if (detail < 2) return;
  for (let i = 0; i < 20; i += detail === 2 ? 2 : 1) {
    const a = i * Math.PI / 10;
    const points = profile.map(([y, r]) => [centre[0] + (r + .08) * Math.cos(a), y, centre[1] + (r + .08) * Math.sin(a)]);
    beamPath(out, 'roof', points, 0.075, 0.096, seam);
  }
}
function smallCups(out, detail) {
  const radii = [2.73, 2.81, 2.56, 2.60];
  for (const [i, centre] of cupolas.entries()) {
    const r = radii[i], n = [6, 12, 18, 24][detail];
    const h = i > 1 ? 22.08 : 22.84;
    const shoulder = h - 3.59;
    lathe(out, 'wall', centre, [[14.70,r,r],[shoulder,r,r]], n, cream);
    const roof = detail === 0 ? [[shoulder,r],[h-1.25,r*.75],[h-.15,.24]] : [
      [shoulder-.04,r+.19],[shoulder+.36,r+.17],[shoulder+1.29,r*.93],[h-1.04,r*.72],[h-.34,r*.35],[h-.16,.26],
    ];
    lathe(out, 'roof', centre, roof.map(([y,r])=>[y,r,r]), n, zinc);
    lathe(out, 'metal', centre, [[h-.29,.31,.31],[h+.16,.13,.13],[h+.66,.047,.047]], detail>0?8:5, graphite);
    if (detail > 1) {
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + Math.PI / 4;
        const p = [centre[0] + Math.cos(a) * (r - .03), centre[1] + Math.sin(a) * (r - .03)];
        const F = facade(p, [Math.sin(a), -Math.cos(a)]);
        opening(out, F, 0, 16.04, 0.80, 1.73, {head:'round',glass:windowTint,frame:pale,frameWidth:.115,frameDepth:.106,d:.075,sill:false});
      }
    }
  }
}
function build(out, detail) {
  mainShell(out, detail);
  steps(out, detail);
  portico(out, detail);
  crown(out, detail);
  smallCups(out, detail);
}
export const buildSkyline = out => build(out, 0);
export const buildDistrict = out => build(out, 1);
export const buildStreet = out => build(out, 2);
export const buildCloseup = out => build(out, 3);
