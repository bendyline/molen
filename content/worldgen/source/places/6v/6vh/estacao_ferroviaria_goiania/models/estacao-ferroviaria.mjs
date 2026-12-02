/** Meter-scale portrait of the preserved Art Deco station in Praça do Trabalhador. */
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, prism } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.17, roughness: 0.34 },
  iron: { slot: 'trim', graph: 'metal_painted', metallic: 0.3, roughness: 0.69 },
  clock: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.79 },
  shelterGlass: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.33, alphaMode: 'BLEND', baseColorFactor:[1,1,1,0.63], doubleSided:true },
};

const warm = rgb('efd29a');
const pastel = rgb('e3c083');
const cream = rgb('f5e6c6');
const stone = rgb('746653');
const terra = rgb('a46347');
const dark = rgb('49473a');
const dial = rgb('eee6c9');
const panes = ['7e9693','849b93','8a9d96','738b88','94a7a2'].map(rgb);
const front = 9.88;
export const profile = [[-35.72,-4.24],[35.02,-4.24],[34.81,front],[-36.53,front]];
export const platformRoof = [[-35.42,-9.70],[35.08,-10.10],[35.02,-4.22],[-35.72,-4.22]];
const rearWing = [[23.25,-14.72],[36.36,-14.59],[36.50,-5.70],[35.04,-4.65],[23.25,-4.65]];
export const locomotiveShelter = rearWing;
export const platformPosts = [-34.85,-26.1,-17.4,-8.7,0,8.7,17.4,26.1,34.85].map(x=>[x,-9.38]);
export const shelterPosts = [[23.54,-12.2],[23.54,-5.12],[36.04,-12.2],[35.93,-6.02]];

function wingRoof(out, x0, x1, z0, z1, y) {
  const center = (z0 + z1) / 2;
  prism(out,'roof',[[x0,z0],[x1,z0],[x1,z1],[x0,z1]], y, y + 0.1, terra);
  const rear = [[x0,y+0.09,z0],[x1,y+0.09,z0]];
  const front = [[x0,y+0.09,z1],[x1,y+0.09,z1]];
  const ridge = [[x0+1.85,y+1.64,center],[x1-1.85,y+1.64,center]];
  tri(out,'roof',rear[0],ridge[0],ridge[1],terra);
  tri(out,'roof',rear[0],ridge[1],rear[1],terra);
  tri(out,'roof',front[0],front[1],ridge[1],terra);
  tri(out,'roof',front[0],ridge[1],ridge[0],terra);
  tri(out,'roof',rear[0],front[0],ridge[0],terra);
  tri(out,'roof',front[1],rear[1],ridge[1],terra);
}

function sash(out, x, z, low, high, width, tier, index, side = 1) {
  const [left, right] = [x - width / 2, x + width / 2];
  const front = (a,b) => side > 0 ? [z+a,z+b] : [z-b,z-a];
  const [back, face] = front(.018,.065);
  box(out, 'iron', [left-.09,low-.075,back], [right+.09,high+.075,face], dark);
  const [paneBack,paneFace] = front(.065,.073);
  box(out,'glass',[left,low,paneBack],[right,high,paneFace],panes[index%panes.length]);
  const columns = [0, 2, 4, 5][tier];
  const rows = [0, 2, 3, 4][tier];
  if (!columns) return;
  const [railBack,railFace] = front(.072,.107);
  for (let i=1;i<columns;i++) {
    const x = left + width * i / columns;
    box(out,'iron',[x-.022,low,railBack],[x+.022,high,railFace],dark);
  }
  for (let i=1;i<rows;i++) {
    const y = low + (high - low) * i / rows;
    box(out,'iron',[left,y-.022,railBack],[right,y+.022,railFace],dark);
  }
}

function clock(out, tier) {
  const y = 17.08;
  const z = 10.3;
  box(out,'trim',[-1.63,y-1.63,z],[1.63,y+1.63,z+.18],cream);
  box(out,'clock',[-1.49,y-1.49,z+.175],[1.49,y+1.49,z+.22],dark);
  const n=[12,16,24,40][tier];
  for(let i=0;i<n;i++) {
    const point = angle => [1.2*Math.cos(angle), y+1.2*Math.sin(angle), z+.228];
    tri(out,'clock',[0,y,z+.228],point(2*Math.PI*i/n),point(2*Math.PI*(i+1)/n),dial);
  }
  const markCount = [0,4,12,12][tier];
  for(let i=0;i<markCount;i++) {
    const a = 2 * Math.PI * i / markCount;
    beam(out,'iron',[.99*Math.cos(a),y+.99*Math.sin(a),z+.241],
      [1.1*Math.cos(a),y+1.1*Math.sin(a),z+.241],.032,.025,dark);
  }
  beam(out,'iron',[0,y,z+.261],[.3,y+.74,z+.261],.065,.033,dark);
  beam(out,'iron',[0,y,z+.261],[-.52,y+.19,z+.261],.088,.042,dark);
}

function build(out,tier) {
  prism(out,'base',profile,-5.32,.26,stone);
  prism(out,'wall',profile,.26,6.42,warm);
  prism(out,'trim',profile,6.42,6.66,cream);
  prism(out,'trim',platformRoof,4.48,4.72,cream);
  for (const [x,z] of platformPosts)
    box(out,'iron',[x-.11,-5.32,z-.11],[x+.11,4.52,z+.11],dark);
  prism(out,'shelterGlass',rearWing,1.42,1.54,panes[1]);
  for (const [x,z] of shelterPosts)
    box(out,'iron',[x-.085,-5.32,z-.085],[x+.085,1.52,z+.085],dark);
  if (tier) {
    for (let i=0;i<rearWing.length;i++) {
      const a=rearWing[i],b=rearWing[(i+1)%rearWing.length];
      beam(out,'iron',[a[0],1.48,a[1]],[b[0],1.48,b[1]],.15,.11,dark);
    }
    for (const x of [25.9,28.6,31.3,34.0])
      beam(out,'iron',[x,1.49,-14.58],[x,1.49,-4.81],.081,.073,dark);
  }
  box(out,'wall',[-5.15,.26,1.48],[5.15,10.23,front+.12],warm);
  box(out,'wall',[-3.21,6.85,4.17],[3.21,19.69,front+.42],pastel);
  for (const sign of [-1,1]) {
    const x=sign*2.64;
    box(out,'trim',[x-.23,6.72,front+.38],[x+.23,19.08,front+.61],cream);
    const [x0,x1] = sign<0?[-34.9,-5.6]:[5.6,34.05];
    wingRoof(out,x0,x1,-4.04,9.5,6.73);
    for(const y of [1.15,6.06])
      box(out,'trim',[x0-.18,y,front-.015],[x1+.17,y+.13,front+.095],cream);
    for(let i=0;i<4;i++){
      const x=sign*(8.95+6.46*i);
      sash(out,x,front,1.68,5.65,4.64,tier,i);
      if(tier)
        box(out,'trim',[x-2.37,1.53,front+.045],[x+2.37,1.69,front+.17],cream);
    }
  }
  box(out,'trim',[-3.43,18.76,4.04],[3.43,19.10,front+.51],cream);
  box(out,'trim',[-3.51,19.58,4.00],[3.51,19.92,front+.49],cream);
  box(out,'wall',[-2.76,19.92,4.6],[2.76,20.43,front-.1],warm);
  box(out,'trim',[-1.47,20.43,5.76],[1.47,20.91,8.88],cream);
  box(out,'iron',[-.095,20.91,7.28],[.095,22.35,7.47],dark);
  clock(out,tier);
  sash(out,0,front+.12,.25,5.22,4.94,tier,2);
  sash(out,0,front+.42,5.66,13.89,3.9,tier,3);
  for (const x of [-4.02,4.02])
    sash(out,x,front+.12,2.05,7.62,1.01,tier,1);
  box(out,'base',[-5.3,-1.10,front],[5.3,.12,11.28],stone);
  box(out,'base',[-4.92,-1.10,11.28],[4.92,.055,12.48],stone);
  if (tier) {
    for (let i=0;i<7;i++){
      const x=-29.2+i*7.28;
      sash(out,x,-4.24,1.64,5.18,4.01,tier,i,-1);
    }
  }
  if(tier>=2) {
    for (const x of [-33,-27,-21,-15,-8,8,15,21,27,33])
      box(out,'trim',[x-.04,5.82,front+.08],[x+.04,6.22,front+.13],cream);
  }
  if(tier===3){
    for (const x of [-4.48,4.48])
      box(out,'iron',[x-.18,2.95,front+.225],[x+.18,3.52,front+.31],dark);
    for (const side of [-1,1]) for (const z of [-1.4,3.4,7.8]) {
      const wall=side<0?-35.72+(-.81)*(z+4.24)/(front+4.24):35.02+(-.21)*(z+4.24)/(front+4.24);
      const left = side<0?wall-.15:wall+.016;
      box(out,'glass',[left,1.74,z-1.16],[left+.13,5.20,z+1.16],panes[2]);
      for(const y of [2.72,3.85])
        box(out,'iron',[left-.015,y,z-1.16],[left+.155,y+.044,z+1.16],dark);
    }
  }
}

export const buildSkyline = out => build(out,0);
export const buildDistrict = out => build(out,1);
export const buildStreet = out => build(out,2);
export const buildMaster = out => build(out,3);
