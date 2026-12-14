/** Named UB Tower and its circular terrace at the northern end of UB City. */
import { beam, chamferedRectangle, loft, normalFor, radialRing } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.76 },
  plinth: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.91 },
  frame: { slot: 'trim', graph: 'metal_painted', metallic: 0.32, roughness: 0.53 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'blue-gray office glazing', roughness: 0.29, metallic: 0.12 },
  bronze: { slot: 'roof', localRef: 'palette:#ffffff', name: 'bronze-gold crown', roughness: 0.48, metallic: 0.31 },
};
const cream = rgb('ded5c6');
const pale = rgb('e5dac6');
const paved = rgb('ada79c');
const stoneBase = rgb('a39d94');
const asphalt = rgb('77797b');
const bronze = rgb('a48247');
const highlight = rgb('be9c57');
const shadow = rgb('344e60');
const windows = ['537587', '60849b', '6a8b9e', '4d697e'].map(rgb);
const terraceY = 7.85;
const lowerCornice = 75.95;

function body(out, slot, profiles, color) {
  loft(out, slot, profiles.map(([y, w, d, bevel]) => chamferedRectangle(0, y, 0, w, d, bevel)), color);
}

function facade(out, point, start, end, base, top, count, detail, glassTint) {
  const width = (end - start) / count;
  const rows = Math.min([0, 3, 8, 13][detail], Math.max(0, Math.round((top-base)/4.45)-1));
  const p = point(start,base,0);
  const q = point(start,base,1);
  const outward = q.map((value,index) => value-p[index]);
  for (let i = 0; i < count; i++) {
    const a = start + (i + 0.12) * width;
    const b = start + (i + 0.88) * width;
    const points = [point(a,base,0.12),point(b,base,0.12),point(b,top,0.12),point(a,top,0.12)];
    const normal = normalFor(...points.slice(0,3));
    if (normal.reduce((sum,value,index) => sum+value*outward[index],0)<0) points.reverse();
    quad(out,'glass',points,outward,glassTint?.[i%glassTint.length] ?? windows[i%windows.length]);
    for (let j = 1; j <= rows; j++) {
      const y = base + j * (top-base) / (rows+1);
      beam(out, 'frame', point(a,y,0.16), point(b,y,0.16), 0.07, 0.1, paved);
    }
  }
}

function terrace(out, detail) {
  const sides = [20, 28, 44, 56][detail];
  const ring = (y, rx, rz) => radialRing(y, rx, rz, sides, [-0.58,-0.89]);
  loft(out, 'plinth', [ring(0,29.93,29.78), ring(6.05,30.09,30.0),ring(7.18,30.18,30.06)], stoneBase);
  loft(out, 'stone', [ring(7.16,30.26,30.15),ring(terraceY,30.26,30.15)], paved);
  // A low terrace edge stops on either side of the south access ramp.
  const rail = ring(terraceY+0.65,29.55,29.45);
  for (let i = 0; i < rail.length; i++) {
    const a = rail[i];
    const b = rail[(i+1)%rail.length];
    if (Math.abs((a[0]+b[0])/2)<6.5 && a[2]>20 && b[2]>20) continue;
    if (detail === 0) continue;
    beam(out, 'stone', a,b,0.28,0.64,cream);
  }
  box(out, 'stone', [-10.6,terraceY,12.4],[10.6,8.20,16.51],paved);
  box(out, 'glass', [-4.6,8.21,9.15],[4.6,14.4,9.24],shadow);
  box(out, 'stone', [-9.8,14.45,12.26],[9.8,15.07,16.3],pale);
  for (const x of [-8.8,-6.55,-4.43,4.43,6.55,8.8]) {
    box(out, 'stone',[x-0.30,8.20,15.26],[x+0.30,14.50,15.85],cream);
  }
  box(out, 'plinth', [-5.04,6.98,28.5],[2.64,terraceY,31.65],paved);
}

function roadToTerrace(out, detail) {
  const north = { z: 31.35, y: terraceY, left: -5.30, right: 1.91 };
  const south = { z: 96.85, y: 1.28, left: -8.25, right: -2.17 };
  const stations = detail === 0 ? [north, south] : [north,
    { z: 51.0, y: 6.59, left: -6.18, right: 0.69 },
    { z: 73.0, y: 4.41, left: -7.17, right: -0.68 },
    south,
  ];
  const pier = (from, to) => {
    const z = (from.z + to.z) / 2;
    const y = (from.y + to.y) / 2;
    const x = (from.left + from.right + to.left + to.right) / 4;
    box(out,'plinth',[x-0.64,0,z-1.16],[x+0.64,y-0.58,z+1.16],stoneBase);
  };
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i-1];
    const b = stations[i];
    const leftA = [a.left, a.y, a.z];
    const rightA = [a.right, a.y, a.z];
    const leftB = [b.left, b.y, b.z];
    const rightB = [b.right, b.y, b.z];
    const below = ([x,y,z]) => [x,y-0.56,z];
    const rail = ([x,y,z]) => [x,y+0.47,z];
    for (const [slot,points,tint] of [
      ['plinth',[leftA,leftB,rightB,rightA],asphalt],
      ['plinth',[below(rightA),below(rightB),below(leftB),below(leftA)],stoneBase],
      ['stone',[below(leftA),below(leftB),leftB,leftA],stoneBase],
      ['stone',[below(rightB),below(rightA),rightA,rightB],stoneBase],
    ]) quad(out,slot,points,normalFor(...points.slice(0,3)),tint);
    beam(out,'stone',rail(leftA),rail(leftB),0.24,0.66,paved);
    beam(out,'stone',rail(rightA),rail(rightB),0.24,0.66,paved);
    if (detail > 0) pier(a,b);
  }
}

function shaft(out, detail) {
  const base = 8.32;
  const x = 11.34;
  const z = 12.54;
  const gap = 4.18;
  const recess = 8.73;
  box(out, 'stone',[-x,base,-z],[x,lowerCornice,recess],cream);
  box(out, 'stone',[-x,base,recess],[-gap,lowerCornice,z],cream);
  box(out, 'stone',[gap,base,recess],[x,lowerCornice,z],cream);
  for (const [a,b] of [[-x,-gap],[gap,x]]) {
    facade(out,(u,y,d)=>[u,y,z+d],a,b,16.0,74.0,2,detail);
  }
  facade(out,(u,y,d)=>[u,y,recess+d],-gap,gap,15.4,74.7,2,detail,[shadow,rgb('3b586e')]);
  facade(out,(u,y,d)=>[u,y,-z-d],-x,x,13.3,74.0,5,detail);
  for(const side of [-1,1]) {
    facade(out,(u,y,d)=>[side*(x+d),y,u],-z,z,13.4,74.0,5,detail);
    facade(out,(u,y,d)=>[side*(gap-d),y,u],recess,z,16.2,73.9,1,detail,[shadow]);
  }
}

function upperTier(out, detail, y0, y1, w,d, tint) {
  const rim = 0.82;
  body(out,'stone',[[y0,w,d,0.16],[y1-rim,w,d,0.16],[y1-rim,w+0.72,d+0.72,0.18],[y1,w+0.72,d+0.72,0.18]],pale);
  for (const side of [-1,1]) {
    facade(out,(u,y,z)=>[u,y,side*(d/2+z)],-w/2+0.31,w/2-0.31,y0+0.92,y1-0.97,4,detail,tint);
    facade(out,(u,y,z)=>[side*(w/2+z),y,u],-d/2+0.31,d/2-0.31,y0+0.92,y1-0.97,4,detail,tint);
  }
}

function crown(out, detail) {
  upperTier(out,detail,lowerCornice-0.04,89.58,18.45,21.0,windows);
  upperTier(out,detail,89.54,101.72,14.09,16.50,[shadow, windows[1],windows[0]]);
  body(out,'stone',[[101.63,13.95,16.30,0.16],[102.42,14.45,16.70,0.16],[103.32,14.45,16.70,0.16],
    [104.02,8.92,10.70,0.15],[106.07,8.92,10.70,0.15],[107.34,6.2,7.0,0.18]],pale);
  body(out,'bronze',[[106.86,6.12,7.00,0.21],[108.60,5.38,6.45,0.23],[110.95,5.38,6.45,0.24],
    [111.13,3.64,4.35,0.20],[114.17,3.64,4.35,0.25],[114.64,2.43,2.84,0.18],
    [118.14,2.43,2.84,0.18],[118.52,1.25,1.34,0.14],[119.71,1.25,1.34,0.14],
    [120.21,0.45,0.48,0.06],[123,0.13,0.14,0.04]],bronze);
  for (const sign of [-1,1]) {
    box(out,'bronze',[sign*1.66-0.23,109.12,-0.52],[sign*1.66+0.23,113.18,0.52],highlight);
    box(out,'bronze',[-0.54,109.18,sign*2.15-0.22],[0.54,112.77,sign*2.15+0.22],highlight);
    beam(out,'bronze',[sign*0.66,106.7,4.2],[sign*2.1,110.12,4.48],0.22,0.25,bronze);
  }
}

function buildTower(out, detail) {
  terrace(out, detail);
  roadToTerrace(out, detail);
  shaft(out, detail);
  crown(out, detail);
}
export const buildSkyline = out => buildTower(out,0);
export const buildDistrict = out => buildTower(out,1);
export const buildStreet = out => buildTower(out,2);
export const buildCloseup = out => buildTower(out,3);
