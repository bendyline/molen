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
  "id": "paigah_tombs",
  "title": "Paigah Tombs",
  "description": "A pavilion of the Paigah necropolis with perforated stone screens, fine arches, roof finials and onion domes.",
  "anchor": [
    78.50412159,
    17.34383927
  ],
  "heading": 3,
  "estimates": [
    "Offset from the story by -1 m east and 16 m south using the mapped reference. Local X heads 3 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/paigah-tombs-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Paigah Tombs article coordinate 78.504131,17.343983. building in Hyderabad"
    },
    {
      "url": "https://en.wikipedia.org/?curid=13793592",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Paigah Tombs."
    },
    {
      "url": "https://www.openstreetmap.org/way/357617887",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184729706719, building bounds -12, 10, 10, 22 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/971970307",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35185344059139, مقبرے پاگاہ bounds -27, -1, -27, -1 m in local east and south offsets from story."
    }
  ],
  "footprint": [
    22,
    12
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('d7bd9e'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
b(0,-.68,0,22,.97,12,A);b(0,0,0,19.8,5.29,9.89,G);b(0,5.04,0,22,.55,12,W);for(let s of sides)for(let i=-3;i<=3;i++){let x=i*3.18;b(x,.21,5.46*s,.48,4.95,.57,P);if(d&&i<3){for(let j=0;j<7;j++){let a=j*Math.PI/7,c=a+Math.PI/7;f(x+1.59+1.55*cos(a),3.56+1.35*sin(a),5.37*s,x+1.59+1.55*cos(c),3.56+1.35*sin(c),5.37*s,.61,.29,W,'stone')}if(d>1)for(let j=0;j<10;j++)for(let u of sides)f(x+.37+j*.22,1.85-u,x+.01-x+5.22*s,x+.99+j*.22,1.85+u,5.22*s,.085,.09,P,'stone')}}for(let j=-1;j<=1;j++){let x=7*j;l(x,0,[[5.52,2.53],[6.18,2.62],[7.57,2.91],[8.87,2.14],[10.26,.47],[11.14,.15]],W,'roof')}if(d)for(let j=0;j<19;j++)for(let s of sides)b(j*1.12-10.11,5.52,5.51*s,.28,.79,.26,P)
  function exteriorDetails(){
    if(d)for(let s of sides){
 b(0,4.88,s*5.71,21.6,.22,.44,W,'stone');
 for(let i=-3;i<=3;i++)l(i*3.18,s*5.46,[[5.43,.15],[6.89,.128],[7.11,.22],[7.44,.095]],P,'stone',8);
 if(d>1)for(let j=-9;j<=9;j++)b(j*1.071,4.39,5.89*s,.24,.61,.31,W,'stone');
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
