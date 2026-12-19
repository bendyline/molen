/** Eastern tower of Vattanac Capital, with its curved crown and covered podium access. */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { core, doorTreads, entry, entryBase, piers, podium, rim } from './site-outline.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.16, roughness: 0.38 },
  shades: { slot: 'trim', graph: 'metal_painted', metallic: 0.35, roughness: 0.59 },
  cladding: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88 },
  coping: { slot: 'trim', graph: 'metal_stainless', metallic: 0.46, roughness: 0.62 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  terrace: { slot: 'roof', graph: 'stone_limestone', roughness: 0.85 },
  planting: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
};

const glass = ['4b6e7a','4e717e','507481','496b77','547783','4e727f','4c6f7b'].map(rgb);
const opaqueGlass = rgb('536c72');
const podiumGlass = rgb('4f696c');
const lightPodiumGlass = rgb('68827d');
const silver = rgb('97a7a3');
const pale = rgb('b2b4a8');
const darkMetal = rgb('314e53');
const shadow = rgb('3d5555');
const concrete = rgb('a49882');
const grey = rgb('858678');
const stone = rgb('827a6a');
const garden = rgb('667456');
const lightCanopy = rgb('bbbbb0');

const podiumClearance=6.68;
const towerStart=18;
const towerTop=187.3;

const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
const q=([x,z],y)=>[x,y,z];

function flat(out,slot,ring,y,tone,down=false) {
  const centre=ring.reduce(([x,z],[X,Z])=>[x+X/ring.length,z+Z/ring.length],[0,0]);
  for(let i=0;i<ring.length;i++) {
    const a=q(ring[i],y),b=q(ring[(i+1)%ring.length],y);
    if(down)tri(out,slot,q(centre,y),a,b,tone);
    else tri(out,slot,q(centre,y),b,a,tone);
  }
}

function skin(out,slot,a,b,c,d,tone){
  tri(out,slot,a,b,c,tone);
  tri(out,slot,a,c,d,tone);
}

function band(out,slot,lower,upper,tone) {
  for(let j=0;j<lower.length;j++) {
    const k=(j+1)%lower.length;
    skin(out,slot,lower[j],upper[j],upper[k],lower[k],tone);
  }
}

function threshold(out) {
  const top=1.56;
  const entryLevel=-1.22;
  band(out,'foundation',rim,rim.map(point=>[point[0],top,point[2]]),stone);
  band(out,'foundation',entryBase,entry.map(point=>q(point,entryLevel)),stone);
  flat(out,'terrace',entry,entryLevel,concrete);
  band(out,'glass',core.map(p=>q(p,top)),core.map(p=>q(p,podiumClearance+.09)),podiumGlass);
  const vestibule=entry.map(([x,z])=>[x*.993+.31,z]);
  band(out,'glass',vestibule.map(p=>q(p,entryLevel)),vestibule.map(p=>q(p,5.75)),opaqueGlass);
  flat(out,'cladding',vestibule,5.75,grey);
  for(const step of doorTreads) {
    box(out,'terrace',[step.left,step.base,step.near],[step.right,step.top,step.far],concrete);
  }
  for(const [x,y,z] of piers)
    box(out,'cladding',[x-.54,y,z-.54],[x+.54,podiumClearance+.05,z+.54],concrete);
}

function coveredPodium(out,tier){
  const inset=t=>podium.map(p=>mix([43,0],p,t));
  const skirts=[
    [podiumClearance,.92],[podiumClearance+.5,.973],[9.35,1],[13.75,.995],[18.4,.976],[21.1,.936],
  ];
  flat(out,'cladding',inset(skirts[0][1]),podiumClearance,grey,true);
  for(let index=1;index<skirts.length;index++){
    const [a,u]=skirts[index-1],[b,v]=skirts[index];
    band(out,index===1||index===5?'shades':'glass',inset(u).map(p=>q(p,a)),inset(v).map(p=>q(p,b)),index===1||index===5?darkMetal:podiumGlass);
  }
  flat(out,'terrace',inset(.937),21.1,grey);
  if(tier===0)return;
  const position=(p,y)=>{
    const index=skirts.findIndex(([height])=>height>=y);
    const [low,a]=skirts[index-1],[high,b]=skirts[index];
    return q(mix([43,0],p,a+(b-a)*(y-low)/(high-low)+.002),y);
  };
  const f=podium;
  for(const y of [7.25,12.08,16.82,20.01]){
    for(let k=0;k<f.length;k++)
      beam(out,'shades',position(f[k],y),position(f[(k+1)%f.length],y),.31,.26,silver);
  }
  for(let edge=0;edge<f.length;edge++){
    const a=f[edge],b=f[(edge+1)%f.length];
    const size=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const grid=Math.max(1,Math.round(size/(tier===1?7.3:tier===2?3.55:2.8)));
    for(let i=1;i<grid;i++){
      const p=mix(a,b,i/grid);
      for(const [low,high] of (tier===1?[[9.55,18.37]]:[[9.55,13.66],[13.66,18.37]]))
        beam(out,'coping',position(p,low),position(p,high),.125,.12,silver);
    }
    if(tier>=2){
      const steps=Math.max(1,Math.ceil(size/7.4));
      for(let i=0;i<steps;i++){
        const a0=mix(a,b,i/steps),b0=mix(a,b,(i+1)/steps);
        if(i%2===0)beam(out,'shades',position(a0,12.11),position(b0,16.83),.16,.12,darkMetal);
        else beam(out,'shades',position(a0,16.83),position(b0,12.11),.16,.12,darkMetal);
      }
    }
  }
  const glazed=[42.68,58.52];
  const south=20.41;
  for(let i=0;i<=6;i++){
    const x=glazed[0]+(glazed[1]-glazed[0])*i/6;
    beam(out,'coping',[x,1.65,south],[x,5.72,south],.125,.14,silver);
  }
  box(out,'shades',[42.7,5.52,19.89],[58.5,5.82,20.67],darkMetal);
  box(out,'shades',[42.67,1.64,20.35],[58.53,1.78,20.56],darkMetal);
  box(out,'glass',[47.54,-1.2,20.35],[54.14,1.66,20.43],lightPodiumGlass);
  for(const x of [47.48,49.12,50.82,52.52,54.22])
    box(out,'coping',[x-.052,-1.19,20.42],[x+.052,1.7,20.51],silver);
  for(const x of [49.3,52.34])
    box(out,'coping',[x-.045,-.42,20.51],[x+.045,.16,20.615],pale);
}

const profiles=[
  [18,26.8,73.35,20.0,-.28],
  [32,24.9,73.36,20.85,-.21],
  [57,22.5,73.49,21.6,-.18],
  [84,21.0,73.05,21.75,-.15],
  [108,20.8,72.45,22.15,-.1],
  [128,22.0,71.3,22.08,-.08],
  [145,25.1,69.74,21.26,-.02],
  [156,28.3,68.58,20.63,.12],
  [166,33.1,67.7,19.5,.24],
  [173.9,38.65,65.47,17.47,.36],
  [179.8,44.03,62.08,14.85,.48],
  [183.3,48.98,59.71,10.94,.53],
  [186.18,52.76,57.27,7.4,.59],
  [187.3,53.55,56.36,4.26,.64],
];

function section(y,offset=0) {
  let i=profiles.findIndex(row=>row[0]>=y);
  if(i<1)i=i===0?1:profiles.length-1;
  const a=profiles[i-1],b=profiles[i];
  const [,left,right,d,z]=mix(a,b,Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))));
  const span=right-left;
  const points=[
    [left+.105*span, -d],
    [right-.27*span, -.838*d],
    [right-.12*span, -.675*d],
    [right, -.46*d],
    [right,.46*d],
    [right-.12*span,.675*d],
    [right-.27*span,.838*d],
    [left+.105*span,d],
    [left,.69*d],
    [left,-.69*d],
  ];
  return points.map(([x,w])=>[x+offset*(x-.5*(left+right))/(span*.5),y,z+w+offset*w/d]);
}

function glassTower(out,tier) {
  const frames=profiles.map(p=>p[0]);
  const increment=tier===0?16.2:tier===1?12.0:tier===2?6.9:4.17;
  for(let y=22;y<185;y+=increment)frames.push(y);
  frames.sort((a,b)=>a-b);
  const floorRows=frames.filter((y,i)=>i===0||y-frames[i-1]>.11);
  if(floorRows.at(-1)!==towerTop)floorRows.push(towerTop);
  const rings=floorRows.map(y=>section(y));
  for(let row=1;row<rings.length;row++){
    const low=rings[row-1],high=rings[row];
    for(let j=0;j<low.length;j++){
      const k=(j+1)%low.length;
      const a=low[j],b=high[j],c=high[k],d=low[k];
      const broad=j===0||j===6||j===8;
      const subdivisions=tier===3&&broad?5:tier>=2&&broad?3:1;
      for(let s=0;s<subdivisions;s++){
        const u=s/subdivisions,v=(s+1)/subdivisions;
        const color=glass[(j+s*2+(high[0][1]>151?1:0))%glass.length];
        skin(out,'glass',mix(a,d,u),mix(b,c,u),mix(b,c,v),mix(a,d,v),color);
      }
    }
  }
  const cap=rings.at(-1).map(([x,,z])=>[x,z]);
  flat(out,'coping',cap,towerTop,silver);
}

function shadingScales(out,tier){
  const interval=tier===0?42:tier===1?13:tier===2?6.2:4.12;
  for(let y=23.1;y<184;y+=interval){
    const projections=y>158?.64:1.05;
    const inner=section(y-.09,.095),outer=section(y-.21,projections);
    const sleeve=section(y-.42,projections*.97);
    for(let i=0;i<inner.length;i++){
      const j=(i+1)%inner.length;
      skin(out,'shades',inner[j],outer[j],outer[i],inner[i],y>159?silver:darkMetal);
      skin(out,'shades',outer[i],sleeve[i],sleeve[j],outer[j],shadow);
      if(tier>=2)skin(out,'shades',sleeve[j],inner[j],inner[i],sleeve[i],shadow);
    }
  }
  if(tier===0)return;
  const rows=profiles.map(p=>p[0]);
  for(let i=1;i<rows.length;i++){
    const low=section(rows[i-1],.14),high=section(Math.min(rows[i],towerTop-.13),.14);
    for(const k of [0,2,3,4,5,7,8,9]){
      beam(out,'coping',low[k],high[k],.1,.12,k<=5?silver:darkMetal);
    }
  }
}

function westTerrace(out,tier){
  const outline=[[15.95,-7.6],[22.7,-11.8],[41.2,-11.92],[46.15,-8.22],[46.05,7.9],[41.05,11.92],[23.7,11.65],[15.95,7.32]];
  const y=164.05;
  const toe=outline.map(p=>mix([39,0],p,.945));
  const points=outline.map(p=>q(p,y));
  band(out,'shades',toe.map(p=>q(p,y-1.32)),points,darkMetal);
  flat(out,'shades',toe,y-1.32,shadow,true);
  flat(out,'terrace',outline,y,grey);
  for(let i=0;i<outline.length;i++){
    const j=(i+1)%outline.length;
    skin(out,'glass',q(outline[i],y+.07),q(outline[i],y+1.17),q(outline[j],y+1.17),q(outline[j],y+.07),opaqueGlass);
    if(tier>=1)beam(out,'coping',q(outline[i],y+1.17),q(outline[j],y+1.17),.1,.12,silver);
  }
  if(tier===0)return;
  for(const x of [21.7,28.35,34.95]){
    for(const z of [-6.2,6.2]){
      box(out,'terrace',[x-1.55,y,z-.84],[x+1.55,y+.38,z+.84],concrete);
      box(out,'planting',[x-1.25,y+.39,z-.64],[x+1.25,y+.83,z+.64],garden);
      if(tier>=2){
        beam(out,'coping',[x,y+.4,z],[x,y+2.66,z],.105,.105,silver);
        const sail=[[x-2.16,z-.79],[x+1.68,z-1.62],[x+1.65,z+1.59],[x-1.98,z+.84]];
        tri(out,'cladding',[x,y+2.75,z],q(sail[1],y+2.36),q(sail[0],y+2.32),lightCanopy);
        tri(out,'cladding',[x,y+2.75,z],q(sail[2],y+2.31),q(sail[1],y+2.36),lightCanopy);
        tri(out,'cladding',[x,y+2.75,z],q(sail[3],y+2.31),q(sail[2],y+2.31),lightCanopy);
        tri(out,'cladding',[x,y+2.75,z],q(sail[0],y+2.32),q(sail[3],y+2.31),lightCanopy);
      }
    }
  }
}

function build(out,tier){
  threshold(out);
  coveredPodium(out,tier);
  glassTower(out,tier);
  shadingScales(out,tier);
  westTerrace(out,tier);
}

export const buildSkyline = outward(function buildSkyline(out){build(out,0);}, { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward(function buildDistrict(out){build(out,1);}, { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward(function buildStreet(out){build(out,2);}, { grade: -2 });
export const buildMaster = outward(function buildMaster(out){build(out,3);}, { grade: -2 });
