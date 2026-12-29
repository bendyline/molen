import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, tri, rgb, lathe, abox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site={id:'fastnet_lighthouse',title:'Fastnet Lighthouse',anchor:[-9.60296667,51.3893],heading:0,elevation:0,
description:'Pale tapered granite tower rising from a fractured Atlantic skerry, with twin iron galleries, a domed lantern, a low former tower and a landing.',
estimates:['Waterline is y=0. Use 54 m as the height to the modern lamp above high water. Taper, gallery dimensions, opening locations and finishes are approximate.','Representative crag profile rising east of the light toward the mapped rock center. Old tower, steps and landing use estimated positions. The surrounding reef is omitted.'],
sources:[{"url":"https://qualla.com/fastnet-lighthouse/","license":"Factual measurements and subject descriptions only, from the local Qualla story overlay. No images or prose reproduced.","facts":"Isolated Atlantic skerry and tapering granite lighthouse.","date":"2026-12-27"},{"url":"https://en.wikipedia.org/?curid=1444294","license":"Creative Commons Attribution-ShareAlike. Citation from Qualla, facts only.","facts":"Source identified by the Qualla overlay for this landmark. No media used.","date":"2026-12-27"},{"url":"https://www.openstreetmap.org/way/348787096","license":"OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright","facts":"Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/15509/10913. Element revision not encoded in vector tiles. Fastnet Rock point at [-9.60269451,51.38930472].","date":"2026-12-27"},{"url":"https://irishlights.ie/tourism/our-lighthouses/fastnet.aspx","license":"Reference for measurements and factual attributes only. No graphics, designs or text copied.","facts":"54 m focal elevation, surviving lower iron room, granite tower and modern rotating dome light.","date":"2026-12-27"},{"url":"https://www.irishlights.ie/media/53364/AIS-2019.pdf#page=2","license":"Reference for measurements and factual attributes only. No graphics, designs or text copied.","facts":"Station 37 at 51 degrees 23.358 minutes north and 009 degrees 36.178 minutes west.","date":"2026-12-27"},{"url":"https://www.buildingsofireland.ie/buildings-search/building/20915315/fastnet-lighthouse-fastnet-rock-lissamona-clear-island-cork","license":"Reference for measurements and factual attributes only. No graphics, designs or text copied.","facts":"Granite ashlar, two iron balconies, rectangular openings, quay, steps and flat roof helipad.","date":"2026-12-27"}]};
export const surfaces={
 rock:{slot:'foundation',graph:'stone_basalt_raw',roughness:.99,metallic:0},
 stone:{slot:'wall',graph:'stone_granite',roughness:.85,metallic:0},
 trim:{slot:'trim',graph:'metal_painted',roughness:.55,metallic:.39},
 glazing:{slot:'window',graph:'window_punched',roughness:.19,metallic:.28},
 roof:{slot:'roof',graph:'metal_standing_seam',roughness:.68,metallic:.38}
};
// Irregular skirt with a broad shoulder, fractured faces and a pinched crown.
function outcrop(out,x,z,rx,rz,y,h,n,seed,colors,lean=0){
 const p=(i,level)=>{
  i=(i+n)%n;
  const a=2*Math.PI*i/n, f=1+.091*Math.sin(3*a+seed)+.085*Math.cos(5*a-seed)+.082*Math.sin(8.47*i+seed);
  const r=f*[1,.82,.61][level];
  return [x+rx*(Math.cos(a)*r+level*lean),y+h*([0,.56,1][level]+[0,.095,.043][level]*Math.sin(42*i+seed)),z+rz*Math.sin(a)*r];
 };
 for(let i=0;i<n;i++){
  for(let j=0;j<2;j++){
   const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),e=p(i,j+1);
   tri(out,'rock',b,a,e,colors[(i+seed+j)%colors.length]);
   tri(out,'rock',b,e,c,colors[(i*3+seed+j)%colors.length]);
  }
  tri(out,'rock',p(i+1,2),p(i,2),[x+2*rx*lean,y+1.05*h,z],colors[(i%2)+1]);
 }
}
const brick=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
function lantern(out,d,x,y,z,R,h,trim,roof){
 const n=[10,16,26,44][d];
 const spin=(slot,p,c)=>lathe(out,slot,[x,z],p.map(([v,r])=>[y+v*h,r*R,r*R]),n,c,{capBottom:true});
 spin('trim',[[0,1.48],[.09,1.48],[.14,1.06],[.26,1.06]],trim);
 spin('glazing',[[.25,1],[.73,1]],rgb('477185'));
 spin('roof',[[.71,1.12],[.76,1.12],[.865,.91],[.94,.55],[.96,.17],[1,.17]],roof);
 if(d>0){
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;
   brick(out,'trim',x+R*Math.cos(a),y+.22*h,z+R*Math.sin(a),.105,h*.51,.105,trim);
  }
  if(d>1)for(const v of [.34,.49,.64])spin('trim',[[v,1.026],[v+.012,1.026]],trim);
 }
}
function gallery(out,d,x,y,z,r,c){
 const n=[8,12,24,36][d],ring=(i,t)=>[x+Math.cos(i*2*Math.PI/n)*r,y+t,z+Math.sin(i*2*Math.PI/n)*r];
 for(let i=0;i<n;i++){
  const a=ring(i,0);
  brick(out,'trim',a[0],y,a[2],.079,1.11,.079,c);
  for(const v of d>1?[.39,.73,1.04]:[1.04]){
   const p=ring(i,v),q=ring(i+1,v),t=ring(i+1,v+.064),s=ring(i,v+.064);
   quad4(out,'trim',q,p,s,t,c);
   quad4(out,'trim',p,q,t,s,c);
  }
 }
}

export function build(out,d){
 const colors=['424646','686761','79756a','504f4d','60605b'].map(v=>rgb(v));
 const n=[9,16,32,56][d], R=[6,10,14,23][d];
 const white=rgb('e2dfd0'),stone=rgb('a9a89e'),metal=rgb('393d3e'),red=rgb('deddd5'),glass=rgb('324449');
 const spin=(slot,x,z,p,c)=>lathe(out,slot,[x,z],p.map(([v,r])=>[v,r,r]),n,c,{capBottom:slot==='trim',capTop:slot==='trim'||p.length>2});
 outcrop(out,17,0,27,15,-2,20,R+3,2,colors,.04);
 outcrop(out,0,0,15,13,-2,8,R,3,colors);
 outcrop(out,33,4,15,13,-2,10,R,4,colors);
 // Keep the shore-defining buttresses at all distances. Only interior
 // fractures become denser on approach to preserve the mapped silhouette.
 for(let j=0;j<11;j++){
  const a=j*2*Math.PI/11,r=.91+.085*Math.cos(4.74*j);
  outcrop(out,15+33*Math.cos(a),15*Math.sin(a),12*r,9.1*r,-1.5,10.3+3.3*Math.cos(j*3.52),d===0?6:12,j,colors,.1);
 }
 for(let j=0;j<[0,6,41,88][d];j++){
  const a=2.4*j,r=.68+.3*Math.cos(7.41*j);
  outcrop(out,15+28*Math.cos(a),13*Math.sin(a),8*r,6*r,-1.5,14*r,R,j,colors,.15);
 }
 const radius=y=>3.52+4.18*((45-y)/45)**2;
 const steps=[4,9,29,69][d];
 for(let j=0;j<steps;j++){
  const y=j*45/steps,h=y+45/steps;
  spin('stone',0,0,[[y,radius(y)],[h,radius(h)]],y<10?stone:(j%3===1?rgb('ceccc0'):white));
 }
 spin('stone',0,0,[[43.72,3.54],[45,4.36],[45.22,4.37],[45.45,3.5],[47.47,3.24]],white);
 if(d>1)for(let i=0;i<18;i++){
   const a=i*Math.PI/9
   for(let y of [44.85,47.12]){
    brick(out,'trim',3.76*Math.cos(a),y-.46,3.76*Math.sin(a),.27,.77,.27,white)
    if(d===3)brick(out,'stone',4.06*Math.cos(a),y-.074,4.06*Math.sin(a),.33,.31,.33,stone)
   }
 }
 for(const y of [45.12,47.29]){
  spin('trim',0,0,[[y,4.51],[y+.21,4.51]],metal);
  if(d>0)gallery(out,d,0,y+.21,0,4.38,red);
 }
 lantern(out,d,0,47.44,0,2.64,5.73,red,white);
 brick(out,'trim',0,53.11,0,.8,.57,.8,metal);
 brick(out,'glazing',0,53.62,0,.46,.59,.46,rgb('ffe3a3'));
 spin('trim',21,1,[[14,5.2],[19.4,4.74],[22.6,4.04],[23.2,4.14]],metal);
 brick(out,'stone',24,-1,-8,12,16,9,stone);
 brick(out,'trim',24,14.9,-8,14,.27,12,colors[1]);
 if(d>0){
  for(let j=0;j<6;j++){
   const y=20+j*4.25;
   for(const s of [-1,1]){
    const z=s*radius(y);
    brick(out,'glazing',0,y,z,.85,1.56,.28,glass);
    if(d>1){
     brick(out,'stone',0,y-.12,z,1.13,.15,.56,stone);
     brick(out,'trim',0,y+.71,z,.89,.08,.37,white);
    }
   }
  }
  brick(out,'stone',37,.1,12,15,4.7,5,stone);
  for(let j=0;j<23;j++)brick(out,'stone',39-j*.6,3.4,9.7,1,1.5+j*.42,2.5,stone);
  if(d===3)for(let j=0;j<65;j++){
   const y=11+j*.504
   spin('stone',0,0,[[y,radius(y)+.021],[y+.021,radius(y+.021)+.021]],rgb('bcbab0'))
  }
  if(d>1)for(const x of [23,25])brick(out,'trim',x,15.15,-8,.27,.04,3.5,white);
  if(d>1)brick(out,'trim',24,15.15,-8,1.9,.04,.26,white);
 }
}

export const skyline = outward((out)=>build(out,0),{maxTriangles:1000});
export const district = outward((out)=>build(out,1),{maxTriangles:4000});
export const street = outward((out)=>build(out,2),{maxTriangles:16000});
export const closeup = outward((out)=>build(out,3),{maxTriangles:64000});
export const buildMaster = closeup;
