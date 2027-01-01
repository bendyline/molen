import { quad4, tri, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site={id:'sagano_bamboo_forest',title:'Sagano Bamboo Forest',anchor:[135.67146,35.016816],heading:0,
description:'Arashiyama bamboo path framed by two dense stands of tilted moso stems, with banded nodes, layered green crowns and woven fencing.',
estimates:['Use a 28 m bend on the mapped Bamboo Path within the grove instead of the offset article pin. The terrain and walking surface remain exposed through a roughly 4 m opening. Stems and fence feet extend below grade.','Grove density, layers of foliage, culm diameter, pitch, path width and ochre brush fences are artist estimates. Heights range from 14 to 23 m.'],
sources:[{"url":"https://qualla.com/bamboo-forest-kyoto-japan/","license":"Factual measurements and subject descriptions only, from the local Qualla story overlay. No images or prose reproduced.","facts":"Moso bamboo grove, tall stems and path. Qualla verification notes support mature culms exceeding 20 m.","date":"2026-12-27"},{"url":"https://en.wikipedia.org/?curid=48666625","license":"Creative Commons Attribution-ShareAlike. Citation from Qualla, facts only.","facts":"Source identified by the Qualla overlay for this landmark. No media used.","date":"2026-12-27"},{"url":"https://www.openstreetmap.org/way/1150077273","license":"OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright","facts":"Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/28733/12977. Element revision not encoded in vector tiles. Track named 竹林の道 through [135.67134887,35.01682611], [135.67146689,35.01681073] and [135.67159832,35.01682611]. The 嵐山竹林 point is [135.67114770,35.01674263].","date":"2026-12-27"}]};
export const surfaces={
 stem:{slot:'wall',graph:'bamboo',roughness:.68,metallic:0},
 leaf:{slot:'roof',graph:'bamboo',roughness:.91,metallic:0},
 fence:{slot:'foundation',graph:'thatch',roughness:.9,metallic:0},
 rail:{slot:'trim',graph:'wood_plain',roughness:.8,metallic:0}
};
// A strip following a local X axis, with counterclockwise outer faces.
function section(out,slot,p,a,b,lo,hi,z0,z1,c,ends=true) {
const v=(x,y,z)=>p(x,y,z),A=v(a,lo,z1),B=v(b,lo,z1),C=v(b,hi,z1),D=v(a,hi,z1),E=v(a,lo,z0),F=v(b,lo,z0),G=v(b,hi,z0),H=v(a,hi,z0);
for(const q of [[A,B,C,D],[F,E,H,G],[D,C,G,H],[E,F,B,A],...(ends?[[E,A,D,H],[B,F,G,C]]:[])])quad4(out,slot,...q,c);
}

const path=x=>.51-.0105*(x-1)**2;
function sample(i){
 const t=Math.sin(13.7*i+4.91)*43121;
 return t-Math.floor(t);
}
export function build(out,d){
 const fresh=['637734','84973f','607937','4c6b37','85983c'].map(c=>rgb(c));
 const leaves=['385932','527539','6d8e3f','466c34','739642'].map(c=>rgb(c));
 // Merge neighboring culms and crown layers into wider clusters at distance.
 // Keep every stem position at street scale and unfold the leaves at close range.
 const n=[3,3,4,6][d],N=[36,69,95,95][d],frame=(x,y,z)=>[x,y,z+path(x)];
 const cane=rgb('92784d'),brown=rgb('59432d');
 for(const sign of [-1,1]){
  const z=sign*2.08;
  for(let i=0;i<7;i++){
   const x=i*4-14;
   section(out,'fence',frame,x,x+4,-.64,1.25,z-.117,z+.117,brown,false);
   if(d>0){
    for(const h of [.53,1.18])section(out,'rail',frame,x,x+4,h,h+.093,z-.16,z+.16,cane,false);
    for(const u of [x,x+2])section(out,'rail',frame,u-.07,u+.07,-.63,1.37,z-.19,z+.19,brown);
   }
   if(d>1)for(let j=0;j<20;j++){
    const u=x+j*.2;
    section(out,'fence',frame,u,u+.06,-.23,1.21+.22*sample(j+13*i),z-.137,z+.137,cane);
   }
  }
  for(let i=0;i<N;i++){
   const seed=sign*(i+1),S=j=>sample(seed*17+j),x=-13.6+27.2*((.618034*i+.18)%1),z0=path(x)+sign*(2.4+5.3*S(0));
   const h=14+9*S(1),r=(.082+.06*S(2))*[2.15,1.55,1.13,1][d],dx=(S(3)-.5)*2.4,dz=(S(4)-.67)*sign*3.2;
   const p=(y,a=0,b=0)=>[x+dx*y/h+a,y,z0+dz*y/h+b];
   const node=(y,t,rad)=>p(y,rad*Math.cos(t*2*Math.PI/n),rad*Math.sin(t*2*Math.PI/n));
   const stem=(lo,hi,w,u,c)=>{for(let k=0;k<n;k++)quad4(out,'stem',node(lo,k+1,w),node(lo,k,w),node(hi,k,u),node(hi,k+1,u),c)};
   stem(-1,h,r,.46*r,fresh[i%5].map(k=>k*(.58+.26*S(0))));
   if(d>1&&Math.abs(z0-path(x))<5.1){
    for(let y=.25;y<h*.69;y+=d===3?.61:3.4){
     const q=r*(1-.54*y/h)+.015;
     stem(y,y+.062,q,q-.006,leaves[(i+4)%5]);
    }
   }
   const clusters=[1,3,4,6][d];
   for(let j=0;j<clusters;j++){
    const a=j*2.4+S(5)*6,y=h*(1-[.085,.115,.096,.067][d]*j)-(d===0?2.1:0),w=(1.49+.89*S(6+j))*[2.1,1.87,1.48,1][d];
    const center=p(y,Math.cos(a)*j*.23,Math.sin(a)*j*.23-sign*.57);
    const edge=k=>{const t=a+2*Math.PI*k/n;return [center[0]+w*Math.cos(t),y+.31*Math.sin(3.1*(k%n)),center[2]+w*Math.sin(t)]};
    for(let k=0;k<n;k++){
     const A=edge(k),B=edge((k+1)%n);
     tri(out,'leaf',B,A,[center[0],y+[3.7,1.67,1.3,1.16][d],center[2]],leaves[(i+j+k)%5]);
     tri(out,'leaf',A,B,p(y-[5.6,2.1,1.69,1.03][d]),leaves[(i+j)%4]);
    }
    if(d===3)for(let k=0;k<4;k++){
     const t=a+k*1.57,leaf=(v,q)=>[center[0]+w*v*Math.cos(t)-q*Math.sin(t),y+.2-v*v*.38,center[2]+w*v*Math.sin(t)+q*Math.cos(t)];
     const A=leaf(.45,0),B=leaf(1,.17),C=leaf(1.62,0),D=leaf(1,-.17);
     quad4(out,'leaf',A,B,C,D,fresh[(j+i)%5]);
     quad4(out,'leaf',D,C,B,A,leaves[i%5]);
    }
   }
  }
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
