/** Original Los Angeles Center geometry focused on the Morphosis housing frame and public void. */
import {
  beam as meshBeam,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box as meshBox } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.48, metallic: 0.33 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.81 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque dormitory and classroom glazing',
    roughness: 0.35,
  },
};
const silver = rgb('a5aaa8');
const pale = rgb('cbd0ca');
const plaster = rgb('b7bbb5');
const dark = rgb('53636a');
const gray = rgb('858d8a');
const roof = rgb('777e78');
const amber = rgb('a78b6c');
const tints = ['839193', 'a1a8a3', '8b9693', 'b4b7ab', '788589'].map(rgb);

// The architectural draft used a wider illustration frame. Keep its facade rhythm and
// use the compact measured Gordon/Sunset site frame for every plan coordinate.
const sitePoint = ([x,y,z]) => [x*.820+.24,y,z*1.075-.06];
function box(out,slot,low,high,tint) {
  meshBox(out,slot,sitePoint(low),sitePoint(high),tint);
}
function beam(out,slot,start,end,width,depth,tint) {
  meshBeam(out,slot,sitePoint(start),sitePoint(end),width*.94,depth*.94,tint);
}

function housing(out, detail) {
  const floors = [2, 5, 8, 10][detail];
  const bays = [3, 5, 7, 8][detail];
  for (const side of [-1, 1]) {
    const cx = side * 24.0;
    box(out,'wall',[cx-5.84,-3.1,-23.08],[cx+5.84,.78,22.82],gray);
    box(out, 'wall', [cx - 5.9, 0.67, -22.35], [cx + 5.9, 37.89, 22.4], plaster);
    box(out, 'frame', [cx - 6.18, 3.72, 22.35], [cx + 6.18, 35.93, 22.66], gray);
    box(out, 'glass', [cx - 5.27, 3.78, 22.55], [cx + 5.27, 35.42, 22.88], dark);
    box(out, 'frame', [cx - 6.21, 36.11, 22.38], [cx + 6.21, 39.19, 22.95], silver);
    for (let column = 0; column < bays; column++) {
      const x = cx - 5.21 + (10.42 * column) / (bays - 1);
      beam(
        out,
        'frame',
        [x, 3.3, 22.99],
        [x, 36.23, 22.99],
        detail ? 0.25 : 0.44,
        0.27,
        tints[(column + 4) % tints.length],
      );
    }
    for (let f = 1; f <= floors; f++) {
      const y = 3.6 + (31.85 * f) / floors;
      box(
        out,
        'frame',
        [cx - 5.18, y, 22.9],
        [cx + 5.18, y + 0.2, 23.09],
        f % 3 === 0 ? amber : silver,
      );
    }
    const x = side * 29.94;
    if (detail) {
      for (let j = 0; j < (detail === 3 ? 15 : 8); j++) {
        const count = detail === 3 ? 15 : 8;
        const z = -19.8 + (39.6 * j) / (count - 1);
        const sign = j % 4;
        box(out, 'glass', [x - 0.15, 4.7, z - 0.69], [x + 0.18, 35.49, z + 0.69], dark);
        beam(
          out,
          'frame',
          [x + side * 0.19, 4.68, z - 0.58],
          [x + side * 0.19, 35.57, z - 0.58],
          0.19,
          0.24,
          tints[sign],
        );
      }
      for (let j = 0; j < floors; j++) {
        const y = 5.18 + (30 * j) / floors;
        beam(
          out,
          'frame',
          [x + side * 0.25, y, -21.96],
          [x + side * 0.25, y, 22.27],
          0.16,
          0.19,
          silver,
        );
      }
    }
    box(
      out,
      'frame',
      [cx - 5.74, 0.4, -23.2],
      [cx + 5.74, 37.62, -22.41],
      side === 1 ? silver : gray,
    );
  }
}

function form(out, slot, profiles, tint) {
  loft(
    out,
    slot,
    profiles.map(([x,y,z,w,d,chamfer])=>chamferedRectangle(x,y,z,w,d,chamfer).map(sitePoint)),
    tint,
  );
}

function classroom(out, detail) {
  form(
    out,
    'wall',
    [
      [-6.9, 0.78, -4.6, 18.7, 26.8, 2.1],
      [-5.7, 7.7, -3.6, 20.1, 26.5, 5.5],
      [-2.1, 13.0, -2.1, 20.7, 27.9, 4.6],
      [4.6, 18, 1.9, 20.2, 24.7, 6.5],
      [8.8, 25.6, 3.7, 14.3, 19.7, 5.8],
      [10.84, 31.09, 5.25, 9.3, 14.8, 3.2],
    ],
    silver,
  );
  form(
    out,
    'frame',
    [
      [-7.4, 4.2, 8.4, 15.5, 7.2, 2.24],
      [-7.49, 9.0, 9.2, 17.1, 9.38, 3.43],
      [-4.7, 13.92, 11.1, 13.1, 8.8, 3.24],
      [1.9, 17.6, 12.0, 10.1, 5.7, 2.2],
    ],
    pale,
  );
  form(
    out,
    'glass',
    [
      [3.3, 17.64, 12.99, 13.6, 3.3, 0.65],
      [7.2, 22.74, 13.82, 10.33, 3.7, 0.88],
      [10.0, 26.0, 13.38, 7.34, 3.9, 0.85],
    ],
    dark,
  );
  if (detail) {
    const steps = detail >= 2 ? 10 : 6;
    for (let i = 0; i < steps; i++) {
      const u = i / (steps - 1);
      const x = -13.75 + 23.7 * u;
      const y = 6.64 + 20.9 * u;
      const z = 13.86 - 0.9 * Math.sin(u * Math.PI);
      const width = 2.5 + 2.0 * Math.sin(u * Math.PI);
      box(
        out,
        'frame',
        [x - width / 2, y, z - 2.94],
        [x + width / 2, y + 0.31, z + 0.48],
        tints[i % tints.length],
      );
    }
    for (let i = 0; i < steps - 1; i++) {
      const x = -11.3 + (21.33 * i) / (steps - 1);
      const y = 8.45 + (17.41 * i) / (steps - 1);
      beam(out, 'frame', [x, y, 14.1], [x + 2.2, y + 2.0, 13.68], 0.1, 0.08, silver);
    }
  }
}

function buildEmerson(out, detail) {
  // The central academic form has its own footing. Keep the public-side void between
  // that form and the housing leg free of an enclosing cross-lot podium.
  box(out,'wall',[-16.15,-3.1,-17.98],[2.33,.89,8.78],gray);
  housing(out, detail);
  box(out, 'wall', [-30.21, 34.6, .32], [30.1, 39.56, 16.35], silver);
  box(out, 'roof', [-30.16, 39.52, .21], [30.12, 40.2336, 16.58], roof);
  box(out, 'glass', [-17.85, 35.03, 16.24], [17.85, 38.72, 16.55], dark);
  const n = [6, 9, 14, 20][detail];
  for (let i = 0; i < n; i++) {
    const x = -18.7 + (37.4 * i) / (n - 1);
    beam(out, 'frame', [x, 34.62, 16.72], [x, 39.16, 16.72], 0.19, 0.31, tints[i % tints.length]);
  }
  box(out, 'frame', [-22.48, 35.14, 15.83], [23.6, 35.35, 22.9], silver);
  box(out, 'frame', [-30.23, 38.91, 21.6], [30.18, 39.56, 23.05], pale);
  classroom(out, detail);
  for (const [x, y, z, w, d] of [
    [-7.2, 5.7, 17.1, 28.9, 7.25],
    [4.92, 11.9, 18.14, 22.45, 6.0],
    [8.95, 19.0, 17.61, 15.3, 5.64],
    [14.72, 26.6, 17.2, 10.32, 5.7],
  ]) {
    box(out, 'wall', [x - w / 2, y - 0.48, z - d / 2], [x + w / 2, y, z + d / 2], pale);
    box(out, 'glass', [x - w / 2, y, z + d / 2 - 0.14], [x + w / 2, y + 0.78, z + d / 2], gray);
  }
  box(out,'glass',[-9.1,.82,8.8],[2.18,3.08,9.05],dark);
  const steps=[4,8,14,18][detail];
  for(let i=0;i<steps;i++){
    const nose=22.82-i*9.7/steps;
    const inside=nose-9.7/steps;
    const plan=[[6.65,inside],[6.65,nose],[16.78,nose],[16.78,inside]];
    const skirt=plan.map(([x,z])=>sitePoint([x,-2.72,z]));
    const tread=plan.map(([x,z])=>{
      const X=sitePoint([x,0,z])[0];
      const first=1.45-.026*X;
      return sitePoint([x,first+(3.04-first)*i/(steps-1),z]);
    });
    loft(out,'wall',[skirt,tread],i%3?pale:plaster);
  }
  box(out,'wall',[6.65,-2.72,10.96],[18.12,3.04,13.12],pale);

}

export const buildSkyline = (out) => buildEmerson(out, 0);
export const buildDistrict = (out) => buildEmerson(out, 1);
export const buildStreet = (out) => buildEmerson(out, 2);
export const buildCloseup = (out) => buildEmerson(out, 3);
