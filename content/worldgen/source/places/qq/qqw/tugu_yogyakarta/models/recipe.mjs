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
  "id": "tugu_yogyakarta",
  "title": "The Monument Between Mountain and Sea",
  "description": "Yogyakarta’s square white Tugu with four projecting steps, gold detailing and spiked finial.",
  "anchor": [
    110.3670763,
    -7.78291164
  ],
  "heading": 4,
  "estimates": [
    "Offset from the story by -1 m east and -1 m south using the mapped reference. Local X heads 4 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/tugu-yogyakarta-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "The Monument Between Mountain and Sea article coordinate 110.3670853697517,-7.782920627825076. Current 15 m square replacement on the historic Merapi axis. Mapped as Tugu Pal Putih."
    },
    {
      "url": "https://en.wikipedia.org/?curid=61588237",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for The Monument Between Mountain and Sea."
    },
    {
      "url": "https://www.openstreetmap.org/node/5380216213",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17597566260629, Tugu Pal Putih Yogyakarta bounds -1, -1, -1, -1 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/557935922",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184930024754, park bounds -9, -8, 5, 6 m in local east and south offsets from story."
    }
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('ebece6'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
for(let j=0;j<4;j++)b(0,j*.26-.12,0,5.71-j*.86,.37,5.71-j*.86,A);b(0,1,0,2.55,3.72,2.55,W);for(let i=0;i<3;i++)b(0,4.59+i*.32,0,3.21-i*.4,.36,3.21-i*.4,i===1?Y:W);l(0,0,[[5.31,1.28],[11.62,.81],[12.1,1.07],[12.63,.71]],W,'wall',4,.785398);l(0,0,[[12.52,.61],[13.43,.63],[14,.43],[15,.13]],Y,'steel',d?18:7);for(let s of sides){b(0,2.03,1.28*s,1.23,1.91,.21,I);b(s*1.28,2.03,0,.21,1.91,1.23,I);if(d)for(let a of sides){b(s*1.16,1.1,a*1.16,.33,3.31,.33,Y);if(d>1)f(.83*s,5.58,.83*a,.57*s,11.71,.57*a,.061,.062,Y);if(d===3)b(a*.56,1.92,1.44*s,.07,2.11,.09,Y)}}
  function exteriorDetails(){
    if(d)for(let j=0;j<3;j++)l(0,0,[[11.39+j*.18,.94+j*.11],[11.53+j*.18,.95+j*.11]],W,'wall',4,.785398);
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
