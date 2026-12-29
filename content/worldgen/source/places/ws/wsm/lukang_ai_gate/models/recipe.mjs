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
  "id": "lukang_ai_gate",
  "title": "Lukang Ai Gate",
  "description": "Low stone gateway with an open passage, stepped roof coping and a pale inset inscription panel.",
  "anchor": [
    120.557,
    24.0745
  ],
  "heading": -7,
  "estimates": [
    "Offset from the story by 0 m east and 0 m south using the mapped reference. Local X heads -7 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/lukang-ai-gate-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Lukang Ai Gate article coordinate 120.557,24.0745. 3.3 m tall and 2.7 m wide. The lintel has a four-character inscription represented by abstract reliefs. Exact footprint unknown."
    },
    {
      "url": "https://en.wikipedia.org/?curid=45460883",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Lukang Ai Gate."
    },
    {
      "url": "https://www.openstreetmap.org/way/318334951",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184690423783, 不老泉 bounds 10, 2, 10, 2 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/311682195",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184683771027, 公園路二段3巷 bounds -64, 21, 34, 31 m in local east and south offsets from story."
    }
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('934d36'),S=C('797e7e'),I=C('4c403b'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('a35e44'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
for(let s of sides){b(1.084*s,-.13,0,.53,2.61,.77,A,'stone');b(1.05*s,-.13,0,.64,.52,.91,S,'stone');if(d)for(let i=0;i<7;i++)b(1.09*s,.42+i*.264,0,.547,.032,.78,P)}b(0,2.21,0,2.7,.96,.81,P,'stone');b(0,3.11,0,2.89,.19,.98,I);b(0,2.47,.42,1.48,.47,.09,W);if(d>1)for(let i=0;i<4;i++){b((i-1.5)*.32,2.56,.49,.19,.25,.034,I);if(d>2)b((i-1.5)*.32,2.62,.51,.13,.04,.026,P)}
  function exteriorDetails(){
    if(d>1)for(let s of sides)for(let j=0;j<17;j++)for(let i=0;i<2;i++)b(s*1.076+(i-.5)*.24,.41+j*.105,.406,.22,.098,.091,(i+j)%3?A:P,'stone');
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
