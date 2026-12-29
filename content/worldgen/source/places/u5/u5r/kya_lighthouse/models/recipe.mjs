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
  "id": "kya_lighthouse",
  "title": "Kya Lighthouse",
  "description": "Isolated deep red lighthouse with a small raised base on weathered rock.",
  "anchor": [
    10.21194444,
    64.46388889
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 0 m east and 0 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Origin height 7 m above sea datum.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/kya-lighthouse-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Kya Lighthouse article coordinate 10.21194444,64.46388889. 22.5 m red tower on a small exposed Norwegian island."
    },
    {
      "url": "https://en.wikipedia.org/?curid=30266051",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Kya Lighthouse."
    },
    {
      "url": "https://www.openstreetmap.org/way/1425679020",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185797767852, path bounds -4, -33, 7, 60 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/1425679030",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185797767862, Kya bounds 1, -34, 1, -34 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/relation/19536816",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 52776577670064, bare_rock bounds -111, -135, 117, 70 m in local east and south offsets from story."
    }
  ],
  "elevation": 7
};
const form={"height":22.5,"radius":3.36,"neck":1.86,"paint":"r","lantern":"r","facets":0,"k":"kya","annex":null,"platform":6};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 // The archive elevation shows two stepped cylinders on a coursed talus, not a long cone.
 const n=[10,18,42,72][d],red=C('96372b'),mortar=C('918a7c'),rock=C('676258')
 const ring=(a,h,r,c,t=r,s='steel')=>l(0,0,[[a,r],[a+h,t]],c,s,n)
 l(0,0,[[-1.61,8.94,7.4],[-.66,8.68,7.14],[.17,7.36,6.17]],I,'base',n)
 ring(-.42,6.44,4.63,mortar,4.25,'stone')
 ring(5.94,.41,4.39,A)
 ring(6.32,9.38,3.56,red,3.48)
 ring(15.65,.177,3.58,K)
 ring(15.78,2.66,2.73,red)
 ring(18.33,.194,2.88,K)
 ring(18.49,1.87,1.94,G,1.94,'glass')
 l(0,0,[[20.32,2.08],[20.48,2.16],[21.78,.39],[22.37,.34],[22.52,.16]],K,'roof',n)
 if(d){
  const post=(x,y,z,u,Y,v,w,c)=>f(x,y,z,u,Y,v,w,w,c)
  const stairs=[0,12,20,30][d]
  for(let j=0;j<stairs;j++){
   let x=-7.11+j*2.89/stairs,h=2.46*(j+1)/stairs
   b(x,-.18,.36,3.04/stairs,h+.18,1.41,A,'stone')
  }
  post(-7.21,.97,1,-4.14,3.53,1,.065,S)
  for(let j=0;j<4;j++)post(-7.18+j*.91,.36+j*.74,1,-7.18+j*.91,1.02+j*.74,1,.071,S)
  for(let [y,r] of [[10.14,3.53],[13.76,3.5],[16.84,2.72]]){
    b(0,y,r,.83,1.01,.17,K,'steel')
    if(d>1){
     b(0,y-.11,r,1.02,.133,.36,S,'steel')
     b(0,y,r+.101,.052,1.01,.082,A,'steel')
     b(0,y+.47,r+.091,.83,.053,.084,A,'steel')
    }
  }
  for(let k=0;k<12;k++){
   const a=k*tau/12,e=(k+1)*tau/12
   post(1.97*cos(a),18.44,1.97*sin(a),1.97*cos(a),20.39,1.97*sin(a),.069,K)
   if(d>1)for(let y of [18.91,19.4,19.86])post(1.97*cos(a),y,1.97*sin(a),1.97*cos(e),y,1.97*sin(e),.048,K)
  }
 }
 if(d>1){
  for(let j=0;j<16;j++){
   let y=.21+j*.355,r=4.63-.38*(y+.42)/6.44
   const M=d===3?38:22
   for(let i=0;i<M;i++){
    let a=tau*(i+j*.5)/M,e=a+tau*.972/M
    f(r*cos(a),y,r*sin(a),r*cos(e),y,r*sin(e),.176,.319,j%2?rock:I,'stone')
   }
  }
  for(let i=0;i<18;i++){
   const a=tau*i/18,e=a+tau/18
   f(3.41*cos(a),15.77,3.41*sin(a),3.41*cos(a),16.66,3.41*sin(a),.053,.065,S)
   for(let y of [16.21,16.66])f(3.41*cos(a),y,3.41*sin(a),3.41*cos(e),y,3.41*sin(e),.043,.042,S)
  }
 }
}
export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
