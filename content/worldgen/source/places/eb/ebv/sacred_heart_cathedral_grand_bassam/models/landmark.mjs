import { createRequire } from 'node:module';
import { facade, fbox, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url));
const earcut = require('earcut').default ?? require('earcut');

export const surfaces = {
  wall: {slot:'wall', graph:'plaster_lime', roughness:0.95},
  brick: {slot:'trim', graph:'brick', roughness:0.98},
  stone: {slot:'trim', graph:'stone_limestone_weathered', roughness:0.94},
  shutter: {slot:'trim', graph:'wood_plain', roughness:0.88},
  sheet: {slot:'roof', graph:'metal_painted', roughness:0.84},
  tile: {slot:'roof', graph:'tile_flat', roughness:0.93},
};
const ochre = [0.749,0.505,0.181], richOchre = [0.653,0.406,0.127];
const pale = [0.818,0.768,0.639], ash = [0.346,0.271,0.188];
const brick = [0.506,0.244,0.136], timber = [0.289,0.169,0.088], black = [0.073,0.046,0.031];
const greyRoof = [0.349,0.383,0.362], greenRoof = [0.213,0.325,0.264], terracotta = [0.605,0.225,0.095];
const {frame:{offset,across,into}, floor, width, depth} = site;
const ct = width/2, towerWidth = 7.61, t0 = ct-towerWidth/2, t1 = ct+towerWidth/2;
const towerEnd = 7.34, towerEave = 13.01, chancel = 32.73;
const rnd = (i) => ((i*43+(i%13)*81+37)%151)/150;
const tint = (c, q) => c.map((v) => v*q);
const lerp = (a,b,q) => a+(b-a)*q;
const blend = (a,b,q) => a.map((v,i) => lerp(v,b[i],q));
const length = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
const xz = (u,v) => offset.map((x,i) => x+u*across[i]+v*into[i]);
const P = (u,v,y) => {const [x,z]=xz(u,v); return [x,floor+y,z];};
const at = (f,[u,y],d) => f.P(u,floor+y,d);
const rect = (a,b,y,h) => [[a,y],[b,y],[b,h],[a,h]];
const walk = (points) => points.map((a,i) => [a, points[(i+1)%points.length]]);
const face = (a,b) => {const p=xz(...a),q=xz(...b);return facade(p,q.map((v,i)=>v-p[i]));};
const box = (out,slot,f,a,b,y,h,d0,d1,color) => fbox(out,slot,f,a,b,floor+y,floor+h,d0,d1,color);

function surface(out,slot,points,color,underside=false) {
  const [a,b,c] = points;
  const up = (b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]) >= 0;
  const p = up!==underside ? points : points.toReversed();
  if (p.length===3) tri(out,slot,...p,color);
  else quad4(out,slot,...p,color);
}

function strip(out,slot,f,a,b,d,w,color) {
  const g=length(a,b), x=(a[1]-b[1])*w/(2*g), y=(b[0]-a[0])*w/(2*g);
  quad4(out,slot,at(f,[a[0]+x,a[1]+y],d),at(f,[a[0]-x,a[1]-y],d),
    at(f,[b[0]-x,b[1]-y],d),at(f,[b[0]+x,b[1]+y],d),color);
}

function plane(out,slot,f,rings,d,color) {
  const points=[], holes=[];
  rings.forEach((ring,i) => {if (i) holes.push(points.length); points.push(...ring);});
  const ix = earcut(points.flat(),holes);
  for(let j=0;j<ix.length;j+=3) tri(out,slot,...ix.slice(j,j+3).map((i)=>at(f,points[i],d)),color);
}

function arch(x,low,spring,rise,w,segments,extra=0) {
  const a = w/2+extra;
  return [[x-a,low-extra],[x+a,low-extra],...Array.from({length:segments+1},(_,i)=>{
    const theta = Math.PI*i/segments;
    return [x+a*Math.cos(theta),spring+(rise+extra)*Math.sin(theta)];
  })];
}

function rim(out,f,opening,d0,d1,color) {
  for(const [a,b] of walk(opening)) {
    quad4(out,'brick',at(f,a,d1),at(f,b,d1),at(f,b,d0),at(f,a,d0),color);
  }
}

function decorateOpening(out,f,s,stage,inside) {
  const {x,low,spring,rise,w,type} = s, n=stage>=2?12:stage?8:5;
  const opening = arch(x,low,spring,rise,w,n);
  const backing = inside ? -0.157 : 0.016;
  const faceDepth = inside ? -0.051 : 0.027;
  const front = 0.038;
  plane(out,type==='vent'?'stone':'shutter',f,[opening],backing,type==='vent'?tint(ash,0.49):black);
  if (!stage) return;
  const surround = arch(x,low,spring,rise,w,n,stage>=2?0.148:0.115);
  const outerBand = type==='bell'?tint(brick,1.075):brick;
  plane(out,'brick',f,[surround,opening],front,outerBand);
  if(inside) rim(out,f,opening,backing,front,brick);
  if (type==='bell') {
    const rows = [0,7,20,30][stage];
    const step=(spring-(low+0.08))/rows;
    const last=spring+rise*0.65;
    for(let i=0;i<rows;i++) {
      const y = low+.064+i*step;
      strip(out,'shutter',f,[x-w*.485,y],[x+w*.485,y],faceDepth,Math.min(.074,step*.76),tint(timber,.76+.24*rnd(i)));
    }
    for(let i=1;i<4;i++){
      const y=lerp(spring,last,i/5);
      const a=w/2*Math.sqrt(1-((y-spring)/rise)**2);
      strip(out,'shutter',f,[x-a,y],[x+a,y],faceDepth,.059,tint(timber,.87));
    }
    return;
  }
  if (type==='vent') {
    const rx = w*0.43, fy = low+(spring-low)*0.54;
    const spokeDepth = inside ? -0.006 : 0.068;
    for (const h of [0.51,1]) {
      const ring = Array.from({length:n*2},(_,i) => {
        const a=Math.PI*i/n; return [x+h*rx*Math.cos(a),fy+h*rx*Math.sin(a)*0.77];
      });
      for (const [a,b] of walk(ring)) strip(out,'stone',f,a,b,spokeDepth,.057,pale);
    }
    for (let i=0;i<n;i++){
      const t=2*Math.PI*i/n;
      strip(out,'stone',f,[x,fy],[x+rx*Math.cos(t),fy+.77*rx*Math.sin(t)],spokeDepth+.005,.055,pale);
    }
    strip(out,'stone',f,[x-w/2,fy-.52],[x+w/2,fy-.52],spokeDepth+0.002,0.086,pale);
    return;
  }
  if (type==='niche') {
    const cy=low+0.15, d=inside?-0.041:0.062;
    plane(out,'wall',f,[[[x-.228,cy],[x+.216,cy],[x+.154,spring-.18],
      [x+.122,spring+.026],[x+.058,spring+.118],[x-.103,spring+.118],[x-.196,spring-.018]]],d,[0.594,0.071,0.048]);
    const halo=Array.from({length:stage>=2?12:8},(_,i) => {
      const a=i*2*Math.PI/(stage>=2?12:8);
      return [x+.101*Math.cos(a),spring+.175+.126*Math.sin(a)];
    });
    plane(out,'stone',f,[halo],d+.008,pale);
    plane(out,'stone',f,[[[x-.117,spring+.131],[x-.236,spring-.103],[x-.225,cy+.31],
      [x-.13,cy+.39],[x-.055,spring-.057],[x+.005,spring+.116]]],d+.018,pale);
    plane(out,'stone',f,[[[x+.08,spring+.132],[x+.118,spring-.131],[x+.181,cy+.35],
      [x+.247,cy+.33],[x+.216,spring-.03],[x+.146,spring+.054]]],d+.013,tint(pale,.88));
    return;
  }
  const board = type==='door' ? tint(timber,.67) : tint(ash,.72);
  if (type==='door') {
    for (const side of [-1,1]){
      const c=x+side*w*.242;
      box(out,'shutter',f,c-w*.195,c+w*.195,low+.02,spring-.08,backing,backing+.05,board);
      if(stage>=2)for(const q of [0.18,0.56]){
        box(out,'shutter',f,c-w*.153,c+w*.153,lerp(low,spring,q),lerp(low,spring,q+.25),backing+.05,backing+.081,tint(board,.82));
      }
    }
    strip(out,'sheet',f,[x-.102,low+.96],[x-.102,low+1.05],backing+.092,.044,tint(brick,1.02));
  } else {
    for (const offset of [-.26,0,.26]) strip(out,'shutter',f,[x+w*offset,low+0.07],[x+w*offset,spring+.20*rise],
      faceDepth,.052,board);
    strip(out,'shutter',f,[x-w*.474,spring-.135],[x+w*.474,spring-.135],faceDepth+.006,.05,board);
    box(out,'stone',f,x-w*.61,x+w*.61,low-.137,low+.004,-.048,.115,tint(ash,.98));
  }
}

function wall(out,f,w,top,openings,stage,options={}) {
  const {color=ochre, gable=0, low=-.06} = options;
  const shape = gable ? [[0,low],[w,low],[w,top],[w/2,top+gable],[0,top]] : rect(0,w,low,top);
  const cut = stage>=2;
  const segments=stage>=2?12:stage?8:5;
  const holes = cut ? openings.map(({x,low,spring,rise,w})=>arch(x,low,spring,rise,w,segments)) : [];
  plane(out,'wall',f,[shape,...holes],0,color);
  for(const op of openings) decorateOpening(out,f,op,stage,cut);
}

function sheetRoof(out,a,b,c,d,slot,color,stage) {
  const corners=[a,b,c,d];
  surface(out,slot,corners.map((q)=>P(...q)),color);
  surface(out,'shutter',corners.map(([u,v,y])=>P(u,v,y-.073)),tint(timber,.76),true);
  for (const [left,right] of [[a,b],[b,c],[c,d],[d,a]]) {
    const low=(p)=>P(p[0],p[1],p[2]-.078);
    const p1=P(...left),p2=P(...right);
    quad4(out,'shutter',low(left),low(right),p2,p1,tint(timber,.68));
  }
  if(stage<2) return;
  const run=Math.ceil(length(a,b)*(stage===2?2.45:3.85));
  for(let i=0;i<run;i++){
    const p=(i+.15)/run,q=(i+.38)/run;
    const stripCorners=[blend(a,b,p),blend(a,b,q),blend(d,c,q),blend(d,c,p)];
    surface(out,slot,stripCorners.map(([u,v,y])=>P(u,v,y+.017)),tint(color,.75+.25*rnd(i)));
  }
}

function gableRoof(out,u0,u1,v0,v1,eave,ridge,slot,color,stage) {
  const c=(u0+u1)/2;
  sheetRoof(out,[u0,v0,eave],[u0,v1,eave],[c,v1,eave+ridge],[c,v0,eave+ridge],slot,color,stage);
  sheetRoof(out,[u1,v1,eave],[u1,v0,eave],[c,v0,eave+ridge],[c,v1,eave+ridge],slot,tint(color,.87),stage);
}

function tower(out,stage) {
  const front=face([t0,0],[t1,0]), right=face([t1,0],[t1,towerEnd]);
  const back=face([t1,towerEnd],[t0,towerEnd]), left=face([t0,towerEnd],[t0,0]);
  for (const [i,[f,w]] of [[front,towerWidth],[right,towerEnd],[back,towerWidth],[left,towerEnd]].entries()){
    const bellLow=8.56, bellSpring=10.98;
    const apertures=[.18,.39,.61,.82].map((x)=>({x:x*w,low:bellLow,spring:bellSpring,rise:.38,w:.77,type:'bell'}));
    if(!i) apertures.push(
      {x:w/2,low:.24,spring:2.86,rise:.62,w:1.74,type:'door'},
      {x:w/2,low:4.40,spring:5.52,rise:.37,w:.92,type:'niche'},
      ...[.205,.795].map((k)=>({x:k*w,low:.52,spring:2.52,rise:.43,w:1.06,type:'vent'})),
    );
    wall(out,f,w,towerEave,apertures,stage,{color:i===0?ochre:tint(ochre,.95)});
    for (const h of [6.16,12.14]) box(out,'brick',f,0,w,h,h+.094,-.028,.052,tint(brick,1.07));
    if(stage) for (const x of [.18,w-.18]) {
      box(out,'wall',f,x-.091,x+.091,.25,12.6,-.043,.126,tint(ochre,.94));
    }
  }
  const a=[t0-.45,-.52,towerEave], b=[t1+.45,-.52,towerEave];
  const c=[t1+.45,towerEnd+.45,towerEave], d=[t0-.45,towerEnd+.45,towerEave];
  const e=[ct-.74,towerEnd/2,towerEave+1.45], f=[ct+.74,towerEnd/2,towerEave+1.45];
  sheetRoof(out,a,b,f,e,'tile',terracotta,stage);
  sheetRoof(out,c,d,e,f,'tile',tint(terracotta,.94),stage);
  for(const [l,r,p] of [[b,c,f],[d,a,e]]) {
    surface(out,'tile',[l,r,p].map((q)=>P(...q)),tint(terracotta,.88));
    surface(out,'shutter',[l,r,p].map(([u,v,y])=>P(u,v,y-.073)),timber,true);
  }
  const cross=face([ct-.41,towerEnd/2],[ct+.41,towerEnd/2]);
  box(out,'sheet',cross,.383,.437,towerEave+1.44,towerEave+2.42,-.026,.026,tint(pale,.78));
  box(out,'sheet',cross,.046,.775,towerEave+2.04,towerEave+2.104,-.029,.029,tint(pale,.90));
  if (stage) {
    for (const j of [-1,1]) {
      const c = towerWidth/2+j*2.70;
      box(out,'brick',front,c-.115,c+.115,.20,3.08,-.017,.086,tint(brick,.96));
    }
  }
}

function church(out,stage) {
  // A narrow construction joint leaves the independently mapped south annex intact.
  const southJoint=.285;
  const perimeter = [[southJoint,0],[width,0],[width,depth],[southJoint,depth]];
  for (const [a,b] of walk(perimeter)) {
    const f=face(a,b);
    box(out,'stone',f,0,length(a,b),-.48,.28,-.048,.116,ash);
  }
  const lowEave=5.0, upperLeft=2.35, upperRight=width-2.35;
  for (const side of [0,1]) {
    const front=side===0?face([southJoint,0],[t0,0]):face([t1,0],[width,0]);
    const fw=side===0?t0-southJoint:t0;
    wall(out,front,fw,lowEave,[{x:fw/2,low:.27,spring:2.59,rise:.43,w:1.37,type:'door'}],stage,{color:richOchre});
    const g=side===0?face([southJoint,depth],[southJoint,0]):face([width,0],[width,depth]);
    const atV=(v)=>side===0?depth-v:v;
    const sideOpenings=[6.7,13.84,21.05,28.72].map((v,i)=>({
      x:atV(v),low:i===1&&side===1?.29:1.26,spring:3.43,rise:.47,w:i===1&&side===1?1.24:.80,type:i===1&&side===1?'door':'window',
    }));
    sideOpenings.push({x:atV(35.75),low:.72,spring:2.86,rise:.42,w:.92,type:'door'},
      {x:atV(42.15),low:1.68,spring:3.1,rise:.32,w:.89,type:'window'});
    wall(out,g,depth,lowEave,sideOpenings,stage,{color:tint(ochre,side===1?.985:.92)});
    if(stage>=1) for (const v of [2.3,10.3,17.6,25.2,32.6]) {
      const x=atV(v);
      box(out,'brick',g,x-.103,x+.103,.28,4.96,-.02,.132,tint(brick,.94));
    }
    const edge=side===0?.14:width+.27;
    const inward=side===0?upperLeft+.13:upperRight-.13;
    sheetRoof(out,[edge,-.29,lowEave+.12],[edge,chancel+.11,lowEave+.12],
      [inward,chancel+.11,6.56],[inward,-.29,6.56],'sheet',tint(greyRoof,1.06),stage);
    sheetRoof(out,[edge,chancel+.08,lowEave+.14],[edge,depth+.36,lowEave+.14],
      [inward,depth+.36,5.99],[inward,chancel+.08,5.99],'sheet',greenRoof,stage);
    const frontOuter=side===0?southJoint:width;
    const nearF=face([Math.min(frontOuter,inward),0],[Math.max(frontOuter,inward),0]);
    const farF=face([Math.max(frontOuter,inward),depth],[Math.min(frontOuter,inward),depth]);
    const w=Math.abs(frontOuter-inward);
    const endSection=(inner,outer,flipped)=>[[0,lowEave-.05],[w,lowEave-.05],[w,flipped?outer:inner],[0,flipped?inner:outer]];
    plane(out,'wall',nearF,[endSection(6.55,lowEave+.12,side===1)],0,tint(ochre,.976));
    plane(out,'wall',farF,[endSection(5.98,lowEave+.14,side===0)],0,tint(ochre,.913));
    const stepV=chancel+.075;
    const stepF=face([Math.max(edge,inward),stepV],[Math.min(edge,inward),stepV]);
    const span=Math.abs(edge-inward), upper=6.56, lower=5.98, startY=lowEave+.12;
    const infill=side===0?[[0,lower],[span,startY],[0,upper]]:[[0,startY],[span,lower],[span,upper]];
    plane(out,'wall',stepF,[infill],0,tint(ochre,.921));
  }
  const eave=8.06,ridge=2.85,front=face([upperLeft,.25],[upperRight,.25]);
  wall(out,front,upperRight-upperLeft,eave,[],stage,{gable:ridge});
  for(const [i,[a,b]] of [[[upperLeft,chancel],[upperLeft,.25]],[[upperRight,.25],[upperRight,chancel]]].entries()){
    wall(out,face(a,b),chancel-.25,eave,[],stage,{color:tint(ochre,.947+.028*i),low:6.44});
  }
  const end=face([upperRight,chancel],[upperLeft,chancel]);
  wall(out,end,upperRight-upperLeft,eave,[],stage,{gable:ridge,low:5.96});
  gableRoof(out,upperLeft-.35,upperRight+.35,-.08,chancel+.40,eave+.02,ridge,'sheet',greyRoof,stage);
  const chancelEave=7.64,chancelPitch=1.55,chStart=chancel-.11;
  for(const [a,b] of [[[upperLeft,depth],[upperLeft,chStart]],[[upperRight,chStart],[upperRight,depth]]]){
    const w=length(a,b);
    const windows=[.24,.42,.60].map((p)=>({x:w*p,low:6.07,spring:6.94,rise:.35,w:.70,type:'window'}));
    wall(out,face(a,b),w,chancelEave,windows,stage,{low:5.41});
  }
  wall(out,face([width,depth],[southJoint,depth]),width-southJoint,lowEave,
    [{x:width*.26,low:1.8,spring:2.66,rise:.36,w:.97,type:'window'}],stage,{color:tint(ochre,.91)});
  wall(out,face([upperRight,depth],[upperLeft,depth]),upperRight-upperLeft,chancelEave,[],stage,
    {gable:chancelPitch,low:4.96,color:tint(ochre,.96)});
  gableRoof(out,upperLeft-.22,upperRight+.22,chStart-.21,depth+.43,chancelEave+.015,chancelPitch,'sheet',tint(greyRoof,.911),stage);

  const entry=face([t0,0],[t1,0]);
  box(out,'stone',entry,.073,towerWidth-.073,.061,.174,-.078,.53,pale);
  box(out,'stone',entry,.227,towerWidth-.227,.162,.252,-.038,.295,tint(pale,.95));
  tower(out,stage);
}

export const buildSkyline=(out)=>church(out,0);
export const buildDistrict=(out)=>church(out,1);
export const buildStreet=(out)=>church(out,2);
export const buildCloseup=(out)=>church(out,3);
export const buildMaster=buildCloseup;

