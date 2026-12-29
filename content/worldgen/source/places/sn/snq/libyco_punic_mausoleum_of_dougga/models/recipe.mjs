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
  "id": "libyco_punic_mausoleum_of_dougga",
  "title": "Libyco-Punic Mausoleum of Dougga",
  "description": "Dougga’s three-storey stone mausoleum with corner columns, stepped courses and pyramidal crown.",
  "anchor": [
    9.22017767,
    36.42016525
  ],
  "heading": -4,
  "estimates": [
    "Offset from the story by -2 m east and 15 m south using the mapped reference. Local X heads -4 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/libyco-punic-mausoleum-of-dougga-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Libyco-Punic Mausoleum of Dougga article coordinate 9.2202,36.4203. mausoleum in Tunisia"
    },
    {
      "url": "https://en.wikipedia.org/?curid=47684417",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Libyco-Punic Mausoleum of Dougga."
    },
    {
      "url": "https://www.openstreetmap.org/way/96369459",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184468458291, ضريح البونيقية bounds -2, 15, -2, 15 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/96369459",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184468458291, building bounds -6, 11, 3, 19 m in local east and south offsets from story."
    }
  ],
  "footprint": [
    8,
    8
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('948977'),Q=C('ada08b');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
for(let i=0;i<3;i++){let w=7.6-i*1.14,y=i*5.39;b(0,y-.23,0,w,5.42,w,P,'stone');b(0,y+4.86,0,w+.68,.64,w+.68,Q);for(let s of sides)for(let u of sides){let x=s*(w*.5-.07),z=u*(w*.5-.07);l(x,z,[[y,.42],[y+4.92,.34]],A,'stone',d?13:6)}if(d)for(let s of sides){b(0,y+1.27,s*w*.5,1.72,2.41,.21,I);for(let j=0;j<5;j++)b(0,y+.32+j*1.08,s*w*.5,w,.066,.11,A)}}l(0,0,[[16.19,4.15],[21,.13]],P,'stone',4,Math.PI/4);if(d>1)for(let j=0;j<14;j++)for(let s of sides)b(s*(3.82-.039*j),j*.35,0,.085,.073,6.81,A)
  function exteriorDetails(){
    if(d)for(let j=0;j<3;j++)for(let s of sides){
 let w=7.6-j*1.14,y=5.39*j;
 if(s<0)b(0,y+4.58,0,w+.37,.28,w+.37,A,'stone');
 for(let v of sides)b(.98*v,1.11+y,w*.5*s,.22,2.83,.38,Q,'stone');
 b(0,3.79+y,w*.5*s,2.42,.29,.39,Q,'stone');
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
