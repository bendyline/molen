import {abox,lathe,rgb,quad4,tri,fan} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces={
 stone:{slot:'wall',graph:'stone_ashlar',roughness:.92,metallic:0},
 base:{slot:'foundation',graph:'concrete_plain',roughness:.92,metallic:0},
 steel:{slot:'trim',graph:'metal_painted',roughness:.57,metallic:.25},
 glass:{slot:'window',graph:'window_grid',roughness:.28,metallic:.21},
 roof:{slot:'roof',graph:'metal_painted',roughness:.66,metallic:.21},
 wall:{slot:'wall',graph:'concrete_plain',roughness:.91,metallic:0}
}
// Closed rectangular section with its long axis along the line from A to B.
function beam(out,slot,A,B,w,h,c){
 const [dx,dy,dz]=B.map((v,i)=>v-A[i]), length=Math.hypot(dx,dy,dz),t=Math.atan2(dz,dx);
 const a=[-Math.sin(t),0,Math.cos(t)],b=[dy*Math.cos(t)/length,-Math.hypot(dx,dz)/length,dy*Math.sin(t)/length];
 const loop=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>p.map((v,i)=>v+.5*(s*w*a[i]+t*h*b[i])));
 const L=loop(A),R=loop(B);
 for(let i=0;i<4;i++){const j=(i+1)%4;quad4(out,slot,L[i],L[j],R[j],R[i],c)}
 quad4(out,slot,...L.reverse(),c);quad4(out,slot,...R,c);
}

function roof(out,x,y,z,w,l,rise,c,inset=0,ridgeX=true){
 const a=(w+.57)/2,b=(l+.57)/2;
 const ring=(x1,z1,h)=>[[-x1,-z1],[-x1,z1],[x1,z1],[x1,-z1]].map(([u,v])=>[x+u,y+h,z+v]);
 const B=ring(a,b,0),A=ring(a,b,.17),T=ring(ridgeX?a-inset:.078,ridgeX?.078:b-inset,rise);
 for(let j=0;j<4;j++){
  const k=(j+1)%4;
  quad4(out,'roof',B[j],B[k],A[k],A[j],c);
  quad4(out,'roof',A[j],A[k],T[k],T[j],c);
 }
 quad4(out,'roof',...B.reverse(),c);quad4(out,'roof',...T,c);
}


export const site={
  "id": "belfry_of_kortrijk",
  "title": "Belfry of Kortrijk",
  "description": "Compact Flemish belfry with dark slate spire, turret pinnacles, clock and gold finial.",
  "anchor": [
    3.26560867,
    50.82756797
  ],
  "heading": 12,
  "estimates": [
    "Offset from the story by 1 m east and -2 m south using the mapped reference. Local X heads 12 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/belfry-of-kortrijk-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Belfry of Kortrijk article coordinate 3.2655944444444,50.82755. Market belfry with clock automata and a gilded crown. Slight lean and sculptural figures generalized."
    },
    {
      "url": "https://en.wikipedia.org/?curid=36058497",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Belfry of Kortrijk."
    },
    {
      "url": "https://www.openstreetmap.org/way/114133990",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184486222822, building bounds -3, -6, 5, 2 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/node/11218260928",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17603404305344, Het belfort van Kortrijk - Le beffroi de Courtrai - The Kortrijk belfry - Der Belfried von Kortrijk bounds -1, -5, -1, -5 m in local east and south offsets from story."
    }
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
b(0,-.4,0,6.6,16.6,6.72,C('9a5845'),'stone');for(let y of [1,9,15.8])b(0,y,0,7.08,.48,7.12,A);l(0,0,[[16.17,4.92],[19.1,2.98],[20.46,2.07],[22,2.23],[27.22,.21]],K,'roof',8);l(0,0,[[27,.24],[28.23,.12],[28.54,.43],[28.89,.17]],Y,'steel');for(let s of sides){for(let u of sides){let x=s*2.86,z=u*2.9;l(x,z,[[15.91,.61],[18.51,.59],[20.94,.11]],I,'roof',6);b(1.48*s,10.37,3.36*u,1.09,3.91,.24,K);b(3.34*s,10.37,1.48*u,.22,3.91,1.09,K)}b(0,6.1,3.38*s,2.66,2.76,.3,K);for(let i=0;i<(d?12:4);i++){let t=tau*i/(d?12:4);b(1.08*cos(t),7.42+1.08*sin(t),3.57*s,.122,.18,.094,Y)}if(d){for(let u of sides)f(0,7.51,3.65*s,u*.7,8,3.65*s,.09,.1,Y);if(d>1)for(let i=0;i<(d===2?4:13);i++)for(let q of sides)b(q*1.48,10.61+i*3.44/(d===2?4:13),3.46*s,.96,.13,.15,S)}}b(0,.01,3.4,2.3,4,.36,T)
if(d)for(let s of sides){
for(let u of sides){
 b(s*3.21,1.46,3.26*u,.42,14.32,.42,C('92523d'),'stone');
 if(d>1)for(let i=0;i<29;i++)b(s*3.21,1.53+i*.492,3.27*u,.49,.094,.51,P,'stone')
}
for(let j=0;j<3;j++)b(0,8.81+.127*j,3.47*s,6.64,.07,.34,Q)
}
if(d>1)for(let side of sides)for(let k=0;k<2;k++){
 const n=d===3?14:6,m=d===3?47:19;
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
 let u=6.35*((i+.5)/n-.5),z=side*(k?3.305:3.367);
 b(k?z:u,1.52+14.12*j/m,k?u:z,k?.064:6.26/n,13.59/m,k?6.26/n:.064,C(['a56048','98583f','a86549'][(i*5+j*23)%3]),'wall');
 }
}

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
