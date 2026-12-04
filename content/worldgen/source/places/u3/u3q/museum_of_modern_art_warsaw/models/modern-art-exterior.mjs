/** The retained MSN Warsaw gallery, including its recessed public forum and concrete arcade. */
import {abox,quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {columns,forum,glazed,heights,roofPanels,slot,upper} from './retained-plan.mjs';

export const surfaces={
  white:{slot:'wall',graph:'concrete_plain',roughness:.85},
  stone:{slot:'foundation',graph:'stone_granite',roughness:.82},
  trim:{slot:'trim',graph:'metal_painted',metallic:.25,roughness:.58},
  alloy:{slot:'trim',graph:'metal_stainless_beadblasted',metallic:.27,roughness:.63},
  roof:{slot:'roof',graph:'membrane',roughness:.84},
  window:{slot:'window',localRef:'palette:#ffffff',metallic:.26,roughness:.33},
};
const white=rgb('e6e5dd'), warmWhite=rgb('e2e0d7'), underside=rgb('d7d7cf');
const beam=rgb('d0d0c8'), stone=rgb('b3b1aa'), reveal=rgb('cbc9c1'), paving=rgb('bdbab0');
const frame=rgb('565b58'), lightFrame=rgb('a4a8a4'), seam=rgb('747977');
const paneColors=['546368','607071','586b6e','677375','627074'].map(rgb);
const galleryGlass=rgb('5c6d70'), slotGlass=rgb('455252'), roof=rgb('d1d0c4');
const upperBand=heights.upper,forumTop=heights.forum;
const xyz=([x,z],y)=>[x,y,z];
function face(out,F,s,u0,u1,y0,y1,d,tint){
  if(u1-u0<=.007||y1-y0<=.007)return;
  quad4(out,s,F.P(u0,y0,d),F.P(u1,y0,d),F.P(u1,y1,d),F.P(u0,y1,d),tint);
}

function supports(out,tier){
  for(const p of columns){
    for(const [i,a] of p.outline.entries()){
      const b=p.outline[(i+1)%p.outline.length];
      const base=p.grade+(tier===0?-.48:.12);
      if(tier>0)quad4(out,'stone',xyz(a,p.grade-.48),xyz(b,p.grade-.48),xyz(b,base),xyz(a,base),stone);
      quad4(out,'white',xyz(a,base),xyz(b,base),xyz(b,forumTop),xyz(a,forumTop),warmWhite);
      if(tier>=2) {
        const F=wallFace(a,b);
        face(out,F,'alloy',.045,F.length-.045,p.grade+.111,p.grade+.14,.006,lightFrame);
      }
    }
  }
}
function groundBetween(controls,u){
  const i=controls.findIndex(([v])=>v>=u);
  if(i<=0)return controls[i===0?0:controls.length-1][1];
  const [a,y]=controls[i-1],[b,Y]=controls[i];
  return y+(Y-y)*(u-a)/(b-a);
}

function groundForum(out,tier){
  for(const {i,controls,entries} of glazed){
    const F=wallFace(forum[i],forum[(i+1)%forum.length]);
    const breakpoints=tier===0?controls.filter((_,j)=>j%2===0||j===controls.length-1):controls;
    const points=[...breakpoints.map(([u])=>u),...entries.flatMap(e=>[e.u-e.width*.5,e.u+e.width*.5])].sort((a,b)=>a-b);
    for(let j=0;j<points.length-1;j++){
      const a=points[j],b=points[j+1],center=(a+b)*.5;
      if(b-a<.01)continue;
      const A=groundBetween(controls,a),B=groundBetween(controls,b);
      const w=entries.find(e=>Math.abs(e.u-center)<e.width*.5);
      const depth=w?-.69:0;
      const head=w?3.57:forumTop;
      const baseA=A+(w?.075:.15),baseB=B+(w?.075:.15);
      const pane=paneColors[(i+j)%paneColors.length];
      quad4(out,'stone',F.P(a,A-.46,depth),F.P(b,B-.46,depth),F.P(b,baseB,depth),F.P(a,baseA,depth),stone);
      quad4(out,'window',F.P(a,baseA,depth),F.P(b,baseB,depth),F.P(b,head,depth),F.P(a,head,depth),pane);
      if(w){
        face(out,F,'window',a,b,head,forumTop,-.02,paneColors[1]);
        const threshold=(A+B)*.5+.077;
        quad4(out,'stone',F.P(a,A+.020,-.007),F.P(b,B+.020,-.007),F.P(b,threshold,-.69),F.P(a,threshold,-.69),paving);
        quad4(out,'alloy',F.P(b,head,-.02),F.P(a,head,-.02),F.P(a,head,-.69),F.P(b,head,-.69),lightFrame);
      }
      if(tier>=1&&b-a>.39){
        face(out,F,'trim',a,a+.045,baseA,head,depth+.008,frame);
        face(out,F,'trim',a,b,head-.077,head-.016,depth+.008,seam);
        if(tier>=2){
          face(out,F,'trim',a,b,2.85,2.895,depth+.009,frame);
          face(out,F,'trim',center-.033,center+.033,Math.max(baseA,baseB),head,depth+.01,frame);
        }
      }
    }
    for(const e of entries){
      const u0=e.u-e.width*.5,u1=e.u+e.width*.5;
      quad4(out,'alloy',F.P(u0,e.grade+.055,0),F.P(u0,e.grade+.055,-.70),F.P(u0,3.57,-.70),F.P(u0,3.57,0),lightFrame);
      quad4(out,'alloy',F.P(u1,e.grade+.055,-.70),F.P(u1,e.grade+.055,0),F.P(u1,3.57,0),F.P(u1,3.57,-.70),lightFrame);
      face(out,F,'alloy',e.u-.04,e.u+.04,e.grade+.081,3.52,-.675,lightFrame);
      if(tier>=2){
        face(out,F,'alloy',e.u-.51,e.u-.13,e.grade+1.12,e.grade+1.186,-.651,lightFrame);
        face(out,F,'alloy',e.u+.13,e.u+.51,e.grade+1.12,e.grade+1.186,-.651,lightFrame);
      }
    }
  }
}

const lowOpenings=[
  [[16.2,20.4,7.6,10.6],[73.6,80.4,7.35,10.37]],
  [[7.8,12.6,7.39,10.44]],
  [[14.2,19.9,7.41,10.68],[76.4,81.45,7.33,10.4]],
  [[22.3,27.3,7.5,10.66]],
];
const highOpenings=[
  [[12.1,22.6,17.65,23.13],[72.6,81.7,16.37,20.8]],
  [[25.6,32.35,17.1,20.83]],
  [[14.2,24.65,16.95,23.23],[78.8,83.25,18.69,22.25]],
  [[5.5,12.4,17.79,22.58]],
];
function recessedWindow(out,F,o,tier){
  const [a,b,lo,hi]=o;
  const d=-.54;
  quad4(out,'white',F.P(a,lo,0),F.P(b,lo,0),F.P(b,lo,d),F.P(a,lo,d),reveal);
  quad4(out,'white',F.P(b,hi,0),F.P(a,hi,0),F.P(a,hi,d),F.P(b,hi,d),underside);
  quad4(out,'white',F.P(a,lo,0),F.P(a,lo,d),F.P(a,hi,d),F.P(a,hi,0),reveal);
  quad4(out,'white',F.P(b,lo,d),F.P(b,lo,0),F.P(b,hi,0),F.P(b,hi,d),reveal);
  face(out,F,'window',a,b,lo,hi,d,galleryGlass);
  if(tier>0){
    const N=Math.max(2,Math.ceil((b-a)/2.72));
    for(let j=1;j<N;j++){
      const u=a+(b-a)*j/N;
      face(out,F,'alloy',u-.032,u+.032,lo,hi,d+.015,lightFrame);
    }
    if(tier>=2)face(out,F,'trim',a,b,lo+.17,lo+.224,d+.022,frame);
  }
}

function solidGallery(out,F,lo,hi,openings,tier,tint){
  let previous=0;
  for(const o of openings){
    const [a,b,bottom,top]=o;
    face(out,F,'white',previous,a,lo,hi,0,tint);
    face(out,F,'white',a,b,lo,bottom,0,tint);
    face(out,F,'white',a,b,top,hi,0,tint);
    recessedWindow(out,F,o,tier);
    previous=b;
  }
  face(out,F,'white',previous,F.length,lo,hi,0,tint);
}

function galleries(out,tier){
  for(const [i,a] of upper.entries()){
    const next=(i+1)%upper.length,b=upper[next],F=wallFace(a,b);
    solidGallery(out,F,forumTop,heights.lower,lowOpenings[i],tier,i%2?warmWhite:white);
    solidGallery(out,F,heights.slot,upperBand,highOpenings[i],tier,i%2?warmWhite:white);
    const inner=wallFace(slot[i],slot[next]);
    face(out,inner,'window',0,inner.length,heights.lower,heights.slot,0,slotGlass);
    quad4(out,'white',xyz(a,heights.lower),xyz(b,heights.lower),xyz(slot[next],heights.lower),xyz(slot[i],heights.lower),reveal);
    quad4(out,'white',xyz(b,heights.slot),xyz(a,heights.slot),xyz(slot[i],heights.slot),xyz(slot[next],heights.slot),underside);
    if(tier>0){
      const N=Math.ceil(inner.length/(tier===1?4.65:2.71));
      for(let j=1;j<N;j++){
        const u=inner.length*j/N;
        face(out,inner,'alloy',u-.025,u+.025,heights.lower+.05,heights.slot-.07,.02,lightFrame);
      }
      face(out,inner,'trim',0,inner.length,heights.slot-.082,heights.slot,-.015,frame);
    }
  }
}

function roofs(out,tier){
  for(const triangle of roofPanels[tier]){
    tri(out,'white',...triangle.toReversed().map(p=>xyz(p,forumTop)),underside);
    tri(out,'roof',...triangle.map(p=>xyz(p,upperBand-.29)),roof);
  }
  for(const [i,a] of upper.entries()){
    const b=upper[(i+1)%upper.length],F=wallFace(a,b);
    face(out,F,'white',.030,F.length-.030,upperBand-.29,upperBand,-.115,beam);
    quad4(out,'white',xyz(a,upperBand),xyz(b,upperBand),
      F.P(F.length,upperBand,-.13),F.P(0,upperBand,-.13),white);
  }
  const skylights=[[-40,-29,-10.4,6.25],[-24.5,-13.9,-10.4,6.25],[4.4,11.6,-6.05,6.12],[19.2,33.6,-10.4,6.25]];
  for(const [x0,x1,z0,z1] of skylights){
    abox(out,'alloy',[x0,upperBand-.284,z0],[x1,upperBand-.08,z1],lightFrame,{bottom:false});
    abox(out,'window',[x0+.14,upperBand-.077,z0+.14],[x1-.14,upperBand-.023,z1-.14],galleryGlass,{bottom:false});
    if(tier>0) {
      const spacing=tier===1?3.7:2.46;
      for(let x=x0+spacing;x<x1-.20;x+=spacing){
        abox(out,'alloy',[x-.045,upperBand-.026,z0+.11],[x+.045,upperBand-.010,z1-.12],lightFrame,{bottom:false});
      }
      if(tier>=2){
        const z=(z0+z1)*.5;
        abox(out,'alloy',[x0+.1,upperBand-.026,z-.045],[x1-.1,upperBand-.011,z+.045],lightFrame,{bottom:false});
      }
    }
  }
}

function build(out,tier){
  supports(out,tier);
  groundForum(out,tier);
  galleries(out,tier);
  roofs(out,tier);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
