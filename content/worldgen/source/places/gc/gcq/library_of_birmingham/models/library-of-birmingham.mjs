import {
  abox, extrude, fbox, outwardRing, quad4, rgb, ribbon, wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.87 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.79 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.65 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.78 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const lower = [[-26.843,20.119],[-27.55,-29.742],[28.42,-30.268],[28.646,19.773]];
const wide = [[-26.798,30.127],[-27.55,-34.136],[33.808,-34.212],[34.215,29.495]];
const middle = [[-26.843,13.527],[-27.55,-34.136],[24.688,-34.362],[24.989,13.316]];
const upper = [[-12.967,-24.911],[24.853,-25.498],[24.989,13.316],[-12.681,13.572]];
const glass = ['38494e','485a5c','526061','5e6967','465454'].map(rgb);
const charcoal = rgb('424747');
const dark = rgb('4b5050');
const grace = rgb('9da8a3');
const gold = rgb('b9964c');
const lightGold = rgb('c6ad67');
const parapet = rgb('9e9c84');
const stone = rgb('aba79a');

function circle(x, z, radius, sides) {
  return Array.from({length:sides},(_,i)=>{
    const angle = i * Math.PI * 2 / sides;
    return [x + radius*Math.cos(angle),z + radius*Math.sin(angle)];
  });
}

function ring(out, F, u, y, radius, thickness, offset, segments, color) {
  const inner = radius - thickness;
  for (let index=0; index<segments; index++) {
    const a = index * Math.PI * 2 / segments;
    const b = (index + 1) * Math.PI * 2 / segments;
    const aa = Math.cos(a), ab = Math.sin(a);
    const ba = Math.cos(b), bb = Math.sin(b);
    quad4(out,'metal',
      F.P(u+radius*aa,y+radius*ab,offset),
      F.P(u+radius*ba,y+radius*bb,offset),
      F.P(u+inner*ba,y+inner*bb,offset),
      F.P(u+inner*aa,y+inner*ab,offset),color);
  }
}

function screen(out, polygon, bottom, top, detail, phase) {
  const walls = outwardRing(polygon);
  for (let side=0; side<walls.length; side++) {
    const F=wallFace(walls[side],walls[(side+1)%walls.length]);
    const bays=Math.round(F.length / (detail === 2 ? 3.6 : 6.1));
    const fullHeight=top-bottom;
    const floors=Math.round(fullHeight / 4.1);
    for (let floor=0; floor<floors; floor++) {
      const yl=bottom+floor*fullHeight/floors;
      const yu=bottom+(floor+1)*fullHeight/floors;
      for (let bay=0; bay<bays; bay++) {
        const lo=bay*F.length/bays + 0.08;
        const hi=(bay+1)*F.length/bays - 0.08;
        quad4(out,'glass',F.P(lo,yl+0.57,0.05),F.P(hi,yl+0.57,0.05),
          F.P(hi,yu-0.17,0.05),F.P(lo,yu-0.17,0.05),phase===2?((bay+floor)%3===0?lightGold:gold):glass[(bay*7+floor*3+side+phase)%glass.length]);
      }
    }
    if (detail === 0) continue;
    const ringSides=detail===2 ? 12 : 7;
    for (let row=0; row<Math.floor((fullHeight-0.9)/4.65); row++) {
      const y=bottom+2.85+row*4.65;
      const offset=row%2===0 ? 0 : 2.7;
      for (let u=3+offset; u<F.length-2.7; u+=5.4) {
        ring(out,F,u,y,2.7,detail===2 ? 0.19 : 0.24,0.25,ringSides,charcoal);
        if (detail===2) {
          ring(out,F,u+1.35,y+1.08,0.9,0.11,0.15,8,grace);
          ring(out,F,u-1.35,y-1.08,0.9,0.11,0.15,8,grace);
        }
      }
    }
    if (detail===2) {
      for (let x=1.8;x<F.length;x+=3.6) fbox(out,'metal',F,x-0.045,x+0.045,bottom,top,0.04,0.10,grace);
    }
  }
}

function arrival(out, detail) {
  const edge=wallFace(lower[0],lower[3]);
  const left=17.5;
  const right=39.5;
  const near=left-0.15;
  const far=right+0.15;
  const edges=[[near,-.40],[21,-.70],[26.84,-1.14],[32,-1.32],[36,-1.32],[far,-1.28]];
  const sill=u=>{
     const k=edges.findIndex(([s])=>s>=u);
     if(k<=0)return k===0?edges[0][1]:edges.at(-1)[1];
     const [x,y]=edges[k-1],[z,w]=edges[k];
     return y+(w-y)*(u-x)/(z-x);
   };
   for(let j=1;j<edges.length;j++){
     const a=edges[j-1][0],b=edges[j][0];
    const ring=(depth,y)=>[edge.P(a,y(a),depth),edge.P(b,y(b),depth)];
    loft(out,'base',[
      [...ring(1.5,()=>-2.15),...ring(-0.08,()=>-2.15).reverse()],
      [...ring(1.5,sill),...ring(-0.08,u=>sill(u)+0.07).reverse()],
    ],stone);
  }
  fbox(out,'metal',edge,left,right,-1.57,4.95,0.02,0.15,dark);
  if(detail===0)return;
  for(let bay=0;bay<8;bay++){
    const start=left+0.15+bay*2.71;
    quad4(out,'glass',edge.P(start,sill(start)+0.07,0.17),edge.P(start+2.55,sill(start+2.55)+0.07,0.17),
      edge.P(start+2.55,4.79,0.17),edge.P(start,4.79,0.17),glass[(bay+1)%glass.length]);
  }
  
   for(let j=2;j<6;j++){
     const u=left+.15+j*2.71, bottom=sill(u)+.10;
     const panel=(a,b,l,h,d,col)=>quad4(out,'glass',edge.P(a,l,d),edge.P(b,l,d),edge.P(b,h,d),edge.P(a,h,d),col);
     panel(u+.03,u+2.52,bottom,bottom+2.63,.209,rgb('253b40'));
     panel(u+.02,u+2.53,bottom+2.62,bottom+2.72,.242,grace);
     panel(u+1.23,u+1.32,bottom,bottom+2.65,.243,grace);
     if(detail===2)for(const shift of [1.06,1.47])fbox(out,'metal',edge,u+shift-.038,u+shift+.038,bottom+.72,bottom+1.37,.19,.31,grace);
   }
   for(const x of [-18,19]) abox(out,'base',[x-0.42,-2.18,25.0],[x+0.42,12.65,25.84],stone);
}

function build(sink,detail) {
  const out=withFootprintCaps(sink);
  extrude(out,'base',lower,-2.2,0.39,stone,{bottom:true});
  extrude(out,'wall',lower,0.35,12.55,dark);
  extrude(out,'wall',wide,12.45,25.0,charcoal,{bottom:true,topSlot:'roof'});
  extrude(out,'roof',middle,24.9,29.0,parapet);
  extrude(out,'wall',middle,28.9,44.0,gold,{topSlot:'roof'});
  extrude(out,'wall',upper,43.94,52.0,gold,{topSlot:'roof',topColor:lightGold});
  const crown=circle(14.69,2.75,8.12,detail===0 ? 14 : 28);
  extrude(out,'metal',crown,51.92,59.75,gold,{topSlot:'roof',topColor:lightGold});
  extrude(out,'roof',crown,59.65,60.0,lightGold);
  ribbon(out,'metal',wide,12.48,12.86,grace);
  ribbon(out,'metal',middle,28.46,29.12,parapet);
  ribbon(out,'metal',upper,49.7,50.02,lightGold);
  if(detail>0) {
    for(const [i,point] of crown.entries()){
      const F=wallFace(crown[(i+1)%crown.length],point);
      fbox(out,'metal',F,0.03,0.092,52.18,59.48,0.00,0.08,lightGold);
    }
  }
  screen(out,lower,0.38,12.34,0,1);
  screen(out,wide,12.87,24.8,detail,1);
  screen(out,middle,29.16,43.77,detail,2);
  screen(out,upper,44.15,49.66,0,4);
  arrival(out,detail);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildMaster=out=>build(out,2);
