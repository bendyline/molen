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
  "id": "chaoyang_north_tower",
  "title": "Chaoyang North Tower",
  "description": "Thirteen close-set eaves on a square brick pagoda above a wide stepped Sumeru base.",
  "anchor": [
    120.45646094,
    41.57914491
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 6 m east and -28.5 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/chaoyang-north-tower-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Chaoyang North Tower article coordinate 120.45638889,41.57888889. 42.6 m square brick pagoda with 13 storeys and four decorated faces."
    },
    {
      "url": "https://en.wikipedia.org/?curid=73579361",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Chaoyang North Tower."
    },
    {
      "url": "https://www.openstreetmap.org/way/1033422167",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185405510999, building bounds -7, -42, 19, -15 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/1033422167",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185405510999, 朝阳北塔 bounds 6, -28, 6, -28 m in local east and south offsets from story."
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
for(let i=0;i<3;i++)b(0,1.47*i-.36,0,23-i*2,1.53,23-i*2,Q);b(0,3,0,16.41,12.3,16.41,P,'stone');for(let j=0;j<13;j++){let r=21-j*.84,y=14+j*1.96;b(0,y,0,r-3,2,r-3,P);l(0,0,[[y,r*.71],[y+.34,r*.72],[y+1.53,r*.57]],A,'roof',4,.785398);if(d)b(0,y+.36,0,r+.23,.17,r+.23,Q)}l(0,0,[[39,.82],[40.5,1],[42.6,.12]],Y);if(d>1)for(let s of sides)for(let i=-3;i<=3;i++){b(i*2.35,5,8.23*s,.57,8.71,.41,A);b(8.23*s,5,i*2.35,.41,8.71,.57,A)}
if(d){
 for(let s of sides){
  b(0,4.42,s*8.241,3.02,4.37,.298,K);
  for(let i=0;i<14;i++)f(1.51*cos(i*Math.PI/14),8.76+2.11*sin(i*Math.PI/14),8.51*s,1.51*cos((i+1)*Math.PI/14),8.76+2.11*sin((i+1)*Math.PI/14),8.51*s,.724,.49,Q,'stone')
  for(let j=0;j<13;j++){let r=21-j*.84,y=14+j*1.96;
   if(s>0)for(let k of [0,1])b(0,y+.19+k*.39,0,r+.37-k*.48,.176,r+.37-k*.48,C('524841'),'roof');
   if(d>1)for(let i=-6;i<=6;i++)b(i*r*.073,y-.267,r*.449*s,.315,.536,r*.123,A,'stone')
  }
 }
}

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
