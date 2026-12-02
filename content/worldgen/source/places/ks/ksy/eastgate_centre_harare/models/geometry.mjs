import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { beam, loft, normalFor, radialRing } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { graph: 'brick', slot: 'wall', roughness: 0.9, metallic: 0 },
  concrete: { graph: 'concrete_boardformed', slot: 'trim', roughness: 0.82, metallic: 0 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'clay_fired', slot: 'roof', roughness: 0.82, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.13 },
  glazing: { localRef:'palette:#ffffff', slot:'window', roughness:.27, metallic:.19 },
  atrium: { name:'glazed-atrium-canopy', localRef:'palette:#feffff', slot:'window', roughness:.28, metallic:.10,
    alphaMode:'BLEND', baseColorFactor:[.75,.89,.83,.64], doubleSided:true },
};

const brick=[.61,.34,.26];
const chimneys=[.63,.39,.31];
const concrete=[.68,.60,.47];
const plinth=[.53,.51,.46];
const roof=[.60,.33,.25];
const glass=[.26,.34,.34];
const steel=[.33,.48,.43];
const ref = 'palette:#ffffff';
const eave = 30.8;
const ridge = 32.05;
const floors=[8.8,12.02,15.24,18.46,21.68,24.90,28.12];

function face(out, slot, points, color, upward=false) {
  if (upward && normalFor(points[0],points[1],points[2])[1]<0) points=[...points].reverse();
  const n=normalFor(points[0],points[1],points[2]);
  if(points.length===4) quad(out,slot,points,n,color);
  else out.addTriangle(slot,ref,points,n,[[0,0],[1,0],[.5,1]],color);
}

function edge(a,b) {
  const dx=b[0]-a[0], dz=b[1]-a[1];
  const length=Math.hypot(dx,dz);
  return {length, at:(t,y,offset=0)=>[a[0]+t*dx+offset*dz/length,y,a[1]+t*dz-offset*dx/length]};
}

function wall(out, f, slot, color, low, high, offset=0, a=0, b=1) {
  const p=f.at;
  face(out,slot,[p(a,low,offset),p(a,high,offset),p(b,high,offset),p(b,low,offset)],color);
}

function slab(out, points, heightAt) {
  const idx=earcut(points.flat());
  for(let i=0;i<idx.length;i+=3){
    const p=idx.slice(i,i+3).map(k=>[points[k][0],heightAt(...points[k]),points[k][1]]);
    face(out,'foundation',p,plinth,true);
  }
}

function footing(out, contour) {
  for(const [i,a] of contour.entries()){
    const b=contour[(i+1)%contour.length];
    face(out,'foundation',[[a[0],a[2],a[1]],[a[0],.58,a[1]],[b[0],.58,b[1]],[b[0],b[2],b[1]]],plinth);
  }
}

function stoneHood(out,f,mid,y,width,depth) {
  const p=f.at;
  const a=mid-width, b=mid+width;
  const tips=[[a,y+.25,.05],[b,y+.25,.05],[b,y+.04,depth],[a,y+.04,depth]];
  face(out,'concrete',tips.map(k=>p(...k)),concrete,true);
  face(out,'concrete',[p(a,y-.23,depth),p(a,y+.04,depth),p(b,y+.04,depth),p(b,y-.23,depth)],concrete);
}

function details(out,f,detail,inner) {
  const positions=Math.max(2,Math.round(f.length/(detail===1?17:5.4)));
  const yBase = inner ? [1.25,4.5] : [1.10,3.92];
  for(let j=0;j<positions;j++){
    const mid=(j+.5)/positions;
    const window=.32/positions;
    const edgeWidth=.47/positions;
    wall(out,f,'glazing',glass,yBase[0],yBase[1],.034,mid-window,mid+window);
    wall(out,f,'concrete',concrete,4.53,4.87,.25,mid-edgeWidth,mid+edgeWidth);
    for(const floor of floors){
      wall(out,f,'glazing',glass,floor+.32,floor+1.83,.04,mid-window,mid+window);
      wall(out,f,'concrete',concrete,floor-.13,floor+.1,.27,mid-edgeWidth,mid+edgeWidth);
      if(detail===2){
        stoneHood(out,f,mid,floor+2.0,edgeWidth,inner?.19:.84);
        wall(out,f,'metal',steel,floor+.33,floor+1.82,.059,mid-.014/positions,mid+.014/positions);
      }
    }
  }
  wall(out,f,'concrete',concrete,7.44,7.82,.16);
  wall(out,f,'concrete',concrete,30.08,30.83,.15);
}

function chimney(out,[x,z],level,detail) {
  const sides=detail===2?8:4;
  const radii=level===0?[.49, .74]:[.45, .60];
  const bottom=radialRing(31.52,radii[0],radii[0],sides,[x,z],-Math.PI/4);
  const cap=radialRing(35.53,radii[1],radii[1],sides,[x,z],-Math.PI/4);
  loft(out,'masonry',[bottom,cap],chimneys,{cap:false});
  if(detail>0){
    const shoulder=radialRing(35.5,radii[1]+.20,radii[1]+.20,sides,[x,z],-Math.PI/4);
    const flue=radialRing(35.78,radii[1]-.12,radii[1]-.12,sides,[x,z],-Math.PI/4);
    loft(out,'concrete',[shoulder,flue],concrete);
  }
}

function wing(out, ring, contour, detail) {
  footing(out,contour);
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    const f=edge(a,b);
    wall(out,f,'masonry',brick,.57,eave);
    const nearCenter=Math.abs((a[0]+b[0])/2)<16 && f.length>45;
    if(detail) details(out,f,detail,nearCenter);
  }
  const ends=ring.map(v=>v[1]).sort((a,b)=>a-b);
  const sx=ring.map(v=>v[0]).sort((a,b)=>a-b);
  const cx=(sx[0]+sx[3])/2;
  const left=ring.filter(v=>v[0]<cx).sort((a,b)=>a[1]-b[1]);
  const right=ring.filter(v=>v[0]>cx).sort((a,b)=>a[1]-b[1]);
  const e=[(left[0][0]+right[0][0])/2,ridge,(left[0][1]+right[0][1])/2];
  const w=[(left[1][0]+right[1][0])/2,ridge,(left[1][1]+right[1][1])/2];
  const level=p=>[p[0],eave,p[1]];
  face(out,'roof',[level(left[0]),e,w,level(left[1])],roof,true);
  face(out,'roof',[e,level(right[0]),level(right[1]),w],roof,true);
  face(out,'masonry',[level(right[0]),level(left[0]),e],brick);
  face(out,'masonry',[level(left[1]),level(right[1]),w],brick);
  const count=detail===0?12:24;
  for(let i=0;i<count;i++){
    const t=(i+.5)/count;
    const z=ends[0]+4+t*(ends[3]-ends[0]-8);
    const x=e[0]+(w[0]-e[0])*t;
    chimney(out,[x,z],i%2,detail);
  }
}

function atrium(out, detail) {
  const x=11.94;
  const east=site.east,west=site.west;
  const eaveY=34.72,peak=35.62;
  const segment=detail===0?1:detail===1?9:24;
  for(let j=0;j<segment;j++){
    const a=east+j/segment*(west-east);
    const b=east+(j+1)/segment*(west-east);
    face(out,'atrium',[[-x,eaveY,a],[0,peak,a],[0,peak,b],[-x,eaveY,b]],[.51,.68,.66],true);
    face(out,'atrium',[[0,peak,a],[x,eaveY,a],[x,eaveY,b],[0,peak,b]],[.51,.68,.66],true);
    if(detail) for(const s of [-1,1]) beam(out,'metal',[0,peak,a],[s*x,eaveY,a],.16,.15,steel);
  }
  for(const s of [-1,1]) beam(out,'metal',[s*x,eaveY,east],[s*x,eaveY,west],.22,.22,steel);
  beam(out,'metal',[0,peak,east],[0,peak,west],.21,.21,steel);
  const bands=detail===0?3:4;
  for(let i=0;i<bands;i++){
    const z=east+(i+.5)/bands*(west-east);
    box(out,'concrete',[-x,29.7,z-.86],[x,32.1,z+.86],concrete);
    beam(out,'metal',[-x,34.60,z],[x,34.60,z],.27,.26,steel);
    if(detail>0){
      for(const y of [10.7,16.6,22.75]){
        box(out,'metal',[-x,y,z-.92],[x,y+.32,z+.92],steel);
        for(const s of [-1,1]) beam(out,'metal',[-x,y+1,z+s*.89],[x,y+1,z+s*.89],.10,.10,steel);
      }
    }
  }
  for(const [i,z] of [east,west].entries()){
    const threshold=site.entryLevels[i===0?1:0];
    const y0=threshold+.25;
    const zInside=z+(i===0?.65:-.65);
    const stand=detail===0?3:detail===1?9:15;
    for(let k=1;k<stand;k++){
      const xk=-x+2*x*k/stand;
      beam(out,'metal',[xk,y0+2.55,zInside],[xk,34.55,zInside],.09,.11,steel);
    }
    for(const y of [y0+2.63,17.8,24.2,31.1]) if(y>y0+2.5){
      beam(out,'metal',[-x,y,zInside],[x,y,zInside],.18,.20,steel);
    }
    if(detail){
      const apron=site.aprons[i===0?1:0];
      const mark=site.landings[i===0?1:0];
      slab(out,apron,(along,station)=>{
        const t=Math.max(0,Math.min(1,(Math.abs(station-z)-.23)/2.42));
        const bank=along<0?mark.sideStep[0]:mark.sideStep[1];
        return threshold + t*(mark.toe-threshold+Math.abs(along/7)*bank);
      });
      beam(out,'concrete',[-7.4,y0+3.03,z],[7.4,y0+3.03,z],.89,.17,concrete);
    }
  }
  if(detail) slab(out,site.rings[0],(_x,z)=>{
    const blend=Math.max(0,Math.min(1,(z-east)/(west-east)));
    return site.entryLevels[1]*(1-blend)+site.entryLevels[0]*blend;
  });
}

function build(out,detail) {
  wing(out,site.rings[1],site.perimeter[0],detail);
  wing(out,site.rings[2],site.perimeter[1],detail);
  atrium(out,detail);
}
export const buildSkyline = out=>build(out,0);
export const buildDistrict = out=>build(out,1);
export const buildMaster = out=>build(out,2);
