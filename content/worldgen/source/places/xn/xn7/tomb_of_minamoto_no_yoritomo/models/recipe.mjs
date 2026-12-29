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
  "id": "tomb_of_minamoto_no_yoritomo",
  "title": "Tomb of Minamoto no Yoritomo",
  "description": "Five-ringed stone stupa with a square base, orb, pitched cap, crescent and jewel enclosed by a tamagaki fence.",
  "anchor": [
    139.56113859,
    35.32616832
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 3 m east and 6 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/tomb-of-minamoto-no-yoritomo-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Tomb of Minamoto no Yoritomo article coordinate 139.56110555555557,35.32622222222223. Tomb of Minamoto no Yoritomo"
    },
    {
      "url": "https://en.wikipedia.org/?curid=24580277",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Tomb of Minamoto no Yoritomo."
    },
    {
      "url": "https://www.openstreetmap.org/node/1768353800",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 17593954398216, 源頼朝の墓 bounds 3, 6, 3, 6 m in local east and south offsets from story."
    }
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('948e83'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
b(0,-.1,0,1.68,.37,1.68,I);b(0,.25,0,.84,.44,.84,A);l(0,0,[[.65,.17],[.78,.34],[.96,.37],[1.16,.26],[1.23,.14]],A);l(0,0,[[1.19,.69],[1.29,.71],[1.55,.31]],I,'stone',4,Math.PI/4);l(0,0,[[1.48,.19],[1.78,.26],[1.81,.12],[1.94,.14],[2.13,.01]],A);for(let s of sides){if(s<0)b(0,.54,2*s,4,.15,.2,P);else for(let v of sides)b(1.41*v,.54,2,1.23,.15,.2,P);b(2*s,.54,0,.2,.15,4,P);for(let i=-3;i<=3;i++){if(s<0||Math.abs(i)>1)b(i*.62,0,2*s,.21,.84,.21,A);b(2*s,0,i*.62,.21,.84,.21,A);if(d&&(s<0||Math.abs(i)>1))b(i*.62,.83,2*s,.13,.08,.12,Q)}}for(let i=0;i<18;i++)b(0,-.12,2.4+i*.15,1.54,.13,.14,A)
  function exteriorDetails(){
    for(let s of sides){
 b(.93*s,.01,2,.31,1.07,.31,A,'stone');
 b(.93*s,1.05,2,.39,.13,.39,P,'stone');
 if(d)for(let i=0;i<5;i++)b(s*(1.17+i*.18),.14,2,.071,.65,.092,S,'stone');
 b(1.51*s,.17,2,1.13,.119,.18,S);
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
