import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site={id:'nine_arch_bridge',title:'Nine Arch Bridge',anchor:[81.060835,6.876744],heading:0,
deck:[[-43.734,23.143,-39.703],[-38.268,23.286,-31.334],[-31.978,23.429,-23.565],[-24.929,23.571,-16.478],[-17.195,23.714,-10.145],[-8.857,23.857,-4.634],[0,24,0],[9.283,24.143,3.707],[18.895,24.286,6.45],[28.736,24.429,8.199],[38.705,24.571,8.937],[48.696,24.714,8.655],[58.607,24.857,7.357]],width:4.8,bridgeFeatureIds:[345071599,35184717160431],
description:'Curved single-track Demodara viaduct with nine open masonry vaults, battered piers, moulded imposts and refuge bays.',
estimates:['The 121 m mapped bridge line includes approaches. Fit a circular arc of radius 98 m through the mapped bend, tangent 25° south of east at its midpoint. Center nine 10.1 m bays on it and continue the track over filled abutments at the ends.','Generic semicircular intrados with 4.02 m radius, piers taper by 0.45 m, a 4.8 m deck and 1.68 m track gauge. Grade is estimated at 1 in 70 uphill to the east. Colors are generic sunlit sand cement with dark weathering.','Datum is the low valley floor with 24 m to rail level. Pier and abutment toes extend below datum for terrain embed. Verify actual crossing grade at both track connections.'],
sources:[{"url":"https://qualla.com/nine-arch-bridge/","license":"Factual measurements and subject descriptions only, from the local Qualla story overlay. No images or prose reproduced.","facts":"Nine masonry arches, 91 m crossing, 24 m height and a sharp rail curve.","date":"2026-12-27"},{"url":"https://en.wikipedia.org/?curid=46995800","license":"Creative Commons Attribution-ShareAlike. Citation from Qualla, facts only.","facts":"Source identified by the Qualla overlay for this landmark. No media used.","date":"2026-12-27"},{"url":"https://www.openstreetmap.org/way/345071599","license":"OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright","facts":"Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/23762/15756. Element revision not encoded in vector tiles. Roads feature 35184717160431, named Demodara Nine Arch Bridge. Centerline from [81.0604414,6.8771096] through [81.0607955,6.8767635] to [81.0613748,6.8766969].","date":"2026-12-27"}]};
export const surfaces={stone:{slot:'wall',graph:'stone_ashlar',roughness:.96,metallic:0},trim:{slot:'trim',graph:'concrete_plain',roughness:.91,metallic:0},track:{slot:'trim',graph:'metal_painted',roughness:.72,metallic:.22},base:{slot:'foundation',graph:'gravel',roughness:1,metallic:0}};
// A strip following a local X axis, with counterclockwise outer faces.
function section(out,slot,p,a,b,lo,hi,z0,z1,c,ends=true) {
const v=(x,y,z)=>p(x,y,z),A=v(a,lo,z1),B=v(b,lo,z1),C=v(b,hi,z1),D=v(a,hi,z1),E=v(a,lo,z0),F=v(b,lo,z0),G=v(b,hi,z0),H=v(a,hi,z0);
for(const q of [[A,B,C,D],[F,E,H,G],[D,C,G,H],[E,F,B,A],...(ends?[[E,A,D,H],[B,F,G,C]]:[])])quad4(out,slot,...q,c);
}

export function build(out,d){
const face=rgb('b38a55'),light=rgb('e2ba79'),dark=rgb('6d533c'),liner=rgb('76583b'),steel=rgb('615448'),bed=rgb('74695f');
const N=[5,10,24,48][d],p=(x,y,z)=>{const h=.431-x/98;return [98*Math.sin(.431)-(98+z)*Math.sin(h),y+x/70,(98+z)*Math.cos(h)-98*Math.cos(.431)]};
const box=(...args)=>section(out,args[0],p,...args.slice(1));
for(let j=0;j<9;j++){
const x=(j-4)*10.1, R=4.02;
const arch=(i,r,z)=>{const a=i*Math.PI/N;return p(x-r*Math.cos(a),17.8+r*Math.sin(a),z)};
for(let i=0;i<N;i++){
 const u=x-R*Math.cos(i*Math.PI/N),v=x-R*Math.cos((i+1)*Math.PI/N);
 for(const side of [-1,1]){
 const z=side*2.24,A=arch(i,R,z),B=arch(i+1,R,z),C=p(v,23.35,z),D=p(u,23.35,z);
 quad4(out,'stone',...(side>0?[A,B,C,D]:[B,A,D,C]),face);
 if(d>0){
 const w=side*(2.31+(i===Math.floor(N/2)?.065:0));
 const a=arch(i,R,w),b=arch(i+1,R,w),c=arch(i+1,R+.53,w),e=arch(i,R+.53,w);
 quad4(out,'trim',...(side>0?[a,b,c,e]:[b,a,e,c]),i%2?light:rgb('c5b095'));
 quad4(out,'trim',...(side>0?[A,B,b,a]:[B,A,a,b]),dark);
 }
 }
 quad4(out,'stone',arch(i,R,-2.24),arch(i+1,R,-2.24),arch(i+1,R,2.24),arch(i,R,2.24),liner);
 quad4(out,'stone',p(u,23.35,2.24),p(v,23.35,2.24),p(v,23.35,-2.24),p(u,23.35,-2.24),face);
}
}
for(let j=0;j<=9;j++){
 const x=(j-4.5)*10.1,lo=-1.6;
 const ring=(r,y,w)=>[p(x-r,y,w),p(x+r,y,w),p(x+r,y,-w),p(x-r,y,-w)];
 const B=ring(1.47,lo,2.78),T=ring(1.03,17.8,2.24);
 for(let k=0;k<4;k++)quad4(out,'stone',B[k],B[(k+1)%4],T[(k+1)%4],T[k],j%2?face:rgb('9f7d52'));
 box('stone',x-1.03,x+1.03,17.8,23.35,-2.24,2.24,face);
 if(d>0){
 box('trim',x-1.29,x+1.29,17.36,17.81,-2.55,2.55,light);
 box('stone',x-1.72,x+1.72,lo-.4,1.32,-3,3,dark);
 if(j%2)for(const s of [-1,1])box('trim',x-1.15,x+1.15,22.68,23.61,s*2.79-.67,s*2.79+.67,face);
 }
 if(d>1)for(let h=2;h<=16;h+=d===3?.5:1){const r=1.47-.44*(h-lo)/(17.8-lo),w=2.78-.54*(h-lo)/(17.8-lo);box('trim',x-r-.04,x+r+.04,h,h+.037,-w-.055,w+.055,dark)}
}
for(const s of [-1,1])box('stone',s*53.24-6.76,s*53.24+6.76,-1.8,23.34,-2.24,2.24,face);
const n=[12,24,48,96][d];
for(let i=0;i<n;i++){
 const a=120*i/n-60,b=a+120/n;
 box('trim',a,b,23.32,23.67,-2.5,2.5,light,false);
 box('base',a,b,23.64,23.83,-2.05,2.05,bed,false);
 for(const s of [-1,1]){
 box('stone',a,b,23.57,24.57,s*2.15-.16,s*2.15+.16,face,false);
 if(d>0)box('track',a,b,23.83,24.04,s*.84-.073,s*.84+.073,steel,false);
 if(d>1)box('trim',a,b,24.56,24.71,s*2.15-.21,s*2.15+.21,light,false);
 }
}
if(d===3)for(let x=-59.6;x<60;x+=.76)for(let s of [-1,1]){
 box('track',x-.157,x+.157,23.903,23.945,s*.84-.173,s*.84+.173,rgb('4f4135'))
 for(let t of [-1,1])box('track',x-.049,x+.049,23.933,23.991,s*.84+t*.128-.03,s*.84+t*.128+.03,dark)
}
if(d>1)for(let x=-59.6;x<60;x+=.76)box('track',x-.12,x+.12,23.79,23.91,-1.31,1.31,steel);
}

export const skyline = outward((out)=>build(out,0),{maxTriangles:1000});
export const district = outward((out)=>build(out,1),{maxTriangles:4000});
export const street = outward((out)=>build(out,2),{maxTriangles:16000});
export const closeup = outward((out)=>build(out,3),{maxTriangles:64000});
export const buildMaster = closeup;
