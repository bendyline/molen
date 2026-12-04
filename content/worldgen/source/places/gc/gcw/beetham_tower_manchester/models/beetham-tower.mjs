import {
  abox,
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.86 },
  podium: { slot: 'wall', graph: 'brick_longformat', roughness: 0.83 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.63 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
};

const lower = [[-22.538, 8.261], [-22.308, -8.092], [22.482, -8.429], [22.363, 8.261]];
const upper = [[-22.538, 8.261], [-22.293, -12.025], [22.495, -11.801], [22.363, 8.261]];
const annex = [[-43.681, 41.786], [-42.674, 13.018], [10.599, 13.443], [10.322, 42.158]];
const link = [[-19.016, 13.275], [-18.997, 8.218], [10.562, 8.216], [10.599, 13.443]];
const entrance = [[-19.016, 13.275], [-39.078, 13.144], [-39.059, 8.086], [-18.997, 8.218]];
const wing = [[10.388, 39.517], [10.599, 13.443], [10.562, 8.216], [22.363, 8.261], [22.286, 13.711], [15.712, 13.63], [15.615, 39.48]];
const shell = [[-22.538, 8.261], [-22.308, -8.092], [22.482, -8.429],
  [22.286, 13.711], [15.712, 13.63], [15.615, 39.48], [10.388, 39.517], [10.322, 42.158],
  [-43.681, 41.786], [-42.674, 13.018], [-39.078, 13.144], [-39.059, 8.086]];
const matrix = ['779296','84989b','93a9a8','6c8588','74888b','596f74','9caeaa'].map(rgb);
const deep = rgb('596c6c');
const silver = rgb('9ea7a0');
const graphite = rgb('646b67');
const warm = rgb('766e60');
const sidewalk = rgb('9e9c8d');

function panels(out, ring, bottom, top, floors, detail, phase) {
  const rim = outwardRing(ring);
  const rowHeight = (top - bottom) / floors;
  for (let side = 0; side < rim.length; side++) {
    const F = wallFace(rim[side], rim[(side + 1) % rim.length]);
    const bays = detail === 0 ? Math.max(2, Math.ceil(F.length / 11)) :
      detail === 1 ? Math.ceil(F.length / 5.4) : Math.ceil(F.length / 2.75);
    const width = F.length / bays;
    const offset = detail === 0 ? 0.025 : 0.04;
    for (let floor = 0; floor < floors; floor++) {
      const y = bottom + rowHeight * floor;
      for (let bay = 0; bay < bays; bay++) {
        const x = bay * width;
        const tint = matrix[(bay * 11 + floor * 5 + side * 3 + phase + ((floor + bay) % 3)) % matrix.length];
        quad4(out, 'glass',
          F.P(x + 0.06, y + 0.22, offset),
          F.P(x + width - 0.06, y + 0.22, offset),
          F.P(x + width - 0.06, y + rowHeight - 0.18, offset),
          F.P(x + 0.06, y + rowHeight - 0.18, offset),
          tint);
      }
    }
    if (detail > 0) {
      for (let bay = 1; bay < bays; bay++) {
        const x = bay * width;
        fbox(out,'metal',F,x - 0.05,x + 0.05,bottom,top,0.023,0.11,silver);
      }
    }
    if (detail === 2) {
      for (let floor = 1; floor < floors; floor++) {
        const y = bottom + rowHeight * floor;
        fbox(out,'metal',F,0.04,F.length - 0.04,y - 0.045,y + 0.045,0.022,0.09,graphite);
      }
    }
  }
}

function arrival(out, detail) {
  const F = wallFace(annex[1], annex[0]);
  const left = 7.6;
  const right = 22;
  const bottom = -0.5;
  const top = 5.2;
  fbox(out,'metal',F,left,right,bottom,top,0,0.14,graphite);
  fbox(out,'roof',F,left - 0.55,right + 0.55,4.81,5.12,0.09,2.0,graphite);
  const sill = u => 0.294 - 0.0157*u;
  const near = left - 0.4;
  const far = right + 0.4;
  const ring = (edge, y) => [F.P(near,y(near),edge), F.P(far,y(far),edge)];
  loft(out,'base',[
    [...ring(0.94,()=>-2.25), ...ring(-0.05,()=>-2.25).reverse()],
    [...ring(0.94,sill), ...ring(-0.05,u=>sill(u)+0.065).reverse()],
  ],sidewalk);
  if (detail === 0) return;
  for (let bay = 0; bay < 6; bay++) {
    const start = left + 0.14 + bay * 2.365;
    quad4(out,'glass',F.P(start,sill(start)+0.045,0.15),F.P(start+2.18,sill(start+2.18)+0.045,0.15),
      F.P(start+2.18,4.56,0.15),F.P(start,4.56,0.15),matrix[bay]);
    if (detail === 2) {
      fbox(out,'metal',F,start+1.03,start+1.13,sill(start+1.08)+0.07,4.58,0.146,0.202,silver);
    }
  }
}

function build(sink, detail) {
  const out = withFootprintCaps(sink);
  extrude(out,'base',shell,-2.4,0.44,sidewalk,{bottom:true});
  extrude(out,'metal',lower,0.4,72,deep);
  extrude(out,'metal',upper,72,157,deep,{bottom:true,topSlot:'roof',topColor:graphite});
  extrude(out,'podium',annex,0.42,14.7,warm,{topSlot:'roof',topColor:graphite});
  extrude(out,'metal',link,0.42,11.65,graphite,{topSlot:'roof'});
  extrude(out,'metal',entrance,0.42,5.82,graphite,{topSlot:'roof'});
  extrude(out,'podium',wing,0.42,5.8,warm,{topSlot:'roof'});
  extrude(out,'roof',annex,14.7,15.0,graphite);
  const fin = [[-22.29, 8.18], [-22.29, 7.73], [22.32, 7.73], [22.32, 8.18]];
  extrude(out,'metal',fin,156.85,169,deep);
  panels(out,fin,157.25,168.9,detail === 0 ? 1 : 4,detail,5);
  abox(out,'roof',[-9.7,156.84,-5.55],[9.55,158.35,5.18],graphite);
  panels(out,lower,1.2,71.95,detail === 0 ? 6 : detail === 1 ? 13 : 23,detail,1);
  panels(out,upper,72.14,156.72,detail === 0 ? 8 : detail === 1 ? 14 : 24,detail,0);
  panels(out,annex,0.29,7.4,2,detail,2);
  if (detail > 0) panels(out,link,1.0,10.2,3,detail,3);
  arrival(out,detail);
}

export const buildSkyline = out => build(out,0);
export const buildDistrict = out => build(out,1);
export const buildMaster = out => build(out,2);
