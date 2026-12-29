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
  "id": "san_carlos_de_borromeo_fortress",
  "title": "San Carlos de Borromeo Fortress",
  "description": "Pampatar colonial star fort with four projecting bastions, inner parade, arcade and central gate.",
  "anchor": [
    -63.79849415,
    10.99753097
  ],
  "heading": -17,
  "estimates": [
    "Offset from the story by -1 m east and -2 m south using the mapped reference. Local X heads -17 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/san-carlos-de-borromeo-fortress-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "San Carlos de Borromeo Fortress article coordinate -63.798485,10.997513. national historical monument of Venezuela in Pampatar"
    },
    {
      "url": "https://en.wikipedia.org/?curid=39446055",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for San Carlos de Borromeo Fortress."
    },
    {
      "url": "https://www.openstreetmap.org/relation/2732695",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 52776560865943, building bounds -32, -33, 29, 30 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/relation/2732695",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 52776560865943, Castillo San Carlos de Borromeo bounds 12, -2, 12, -2 m in local east and south offsets from story."
    }
  ],
  "footprint": [
    63,
    63
  ]
};
const form={};
export function build(out,d){
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('b47b5f'),Q=C('9a624b');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
b(0,-.91,0,44,1.24,44,P);for(let s of sides){b(s*19,0,0,4.6,5.48,40,Q);b(0,0,s*19,40,5.28,4.6,Q);for(let u of sides){l(20*s,20*u,[[-.47,11.49],[5.59,9.47]],Q,'stone',5,Math.atan2(u,s));l(20*s,20*u,[[5.53,9.57],[6.08,9.54]],P,'stone',5,Math.atan2(u,s));if(d)for(let j=0;j<5;j++)b(20*s+7.85*cos(j*tau/5),6.05,20*u+7.85*sin(j*tau/5),1.85,.76,1.63,A)}}b(0,0,21.27,4,4.53,.56,I);b(0,.14,-12,26,4.21,8,Q);roof(out,0,4.33,-12,26,8,2.01,B,3);if(d)for(let j=-4;j<=4;j++)b(j*2.73,0,-7.99,1.47,3.4,.41,K);if(d>1)for(let s of sides)for(let j=0;j<18;j++)b(j*1.63-14,5.26,s*20,1.32,.62,1.26,P)
  function exteriorDetails(){
    if(room(24)){
 b(-17.73,4.62,-18.1,3.1,5.89,3.19,Q,'stone');
 b(-17.73,10.25,-18.1,3.44,.41,3.54,P,'stone');
 if(d)for(let s of sides)for(let v of sides)b(-17.73+s*1.27,10.64,-18.1+v*1.32,.64,.92,.61,P,'stone');
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
