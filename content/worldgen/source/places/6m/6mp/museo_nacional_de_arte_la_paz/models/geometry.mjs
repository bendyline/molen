import {normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {quad} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import controls from './site-controls.json' with {type:'json'};

export const surfaces={
 base:{slot:'foundation',graph:'stone_granite',roughness:.91},
 plaster:{slot:'wall',graph:'stucco',roughness:.91},
 ashlar:{slot:'trim',graph:'stone_sandstone',roughness:.84},
 tile:{slot:'roof',graph:'tile_flat',roughness:.79},
 door:{slot:'door',graph:'wood_plain',roughness:.79},
 glazing:{slot:'window',graph:'window_grid',roughness:.64},
};
const palette=Object.fromEntries(Object.entries({
 brick:'a95e4d',wall:'ad5f50',deeper:'974c40',red:'a55b4d',
 stone:'c5ae94',stoneGold:'c5ad8e',light:'d7c1a4',ink:'58443a',
 patio:'c3b9a2',check:'92928c',warm:'ad9f8c',ground:'9c9285',
 roof:'a0664c',ochre:'ae7255',dark:'895642',shade:'a07d61',wood:'6c4e3e',glass:'54626a',
}).map(([key,value])=>[key,rgb(value)]));
const {shell,court,courtCenter,perimeter,toes,portalX,entranceDeck,courtDatum,footing,roof}=controls;
const up=[0,1,0],lerp=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const point=([x,z],y)=>[x,y,z],sign=(arr)=>Math.sign(arr.reduce((a,[x,z],i)=>{
 const [u,v]=arr[(i+1)%arr.length];return a+x*v-z*u;
},0));

function face(out,mat,vertices,tint,facing) {
 const n=normalFor(vertices[0],vertices[1],vertices[2]);
 quad(out,mat,vertices,n.reduce((s,v,i)=>s+v*facing[i],0)>=0?n:n.map(v=>-v),tint);
}
function tri(out,mat,vertices,tint,facing) {
 const n=normalFor(vertices[0],vertices[1],vertices[2]);
 out.addTriangle(mat,'repeating-stone-or-tile',vertices,n.reduce((s,v,i)=>s+v*facing[i],0)>=0?n:n.map(v=>-v),
  [[0,0],[1,0],[1,1]],tint);
}
function wallFrame(a,b,n){
 const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
 return {a,b,n,length,at(t,y,d=0){const [x,z]=mix(a,b,t);return [x+n[0]*d,y,z+n[2]*d];}};
}
function pane(out,f,mat,s,t,low,high,d,col) {
 face(out,mat,[f.at(s,low,d),f.at(t,low,d),f.at(t,high,d),f.at(s,high,d)],col,f.n);
}
function arch(out,f,mat,from,to,base,spring,rise,top,n,depth=0,tone=palette.stone) {
 const jamb=.17;
 const y=t=>t<jamb||t>1-jamb?base:spring+rise*Math.sin(Math.PI*(t-jamb)/(1-2*jamb));
 const divisions=[0,jamb-.0001,jamb,...Array.from({length:n-1},(_,i)=>lerp(jamb,1-jamb,(i+1)/n)),
  1-jamb,1-jamb+.0001,1];
 for(let i=0;i<divisions.length-1;i++){
  const lo=divisions[i],hi=divisions[i+1],a=lerp(from,to,lo),b=lerp(from,to,hi);
  const first=y(lo),last=y(hi);
  face(out,mat,[f.at(a,first,depth),f.at(b,last,depth),f.at(b,top,depth),f.at(a,top,depth)],tone,f.n);
  if(n>4)face(out,'ashlar',[f.at(a,first,depth-.24),f.at(b,last,depth-.24),f.at(b,last,depth),f.at(a,first,depth)],
   palette.shade,[0,-1,0]);
 }
}
function masonry(out,tier){
 const winding=sign(shell),eave=13.77;
 for(let i=0;i<shell.length;i++){
  const a=shell[i],b=shell[(i+1)%shell.length];
  const f=wallFrame(a,b,[(b[1]-a[1])*winding/Math.hypot(b[1]-a[1],b[0]-a[0]),0,(a[0]-b[0])*winding/Math.hypot(b[1]-a[1],b[0]-a[0])]);
  const nearStreet=f.n[2]>.85,sideStreet=f.n[0]>.85;
  const below=nearStreet||sideStreet?8.6:eave;
  const sample=[perimeter[i*2],perimeter[i*2+1],perimeter[((i+1)%shell.length)*2]];
  for(let j=0;j<2;j++){
   const x=sample[j],y=sample[j+1];
   const a= Math.min(2.01, x[1]+.12), b=Math.min(2.01,y[1]+.12);
   face(out,'base',[[x[0],footing,x[2]],[y[0],footing,y[2]],[y[0],b+.82,y[2]],[x[0],a+.82,x[2]]],palette.stone,f.n);
   face(out,'plaster',[[x[0],a+.82,x[2]],[y[0],b+.82,y[2]],[y[0],below,y[2]],[x[0],below,x[2]]],palette.wall,f.n);
  }
  const gallery=(nearStreet||sideStreet);
  if(!gallery)continue;
  const bays=nearStreet?10:8;
  for(let j=0;j<bays;j++){
   const lo=.035+.93*j/bays,hi=.035+.93*(j+1)/bays;
   const arcades=nearStreet?j<=6:j>=1;
   if(arcades){
    const n=[4,6,9,14][tier];
    arch(out,f,'ashlar',lo,hi,8.6,10.93,1.08,12.22,n,.052,palette.light);
    pane(out,f,'door',lo,hi,8.68,12.36,-.57,palette.ink);
    if(tier>=1){
     pane(out,f,'ashlar',lo,hi,8.57,8.89,.113,palette.stoneGold);
     pane(out,f,'base',lo,hi,8.82,9.12,.127,palette.warm);
    }
   }else{
    pane(out,f,'plaster',lo,hi,8.6,12.28,0,palette.red);
    if(tier>=1)pane(out,f,'glazing',lerp(lo,hi,.26),lerp(lo,hi,.71),9.14,11.58,.058,palette.glass);
   }
   const base0=2.62, middle=(lo+hi)*.5;
   const offset=.12;
   const skipPortal=nearStreet&&Math.abs(f.at(middle,0)[0]-portalX)<1.85;
   if(!skipPortal&&tier>=1){
    pane(out,f,'ashlar',lerp(lo,hi,.22),lerp(lo,hi,.80),base0,5.46,.051,palette.stone);
    pane(out,f,'door',lerp(lo,hi,.29),lerp(lo,hi,.73),base0+.17,5.25,offset,palette.wood);
    if(tier>=2){
     pane(out,f,'glazing',lerp(lo,hi,.29),lerp(lo,hi,.73),6.39,7.82,.061,palette.glass);
     pane(out,f,'ashlar',lerp(lo,hi,.25),lerp(lo,hi,.79),7.82,8.07,.087,palette.light);
    }
   }
  }
  for(const [a,b] of [[0,.035],[.965,1]])pane(out,f,'plaster',a,b,8.6,12.25,0,palette.wall);
  pane(out,f,'plaster',0,1,12.22,eave,0,palette.wall);
  pane(out,f,'ashlar',0,1,12.33,12.49,.055,palette.light);
  pane(out,f,'ashlar',0,1,8.44,8.65,.065,palette.stone);
 }
}
function stonePortal(out,tier) {
 const edge=shell.map((a,i)=>[a,shell[(i+1)%shell.length]])
  .find(([a,b])=>a[1]>3&&b[1]>3&&a[0]>b[0]);
 const [a,b]=edge,d=Math.hypot(b[0]-a[0],b[1]-a[1]);
 const f=wallFrame(a,b,[(b[1]-a[1])/d,0,(a[0]-b[0])/d]);
 const where=(x)=>(x-a[0])/(b[0]-a[0]);
 const center=where(portalX),w=1.69/d;
 const lo=center-w,hi=center+w,deck=entranceDeck;
 const stone=palette.light;
 arch(out,f,'ashlar',lo,hi,deck,deck+2.28,1.06,deck+4.08,[5,7,11,17][tier],.22,stone);
 pane(out,f,'door',center-w*.73,center+w*.73,deck+.035,deck+3.22,.096,palette.ink);
 pane(out,f,'ashlar',lo-.006,hi+.006,deck+4.00,deck+4.42,.31,stone);
 pane(out,f,'ashlar',center-w*.71,center+w*.71,deck+4.38,deck+6.28,.21,palette.stone);
 pane(out,f,'glazing',center-w*.41,center+w*.41,deck+4.68,deck+5.91,.245,palette.ink);
 pane(out,f,'ashlar',center-w*.81,center+w*.81,deck+6.20,deck+6.55,.32,palette.light);
 pane(out,f,'ashlar',center-w*.52,center+w*.52,deck+6.47,deck+7.64,.26,stone);
 for(const side of [-1,1]){
  const t=center+side*w*.86;
  for(const [lower,upper,wide] of [[.12,3.83,.0046],[.06,.32,.0081],[3.78,4.04,.0077]]){
   pane(out,f,'ashlar',t-wide,t+wide,deck+lower,deck+upper,.37,stone);
  }
  if(tier>=2)
   for(let i=0;i<6;i++){
    const y=deck+.76+i*.43;
    const s=t+(i%2?-.002:.002);
    pane(out,f,'ashlar',s-.0033,s+.0033,y,y+.12,.42,palette.light);
   }
 }
 for(let i=0;i<toes.length-1;i++){
  const p=toes[i],q=toes[i+1],steps=tier<2?2:4;
  for(let j=0;j<steps;j++){
   const l=j/steps,h=(j+1)/steps;
   const at=(a,t,y)=>[a[0],lerp(a[1],deck,y),a[2]-1.15*t];
   const a=at(p,l,l),b=at(q,l,l),c=at(q,h,l),d=at(p,h,l);
   face(out,'base',[a,b,c,d],palette.patio,up);
   face(out,'ashlar',[d,c,at(q,h,h),at(p,h,h)],palette.stone,[0,0,1]);
  }
 }
}
function courtArcades(out,tier){
 const base=courtDatum+.16,eave=13.76,w=sign(court);
 for(let i=0;i<court.length;i++){
  const a=court[i],b=court[(i+1)%court.length],span=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const n=[(a[1]-b[1])*w/span,0,(b[0]-a[0])*w/span];
  const f=wallFrame(a,b,n,span),bays=tier===0?2:span>8?4:3;
  const levels=[base,4.52,8.93,eave];
  pane(out,f,'base',0,1,footing,base,0,palette.ground);
  for(let j=0;j<levels.length-1;j++){
   const floor=levels[j],height=levels[j+1]-floor;
   for(let k=0;k<bays;k++){
    const lo=k/bays,hi=(k+1)/bays;
    arch(out,f,'ashlar',lo,hi,floor,floor+height*.51,height*.225,levels[j+1],
     [4,6,8,11][tier],0,j===0?palette.stone:palette.light);
    pane(out,f,'plaster',lo,hi,floor+.05,levels[j+1]-.2,-.67,palette.deeper);
    if(tier>=1&&j>0){
     pane(out,f,'ashlar',lo,hi,floor+.04,floor+.40,.025,palette.stoneGold);
    }
   }
  }
 }
}
function courtFeature(out,tier){
 if(tier<1)return;
 const [x,z]=courtCenter,r=.77,n=tier===3?18:12;
 const bands=[[.51,courtDatum+.05],[.45,courtDatum+.34],[r,courtDatum+.57],[r,courtDatum+.75],[.59,courtDatum+.75],[.50,courtDatum+.64]];
 for(let w=0;w<n;w++){
  const a=w*Math.PI*2/n,b=(w+1)*Math.PI*2/n;
  const p=(t,[r,y])=>[x+r*Math.cos(t),y,z+r*Math.sin(t)];
  for(let i=0;i<bands.length-1;i++){
   const at=bands[i],to=bands[i+1];
   const n=[Math.cos((a+b)/2),.13,Math.sin((a+b)/2)];
   face(out,'ashlar',[p(a,at),p(b,at),p(b,to),p(a,to)],palette.light,n);
  }
  const height=courtDatum+.64, center=[x,height,z];
  tri(out,'base',[p(a,[.5,height]),p(b,[.5,height]),center],palette.check,up);
 }
}
const cross=([x,z],[a,b])=>x*b-z*a;
function lineAt(ring,angle){
 const d=[Math.cos(angle),Math.sin(angle)],o=courtCenter;
 let r=Infinity;
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i], [u,v]=ring[(i+1)%ring.length];
  const side=[u-x,v-z],start=[x-o[0],z-o[1]],k=cross(d,side);
  if(Math.abs(k)<1e-11)continue;
  const t=cross(start,d)/k,value=cross(start,side)/k;
  if(t>=-1e-8&&t<=1+1e-8&&value>0)r=Math.min(r,value);
 }
 return [o[0]+d[0]*r,o[1]+d[1]*r];
}
function roofAnnulus(out,tier){
 const angles=[...shell,...court].map(([x,z])=>Math.atan2(z-courtCenter[1],x-courtCenter[0]))
  .sort((a,b)=>a-b).filter((a,i,l)=>i===0||a-l[i-1]>1e-7);
 const sections=tier>=2?angles.flatMap((a,i)=>[a,(a+(angles[i+1]??angles[0]+Math.PI*2))*.5]):angles;
 for(let i=0;i<sections.length;i++){
  const a=sections[i],b=sections[i+1]??sections[0]+Math.PI*2;
  const outerA=lineAt(shell,a),outerB=lineAt(shell,b),innerA=lineAt(court,a),innerB=lineAt(court,b);
  const loft=(l,r,t)=>point(mix(l,r,t),t===.44?roof:t<.44?13.75:13.85);
  const strip=(start,end,tint)=>{
   const p=[loft(outerA,innerA,start),loft(outerB,innerB,start),loft(outerB,innerB,end),loft(outerA,innerA,end)];
   tri(out,'tile',[p[0],p[1],p[2]],tint,up);
   tri(out,'tile',[p[0],p[2],p[3]],tint,up);
  };
  strip(0,.44,i%6===1?palette.ochre:palette.roof);
  strip(.44,1,i%4===1?palette.dark:palette.roof);
 }
}
function build(out,tier) {
 masonry(out,tier);stonePortal(out,tier);courtArcades(out,tier);courtFeature(out,tier);roofAnnulus(out,tier);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
