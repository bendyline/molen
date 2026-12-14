/** The two surveyed Opera Residence wings and the open shared podium. */
import { beam, chamferedRectangle, loft, normalFor, radialRing, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'two-tone low-E curtain wall', metallic: 0.16, roughness: 0.30 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.84 },
  edge: { slot: 'trim', graph: 'metal_painted', metallic: 0.22, roughness: 0.52 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.83 },
  foliage: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.92 },
};
const ivory = rgb('d4c9b7');
const light = rgb('e1d9cb');
const foundation = rgb('aba69e');
const blue = rgb('537b98');
const brighterBlue = rgb('668caa');
const slate = rgb('3b5267');
const dark = rgb('344553');
const bronze = rgb('957356');
const fountainMetal = rgb('ac9053');
const water = rgb('5ca2ac');
const roofGrey = rgb('969993');
const grass = rgb('788d62');
const podiumTop = 17.7;
const roofline = 92.15;
const podiumWings = [
  [[-61.384,-36.959],[-66.869,43.617],[-31.94,45.641],[-19.95,45.51],[-23.5,-43.64],[-54.427,-43.581]],
  [[21.853,-45.522],[18.85,45.188],[60.358,43.617],[66.872,36.408],[60.036,-42.77],[54.315,-47.627]],
];
const towers = [
  [[-50.721,-35.668],[-55.356,37.789],[-31.663,39.282],[-27.048,-34.165]],
  [[26.584,-38.818],[32.696,37.055],[55.805,35.201],[49.703,-40.677]],
];

function point([x,z],y){return [x,y,z];}
function mix(a,b,t){return a.map((value,i)=>value+(b[i]-value)*t);}
function plane(out,slot,points,color){
  quad(out,slot,points,normalFor(...points.slice(0,3)),color);
}
function slab(out,slot,ring,y0,y1,color){
  loft(out,slot,[ring.map(p=>point(p,y0)),ring.map(p=>point(p,y1))],color);
}
function rectangle(cx,cz,w,d,chamfer=0.25){
  return chamferedRectangle(cx,0,cz,w,d,chamfer).map(([x,,z])=>[x,z]);
}
function shifted(ring,factor){
  const x=ring.reduce((n,p)=>n+p[0],0)/ring.length;
  const z=ring.reduce((n,p)=>n+p[1],0)/ring.length;
  return ring.map(([a,b])=>[x+(a-x)*factor,z+(b-z)*factor]);
}
function offsetFromEdge(a,b,depth){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  return [-(b[1]-a[1])*depth/length,(b[0]-a[0])*depth/length];
}
function translated([x,z],[dx,dz]){return [x+dx,z+dz];}

function podiumGlazing(out, ring, detail, bottom){
  for (const [i,a] of ring.entries()) {
    const b=ring[(i+1)%ring.length];
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const offset=offsetFromEdge(a,b,0.043);
    const bays=detail===0?1:Math.max(2,Math.round(length/(detail===1?9.0:3.75)));
    for(let n=0;n<bays;n++){
      const left=translated(mix(a,b,(n+0.085)/bays),offset);
      const right=translated(mix(a,b,(n+0.915)/bays),offset);
      const courses=detail===0?[[bottom+0.12,16.32]]:[[bottom+0.12,5.40],[5.65,9.26],[9.58,13.53],[13.81,16.32]];
      for(const [low,high] of courses){
        if(low>=high)continue;
        plane(out,'glass',[point(left,low),point(right,low),point(right,high),point(left,high)],n%3===1?blue:slate);
      }
    }
  }
}

function podium(out,detail){
  for(const ring of podiumWings){
    slab(out,'base',ring,0,0.48,foundation);
    slab(out,'wall',shifted(ring,0.992),0.48,16.71,dark);
    podiumGlazing(out,ring,detail,0.51);
    for(const y of detail===0?[9.42]:[5.44,9.42,13.64])slab(out,'edge',shifted(ring,1.005),y,y+0.26,light);
    slab(out,'edge',shifted(ring,1.004),16.7,podiumTop,bronze);
    slab(out,'roof',shifted(ring,0.981),podiumTop,podiumTop+0.09,roofGrey);
  }
  const bridge=rectangle(-1.1,30.6,43.8,27.2,0.58);
  slab(out,'wall',bridge,5.46,16.68,dark);
  podiumGlazing(out,bridge,detail,5.64);
  for(const y of [9.42,13.64])slab(out,'edge',shifted(bridge,1.006),y,y+0.26,light);
  slab(out,'edge',shifted(bridge,1.01),16.67,podiumTop,bronze);
  slab(out,'roof',shifted(bridge,0.985),podiumTop,podiumTop+0.12,roofGrey);
  slab(out,'wall',rectangle(-14.9,36.7,13.6,10.4),0.21,5.51,dark);
  slab(out,'wall',rectangle(13.5,36.6,13.6,10.1),0.21,5.51,dark);
  slab(out,'base',rectangle(-1.35,-0.4,41.9,85.6,2),0,0.35,foundation);
  slab(out,'glass',rectangle(2.0,36.8,49.0,12.8,2.45),podiumTop+0.121,podiumTop+0.143,water);
  for(const x of [-20.6,19.8])box(out,'edge',[x-1.25,4.74,-34.5],[x+1.25,5.08,29.6],bronze);
  if(detail===0)return;
  for(const x of [-37,-11,27,48])box(out,'roof',[x-4.1,podiumTop+0.09,42.0],[x+4.1,podiumTop+0.5,44.0],grass);
  const sides=20;
  const pool=(y,w,d)=>radialRing(y,w,d,sides,[-1.35,-13.8]);
  loft(out,'base',[pool(0.35,10.4,3.17),pool(0.54,10.4,3.17)],foundation);
  loft(out,'glass',[pool(0.541,8.88,2.12),pool(0.552,8.88,2.12)],water);
  for(const x of [-13.55,10.9]){
    const garden=y=>radialRing(y,3.78,4.25,sides,[x,-12.8]);
    loft(out,'roof',[garden(0.35),garden(0.72)],grass);
  }
  if(detail<2)return;
  slab(out,'roof',rectangle(-0.1,4.55,24.3,8.7,2.6),0.35,0.54,grass);
  for(let i=0;i<32;i++){
    const t=i/31;
    const x=-9.49+t*16.2;
    const z=-13.8+0.68*Math.sin(t*Math.PI);
    const tip=0.99+0.51*Math.sin(t*3*Math.PI)*Math.sin(t*Math.PI);
    beam(out,'edge',[x,0.552,z],[x,tip,z],0.086,0.087,fountainMetal);
  }
  for(const [x,z,scale] of [[-13.6,-12.7,1],[11.1,-13.1,0.93],[-8.0,4.1,0.79],[8.25,5.25,0.91]]){
    beam(out,'foliage',[x,z<0?0.69:0.52,z],[x+0.17,3.7*scale,z+0.13],0.37,0.35,rgb('79705a'));
    sphere(out,'foliage',[x-0.30,3.92*scale,z],[1.92*scale,1.42*scale,1.65*scale],grass,8,5);
    sphere(out,'foliage',[x+0.81,3.72*scale,z+0.59],[1.24*scale,1.09*scale,1.31*scale],rgb('8b9c65'),8,4);
  }
}

function towerSkin(out,ring,detail){
  for(const [index,a] of ring.entries()){
    const b=ring[(index+1)%ring.length];
    const n=offsetFromEdge(a,b,0.052);
    const side=index%2===0;
    const bays=side?(detail===0?9:detail===1?14:23):7;
    for(let i=0;i<bays;i++){
      const l=translated(mix(a,b,(i+0.006)/bays),n);
      const r=translated(mix(a,b,(i+0.994)/bays),n);
      const tint=side?(i%5===1?slate:i%5===2?brighterBlue:blue):(i>=2&&i<=4?dark:blue);
      plane(out,'glass',[point(l,podiumTop),point(r,podiumTop),point(r,roofline-0.34),point(l,roofline-0.34)],tint);
    }
    if(detail<2)continue;
    const along=offsetFromEdge(a,b,0.113);
    const l=translated(a,along),r=translated(b,along);
    for(let f=1;f<20;f++){
      const y=podiumTop+f*(roofline-podiumTop)/20;
      plane(out,'edge',[point(l,y),point(r,y),point(r,y+0.074),point(l,y+0.074)],slate);
    }
  }
}

function balconies(out,a,b,detail,phase){
  const levels=detail===0?[2,7,12,17]:Array.from({length:20},(_,i)=>i+1).filter(i=>detail>1||i%3===1);
  const portions=detail===0?[[0.14,0.86]]:[[0.105,0.201],[0.265,0.357],[0.424,0.508],[0.58,0.662],[0.731,0.811],[0.865,0.945]];
  for(const f of levels){
    const y=podiumTop+f*(roofline-podiumTop)/20;
    for(const [i,[start,end]] of portions.entries()){
      const variation=Math.sin(f*0.4+phase+i*0.75);
      const left=mix(a,b,start);
      const right=mix(a,b,end);
      const frontLeft=translated(mix(left,right,0.10),offsetFromEdge(a,b,1.51+variation*0.31));
      const frontRight=translated(mix(left,right,0.91),offsetFromEdge(a,b,1.71-variation*0.35));
      slab(out,'wall',[left,frontLeft,frontRight,right],y-0.25,y,ivory);
      if(detail<2)continue;
      const l=translated(frontLeft,offsetFromEdge(a,b,-0.06));
      const r=translated(frontRight,offsetFromEdge(a,b,-0.06));
      plane(out,'glass',[point(l,y+0.03),point(r,y+0.03),point(r,y+1.01),point(l,y+1.01)],f%4===1?blue:slate);
      if(detail>2)plane(out,'edge',[point(l,y+0.98),point(r,y+0.98),point(r,y+1.07),point(l,y+1.07)],light);
    }
  }
}

function tower(out,ring,detail,phase){
  slab(out,'glass',shifted(ring,0.996),podiumTop,roofline-0.32,slate);
  towerSkin(out,ring,detail);
  for(const index of [0,2])balconies(out,ring[index],ring[index+1],detail,phase+index*0.7);
  slab(out,'edge',shifted(ring,1.008),roofline-0.37,roofline+0.15,bronze);
  slab(out,'roof',shifted(ring,0.991),roofline+0.15,roofline+0.28,roofGrey);
  const hub=ring.reduce(([x,z],p)=>[x+p[0]/ring.length,z+p[1]/ring.length],[0,0]);
  for(const dz of detail===0?[-2]:[-18,-2,16]){
    slab(out,'wall',rectangle(hub[0],hub[1]+dz,9.1,dz===-2?14:10.4,0.42),roofline+0.28,94.0,roofGrey);
  }
}

function build(out,detail){
  podium(out,detail);
  for(const [index,ring] of towers.entries())tower(out,ring,detail,index*1.45);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
