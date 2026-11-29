import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.93 },
  deck: { slot: 'trim', graph: 'concrete_plain', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.96 },
  cladding: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.80 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.47 },
};
const concrete=rgb('c2b8a4');
const apron=rgb('aea99a');
const zinc=rgb('adaaa0');
const roof=rgb('8d8d82');
const frame=rgb('756f64');
const glass=rgb('728386');
const lightGlass=rgb('899495');
const denseShade=rgb('677679');
const {levels,grade,foundation,approach}=site;
const Y=h=>grade+h;

function shell(mesh,{parts},bottom,top,surface,tint,topTint=tint) {
  for(const [outer,...holes] of parts)
    extrude(mesh,surface,outer,Y(bottom),Y(top),tint,{
      holes,bottom:bottom>0,topSlot:'deck',topColor:topTint,
    });
}

function faces(parts){
  return parts.flatMap(([footprint])=>{
    const r=outwardRing(footprint);
    return r.map((p,i)=>wallFace(p,r[(i+1)%r.length]));
  });
}

function panel(out,F,l,r,b,t,d,tint,slot='glass'){
  quad4(out,slot,F.P(l,Y(b),d),F.P(r,Y(b),d),F.P(r,Y(t),d),F.P(l,Y(t),d),tint);
}

function curtainWall(out,F,b,t,level,topGallery=false){
  const n=Math.max(1,Math.round(F.length/(topGallery?[9,4.5,2.6,2.05]:[8,4.2,2.5,2.0])[level]));
  const width=F.length/n;
  const trim=level<2?.056:.083;
  for(let i=0;i<n;i++){
    const u=i*width;
    const tone=topGallery?(i%6===0?lightGlass:glass):(i%5===0?glass:denseShade);
    panel(out,F,u+trim,u+width-trim,b,t,.04,tone);
    if(level>=2)
      panel(out,F,u,u+trim,b,t,.054,frame,'rail');
  }
  if(level>=1){
    const rows=topGallery?[0,2,3,4][level]:[0,2,2,3][level];
    for(let j=1;j<rows;j++){
      const h=b+(t-b)*j/rows;
      panel(out,F,.025,F.length-.025,h-.034,h+.034,.056,frame,'rail');
    }
  }
}

function base(out,mesh,level){
  const P=levels.base;
  shell(mesh,P,foundation-grade,P.hi,'stone',apron);
  for(const F of faces(P.parts)){
    const lo=.22,hi=3.98;
    if(level===0){
      panel(out,F,.22,F.length-.22,lo,hi,.041,denseShade);
      continue;
    }
    const n=Math.max(1,Math.round(F.length/[0,2.23,1.38,1.10][level])),w=F.length/n;
    for(let i=0;i<n;i++){
      const u=w*i;
      panel(out,F,u+w*.14,u+w*.82,lo,hi,.045,denseShade);
      if(level>=2)
        panel(out,F,u+w*.48,u+w*.55,lo+.01,hi-.01,.066,apron,'concrete');
    }
    if(level>=1)
      for(const y of [1.11,2.14,3.15]){
        const h=y+.069;
        panel(out,F,.016,F.length-.016,y,h,.078,concrete,'deck');
      }
  }
}

function exhibition(out,mesh,level){
  const {soffit,gallery,parapet}=levels;
  shell(mesh,soffit,soffit.lo,soffit.hi,'deck',concrete);
  shell(mesh,gallery,gallery.lo-.012,gallery.hi+.011,'glass',denseShade);
  shell(mesh,parapet,parapet.lo,parapet.hi,'deck',concrete,apron);
  for(const F of faces(gallery.parts)){
    const b=gallery.lo+.13,t=gallery.hi-.11;
    if(F.length>=8.0||F.length<2.7){
      curtainWall(out,F,b,t,level);
      continue;
    }
    fbox(out,'cladding',F,.056,F.length-.055,Y(b),Y(t),-.045,.26,zinc);
    if (level>=2) {
      const sp=F.length/Math.round(F.length/(level===2?.76:.47));
      for(let u=sp*.5;u<F.length-.15;u+=sp)
        panel(out,F,u-.017,u+.019,b+.06,t-.06,.264,roof,'cladding');
    }
  }
}

function roofGallery(out,mesh,level) {
  const P=levels.parthenon,R=levels.roof,S=levels.service;
  const outer=P.parts[0][0], centre=outer.reduce((sum,p)=>sum.map((v,i)=>v+p[i]/outer.length),[0,0]);
  const skin={parts:[[outer]]};
  shell(mesh,P,P.lo,P.hi-.21,'glass',glass);
  for(const F of faces(P.parts))
    curtainWall(out,F,P.lo+.14,P.hi-.35,level,true);
  shell(mesh,R,R.lo,R.hi-.21,'concrete',apron);
  shell(mesh,S,S.lo,S.hi,'concrete',apron);
  shell(mesh,skin,P.hi-.24,P.hi,'cladding',roof,roof);
  const F=faces(P.parts).sort((a,b)=>b.length-a.length)[0];
  const along=F.along.map((t,i)=>t*.56*F.length+F.origin[i]);
  const offset=along.map((x,i)=>x+(centre[i]-x)*.72);
  const A=offset.map((x,i)=>x-F.along[i]*F.length*.21);
  const B=offset.map((x,i)=>x+F.along[i]*F.length*.21);
  const D=wallFace(A,B), w=D.length;
  fbox(out,'rail',D,0,w,Y(P.hi-.018),Y(P.hi+.15),-3.18,1.66,roof);
  fbox(out,'glass',D,.36,w-.36,Y(P.hi+.148),Y(P.hi+.24),-2.76,1.26,glass);
  if(level>=2){
    const n=level===2?8:15;
    for(let i=1;i<n;i++){
      const u=w*i/n;
      fbox(out,'rail',D,u-.045,u+.045,Y(P.hi+.237),Y(P.hi+.265),-2.78,1.28,frame);
    }
  }
}

function accessWalk(out,mesh,level) {
  const r=outwardRing(approach), arms={parts:[[r]]};
  shell(mesh,arms,4.05,4.45,'deck',concrete);
  const front=wallFace(approach[0],approach[3]);
  const rear=wallFace(approach[2],approach[1]);
  for(const F of [front,rear]){
    const w=F.length;
    fbox(out,'deck',F,0,w,Y(4.44),Y(4.91),-.27,.036,apron);
    if(level>=1){
      fbox(out,'rail',F,.04,w-.04,Y(5.19),Y(5.27),-.19,-.10,frame);
      const count=Math.round(w/(level===1?6.1:3.2));
      for(let i=0;i<count;i++){
        const u=w*(i+.5)/count;
        fbox(out,'rail',F,u-.045,u+.045,Y(4.87),Y(5.22),-.19,-.11,frame);
      }
    }
    const piers=F===front?[.70,.92]:[.08,.31];
    for(const t of piers)
      fbox(out,'concrete',F,w*t-.52,w*t+.52,Y(2.45),Y(8.03),-.83,.29,concrete);
  }
  const anchored=wallFace(approach[3],approach[2]);
  fbox(out,'deck',anchored,-.57,anchored.length+.67,Y(7.9),Y(8.62),-12.4,.17,concrete,{bottom:true});
}

function draw(out,level) {
  const mesh=withFootprintCaps(out);
  base(out,mesh,level);
  exhibition(out,mesh,level);
  roofGallery(out,mesh,level);
  accessWalk(out,mesh,level);
}

export const buildSkyline = out => draw(out,0);
export const buildDistrict = out => draw(out,1);
export const buildStreet = out => draw(out,2);
export const buildCloseup = out => draw(out,3);
export const buildMaster = buildCloseup;
