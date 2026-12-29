import { quad4, tri, rgb, lathe } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site={id:'laguna_colorada',title:'Laguna Colorada',anchor:[-67.78111111,-22.19861111],heading:0,elevation:4278,
description:'A section of crimson Altiplano shallows with white borax islets, bands of mineral-laden water, salt hummocks and feeding flamingos.',
estimates:['Representative local scene in open water at the story coordinate. A water skin about 380 by 240 m sits just above lake datum at the center. Its edge tapers into the surrounding lake.','Borax shoal placement, outline and relief, plankton color zones, flamingo morphology, number and locations are illustrative. Depiction is independent of seasonal water level.'],
sources:[{"url":"https://qualla.com/laguna-colorada/","license":"Factual measurements and subject descriptions only, from the local Qualla story overlay. No images or prose reproduced.","facts":"Red lake, pink and white borax islands and flamingos at elevation 4278 m. Story point -22.19861111, -67.78111111.","date":"2026-12-27"},{"url":"https://en.wikipedia.org/?curid=12816123","license":"Creative Commons Attribution-ShareAlike. Citation from Qualla, facts only.","facts":"Source identified by the Qualla overlay for this landmark. No media used.","date":"2026-12-27"},{"url":"https://www.openstreetmap.org/#map=19/-22.198611/-67.781111","license":"OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright","facts":"Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/10214/18457. Element revision not encoded in vector tiles. Water feature 236904832 labelled Laguna Colorada covers the tile around the story coordinate. No island outlines in this tile.","date":"2026-12-27"}]};
export const surfaces={
 water:{slot:'wall',graph:'glass_frit_triangular',roughness:.22,metallic:.16},
 rock:{slot:'foundation',graph:'stone_limestone_raw',roughness:.92,metallic:0},
 bird:{slot:'trim',graph:'plaster_lime',roughness:.89,metallic:0}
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

function flamingo(out,x,z,a,d,body,dark){
 const n=d===3?8:5,rot=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),z+v*Math.cos(a)+u*Math.sin(a)];
 const form=(u,v,y,r,h,c)=>lathe(out,'bird',rot(u,v),[[y-h,r*.43,r*.24],[y,r,r*.53],[y+h,r*.46,r*.23]],n,c,{rotation:a,capBottom:true});
 const limb=(u,y,p,h,v,r,c)=>{
  const pt=(s,t,k)=>{let [X,Z]=rot(s+r*Math.cos(k*2*Math.PI/4),v+r*Math.sin(k*2*Math.PI/4));return [X,t,Z]};
  for(let i=0;i<4;i++)quad4(out,'bird',pt(u,y,i+1),pt(u,y,i),pt(p,h,i),pt(p,h,i+1),c);
 };
 for(const sign of [-1,1])limb(sign*.037,0,0,.77,.051*sign,.015,dark);
 form(0,0,.81,.294,.16,body);
 limb(.22,.81,.36,1.12,0,.046,body);
 limb(.36,1.12,.3,1.38,0,.043,body);
 form(.35,0,1.4,.101,.064,body);
 limb(.41,1.39,.5,1.32,0,.032,dark);
 if(d===3)form(-.19,.014,.82,.16,.073,dark);
}
export function build(out,d){
 const white=['eae2d2','fffaf2','f7eadb','ead4be','fef9e7'].map(v=>rgb(v));
 const reds=['994b4e','ab5659','b6656a','ba6970','c47e79','cd8b88','deada1'].map(v=>rgb(v));
 const n=[24,42,76,134][d],m=[7,12,30,57][d];
 const p=(i,j)=>{
  i%=n;
  const a=i*2*Math.PI/n,r=j/m*(1+.053*Math.sin(a*5)+.08*Math.cos(3*a+.8));
  return [190*r*Math.cos(a),j===m?-.09:.11+.031*Math.cos(j+i)+.027*Math.sin(8*r*Math.sin(a)*115),115*r*Math.sin(a)];
 };
 for(let i=0;i<n;i++){
  tri(out,'water',[0,.11,0],p(i+1,1),p(i,1),reds[1]);
  for(let j=1;j<m;j++){
   const [x,,z]=p(i,j);
   const index=Math.max(0,Math.min(6,Math.floor(3.3+1.46*Math.sin(x*.032+z*.087)+1.2*Math.cos(z*.12)+.9*Math.cos(x*.065))));
   quad4(out,'water',p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),reds[index]);
  }
 }
 const count=[8,13,19,32][d];
 const banks=[[-45,9,42,19],[-7,19,23,14],[14,21,15,9],[-62,-14,27,15],[53,-28,38,11],[86,-20,17,7],[104,-9,12,4],[59,65,27,7],[35,56,18,8]];
 for(let j=0;j<banks.length;j++){
  const [x,z,r,w]=banks[j];
  outcrop(out,x,z,r,w,-.35,1.11+.51*Math.sin(j),count,j,white);
  for(let i=0;i<[0,3,6,11][d];i++){
   const a=i*2.4+j;
   outcrop(out,x+Math.cos(a)*r*.69,z+Math.sin(a)*w*.82,r*.19,w*.28,-.13,1.13+.25*Math.sin(i),count,j+i,white);
  }
 }
 const pink=rgb('f59a8d'),black=rgb('6a4242');
 for(let i=0;i<[0,0,22,97][d];i++){
  const x=32*Math.sin(7.1*i)-24,z=48+5*Math.cos(1.7*i)+3*Math.sin(i);
  flamingo(out,x,z,i*1.2,d,i%3?pink:white[2],black);
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
