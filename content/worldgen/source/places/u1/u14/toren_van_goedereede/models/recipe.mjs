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
  "id": "toren_van_goedereede",
  "title": "Toren van Goedereede",
  "description": "Brick church-light with stepped buttresses, tall belfry shutters and a flat parapet.",
  "anchor": [
    3.97575635,
    51.81841545
  ],
  "heading": -5,
  "estimates": [
    "Offset from the story by 0 m east and 0 m south using the mapped reference. Local X heads -5 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/toren-van-goedereede-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Toren van Goedereede article coordinate 3.97575635,51.818415450027246. 39.5 m brick church tower with a carillon. Buttresses follow projections around the mapped square core."
    },
    {
      "url": "https://en.wikipedia.org/?curid=39360467",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Toren van Goedereede."
    },
    {
      "url": "https://www.openstreetmap.org/way/270434143",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184642522975, building bounds -7, -7, 11, 7 m in local east and south offsets from story."
    }
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('865a45'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
b(0,-.5,0,10.85,39,10.54,B,'stone');b(7,0,0,4.3,16,9,P);for(let s of sides)for(let a of sides){b(s*5,0,a*5,2.4,23.8,2.6,B);b(s*5,23,a*5,1.73,12,1.8,B)}for(let i of [1,11,24,35,38.22])b(0,i,0,11.65,.69,11.65,A);b(0,38,0,10.78,1.5,10.56,B);b(0,39.46,0,9.92,.088,9.92,I);for(let s of sides)for(let k of sides){for(let y of [13,26]){b(k*1.81,y,s*5.3,1.65,7,.31,K);b(s*5.44,y,k*1.81,.34,7,1.65,K);if(d)for(let i=0;i<(d===1?5:d===2?11:21);i++){let u=y+i*6.9/[1,5,11,21][d];b(k*1.81,u,s*5.44,1.55,.11,.15,A);b(s*5.61,u,k*1.81,.15,.11,1.56,A)}}}b(0,0,5.32,3.16,5.8,.34,T)


 for(let s of sides)for(let k of sides){
  b(s*5.03,34.91,k*5.03,1.68,5.43,1.68,B)
  b(s*5.03,40.22,k*5.03,1.83,.39,1.83,A)
  if(d){
   const panel=(x,y,w,h,dep,c)=>{
    b(x,y,s*5.48,w,h,dep,c,'stone')
    b(s*5.62,y,x,dep,h,w,c,'stone')
   }
   for(let y of [13,26]){
    const n=d===1?5:d===2?11:23
    for(let i=0;i<n;i++){
     let h=1.76*Math.sqrt(1-Math.abs(2*(i+.5)/n-1))
     panel(k*1.81+(i+.5-n*.5)*1.63/n,y+6.98,1.616/n,h,.281,K)
    }
    for(let j of sides)panel(k*1.81+.93*j,y-.27,.202,7.41,.46,P)
    if(d>1){
     panel(k*1.81,y-.31,2.21,.31,.83,A)
     for(let j of sides)for(let i=0;i<n;i++){
      const t=(i+.5)/n
      panel(k*1.81+j*.94*(1-t*t),y+7+i*1.93/n,.173,1.94/n,.39,P)
     }
    }
   }
   for(let j of [11,23,35])b(5*s,j,5*k,2.47,.51,2.57,A)
  }
 }
 if(d>1)for(let j=0;j<14;j++){
  let a=Math.PI*j/14,c=a+Math.PI/14
  f(1.69*cos(a),5.74+2.08*sin(a),5.61,1.69*cos(c),5.74+2.08*sin(c),5.61,.43,.33,P,'stone')
  b(1.54*cos(a),5.71,5.48,.38,.1+2*sin(a),.164,K)
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
