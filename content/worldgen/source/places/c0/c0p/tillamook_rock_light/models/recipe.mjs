import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, tri, rgb, lathe, abox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site={id:'tillamook_rock_light',title:'Tillamook Rock Light',anchor:[-124.01904702,45.9373144],heading:0,elevation:0,
description:'Terrible Tilly on a battered basalt summit, with a square lantern tower above the hipped keeper dwelling and a lower western fog signal wing.',
estimates:['Sea surface at datum. Follow the National Register nomination dimensions, including a 16.5 m tower on a 27.7 m terrace. Other sources give lower heights. Show the historic massing without illumination.','Approximate islet and ridge taper from shoreline context. Assume the shorter dwelling wall faces east. Window layout, roof pitch, stair geometry, colors and outbuilding dimensions are generic estimates.'],
sources:[{"url":"https://qualla.com/tillamook-rock-light/","license":"Factual measurements and subject descriptions only, from the local Qualla story overlay. No images or prose reproduced.","facts":"Former lighthouse on an isolated basalt rock off Oregon.","date":"2026-12-27"},{"url":"https://en.wikipedia.org/?curid=5984596","license":"Creative Commons Attribution-ShareAlike. Citation from Qualla, facts only.","facts":"Source identified by the Qualla overlay for this landmark. No media used.","date":"2026-12-27"},{"url":"https://www.openstreetmap.org/way/369576085","license":"OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright","facts":"Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5095/11665. Element revision not encoded in vector tiles. Building point for Tillamook Rock Light [-124.01904702,45.93731440]. Adjacent coastline way 369576083 projects east and southeast.","date":"2026-12-27"},{"url":"https://npgallery.nps.gov/NRHP/GetAsset/NRHP/81000480_text#page=2","license":"Reference for measurements and factual attributes only. No graphics, designs or text copied.","facts":"Section 7, lines on 45 by 48 foot quarters, 28 by 32 foot western wing, 16 foot square tower, 54 foot height above rock, about 145 feet above sea, low hipped roof, terrace, quoins and stairs.","date":"2026-12-27"}]};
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
 spin('roof',[[.71,1.12],[.76,1.12],[.865,.62],[.94,.26],[.96,.17],[1,.17]],roof);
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
 const colors=['3f4144','666560','666260','4e5150','5b5a57'].map(v=>rgb(v));
 const white=rgb('e5e3da'),stone=rgb('84817a'),roof=rgb('4d514d'),trim=rgb('313638'),glass=rgb('3c4344');
 const b=(...a)=>brick(out,...a),n=[8,16,24,32][d];
 outcrop(out,3,1,30,22,-3,29,n+3,5,colors,-.05);
 outcrop(out,31,6,28,17,-3,17,n,2,colors);
 outcrop(out,52,16,22,13,-3,10,n,3,colors);
 outcrop(out,-12,20,13,15,-3,13,n,1,colors);
 // Keep the shore-defining buttresses at all distances. Only interior
 // fractures become denser on approach to preserve the mapped silhouette.
 for(let j=0;j<11;j++){
  const a=j*2*Math.PI/11,r=.91+.085*Math.cos(4.74*j);
  outcrop(out,9+33*Math.cos(a),20*Math.sin(a),12*r,9*r,-2,15+6*Math.cos(j*3.52),d===0?7:12,j,colors,-.08);
 }
 for(let j=0;j<[0,5,41,101][d];j++){
  const a=2.4*j,r=.68+.3*Math.cos(7.41*j);
  outcrop(out,9+28*Math.cos(a),16*Math.sin(a),10*r,8*r,-2,23*r,n,j,colors,-.1);
 }
 b('stone',-3,20,0,26,7.7,18,stone);
 b('stone',0,27.68,0,14.63,6.91,13.72,white);
 b('stone',-11.45,27.65,0,8.54,4.63,9.75,white);
 for(const [x,y,w,h,z] of [[0,34.5,7.62,1.91,7.16],[-11.45,32.18,4.57,1.41,5.14]]){
  const A=[[x-w,y,z],[x+w,y,z],[x+w,y,-z],[x-w,y,-z]],B=A.map(([u,v,t])=>[x+(u-x)*.27,v+h,t*.27]);
  for(let j=0;j<4;j++)quad4(out,'roof',A[j],A[(j+1)%4],B[(j+1)%4],B[j],roof);
  quad4(out,'roof',...B,roof);
 }
 b('stone',0,34.55,0,4.88,4.38,4.88,white);
 b('stone',0,38.57,0,5.49,.53,5.49,stone);
 lantern(out,d,0,39,0,2.06,5.2,trim,trim);
 if(d>0){
  gallery(out,d,0,39.46,0,2.93,trim);
  b('stone',14,13,-9,8,6,5,stone);
  b('roof',14,18.91,-9,8.44,.38,5.26,roof);
  b('stone',32,-2,-9,8,5,6,stone);
  for(let j=0;j<42;j++)b('stone',29.4-j*.5,1,-7.95,1.4,2+j*.6,2.27,stone);
  for(const s of [-1,1]){
   for(const x of [-5.42,-2,2,5.42])for(const y of [28.42,31.61]){
    b('glazing',x,y,6.865*s,1.1,1.84,.14,glass);
    if(d>1){
     b('stone',x,y-.1,6.91*s,1.45,.14,.33,stone);
     b('trim',x,y+.87,6.96*s,1.15,.065,.09,white);
    }
   }
   if(s>0)for(const z of [-4.55,0,4.55])for(const y of [28.47,31.68])b('glazing',7.32,y,z,.14,1.87,1.12,glass);
   for(const x of [-13.7,-10.2])b('glazing',x,28.7,4.9*s,1.35,1.97,.12,glass);
   b('glazing',0,36.32,2.445*s,.86,1.39,.16,glass);
   if(d>1)for(const t of [-1,1])for(let j=0;j<13;j++)b('stone',7.07*s,27.75+.52*j,6.62*t,j%2?.66:.82,.46,j%2?.82:.66,stone);
  }
  if(d>1)for(let s of [-1,1]){
   for(let j=0;j<3;j++)b('trim',0,35.87+j*1.28,s*2.467,4.93,.12,.17,white)
   for(let x of [-5.42,-2,2,5.42])for(let y of [28.42,31.61]){
    for(let t of [-1,1])b('trim',x+.586*t,y-.033,6.956*s,.092,1.98,.17,white)
    if(d===3)for(let k=0;k<2;k++)b('trim',x+.36*(k-.5),y,6.969*s,.036,1.86,.13,white)
   }
   if(d===3)for(let j=0;j<25;j++){
    b('trim',-15.48+j*1.05,27.69,s*8.69,.06,.87,.06,trim)
    for(let y of [28.12,28.54])b('trim',-14.96+j*1.05,y,s*8.69,1.06,.064,.064,trim)
   }
  }
  if(d===3)for(let j=1;j<13;j++)for(const s of [-1,1])b('stone',0,27.75+.52*j,6.88*s,14.49,.031,.05,rgb('ada693'));
 }
}

export const skyline = outward((out)=>build(out,0),{maxTriangles:1000});
export const district = outward((out)=>build(out,1),{maxTriangles:4000});
export const street = outward((out)=>build(out,2),{maxTriangles:16000});
export const closeup = outward((out)=>build(out,3),{maxTriangles:64000});
export const buildMaster = closeup;
