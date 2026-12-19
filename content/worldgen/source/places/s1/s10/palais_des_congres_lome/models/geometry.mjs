import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_panel', slot: 'wall', roughness: 0.82, metallic: 0 },
  base: { graph: 'concrete_boardformed', slot: 'foundation', roughness: 0.87, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.64, metallic: 0.12 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.72, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.36, metallic: 0.24 },
};
const concrete = [0.79, 0.76, 0.69];
const foundation = [0.53, 0.48, 0.40];
const darkMetal = [0.30, 0.33, 0.33];
const roof = [0.25, 0.42, 0.36];
const pale = [0.87, 0.83, 0.72];
const glass = [0.27, 0.43, 0.47];
const roofLevel = 15.2;
const surfaceRef = 'palette:#ffffff';
const isFront = new Set(site.facadeEdges);

function face(out, slot, points, color, upward = false) {
  if (upward && normalFor(points[0], points[1], points[2])[1] < 0) points = [...points].reverse();
  const normal = normalFor(points[0], points[1], points[2]);
  if (points.length === 4) quad(out, slot, points, normal, color);
  else out.addTriangle(slot, surfaceRef, points, normal, [[0,0],[1,0],[0,1]], color);
}

function wallFrame(a, b) {
  const [x,z] = a;
  const dx = b[0]-x;
  const dz = b[1]-z;
  const length = Math.hypot(dx,dz);
  return {
    length,
    point: (t,y,offset=0) => [x+dx*t+dz/length*offset, y, z+dz*t-dx/length*offset],
  };
}

function band(out, frame, slot, color, y0, y1, inset=0, from=0, to=1) {
  const at = frame.point;
  face(out,slot,[at(from,y0,inset),at(from,y1,inset),at(to,y1,inset),at(to,y0,inset)],color);
}

function prism(out, slot, plan, low, high, color) {
  const area = plan.reduce((sum, [x,z], i) => {
    const [nx,nz] = plan[(i+1)%plan.length];
    return sum+x*nz-z*nx;
  },0);
  if (area < 0) plan = [...plan].reverse();
  for (const [i,a] of plan.entries()) {
    const b = plan[(i+1)%plan.length];
    band(out,wallFrame(a,b),slot,color,low,high);
  }
  const indices = earcut(plan.flat());
  for (let i=0;i<indices.length;i+=3) {
    const points = indices.slice(i,i+3).map(k=>[plan[k][0],high,plan[k][1]]);
    face(out,slot,points,color,true);
  }
}

function footing(out) {
  for (const [i,a] of site.perimeter.entries()) {
    const b = site.perimeter[(i+1)%site.perimeter.length];
    face(out,'base',[[a[0],a[2],a[1]],[a[0],0.54,a[1]],[b[0],0.54,b[1]],[b[0],b[2],b[1]]],foundation);
  }
}

function facade(out, frame, detailed, index) {
  for (const [lower,upper] of [[1.1,4.85],[5.55,9.75],[10.35,13.64]]) {
    band(out,frame,'glass',glass,lower,upper,0.028);
    band(out,frame,'trim',darkMetal,lower,lower+.115,0.045);
    band(out,frame,'trim',darkMetal,upper-.115,upper,0.045);
    if (!detailed) continue;
    const bays = Math.max(2,Math.round(frame.length/2.12));
    for (let column=1;column<bays;column++) {
      const t = column/bays;
      const width = .075 / frame.length;
      band(out,frame,'trim',darkMetal,lower,upper,0.051,t-width,t+width);
    }
    band(out,frame,'trim',darkMetal,(lower+upper)/2,(lower+upper)/2+.085,0.05);
  }
  for (const t of detailed ? [0.01, .5] : [0.01]) {
    const half = .28/frame.length;
    const a = Math.max(0,t-half);
    const b = t+half;
    const plan = [frame.point(a,0,-.05),frame.point(b,0,-.05),frame.point(b,0,.66),frame.point(a,0,.66)].map(([x,,z])=>[x,z]);
    prism(out,'concrete',plan,.46,13.96,pale);
  }
  band(out,frame,'concrete',pale,13.68,14.54,.18);
  if (index===15) {
    band(out,frame,'glass',[.16,.25,.25],.53,4.22,.07,.35,.93);
    band(out,frame,'trim',darkMetal,4.15,4.31,.09,.33,.96);
    if (detailed) {
      for (const t of [.37,.51,.65,.78,.92])
        band(out,frame,'trim',darkMetal,.55,4.21,.085,t-.006,t+.006);
    }
  }
}

function roofWing(out, frame, detailed) {
  const at = frame.point;
  const length = frame.length;
  const teeth = detailed ? Math.max(1,Math.round(length/6.8)) : 1;
  for (let j=0;j<teeth;j++) {
    const a = j/teeth;
    const b = (j+1)/teeth;
    const peak = a+(b-a)*.65;
    const back = -.7;
    const ridge = -7.5;
    face(out,'roof',[at(a,roofLevel,0),at(peak,roofLevel+1.5,.08),at(peak,roofLevel+1.45,ridge),at(a,roofLevel,back)],roof,true);
    face(out,'roof',[at(peak,roofLevel+1.5,.08),at(b,roofLevel,0),at(b,roofLevel,back),at(peak,roofLevel+1.45,ridge)],roof,true);
    face(out,'concrete',[at(a,roofLevel-.06,.14),at(peak,roofLevel+1.5,.14),at(b,roofLevel-.06,.14)],pale);
    face(out,'roof',[at(a,roofLevel,back),at(b,roofLevel,back),at(peak,roofLevel+1.45,ridge)],roof,true);
  }
}

function entranceCanopy(out) {
  const [x,z] = site.canopy;
  const plan = [[x-8.38,z-3.2],[x+8.38,z-3.2],[x+8.0,z+6.0],[x+4.4,z+10.2],
    [x,z+11.55],[x-4.4,z+10.2],[x-8.0,z+6.0]];
  prism(out,'concrete',plan,4.72,5.38,pale);
  for (const side of [-1,1]) {
    const pivotX = x+side*6.08;
    const pivotZ = z+site.supportZ;
    prism(out,'concrete',[[pivotX-.4,pivotZ-.44],[pivotX+.4,pivotZ-.44],[pivotX+.4,pivotZ+.44],[pivotX-.4,pivotZ+.44]],site.supportBottom[(side+1)/2],4.75,pale);
    const points = [[x,5.38,z+11.55],[x+side*7.98,5.38,z+6],[x+side*6.98,7.72,z+4.7]];
    face(out,'concrete',points,pale,true);
  }
}

function approach(out) {
  const [x,z] = site.canopy;
  const x0 = x-2.60;
  const xs = [x0,x,x+2.60];
  const back = [z+2.5,z+1.4,z+.6];
  const toe = z+7.5;
  const front = xs.map((u,i)=>[u,site.apronToe[i],toe]);
  const door = xs.map((u,i)=>[u,.09,back[i]]);
  for (let i=0;i<2;i++) {
    const a=door[i],b=door[i+1],c=front[i+1],d=front[i];
    face(out,'concrete',[a,b,d],concrete,true);
    face(out,'concrete',[b,c,d],concrete,true);
    const lower = (p)=>[p[0],p[1]-.44,p[2]];
    face(out,'base',[d,c,lower(c),lower(d)],foundation);
  }
  for (const i of [0,2]) {
    const a=door[i], b=front[i];
    const wall=[a,b,[b[0],b[1]-.44,b[2]],[a[0],a[1]-.54,a[2]]];
    face(out,'base',i===0?wall:wall.reverse(),foundation);
  }
}

function build(out, detail) {
  footing(out);
  prism(out,'concrete',site.ring,0.53,roofLevel,concrete);
  const cap = earcut(site.ring.flat());
  for (let i=0;i<cap.length;i+=3) {
    const points = cap.slice(i,i+3).map(k=>[site.ring[k][0],roofLevel+.025,site.ring[k][1]]);
    face(out,'roof',points,roof,true);
  }
  for (const [i,a] of site.ring.entries()) {
    const frame = wallFrame(a,site.ring[(i+1)%site.ring.length]);
    if (isFront.has(i)) {
      if (detail) facade(out,frame,detail===2,i);
      roofWing(out,frame,detail===2);
    } else if (detail && frame.length > 2.6) {
      band(out,frame,'concrete',pale,13.7,14.42,.105);
      band(out,frame,'glass',glass,9.7,10.95,.027,.07,.93);
      if (detail===2 && frame.length>6.8) {
        const bays = Math.max(2,Math.round(frame.length/3.0));
        for (let j=1;j<bays;j++)
          band(out,frame,'trim',darkMetal,9.7,10.95,.051,j/bays-.05/frame.length,j/bays+.05/frame.length);
      }
    }
  }
  entranceCanopy(out);
  approach(out);
}
export const buildSkyline = outward((out)=>build(out,0), { grade: -3 });
export const buildDistrict = outward((out)=>build(out,1), { grade: -3 });
export const buildMaster = outward((out)=>build(out,2), { grade: -3 });
