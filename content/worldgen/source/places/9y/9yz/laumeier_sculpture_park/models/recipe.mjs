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
  "id": "laumeier_sculpture_park",
  "title": "Laumeier Sculpture Park",
  "description": "An open cluster of cadmium-red cylinders rising at different angles on the lawn.",
  "anchor": [
    -90.41595138,
    38.5474876
  ],
  "heading": 16,
  "estimates": [
    "Offset from the story by -344 m east and 391 m south using the mapped reference. Local X heads 16 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/laumeier-sculpture-park-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Laumeier Sculpture Park article coordinate -90.412,38.551. The story identifies The Way as eighteen salvaged steel tanks in red with an envelope of about 31 by 30 by 20 m. Use its mapped artwork point, distinct from the park pin. Interpretive arrangement within those dimensions."
    },
    {
      "url": "https://en.wikipedia.org/?curid=6303710",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Laumeier Sculpture Park."
    },
    {
      "url": "https://www.openstreetmap.org/node/5118585723",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17597304630139, The Way bounds -344, 391, -344, 391 m in local east and south offsets from story."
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

const red=C('cf3825')
const cylinder=(x,y,z,X,Y,Z,r,j)=>{
 const n=[6,12,20,30][d],t=Math.atan2(Z-z,X-x),dl=Math.hypot(X-x,Y-y,Z-z),dy=(Y-y)/dl,q=Math.hypot(X-x,Z-z)/dl
 const V=[-sin(t),0,cos(t)],U=[dy*cos(t),-q,dy*sin(t)]
 const rim=(center,r)=>Array.from({length:n},(_,i)=>center.map((v,k)=>v+r*(cos(tau*i/n)*V[k]+sin(tau*i/n)*U[k])))
 const rings=(A,B,r,c)=>{
 let L=rim(A,r),R=rim(B,r)
 for(let i=0;i<n;i++){
 let k=(i+1)%n
 quad4(out,'steel',L[i],L[k],R[k],R[i],c)
 tri(out,'steel',A,L[k],L[i],c)
 tri(out,'steel',B,R[i],R[k],c)
 }}
 const at=w=>[x+w*(X-x),y+w*(Y-y),z+w*(Z-z)]
 rings(at(0),at(1),r,red)
 if(d)for(let k of [.018,.976])rings(at(k),at(k+.014),r+.062,C('b12d1f'))
 if(d>1)for(let k of [.34,.67])rings(at(k),at(k+.006),r+.026,C('b9311b'))
}
const pairs=[
 [-11,-.7,2,-9,13,-6,2.72],[-12,-.7,-9,-6,17,-6,2.53],[-6,-.9,-12,1,18.9,-6,2.91],
 [4,-.7,-11,6,13,-8,2.72],[11,-1,-7,7,15,-6,2.52],[13,-.7,6,11,13,-1,2.38],
 [-12,-.9,7,-8,11,8,2.77],[-6,-.81,12,-3,14,7,2.3],[4,-.8,12,8,11,7,2.62],
 [9,-.91,10,5,16,6,2.79],[-6,-.65,0,-1,16,2,2.3],[6,-1,3,3,13,-4,2.72],
 [-12,11,-7,-5,17,6,2.3],[-6,16,-5,9,13,-4,2.75],[-10,9.5,7,4,14,6,2.43],
 [-5,15,9,4,17,-7,2.71],[8,14,-8,11,9.2,7,2.42],[-10,17.65,1,11.36,17.25,2,2.52]]
for(let [j,row] of pairs.entries())cylinder(...row,j)

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
