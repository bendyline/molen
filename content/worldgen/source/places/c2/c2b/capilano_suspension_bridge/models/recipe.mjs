import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const frame=(x,y,z)=>[.95465*x-.29779*z,y,.29779*x+.95465*z];
const deckAt=(x,y,z)=>frame(x,y+5.8*(x/60)**2,z);
export const site={id:'capilano_suspension_bridge',title:'Capilano Suspension Bridge',anchor:[-123.11510503,49.34290119],heading:0,
deck:Array.from({length:25},(_,i)=>deckAt(i*5-60,0,0)),width:1.55,bridgeFeatureIds:[168949344,35184541038176],
description:'Deeply sagging forest footbridge with a slatted timber walkway, wire mesh guards, bundled edge cables and paired anchorage frames.',
estimates:['Mapped 120 m footway between landings, shorter than reported overall length of about 140 m which may include approaches. Midpoint and alignment fitted to the mapped endpoints.','Datum is the lowest plank at midspan, about 70 m above river. The modeled deck rises 5.8 m to both ends. Short landing foundations embed in each bank.','Generic dimensions for walkway width, cable and guard profiles, timber frames, spacing, finish and sag. Mesh is simplified to spaced wires.'],
sources:[{"url":"https://qualla.com/capilano-suspension-bridge/","license":"Factual measurements and subject descriptions only, from the local Qualla story overlay. No images or prose reproduced.","facts":"Reported 460 foot span and 230 foot river clearance, steel cables and hanging walkway.","date":"2026-12-27"},{"url":"https://en.wikipedia.org/wiki/Capilano_Suspension_Bridge","license":"Creative Commons Attribution-ShareAlike. Citation from Qualla, facts only.","facts":"Source identified by the Qualla overlay for this landmark. No media used.","date":"2026-12-27"},{"url":"https://www.openstreetmap.org/way/168949344","license":"OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright","facts":"Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5177/11205. Element revision not encoded in vector tiles. Named footway between [-123.11589360,49.34306196] and [-123.11431646,49.34274042].","date":"2026-12-27"}]};
export const surfaces={planks:{slot:'wall',graph:'wood_plain',roughness:.82,metallic:0},steel:{slot:'trim',graph:'metal_stainless',roughness:.54,metallic:.65},frame:{slot:'trim',graph:'wood_plain',roughness:.88,metallic:0},foundation:{slot:'foundation',graph:'concrete_plain',roughness:.9,metallic:0}};
// A strip following a local X axis, with counterclockwise outer faces.
function section(out,slot,p,a,b,lo,hi,z0,z1,c,ends=true) {
const v=(x,y,z)=>p(x,y,z),A=v(a,lo,z1),B=v(b,lo,z1),C=v(b,hi,z1),D=v(a,hi,z1),E=v(a,lo,z0),F=v(b,lo,z0),G=v(b,hi,z0),H=v(a,hi,z0);
for(const q of [[A,B,C,D],[F,E,H,G],[D,C,G,H],[E,F,B,A],...(ends?[[E,A,D,H],[B,F,G,C]]:[])])quad4(out,slot,...q,c);
}

export function build(out,d){
 const n=[12,28,48,120][d],wood=rgb('a07a52'),beam=rgb('614a38'),wire=rgb('95a7a3'),dark=rgb('465e60'),stone=rgb('8d8c7f');
 const strip=(...a)=>section(out,a[0],deckAt,...a.slice(1));
 for(const sign of [-1,1]){
  const x=59.8*sign;
  section(out,'foundation',frame,x-1.05,x+1.05,1.6,5.575,-1.77,1.77,stone);
  section(out,'frame',frame,x-.37,x+.37,5.53,5.72,-1.8,1.8,beam);
  for(const z of [-1.16,1.16]){
   section(out,'frame',frame,x-.22,x+.22,5.55,7.82,z-.21,z+.21,beam);
   if(d>0)for(const h of [5.8,7.1,7.77])section(out,'steel',frame,x-.26,x+.26,h,h+.13,z-.25,z+.25,dark);
  }
 }
 for(let i=0;i<n;i++){
  const a=120*i/n-60,b=a+120/n;
  const endCap=i===0||i===n-1;
  strip('planks',a,b,-.19,d>1?-.08:0,-.775,.775,wood,endCap);
  for(const s of [-1,1]){
   const z=s*.79;
   strip('steel',a,b,1.23,1.36,z-.074,z+.074,dark,endCap);
   strip('steel',a,b,-.22,-.065,z-.088,z+.088,dark,endCap);
   strip('steel',a-.038,a+.038,-.15,1.32,z-.04,z+.04,wire);
   if(d>0){
    strip('steel',a,b,.4,.435,z-.015,z+.015,wire,endCap);
    strip('steel',a,b,.84,.875,z-.015,z+.015,wire,endCap);
    strip('frame',a,b,-.04,.112,z-.05,z+.05,beam,endCap);
   }
   if(d>1)for(let j=1;j<=(d===3?6:2);j++){
    const t=a+(b-a)*j/(d===3?7:3);
    strip('steel',t-.011,t+.011,.06,1.24,z-.011,z+.011,dark);
   }
   if(d===3)strip('steel',a-.073,a+.073,1.19,1.386,z-.094,z+.094,wire);
   if(d===3)for(const y of [.23,.63,1.04])strip('steel',a,b,y,y+.017,z-.008,z+.008,wire,endCap);
  }
  if(d>0)strip('steel',a-.06,a+.06,-.33,-.18,-.99,.99,dark);
 }
 if(d>1)for(let i=0;i<600;i++){
  const x=i*.2-60;
  strip('planks',x,x+.192,-.083,0,-.761,.761,[wood,rgb('aa8960'),rgb('997652'),wood,rgb('ac8862')][i%5]);
  if(d===3)for(const z of [-.6,.6])strip('steel',x+.082,x+.111,-.02,.006,z-.014,z+.014,wire);
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
