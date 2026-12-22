import {
  abox, extrude, outwardRing, quad4, rgb, wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { canopyOpening, stadiumOutline } from './site-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: .90 },
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: .88 },
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: .82 },
  membrane: { slot: 'trim', graph: 'metal_painted', metallic: .24, roughness: .72 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: .68 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: .36 },
  turf: { slot: 'wall', localRef: 'palette:#ffffff', roughness: .95 },
  seat: { slot: 'wall', localRef: 'palette:#ffffff', roughness: .87 },
};

const stone = rgb('8d8d85');
const concrete = rgb('bcbab0');
const concreteLight = rgb('d2cec1');
const warmCement = rgb('aaa69b');
const pale = rgb('c3c6be');
const roofEdge = rgb('8c9697');
const roofTop = rgb('a5aeae');
const translucent = rgb('9caeaa');
const silver = rgb('879092');
const deepSilver = rgb('707d80');
const gray = rgb('667477');
const recess = rgb('414a4d');
const gate = rgb('4f6666');
const line = rgb('e3e0d2');
const turf = rgb('607f46');
const grasses = ['658048','718c4e','6a854a','6a894c'].map(rgb);
const seatColors = ['943e43','9f494b','ad514e','a14d48','c7c2b5'].map(rgb);
const footing = -5.4;
const pitchHeight = 3.55;
const stadium = outwardRing(stadiumOutline);

function radial([x,z],outline) {
  let distance = Infinity;
  for(let i=0;i<outline.length;i++){
    const [a,b]=outline[i],other=outline[(i+1)%outline.length];
    const dx=other[0]-a,dz=other[1]-b;
    const denominator=x*dz-z*dx;
    if(Math.abs(denominator)<1e-8)continue;
    const r=(a*dz-b*dx)/denominator;
    const t=(a*z-b*x)/denominator;
    if(r>0&&t>=-1e-8&&t<=1+1e-8)distance=Math.min(distance,r);
  }
  if(!Number.isFinite(distance))throw new Error('Puskás stadium ring misses its central pitch');
  return [x*distance,z*distance];
}

function scaleTo([x,z],factor,y) {
  return [x*factor,y,z*factor];
}

function band(out,slot,inner,outer,tint) {
  for(let i=0;i<inner.length;i++){
    const j=(i+1)%inner.length;
    quad4(out,slot,inner[i],inner[j],outer[j],outer[i],tint);
  }
}

function fieldOutline(count,scale=1) {
  return Array.from({length:count},(_,i)=>{
    const angle=2*Math.PI*i/count;
    const x=Math.cos(angle),z=Math.sin(angle);
    const r=scale*Math.pow(Math.pow(Math.abs(x/39.5),4)+Math.pow(Math.abs(z/59.3),4),-.25);
    return [x*r,z*r];
  });
}

function outside(out,ring,detail) {
  const level = (factor,y)=>ring.map(pt=>scaleTo(pt,factor,y));
  const pitchVoid=fieldOutline(detail===0?20:40,.994);
  extrude(out,'footing',ring.map(([x,z])=>[x*.811,z*.811]),footing,2.74,stone,{bottom:true,holes:[pitchVoid]});
  loft(out,'panel',[level(.811,2.72),level(.846,11.71),level(.877,15.80)],warmCement,{cap:false});
  loft(out,'membrane',[level(.853,9.42),level(.894,19.13),level(.925,30.60),level(.961,40.24)],silver,{cap:false});
  loft(out,'roof',[level(.956,37.81),level(.987,42.97),level(1,48.68),level(.993,51.20),level(.977,52)],roofEdge,{cap:false});
  if(detail===0)return;
  for(const [lower,upper,r0,r1] of [[7.01,8.02,.835,.842],[13.55,14.61,.876,.88],[22.96,23.62,.904,.911],[31.17,31.94,.928,.935]]){
    loft(out,'panel',[level(r0,lower),level(r1,upper)],pale,{cap:false});
  }
  for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length;
    quad4(out,'glass',scaleTo(ring[i],.841,5.05),scaleTo(ring[j],.841,5.05),
      scaleTo(ring[j],.859,8.92),scaleTo(ring[i],.859,8.92),gate);
    if(detail===2){
      const [a,b]=ring[i], [c,d]=ring[j];
      const x=(a+c)*.5,z=(b+d)*.5;
      beam(out,'membrane',[x*.86,9.71,z*.86],[x*.963,40.15,z*.963],.34,.29,deepSilver);
      if(i%2===0)quad4(out,'membrane',scaleTo(ring[i],.911,23.75),scaleTo(ring[j],.911,23.75),
        scaleTo(ring[j],.925,29.0),scaleTo(ring[i],.925,29.0),gray);
    }
  }
}

function canopy(out,ring,detail) {
  const outer=ring.map(([x,z])=>[x*.977,z*.977]);
  const hole=outwardRing(canopyOpening.filter((_,i)=>i%[3,2,1][detail]===0));
  const panelLip=hole.map(([x,z])=>[x*1.245,z*1.245]);
  if(!out.addCap('roof','palette:#ffffff',outer,[panelLip],()=>52,[0,1,0],p=>p,roofTop) ||
     !out.addCap('panel','palette:#ffffff',outer,[panelLip],()=>49.36,[0,-1,0],p=>p,warmCement)){
    throw new Error('Canopy must contain the whole recorded central opening');
  }
  const inner=hole.map(([x,z])=>[x,48.82,z]);
  const outerLip=panelLip.map(([x,z])=>[x,52,z]);
  band(out,'glass',inner,outerLip,translucent);
  loft(out,'membrane',[hole.map(([x,z])=>[x,47.41,z]),inner],gray,{cap:false});
  if(detail===0)return;
  for(let i=0;i<hole.length;i++){
    const a=inner[i],b=outerLip[i];
    const end=a.map((value,axis)=>value+(b[axis]-value)*.966);
    beam(out,'membrane',[a[0],a[1]+.055,a[2]],[end[0],end[1]+.055,end[2]],.21,.065,roofEdge);
  }
}

function pylons(out,detail) {
  const count=detail===0?19:38;
  for(let i=0;i<count;i++){
    const angle=2*Math.PI*(i+.23)/count;
    const normal=[Math.cos(angle),Math.sin(angle)];
    const along=[-normal[1],normal[0]];
    const [x,z]=radial(normal,stadium);
    const ring=(y,factor,tangentWidth,radialDepth,shift=0)=>{
      return [[-1,-1],[-1,1],[1,1],[1,-1]].map(([t,d])=>{
        const radial=d*radialDepth+shift;
        return [x*factor+along[0]*t*tangentWidth+normal[0]*radial,y,
          z*factor+along[1]*t*tangentWidth+normal[1]*radial];
      });
    };
    const rings=[ring(footing,.849,2.44,2.41),ring(43.59,.979,2.57,2.33)];
    if(detail>0)rings.splice(1,0,ring(13.62,.887,2.22,2.83));
    loft(out,'concrete',rings,concrete);
    if(detail===0)continue;
    const op=(height,tangent,radius)=>{
      const factor=.854+.124*height/44;
      return [x*factor+along[0]*tangent+normal[0]*radius,height,z*factor+along[1]*tangent+normal[1]*radius];
    };
    for(const side of detail===2 ? [-1,1] : [-1])beam(out,'concrete',op(2.5,side*2.23,2.56),op(44.65,side*2.36,2.59),.72,.62,concreteLight);
    const levels=detail===2?[4.6,9.7,15.8,22,28.2,34.8,40.5]:[9.7,22,34.8];
    for(const y of levels){
      quad4(out,'glass',op(y,-1.53,2.62),op(y,1.53,2.62),
        op(y+2.01,1.53,2.62),op(y+2.01,-1.53,2.62),recess);
      if(detail===2&&i%2===0)beam(out,'panel',op(y+1.0,-1.47,2.69),op(y+1.0,1.47,2.69),.29,.23,warmCement);
    }
  }
}

function stands(out,ring,detail) {
  const lineShape = ring.map(([x,z])=>{
    const theta=Math.atan2(z,x);
    const cos=Math.cos(theta),sin=Math.sin(theta);
    const radius=Math.pow(Math.pow(Math.abs(cos/39.5),4)+Math.pow(Math.abs(sin/59.3),4),-.25);
    return [cos*radius,sin*radius];
  });
  const yAt=(j)=>[pitchHeight+.48,14.18,25.7,43.1][j];
  const fraction=[0,.32,.62,.94];
  const rowCount=detail===0?1:detail===1?2:5;
  const row=(t,y)=>ring.map(([x,z],i)=>{
    const [a,b]=lineShape[i];
    return [a+(x*.920-a)*t,y,b+(z*.920-b)*t];
  });
  for(let tier=0;tier<3;tier++){
    for(let j=0;j<rowCount;j++){
      const t0=fraction[tier]+(fraction[tier+1]-fraction[tier])*j/rowCount;
      const t1=fraction[tier]+(fraction[tier+1]-fraction[tier])*(j+1)/rowCount;
      const y0=yAt(tier)+(yAt(tier+1)-yAt(tier))*j/rowCount;
      const y1=yAt(tier)+(yAt(tier+1)-yAt(tier))*(j+1)/rowCount;
      const inner=row(t0,y0),outer=row(t1,y1);
      for(let i=0;i<ring.length;i++){
        const k=(i+1)%ring.length;
        const accent=(ring[i][1]<-25&&tier===1&&(i%9===1||i%9===2))?seatColors[4]:seatColors[(j+tier+i%3)%4];
        if(detail===2){
          const cut=[outer[i][0],y0,outer[i][2]];
          const cutNext=[outer[k][0],y0,outer[k][2]];
          quad4(out,'seat',inner[i],cut,cutNext,inner[k],accent);
          quad4(out,'panel',cut,outer[i],outer[k],cutNext,warmCement);
        }else{
          quad4(out,'seat',inner[i],outer[i],outer[k],inner[k],accent);
        }
      }
    }
  }
}

function field(out,detail) {
  const oval=fieldOutline(detail===0?20:40);
  extrude(out,'turf',oval,footing,pitchHeight,turf);
  const pieces=detail===0?1:detail===1?6:12;
  for(let i=0;i<pieces;i++)abox(out,'turf',[-34,pitchHeight-.012,-52.5+105*i/pieces],
    [34,pitchHeight+.014,-52.5+105*(i+1)/pieces],grasses[i%grasses.length],{bottom:false});
  const mark=(a,b)=>beam(out,'turf',[a[0],pitchHeight+.031,a[1]],[b[0],pitchHeight+.031,b[1]],.12,.010,line);
  for(const z of [-52.5,0,52.5])mark([-34,z],[34,z]);
  for(const x of [-34,34])mark([x,-52.5],[x,52.5]);
  if(detail===0)return;
  for(const sign of [-1,1]){
    for(const [d,w] of [[5.5,9.16],[16.5,20.16]]){
      const end=sign*52.5,inner=sign*(52.5-d);
      mark([-w,end],[-w,inner]);
      mark([w,end],[w,inner]);
      mark([-w,inner],[w,inner]);
    }
    for(const x of [-3.66,3.66])
      beam(out,'turf',[x,pitchHeight,sign*52.5],[x,pitchHeight+2.44,sign*52.5],.12,.12,line);
    beam(out,'turf',[-3.66,pitchHeight+2.44,sign*52.5],[3.66,pitchHeight+2.44,sign*52.5],.12,.12,line);
  }
  const count=detail===2?32:16;
  for(let i=0;i<count;i++){
    const angle=2*Math.PI*i/count,next=2*Math.PI*(i+1)/count;
    mark([9.15*Math.cos(angle),9.15*Math.sin(angle)],[9.15*Math.cos(next),9.15*Math.sin(next)]);
  }
}

function build(sink,detail) {
  const out=withFootprintCaps(sink);
  const ring=stadium.filter((_,i)=>i%[5,3,1][detail]===0);
  outside(out,ring,detail);
  pylons(out,detail);
  field(out,detail);
  stands(out,ring,detail);
  canopy(out,ring,detail);
}

export const buildSkyline=outward(out=>build(out,0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict=outward(out=>build(out,1), { grade: -2, maxTriangles: 4000 });
export const buildMaster=outward(out=>build(out,2), { grade: -2 });
