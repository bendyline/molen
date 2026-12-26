/**
 * Eastern tower of Vattanac Capital on its podium. The west side is a glass shell that bows out,
 * leans over from about 140 m and runs up to a level ridge at the east edge, like an arched back; the
 * north, south and east sides are flat. A faceted sky terrace stands out from the shell.
 *
 * +Z is south, +X east; Y = 0 is the pavement. The profile is measured in open photographs
 * (reference-rights/open-review.md).
 */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { core, entry, piers, podium } from './site-outline.mjs';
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

const glass = ['5a7587','5e798b','62808f','577283','66828f','5d7a8a','597586'].map(rgb);
const shellGlass = ['8ba4b4','93abba','859eae','98afbd','8fa8b7'].map(rgb);
const frame = rgb('39474f');
const headDark = rgb('41474c');
const opaqueGlass = rgb('566c78');
const podiumGlass = rgb('56707e');
const lightPodiumGlass = rgb('6f8a96');
const silver = rgb('97a7a3');
const pale = rgb('b2b4a8');
const darkMetal = rgb('2f3c44');
const shadow = rgb('36434a');
const concrete = rgb('a49882');
const grey = rgb('858678');
const stone = rgb('827a6a');
const garden = rgb('667456');

const podiumClearance=6.68;
const FOUND=-5;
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
  const entryLevel=.15;
  band(out,'foundation',core.map(p=>q(p,FOUND)),core.map(p=>q(p,top)),stone);
  band(out,'foundation',entry.map(p=>q(p,FOUND)),entry.map(p=>q(p,entryLevel)),stone);
  flat(out,'terrace',entry,entryLevel,concrete);
  band(out,'glass',core.map(p=>q(p,top)),core.map(p=>q(p,podiumClearance+.09)),podiumGlass);
  const vestibule=entry.map(([x,z])=>[x*.993+.31,z-.03]);
  band(out,'glass',vestibule.map(p=>q(p,entryLevel)),vestibule.map(p=>q(p,5.75)),opaqueGlass);
  flat(out,'cladding',vestibule,5.75,grey);
  for(const [x,,z] of piers)
    box(out,'cladding',[x-.54,FOUND,z-.54],[x+.54,podiumClearance+.05,z+.54],concrete);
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
  box(out,'glass',[47.54,.15,20.35],[54.14,1.66,20.43],lightPodiumGlass);
  for(const x of [47.48,49.12,50.82,52.52,54.22])
    box(out,'coping',[x-.052,.15,20.42],[x+.052,1.7,20.51],silver);
  for(const x of [49.3,52.34])
    box(out,'coping',[x-.045,.75,20.51],[x+.045,1.35,20.615],pale);
}

/** West edge of the flat north and south faces by height, from the podium to the ridge. */
const edge=[
  [20,35.2],[40,33.9],[60,32.5],[76,31.4],[92,30],[104,29.2],[115,28.4],[127,27.6],[138.5,27.2],
  [146.6,27.8],[152.4,29.5],[157,31.6],[161.7,34.1],[167.5,37.6],[173.3,42.2],[179.2,49.2],
  [183.8,57.5],[186.1,65.2],[towerTop,71.8],
];
const east=74.5,eastTop=186.4,storey=3.84,head=163.2;
/** The end faces open a little toward the shell. */
const halfAt=(x)=>19+5*(east-x)/(east-27.5);
function lerp(rows,y){
  let i=rows.findIndex(row=>row[0]>=y);
  if(i<1)i=i===0?1:rows.length-1;
  const [a,b]=[rows[i-1],rows[i]],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));
  return a[1]+(b[1]-a[1])*t;
}
const edgeAt=(y)=>lerp(edge,y);
const bowAt=(y)=>lerp([[20,3.4],[150,3.8],[165,3],[180,1.6],[towerTop,.8]],y);
/** Height at which the west edge passes a given x on its way over the top. */
const roofOver=(x)=>x<=27.2?138.5:lerp(edge.slice(8).map(([y,v])=>[v,y]),x);
/** Point of the shell: u runs from -1 at the north edge to 1 at the south edge. */
function shellAt(u,y){
  const x=edgeAt(y);
  return [x-bowAt(y)*(1-u*u),y,halfAt(x)*u];
}
/** Direction out of the shell in its middle, in the plane of X and Y. */
function shellOut(y){
  const a=edgeAt(Math.max(20,y-1.5)),b=edgeAt(Math.min(towerTop,y+1.5));
  const dx=b-a,dy=Math.min(towerTop,y+1.5)-Math.max(20,y-1.5),n=Math.hypot(dx,dy);
  return [-dy/n,dx/n];
}

function shell(out,tier){
  const across=[4,6,8,12][tier];
  const heights=[];
  if(tier<2)for(const [i,[y]] of edge.entries())if(tier||i<2||i%2===0)heights.push(y);
  if(tier>=2){
    for(let y=20;y<180;y+=tier===2?storey*2:storey)heights.push(y);
    heights.push(181.4,183.8,185.2,186.1,186.8,towerTop);
  }
  if(tier===0&&heights.at(-1)!==towerTop)heights.push(towerTop);
  const us=Array.from({length:across+1},(_,i)=>-1+2*i/across);
  for(let r=1;r<heights.length;r++){
    const [y,Y]=[heights[r-1],heights[r]];
    for(let i=1;i<us.length;i++)
      skin(out,'glass',shellAt(us[i-1],y),shellAt(us[i],y),shellAt(us[i],Y),shellAt(us[i-1],Y),shellGlass[(i+r*2)%shellGlass.length]);
  }
  // The ridge meets the east face.
  for(let i=1;i<us.length;i++){
    const a=shellAt(us[i-1],towerTop),b=shellAt(us[i],towerTop);
    skin(out,'coping',a,b,[east,eastTop,19*us[i]],[east,eastTop,19*us[i-1]],silver);
  }
  // Dark louvers at every floor.
  const step=storey*[5,3,2,1][tier],reach=tier===0?1.3:1;
  for(let y=20+storey*(tier===0?4:tier===1?2:1);y<183;y+=step){
    const [nx,ny]=shellOut(y),thick=tier===0?.7:tier===1?.6:.28;
    const inner=us.map(u=>shellAt(u,y)),tip=inner.map(([x,h,z])=>[x+nx*reach,h+ny*reach,z]);
    const low=us.map(u=>shellAt(u,y-thick)),under=tip.map(([x,h,z])=>[x-(ny*thick),h+nx*thick,z]);
    for(let i=1;i<us.length;i++){
      skin(out,'shades',tip[i-1],tip[i],inner[i],inner[i-1],darkMetal);
      skin(out,'shades',under[i-1],under[i],tip[i],tip[i-1],frame);
      if(tier)skin(out,'shades',low[i-1],low[i],under[i],under[i-1],shadow);
    }
    if(tier>=2)for(const e of [0,us.length-1]){
      const p=[low[e],under[e],tip[e],inner[e]];
      if(e)quad4(out,'shades',...p.reverse(),frame);else quad4(out,'shades',...p,frame);
    }
  }
  if(tier<3)return;
  // Glazing bars between the louvers.
  for(let y=20;y<176;y+=storey){
    const Y=y+storey-.35,[nx,ny]=shellOut(y+1.9);
    for(let i=1;i<24;i++){
      const u=-1+i/12,lift=([x,h,z],d)=>[x+nx*.09,h+ny*.09,z+d];
      const a=shellAt(u,y+.05),b=shellAt(u,Y);
      quad4(out,'coping',lift(a,-.07),lift(a,.07),lift(b,.07),lift(b,-.07),silver);
    }
  }
}

/** The flat ends: frame along the shell, floor lines, glazing bars, the open floor and its big window. */
function endFaces(out,tier){
  const rows=tier===0?edge.filter((_,i)=>i<2||i%2===0):edge;
  for(const side of [1,-1]){
    const put=(slot,x,X,y,Y,d,color)=>{
      const at=(u,h)=>[u,h,side*(halfAt(u)+d)];
      const p=[at(x,y),at(X,y),at(X,Y),at(x,Y)];
      quad4(out,slot,...(side>0?p:p.reverse()),color);
    };
    const strip=(slot,f,g,y,Y,d,color)=>{
      const at=(u,h)=>[u,h,side*(halfAt(u)+d)];
      const p=[at(f(y),y),at(g(y),y),at(g(Y),Y),at(f(Y),Y)];
      quad4(out,slot,...(side>0?p:p.reverse()),color);
    };
    for(let i=1;i<rows.length;i++){
      const y=rows[i-1][0],Y=rows[i][0];
      const inner=(h)=>Math.min(east-.4,edgeAt(h)+2.7);
      strip('shades',edgeAt,inner,y,Y,0,y<150?frame:opaqueGlass);
      strip('glass',inner,()=>east,y,Y,0,glass[i%glass.length]);
    }
    put('shades',edgeAt(155.5)+1.2,east,153.8,157,.08,shadow);
    put('shades',60.3,70.5,155.6,163.7,.12,frame);
    if(tier===0){
      for(const y of [48,78,108,138])put('shades',edgeAt(y)+2.7,east,y,y+.9,.06,frame);
      continue;
    }
    const step=storey*(tier===1?3:tier===2?2:1);
    for(let y=20+storey;y<182;y+=step){
      if(y>152&&y<158)continue;
      const x=edgeAt(y+.2)+2.9;
      if(x<east-1)put('shades',x,east-.3,y,y+(tier===1?.5:.24),.06,darkMetal);
    }
    if(tier<2)continue;
    const bays=tier===2?11:26;
    for(let i=1;i<bays;i++){
      const x=30.5+(east-30.5)*i/bays,Y=Math.min(roofOver(x-2.9)-.4,184);
      const from=x-2.9<34.9?edge.find(([,v])=>v<=x-2.9)?.[0]??138:21.5;
      if(Y-from<8)continue;
      for(const [a,b] of [[from,153.7],[157.1,Y]])if(b-a>2){
        const w=tier===2?.12:.07;
        put('coping',x-w,x+w,a,Math.min(b,Y),.09,silver);
      }
    }
  }
}

/** East face with its sunk dark strip in the middle. */
function eastFace(out,tier){
  const face=(slot,z,Z,y,Y,x,color)=>quad4(out,slot,[x,y,Z],[x,y,z],[x,Y,z],[x,Y,Z],color);
  const w=5.4,back=east-.9,high=152.4;
  face('glass',-19,-w,20,eastTop,east,glass[1]);
  face('glass',w,19,20,eastTop,east,glass[3]);
  face('glass',-w,w,high,eastTop,east,glass[2]);
  face('shades',-w,w,20,high,back,frame);
  for(const s of [-1,1]){
    const p=[[back,20,s*w],[east,20,s*w],[east,high,s*w],[back,high,s*w]];
    quad4(out,'shades',...(s<0?p:p.reverse()),shadow);
  }
  quad4(out,'shades',[back,high,-w],[east,high,-w],[east,high,w],[back,high,w],shadow);
  face('shades',-18.9,18.9,153.8,157,east+.08,shadow);
  if(tier===0)return;
  const step=storey*(tier===1?3:tier===2?2:1);
  for(let y=20+storey;y<184;y+=step){
    if(y>150&&y<158)continue;
    const h=tier===1?.5:.24;
    if(y>158)face('shades',-18.7,18.7,y,y+h,east+.06,darkMetal);
    else for(const s of [-1,1])face('shades',Math.min(s*w,s*18.7),Math.max(s*w,s*18.7),y,y+h,east+.06,darkMetal);
  }
  if(tier<2)return;
  const bays=tier===2?10:22;
  for(let i=1;i<bays;i++){
    const z=-19+38*i/bays,b=tier===2?.12:.07;
    if(Math.abs(z)>w+.3)face('coping',z-b,z+b,21.5,153.7,east+.09,silver);
    face('coping',z-b,z+b,157.1,185.8,east+.09,silver);
  }
}

/** Faceted sky terrace: a flat deck whose dark underside runs back down to the shell. */
function westTerrace(out,tier){
  const deck=[[11,-9.4],[11,3.8],[17.4,11.6],[31.5,12.4],[33,-10.6],[17,-11]];
  const rim=deck.map(p=>q(p,head));
  const lip=deck.map(([x,z],i)=>[x+(i<2?.6:0),i<2?160.6:i===2?158.4:i===5?159:157.6,z*.98]);
  const root=[[25,151.4,-8.4],[25,149.2,2.6],[25.4,149.4,6.4],[29,150.2,9.4],[30.5,151,-8.6],[26,151.4,-9]];
  band(out,'shades',lip,rim,frame);
  for(let i=0;i<lip.length;i++){
    const j=(i+1)%lip.length;
    skin(out,'shades',root[i],lip[i],lip[j],root[j],headDark);
  }
  flat(out,'terrace',deck,head,grey);
  for(let i=0;i<deck.length;i++){
    const j=(i+1)%deck.length;
    if(i===3)continue;
    skin(out,'glass',q(deck[i],head+.02),q(deck[i],head+1.2),q(deck[j],head+1.2),q(deck[j],head+.02),opaqueGlass);
    if(tier>=1)beam(out,'coping',q(deck[i],head+1.2),q(deck[j],head+1.2),.1,.12,silver);
  }
  if(tier===0)return;
  for(const [x,z] of [[15,-7],[15,1.5],[21,-8.6],[21,8.4]]){
    box(out,'terrace',[x-1.4,head,z-.8],[x+1.4,head+.5,z+.8],concrete);
    box(out,'planting',[x-1.2,head+.5,z-.6],[x+1.2,head+1.3,z+.6],garden);
  }
}

function build(out,tier){
  threshold(out);
  coveredPodium(out,tier);
  shell(out,tier);
  endFaces(out,tier);
  eastFace(out,tier);
  westTerrace(out,tier);
}

export const buildSkyline = outward(function buildSkyline(out){build(out,0);}, { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward(function buildDistrict(out){build(out,1);}, { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward(function buildStreet(out){build(out,2);}, { grade: -2, maxTriangles: 16000 });
export const buildMaster = outward(function buildMaster(out){build(out,3);}, { grade: -2 });
