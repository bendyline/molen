import shape from './exterior-fit.json' with { type: 'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92 },
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.81 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.67, metallic: 0.09 },
  ribs: { graph: 'metal_painted', slot: 'trim', roughness: 0.73 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.84 },
  glass: { localRef: 'palette:#405855', name: 'shaded concourse doors', slot: 'window',
    roughness: 0.4, metallic: 0.08, baseColorFactor: [0.21, 0.33, 0.32, 1] },
  panel: { localRef: 'palette:#468264', name: 'green entrance lettering panel', slot: 'trim',
    roughness: 0.81, baseColorFactor: [0.2, 0.47, 0.32, 1] },
};
const colors = {
  plinth: [0.56, 0.56, 0.50], wall: [0.76, 0.76, 0.68], trim: [0.86, 0.87, 0.78],
  ribs: [0.57, 0.63, 0.63], glass: [0.40, 0.52, 0.48],
  roof: [[0.80,0.82,0.80],[0.83,0.85,0.83],[0.76,0.8,0.79],[0.82,0.84,0.84]],
};
const tau = 2*Math.PI;
const top = 33;
const footing = -14;
const spring = 10.6;

function around(values, angle) {
  const index = (((angle / tau) % 1 + 1) % 1) * values.length;
  const i = Math.floor(index), t = index - i;
  return values[i] + (values[(i + 1) % values.length] - values[i]) * t;
}
function extent(angle) {
  return around(shape.radius, angle);
}
function windowSill(angle) {
  return around(shape.windowSillByAngle, angle);
}
function arc(angle, radius, y) {
  return [Math.sin(angle)*radius, y, Math.cos(angle)*radius];
}
function square(x) { return x*x; }
function rise(radius) {
  const run = 72.5;
  const difference = top-spring;
  const sphere = (run*run+difference*difference)/(2*difference);
  return top-sphere+Math.sqrt(sphere*sphere-square(radius*run));
}
function shellPoint(angle, f) {
  const halfStep = tau / shape.radius.length;
  const rim = (extent(angle - halfStep) + 2 * extent(angle) + extent(angle + halfStep)) / 4;
  const circular = 68.3;
  const planRadius = f * (circular + f * f * f * (rim * .997 - circular));
  return arc(angle, planRadius, rise(f));
}
function face(out, material, p, color, upward = false) {
  let points=p;
  let normal=normalFor(points[0],points[1],points[2]);
  if(upward&&normal[1]<0) {
    points=p.toReversed();
    normal=normalFor(points[0],points[1],points[2]);
  }
  if(points.length===4) quad(out,material,points,normal,color);
  else out.addTriangle(material,'palette:#ffffff',points,normal,[[0,0],[1,0],[.5,1]],color);
}
function seam(out,a,b){
  const x=b[0]-a[0], z=b[2]-a[2], hyp=Math.hypot(x,z);
  const spread=.075;
  const dx=-z*spread/hyp,dz=x*spread/hyp;
  const moved=(point,sign)=>[point[0]+dx*sign,point[1]+.062,point[2]+dz*sign];
  face(out,'ribs',[moved(a,-1),moved(b,-1),moved(b,1),moved(a,1)],colors.ribs,true);
}
function dome(out,tier) {
  const bands=[5,8,12,15][tier];
  const spans=[16,24,36,48][tier];
  const up=[0,top,0];
  const rows=Array.from({length:bands},(_,row)=>Array.from({length:spans},(_,column)=>{
    const angle=tau*(column+(row%2)*.5)/spans;
    return shellPoint(angle,(row+1)/bands);
  }));
  for(let column=0;column<spans;column++)
    face(out,'roof',[up,rows[0][column],rows[0][(column+1)%spans]],colors.roof[column%3],true);
  for(let row=1;row<bands;row++){
    const inside=rows[row-1], outside=rows[row];
    for(let col=0;col<spans;col++){
      const next=(col+1)%spans;
      const a=outside[col],b=outside[next];
      const insideNearest=inside[row%2?next:col];
      const outIndex=outside[row%2?col:next];
      face(out,'roof',[a,b,insideNearest],colors.roof[(col*7+row*3)%4],true);
      face(out,'roof',[inside[col],inside[next],outIndex],colors.roof[(col*5+row+1)%4],true);
      if(tier>1){
        seam(out,a,b);
        if(tier===3||col%2===0) seam(out,a,insideNearest);
      }
    }
  }
}
function shellWall(out,tier) {
  const count=[20,32,48,72][tier];
  const pts=Array.from({length:count+1},(_,i)=>tau*i/count);
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i];
    const stripe=(role,loA,loB,hiA,hiB,offset,color)=>face(out,role,[
      arc(a,extent(a)+offset,loA),arc(b,extent(b)+offset,loB),
      arc(b,extent(b)+offset,hiB),arc(a,extent(a)+offset,hiA),
    ],color);
    const lowA = windowSill(a), lowB = windowSill(b);
    stripe('base',footing,footing,-.36,-.36,-1.5,colors.plinth);
    stripe('wall',-.36,-.36,lowA,lowB,-1.5,colors.wall);
    stripe('glass',lowA,lowB,7.9,7.9,-1.45,colors.glass);
    stripe('wall',7.9,7.9,10.44,10.44,-1.5,colors.wall);
    stripe('trim',9.96,9.96,10.64,10.64,-.02,colors.trim);
    if(tier>0){
      const angle=(a+b)/2;
      const width=.19/extent(angle);
      face(out,'trim',[arc(angle-width,extent(angle)-1.29,windowSill(angle)),arc(angle+width,extent(angle)-1.29,windowSill(angle)),arc(angle+width,extent(angle)-1.29,7.92),arc(angle-width,extent(angle)-1.29,7.92)],colors.wall);
    }
  }
  for(const angle of shape.pierAngles){
    const distance=extent(angle)-1.1;
    const edges=[angle-.034,angle+.034];
    face(out,'wall',[arc(edges[0],distance+.12,-3.1),arc(edges[1],distance+.12,-3.1),arc(edges[1],distance+.43,10.05),arc(edges[0],distance+.43,10.05)],colors.trim);
  }
}
const letters={
  P:['1110','1001','1001','1110','1000','1000','1000'],
  O:['0110','1001','1001','1001','1001','1001','0110'],
  L:['1000','1000','1000','1000','1000','1000','1111'],
  I:['111','010','010','010','010','010','111'],
  E:['1111','1000','1000','1110','1000','1000','1111'],
  D:['1110','1001','1001','1001','1001','1001','1110'],
  R:['1110','1001','1001','1110','1010','1001','1001'],
};
function entry(out,tier) {
  const z=shape.entryWallZ;
  const y=shape.entryThresholdLocal;
  box(out,'base',[-10,footing,z-3.1],[10,y,z+.67],colors.plinth);
  for(const link of shape.entryLinks){
    const x=link.x;
    const a=x-1.64, b=x+1.64;
    const at=z+.08;
    const deck=[[a,y,at],[a,link.deckLocal,link.z],[b,link.deckLocal,link.z],[b,y,at]];
    face(out,'base',deck,colors.trim,true);
    for(const [i,j] of [[0,1],[1,2],[2,3]]){
      const from=deck[i],to=deck[j];
      const lower=([x,y,z])=>[x,y-.25,z];
      face(out,'base',[from,to,lower(to),lower(from)],colors.plinth);
    }
    box(out,'wall',[x-1.67,y-.02,z-.29],[x+1.67,y+3.55,z+.09],colors.wall);
    box(out,'glass',[x-1.43,y,z+.095],[x+1.43,y+2.8,z+.15],colors.glass);
    if(tier>0)
      for(const v of [-1.44,0,1.44]) box(out,'trim',[x+v-.035,y,z+.15],[x+v+.035,y+2.8,z+.20],colors.trim);
  }
  box(out,'trim',[-9.9,y+3.52,z-.1],[9.9,y+4.08,z+1.0],colors.trim);
  box(out,'panel',[-7.7,y+4.7,z-.15],[7.7,y+7.35,z+.14],[.72,.85,.63]);
  if(tier>0){
    const step=tier===1?.30:.29;
    let origin=-6.35;
    for(const letter of 'POLIEDRO'){
      const grid=letters[letter];
      const columns=grid[0].length;
      for(let row=0;row<grid.length;row++){
        for(let column=0;column<columns;column++){
          if(grid[row][column]!=='1')continue;
          const a=origin+column*step,b=y+7.02-(row+1)*step;
          face(out,'trim',[[a,b,z+.15],[a+step+.015,b,z+.15],[a+step+.015,b+step+.015,z+.15],[a,b+step+.015,z+.15]],colors.trim);
        }
      }
      origin+=(columns+1.55)*step;
    }
  }
}
function model(out,tier) {shellWall(out,tier); entry(out,tier); dome(out,tier);}
export function buildSkyline(out){model(out,0);}
export function buildDistrict(out){model(out,1);}
export function buildStreet(out){model(out,2);}
export function buildCloseup(out){model(out,3);}
