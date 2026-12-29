import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const frame=(x,y,z)=>[.04*x+.9992*z,y,-.9992*x+.04*z];
export const site={id:'millennium_bridge_london',title:'Millennium Bridge, London',anchor:[-.09850949,51.5098459],heading:0,
deck:[frame(-134.75,11,0),frame(0,11,0),frame(134.75,11,0)],width:4,bridgeFeatureIds:[7225371,35184379314203],
description:'Bankside footbridge across the Thames, with low lateral suspension, split Y supports, cantilevered deck clamps and a slender silver deck.',
estimates:['Model the 269.5 m mapped footway between the quays. The quoted 320 m includes longer land approaches. Datum is river surface, with an estimated 11 m deck height above water and embedded pier bases.','Assume central span of 144 m with symmetric end spans and parabolic cable sag. Approximate pier contours, lateral cantilevers, guard profiles and cool metallic colors.'],
sources:[{"url":"https://qualla.com/millennium-bridge-london/","license":"Factual measurements and subject descriptions only, from the local Qualla story overlay. No images or prose reproduced.","facts":"Low steel and aluminium bridge with lateral suspension cables.","date":"2026-12-27"},{"url":"https://en.wikipedia.org/?curid=69169","license":"Creative Commons Attribution-ShareAlike. Citation from Qualla, facts only.","facts":"Source identified by the Qualla overlay for this landmark. No media used.","date":"2026-12-27"},{"url":"https://www.openstreetmap.org/way/7225371","license":"OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright","facts":"Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16375/10895. Element revision not encoded in vector tiles. Footway from [-0.09858727,51.50863562] to [-0.09843171,51.51105618].","date":"2026-12-27"},{"url":"https://www.fosterandpartners.com/projects/millennium-bridge/","license":"Reference for measurements and factual attributes only. No graphics, designs or text copied.","facts":"320 m total, 4 m deck, two Y armatures, eight cables with a 2.3 m high point above deck and transverse steel arms at 8 m intervals.","date":"2026-12-27"}]};
export const surfaces={deck:{slot:'wall',graph:'metal_stainless_beadblasted',roughness:.55,metallic:.52},steel:{slot:'trim',graph:'metal_stainless',roughness:.44,metallic:.64},piers:{slot:'foundation',graph:'concrete_plain',roughness:.92,metallic:0}};
// A strip following a local X axis, with counterclockwise outer faces.
function section(out,slot,p,a,b,lo,hi,z0,z1,c,ends=true) {
const v=(x,y,z)=>p(x,y,z),A=v(a,lo,z1),B=v(b,lo,z1),C=v(b,hi,z1),D=v(a,hi,z1),E=v(a,lo,z0),F=v(b,lo,z0),G=v(b,hi,z0),H=v(a,hi,z0);
for(const q of [[A,B,C,D],[F,E,H,G],[D,C,G,H],[E,F,B,A],...(ends?[[E,A,D,H],[B,F,G,C]]:[])])quad4(out,slot,...q,c);
}

export function build(out,d){
 const silver=rgb('bac4cc'),steel=rgb('98a6b3'),iron=rgb('506575'),concrete=rgb('968e80');
 const box=(...args)=>section(out,args[0],frame,...args.slice(1));
 const cable=x=>Math.abs(x)<=72?9.6+3.5*(x/72)**2:13.1-3.1*(1-(1-(Math.abs(x)-72)/62.75)**2);
 box('deck',-134.75,134.75,10.65,11,-2,2,silver);
 for(const sign of [-1,1]){
  const x=72*sign;
  box('piers',x-2.5,x+2.5,-3,4.65,-2.7,2.7,concrete);
  box('steel',x-1.68,x+1.68,4.5,6.25,-1.32,1.32,steel);
  if(d>0){
   box('piers',x-2.68,x+2.68,4.22,4.71,-2.76,2.76,silver);
   box('piers',x-2.63,x+2.63,-2,.9,-2.84,2.84,iron);
  }
  for(const s of [-1,1]){
   const shift=(u,y,z)=>frame(u,y,z+s*(.54+(y-5.6)*.45));
   section(out,'steel',shift,x-1.27,x+1.27,5.6,13.29,-.51,.51,steel);
   if(d>0){
    section(out,'steel',shift,x-1.05,x+1.05,5.8,13.0,-.61,.61,silver);
    box('steel',x-1.5,x+1.5,12.72,13.39,3.9*s-.67,3.9*s+.67,iron);
   }
  }
  const z=sign*1.97;
  box('steel',-134.75,134.75,12.07,12.19,z-.067,z+.067,steel);
  if(d>0){
   box('steel',-134.75,134.75,10.23,10.83,z-.13,z+.13,iron);
   for(let i=0;i<=54;i++){let u=-134.6+i*269.2/54;box('steel',u-.054,u+.054,10.78,12.14,z-.052,z+.052,steel)}
  }
  if(d>1)for(let i=1;i<=7;i++)box('steel',-134.75,134.75,11+i*.13,11+i*.13+.023,z-.018,z+.018,silver);
  if(d===3)for(let i=0;i<162;i++)if(i%3){let u=-134.6+i*269.2/162;box('steel',u-.04,u+.04,10.8,12.14,z-.04,z+.04,steel)}
  const follow=(u,y,v)=>frame(u,y+cable(u),v);
  for(const [a,b,count] of [[-134.75,-72,4],[-72,72,10],[72,134.75,4]]){
   const n=count*[1,1,4,10][d];
   for(let i=0;i<n;i++){
    const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;
    if(d<2)section(out,'steel',follow,u,v,-.13,.13,3.9*sign-.37,3.9*sign+.37,steel,false);
    else for(const offset of [-.3,-.1,.1,.3])section(out,'steel',follow,u,v,-.075,.075,3.9*sign+offset-.078,3.9*sign+offset+.078,silver,false);
   }
  }
 }
 for(let x=d?-128:-112;x<=(d?128:112);x+=d?8:16){
  const slope=(u,y,z)=>frame(u,y+(z-1.75)*(cable(u)-10.47)/2.15,z);
  box('steel',x-.15,x+.15,10.25,10.68,-1.89,1.89,steel);
  for(const s of [-1,1]){
   const arm=(u,y,z)=>{let [a,b,c]=slope(u,y,s*z);return frame(u,b,z)};
   section(out,'steel',arm,x-.18,x+.18,10.22,10.63,2.92*s-1.23,2.92*s+1.23,steel);
   if(d>1)for(const t of [-1,1]){
    const u=x+t*.194,z=s*3.9,h=cable(x)
    box('steel',u-.058,u+.058,h-.28,h+.259,z-.496,z+.496,silver)
    if(d===3)for(let k of [-1,1])box('steel',u-.037,u+.037,h+.242,h+.327,z+k*.421-.036,z+k*.421+.036,iron)
   }
   if(d>0)box('steel',x-.25,x+.25,cable(x)-.25,cable(x)+.22,3.9*s-.48,3.9*s+.48,iron);
  }
 }
 if(d>1)for(let i=1;i<898;i+=d===3?1:3){const x=-134.75+i*.3;box('deck',x-.014,x+.014,10.96,11.012,-1.9,1.9,steel)}
}

export const skyline = outward((out)=>build(out,0),{maxTriangles:1000});
export const district = outward((out)=>build(out,1),{maxTriangles:4000});
export const street = outward((out)=>build(out,2),{maxTriangles:16000});
export const closeup = outward((out)=>build(out,3),{maxTriangles:64000});
export const buildMaster = closeup;
