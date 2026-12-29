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
  "id": "ed_galloway_s_totem_pole_park",
  "title": "Ed Galloway's Totem Pole Park",
  "description": "Colorful tapering concrete pole on a turtle-like base, with original abstract bands and raised medallions.",
  "anchor": [
    -95.44845797,
    36.43729386
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by -36 m east and -8 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/ed-galloway-s-totem-pole-park-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Ed Galloway's Totem Pole Park article coordinate -95.448056,36.437222. in Rogers County, Oklahoma"
    },
    {
      "url": "https://en.wikipedia.org/?curid=1699043",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Ed Galloway's Totem Pole Park."
    },
    {
      "url": "https://www.openstreetmap.org/way/999077779",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35185371166611, Ed Galloways Totem Pole Park bounds -36, -8, -36, -8 m in local east and south offsets from story."
    }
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
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
l(0,0,[[-.5,6.3,5.4],[1.23,5.52,4.7],[2.3,3.88,3.3]],U);l(0,5,[[0,1.67],[1.49,1.56],[2.07,.71]],U);const cols=[C('a29473'),C('8d3b32'),W,C('caae84'),C('9e2927')];for(let j=0;j<9;j++){let r=4.56-j*.37,y=j*2.8+1.39;l(0,0,[[y,r],[y+2.8,r-.37]],cols[j%5],'stone',d?20:8);if(d)for(let i=0;i<6;i++){let a=tau*i/6;l((r-.14)*cos(a),(r-.14)*sin(a),[[y+.43,.44],[y+1.39,.75],[y+2.33,.19]],cols[(j+i+1)%5],'stone',d>1?9:5)}}l(0,0,[[26.5,1.14],[27.11,.46],[27.44,.18],[29.82,.063]],W);if(d>1)for(let i=0;i<8;i++)b(3*cos(i*tau/8),9,3*sin(i*tau/8),.51,.58,.52,K)
  function exteriorDetails(){
    if(d>1)for(let j=0;j<9;j++)for(let i=0;i<6;i++)if(room(48)){
 let a=tau*i/6,r=5.03-j*.37;
 for(let s of sides)l(r*cos(a)+s*.184*sin(a),r*sin(a)-s*.184*cos(a),[[j*2.8+2.75,.131],[j*2.8+2.96,.108]],s<0?Y:W,'stone',7);
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
