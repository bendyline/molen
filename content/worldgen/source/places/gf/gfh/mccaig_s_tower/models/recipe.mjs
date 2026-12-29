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
  "id": "mccaig_s_tower",
  "title": "McCaig's Tower",
  "description": "Open two-tiered granite ring with 44 lower and 50 upper arch openings and an empty court.",
  "anchor": [
    -5.4691188,
    56.41561915
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 5 m east and 9 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/mccaig-s-tower-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "McCaig's Tower article coordinate -5.4692,56.4157. Ninety-four arches in tiers of 44 and 50. Mapped outer diameter around 58 m used in place of the article’s rounded 200 m perimeter."
    },
    {
      "url": "https://en.wikipedia.org/?curid=3529641",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for McCaig's Tower."
    },
    {
      "url": "https://www.openstreetmap.org/relation/14044981",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 52776572178229, building bounds -24, -20, 34, 38 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/node/3475029897",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17595661074313, Battery Hill bounds 5, 2, 5, 2 m in local east and south offsets from story."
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
const N=d?[44,50]:[32];for(let j=0;j<N.length;j++){const n=N[j],y=j*4,h=d?4:8;for(let i=0;i<n;i++){const P0=(k,v)=>[29*cos(k*tau/n),y+v,29*sin(k*tau/n)];beam(out,'stone',P0(i,-.28),P0(i,h),d?1.67:2.51,1.36,A);beam(out,'stone',P0(i,h-.38),P0(i+1,h-.38),1.31,.88,A);if(d===1&&i%3===0)for(let s of [0,1])beam(out,'stone',P0(i+s,2.16),P0(i+.5,3.72),1.36,1.01,A);if(d>2)beam(out,'stone',P0(i,h-.03),P0(i+1,h-.03),1.55,.22,P)}}if(!d)for(let i=0;i<18;i++){let t=tau*i/18,u=t+tau/18;f(29*cos(t),3.78,29*sin(t),29*cos(u),3.78,29*sin(u),1.39,1.16,A)}
if(d>1)for(let j=0;j<2;j++){
 const n=N[j],m=d===3?18:6;
 for(let i=0;i<n;i++){
  const at=k=>{let a=k*Math.PI/m,t=(i+.5+.35*cos(a))*tau/n;return [29*cos(t),4*j+2.06+1.39*sin(a),29*sin(t)]}
  for(let k=0;k<m;k++)beam(out,'stone',at(k),at(k+1),1.641,.47,k%3?C('93897b'):C('837b70'));
  if(d===3)for(let k=0;k<8;k++)b(29*cos(i*tau/n),4*j+k*.282,29*sin(i*tau/n),1.55,.068,1.56,A,'stone')
 }
}

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
