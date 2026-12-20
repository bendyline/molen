import {abox,extrude,facade,fbox,lathe,outwardRing,quad4,ribbon,rgb,tower,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {loft} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {shaftPlan,podiumPlan} from './site-geometry.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces={
 base:{slot:'foundation',graph:'stone_granite',roughness:.88},
 wall:{slot:'wall',graph:'concrete_panel',roughness:.82},
 mosaic:{slot:'wall',graph:'tile_mosaic',roughness:.79},
 metal:{slot:'trim',graph:'metal_painted',roughness:.72},
 roof:{slot:'roof',graph:'metal_standing_seam',roughness:.79},
 glass:{slot:'window',localRef:'palette:#ffffff',roughness:.25},
};
const aluminum=rgb('aab1a9');
const pale=rgb('c0c3b8');
const stone=rgb('91958b');
const concrete=rgb('969388');
const dark=rgb('6e7471');
const grey=rgb('7c8280');
const mosaic=rgb('7a7771');
const glaze=['536669','6e7c7b','606f70','7e8a85','59676b','75817e','657574'].map(rgb);
const ring=outwardRing(shaftPlan);
const podium=outwardRing(podiumPlan);
const dock=wallFace(podiumPlan[4],podiumPlan[3]);
const terrace=[
  [4.05,-.047],[5.4773,.105],[9.4773,.592],[13.4773,.855],[14.82,.945],
];
function pavementY(u){
  const index=terrace.findIndex(p=>p[0]>=u);
  if(index<=0)return index===0?terrace[0][1]:terrace.at(-1)[1];
  const [a,b]=terrace.slice(index-1,index+1);
  return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]);
}

function sideGlazing(out,F,bottom,upper,detail,offset,indices){
 const width=F.length;
 const panels=detail===2?Math.ceil(width/1.66):Math.ceil(width/3.5);
 for(let i=0;i<panels;i++){
  const u=i*width/panels+.06,v=(i+1)*width/panels-.06;
  quad4(out,'glass',F.P(u,bottom,offset),F.P(v,bottom,offset),F.P(v,upper,offset),F.P(u,upper,offset),glaze[(i+indices)%glaze.length]);
  if(detail===2)fbox(out,'metal',F,v-.043,v+.043,bottom,upper,offset-.02,offset+.044,aluminum);
 }
}

function retailPortal(out,detail){
 const left=4.35;
 const right=14.52;
 const face=facade(dock.P(left,0,-.58).filter((v,i)=>i!==1),dock.along);
 fbox(out,'mosaic',dock,left-.43,left+.06,-.6,8.99,-.6,.055,mosaic);
 fbox(out,'mosaic',dock,right-.06,right+.43,-.6,8.99,-.6,.055,mosaic);
 fbox(out,'metal',dock,left-.03,right+.03,8.31,8.85,-.62,.06,dark);
 for(let i=1;i<terrace.length;i++){
  const [a,b]=terrace.slice(i-1,i+1);
  const ring=(offset,ay,by)=>[dock.P(a[0],ay,offset),dock.P(b[0],by,offset)];
  loft(out,'base',[
    [...ring(1.15,-2.85,-2.85),...ring(-.6,-2.85,-2.85).reverse()],
    [...ring(1.15,a[1],b[1]),...ring(-.6,a[1]+.052,b[1]+.052).reverse()],
  ],stone);
 }
 const len=right-left;
 const bays=detail===0?4:7;
 for(let i=0;i<bays;i++){
  const a=.08+i*len/bays,b=(i+1)*len/bays-.08;
  const aSill=pavementY(left+a)+.058,bSill=pavementY(left+b)+.058;
  quad4(out,'glass',face.P(a,aSill,.015),face.P(b,bSill,.015),face.P(b,8.28,.015),face.P(a,8.28,.015),glaze[(i+2)%glaze.length]);
  if(detail>0)fbox(out,'metal',face,b-.052,b+.044,bSill,8.29,-.008,.064,aluminum);
 }
 fbox(out,'metal',face,0,len,3.78,3.96,.01,.062,aluminum);
 if(detail===2){
  for(const x of [3.15,4.88,5.02,6.75]){
    fbox(out,'metal',face,x-.043,x+.043,pavementY(left+x)+.10,2.72,.017,.102,aluminum);
  }
 }
}
function fullPanel(out,F,lo,hi){
 const y0=-2.93,y1=8.31;
 quad4(out,'mosaic',F.P(lo,y0),F.P(hi,y0),F.P(hi,y1),F.P(lo,y1),mosaic);
}
function podiumDetails(out,detail){
 // The north-east arrival uses a genuine recess behind the retail podium wall plane.
 extrude(out,'base',podium,-5.55,.12,stone,{bottom:true});
 extrude(out,'wall',podium,8.28,9.35,concrete,{bottom:true,topSlot:'roof',topColor:grey});
 ribbon(out,'metal',podium,8.23,8.48,aluminum,{minLength:.3,inset:.05});
 for(let i=0;i<podium.length;i++){
  const F=wallFace(podium[i],podium[(i+1)%podium.length]);
  if(F.normal[1]>.998&&Math.abs(F.length-dock.length)<.02){
    fullPanel(out,F,0,4.4);
    fullPanel(out,F,14.45,F.length);
    retailPortal(out,detail);
    continue;
  }
  const coveredWest=F.normal[1]<-.53;
  if(coveredWest){
    fullPanel(out,F,0,F.length);
    continue;
  }
  fullPanel(out,F,0,F.length);
  if(F.length<3)continue;
  sideGlazing(out,F,.34,4.15,detail,.068,i);
  if(detail>0){
    const span=Math.max(3,F.length-1.04);
    const align=facade(F.P(.52,0).filter((v,k)=>k!==1),F.along);
    const glassBand= {...align,length:span};
    sideGlazing(out,glassBand,5.02,8.0,detail,.099,i+2);
  }
  fbox(out,'metal',F,.09,F.length-.09,4.23,4.47,.022,.117,aluminum);
 }
}

function shaftFacade(out,detail){
 const floors=detail===0?10:detail===1?14:20;
 const start=10.17,stop=74.2;
 const step=(stop-start)/floors;
 for(let side=0;side<ring.length;side++){
  const F=wallFace(ring[side],ring[(side+1)%ring.length]);
  const bays=detail===2?(F.length>4.5?4:3):detail===1?2:1;
  for(let floor=0;floor<floors;floor++){
   const y=start+step*floor;
   const y0=y+.53,y1=y+step-.28;
   const pitch=F.length/bays;
   for(let bay=0;bay<bays;bay++){
    const a=bay*pitch+.038,b=(bay+1)*pitch-.038;
    const c=glaze[(side*7+bay*11+floor*4+Math.floor((floor+bay)/4))%glaze.length];
    quad4(out,'glass',F.P(a,y0,.066),F.P(b,y0,.066),F.P(b,y1,.066),F.P(a,y1,.066),c);
   }
   const material=floor%7===0?pale:aluminum;
   quad4(out,'metal',F.P(0,y+.03,.089),F.P(F.length,y+.03,.089),F.P(F.length,y+.47,.089),F.P(0,y+.47,.089),material);
  }
  if(detail>0){
   for(let bay=1;bay<bays;bay++){
    const u=F.length*bay/bays;
    fbox(out,'metal',F,u-.026,u+.026,start,stop,.072,.111,aluminum);
   }
  }
 }
}
function crown(out,detail){
 const segments=detail===0?18:32;
 tower(out,'metal',[0,0],16.82,segments,73.97,74.68,pale);
 tower(out,'wall',[0,0],14.75,segments,74.53,78.08,grey);
 const cap=tower(out,'metal',[0,0],14.93,segments,77.94,78.42,aluminum);
 const band=tower(out,'roof',[0,0],12.75,segments,78.34,81,grey,{topColor:dark});
 if(detail>0){
  ribbon(out,'glass',cap,75.04,77.72,glaze[1],{minLength:.1,inset:.09,offset:-.13});
  for(const r of [1.2,1.7,2.4]){
   lathe(out,'roof',[r*2.1,-3.6+r],[[78.9,r,r],[80.89,r,r]],14,grey,{capTop:true});
  }
  for(let i=0;i<10;i++){
   const a=i*2*Math.PI/10;
   const x=11.88*Math.cos(a),z=11.88*Math.sin(a);
   abox(out,'metal',[x-.17,78.65,z-.17],[x+.17,80.82,z+.17],aluminum);
  }
  ribbon(out,'metal',band,80.51,80.83,pale,{minLength:.1,inset:.02,offset:.063});
 }
}
function build(sink,detail){
 const out=withFootprintCaps(sink);
 podiumDetails(out,detail);
 extrude(out,'wall',ring,8.72,74.07,concrete,{topSlot:'roof',topColor:grey});
 shaftFacade(out,detail);
 crown(out,detail);
}
export const buildSkyline = layered(function buildSkyline(sink){
 const out=withFootprintCaps(sink);
 extrude(out,'base',podium,-5.55,9.35,concrete);
 const silhouette=tower(out,'wall',[0,0],16.79,22,9.22,74.12,stone);
 for(let level=0;level<9;level++){
  const y=9.32+level*7.13;
  ribbon(out,'glass',silhouette,y+.63,y+5.75,glaze[level%glaze.length],{inset:.01,minLength:.4});
 }
 crown(out,0);
});
export const buildDistrict=layered(out=>build(out,1));
export const buildMaster=layered(out=>build(out,2));
