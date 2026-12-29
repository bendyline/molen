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
  "id": "karl_marx_monument_chemnitz",
  "title": "Karl Marx Monument, Chemnitz",
  "description": "Faceted bronze portrait with a high forehead, swept hair, divided moustache and a layered beard on a stepped granite pedestal.",
  "anchor": [
    12.9233569,
    50.83572814
  ],
  "heading": 30,
  "estimates": [
    "Offset from the story by 4 m east and 8 m south using the mapped reference. Local X heads 30 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/karl-marx-monument-chemnitz-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Karl Marx Monument, Chemnitz article coordinate 12.9233,50.8358. The head measures 7.1 m and the monument exceeds 13 m with granite plinths. Use the mapped Karl Marx point closer to the street, with the adjacent area label behind it, facing southwest."
    },
    {
      "url": "https://en.wikipedia.org/?curid=42117960",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Karl Marx Monument, Chemnitz."
    },
    {
      "url": "https://www.openstreetmap.org/way/44032484",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184416121316, Karl-Marx-Monument bounds 0, -14, 0, -14 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/node/13889648485",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17606075692901, Karl Marx bounds 4, 8, 4, 8 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/1009064473",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185381153305, building_part bounds 10, -47, 30, -28 m in local east and south offsets from story. Height 32 m."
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

const c=C('48524e'),u=C('394541'),p=C('54615a')
b(0,-.29,0,10.4,.82,8.3,A,'stone');b(0,.53,0,8.35,1.32,6.84,S,'stone');b(0,1.85,0,7.4,4.25,6.08,S,'stone')
l(0,0,[[6.08,2,2.3],[9.3,3.14,3.1],[11.4,2.9,2.97],[12.71,1.94,2.42],[13.2,.7,1]],c,'steel')
l(0,1.83,[[6.06,1.73,1.46],[7.3,2.35,2.2],[8.98,2.5,1.38],[9.42,2,.83]],u,'steel')
f(0,10.53,3.01,0,9.1,3.69,.8,.82,p)
for(let s of sides){
 l(s*2.26,-.13,[[8.1,.52],[10,1.46,2],[11.93,1.14,1.8],[12.9,.66,1]],u,'steel')
 f(.3*s,10.57,3.08,s*2.06,10.87,2.13,.64,.44,p)
 f(.56*s,10.22,3.02,1.9*s,10.36,2.28,.42,.33,K)
 f(.2*s,9.14,3.46,1.68*s,8.63,3.11,.72,.59,c)
 if(d){
 for(let j=0;j<6;j++)f(s*(.17+j*.37),8.54,3.82-j*j*.026,s*(.07+j*.364),6.41+.63*sin(j*.39),3.5-j*j*.035,.51,.58,j%2?u:c)
 for(let j=0;j<4;j++)f(s*(3.19-j*.09),9.45+j*.71,1.25,s*(3.54-j*.19),9.94+j*.77,-1,.75,.59,c)
 }
}
if(d>1)for(let j=0;j<4;j++)b(0,2.2+j,0,7.416,.053,6.096,I)

  function exteriorDetails(){
    if(d)for(let j=-4;j<=4;j++){
 let z=3.74-.063*j*j;
 l(j*.39,z,[[6.01+.07*j*j,.117],[7.27+.07*j*j,.39],[8.62,.28]],j%2?u:c,'steel',9);
 f(j*.34,8.87,z-.13,j*.41,8.27,z+.29,.27,.33,p,'steel');
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
