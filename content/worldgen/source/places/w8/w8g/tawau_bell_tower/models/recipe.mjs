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
  "id": "tawau_bell_tower",
  "title": "Tawau Bell Tower",
  "description": "Compact open bell pavilion with four posts, a crossbar and an empty center below the pitched canopy.",
  "anchor": [
    117.88165012,
    4.24504492
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 29 m east and -5 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/tawau-bell-tower-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Tawau Bell Tower article coordinate 117.88138889,4.245. Bell missing. Mapped monument POI 29 m east of the public story position."
    },
    {
      "url": "https://en.wikipedia.org/?curid=53935957",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Tawau Bell Tower."
    },
    {
      "url": "https://www.openstreetmap.org/node/11846341412",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17604032385828, Tawau Bell Tower bounds 29, -5, 29, -5 m in local east and south offsets from story."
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
for(let j=0;j<3;j++)b(0,j*.23-.23,0,3.9-.51*j,.31,3.9-.51*j,P);for(let s of sides)for(let u of sides)b(1.17*s,.31,1.17*u,.39,4.34,.39,I);b(0,4.23,0,3.36,.49,3.36,P);roof(out,0,4.64,0,3.88,3.88,2.81,K,1.9);b(0,3.91,0,3,.34,.35,T);if(d)for(let s of sides)for(let u of sides){f(s*1.17,3.13,u*1.17,0,4.38,u*1.17,.22,.18,W);if(d>1)b(s*1.17,.44,u*1.17,.55,.73,.55,P);if(d>2)b(s*1.17,3.71,u*1.17,.48,.22,.48,Q)}
l(0,0,[[2.49,.51],[2.67,.43],[3.48,.318],[3.57,.184],[4.12,.104]],C('7f6943'),'steel');
if(d)for(let s of sides)for(let k of sides){
 f(k*1.93,4.61,s*1.93,k*.069,7.44,s*.069,.164,.172,A);
 for(let j=0;j<11;j++)b(k*1.17,.51+j*.321,s*1.17,.417,.064,.417,T);
}

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
