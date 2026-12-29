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

function sweep(out,path,section,slot,colors){
 const rings=path.map(([x,y,z],i)=>{
  const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=Math.atan2(b[2]-a[2],b[0]-a[0]);
  return section.map(([r,h])=>[x-Math.sin(t)*r,y+h,z+Math.cos(t)*r]);
 });
 for(let i=1;i<rings.length;i++)for(let j=0;j<section.length;j++){
  const a=rings[i-1],b=rings[i],k=(j+1)%a.length,c=colors[j%colors.length];
  tri(out,slot,a[j],a[k],b[k],c);tri(out,slot,a[j],b[k],b[j],c);
 }
 fan(out,slot,rings[0].slice().reverse(),colors[0]);
 fan(out,slot,rings.at(-1),colors[0]);
}
function ribbon(out,path,slot,w,z,lo,hi,c){
 const rings=path.map(([x,y,v],i)=>{
  const a=path[Math.max(i-1,0)],b=path[Math.min(path.length-1,i+1)];
  const t=Math.atan2(b[2]-a[2],b[0]-a[0]),P=(h,s)=>[x-s*Math.sin(t),h+y,v+s*Math.cos(t)];
  return [P(lo,z+w/2),P(lo,z-w/2),P(hi,z-w/2),P(hi,z+w/2)];
 });
 for(let i=1;i<rings.length;i++){
  const a=rings[i-1],b=rings[i];
  for(let j=0;j<4;j++){
   const k=(j+1)%4;
   tri(out,slot,a[j],a[k],b[k],c);tri(out,slot,a[j],b[k],b[j],c);
  }
 }
 quad4(out,slot,...rings[0].reverse(),c);quad4(out,slot,...rings.at(-1),c);
}


export const site={
  "id": "ituango_dam",
  "title": "Ituango Dam",
  "description": "Cauca earth dam with a series of descending rock benches and a broad unbroken crest.",
  "anchor": [
    -75.66204403,
    7.13448037
  ],
  "heading": -151,
  "estimates": [
    "Offset from the story by -11 m east and -4 m south using the mapped reference. Local X heads -151 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/ituango-dam-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Ituango Dam article coordinate -75.66194444,7.13444444. 225 m embankment. Axis estimated from the road crossing the center of the mapped dam. Crest length estimated."
    },
    {
      "url": "https://en.wikipedia.org/?curid=32352899",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Ituango Dam."
    },
    {
      "url": "https://www.openstreetmap.org/way/165556367",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184537645199, dam bounds -118, -348, 525, 113 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/165556367",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184537645199, dam bounds -38, 75, 320, 184 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/165556367",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184537645199, dam bounds -423, -238, -80, 70 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/589072978",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184961161810, minor_road bounds -118, -361, 1133, 113 m in local east and south offsets from story."
    }
  ],
  "camera": [
    0.47,
    0.42
  ]
};
const form={"length":550,"height":225,"width":16,"curve":0,"toe":1.61,"gates":0,"bay":0,"color":"877166"};
export function build(out,d){
 const writer=out;let used=0;
 const count=name=>(slot,ref,pts,...args)=>{used+=pts.length-2;writer[name](slot,ref,pts,...args)};
 out={addQuad:count('addQuad'),addTriangle:count('addTriangle'),addConvexPolygon:count('addConvexPolygon')};
 const limit=[998,3980,15950,63950][d],room=n=>limit-used>=n;
 
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 const {length:L,height:H,width:w,curve:q,toe:T0,gates:m,bay,color}=form;
 const toe=w/2+T0*H,front=x=>q*(2*x/L)**2,point=x=>[x,0,front(x)];
 const n=q?[12,21,38,55][d]:2,p=Array.from({length:n+1},(_,i)=>point(L*(i/n-.5)));
 sweep(out,p,[[toe,-H],[-(T0>1.4?w*.62+H*.96:w*.62),-H],[-w/2,-.22],[w/2,-.22]],'base',[I,A,S,C(color)]);
 ribbon(out,p,'base',w,0,-.3,.11,S);
 for(let s of sides)ribbon(out,p,'stone',.45,w*s*.485,-.1,.84,P);
 if(m){
 const h=Math.min(H*.23,12);
 for(let i=0;i<m;i++){
 let x=(i-(m-1)*.5)*bay,z=front(x)+w*.51;
 b(x,-h,z+T0*h*.68,bay*.9,h+.2,T0*h+.91,G,'steel');
 b(x,.1,z-1,bay*.96,1,1.32,Y,'steel');
 if(d)for(let j=1;j<6;j++)b(x,-h*j/6,z+T0*h*1.17+.49,bay*.91,.25,.29,A,'steel')
 }
 for(let i=0;i<=m;i++){
 let x=(i-m*.5)*bay,z=front(x)+w*.47;
 b(x,-h-1,z+T0*h*.5,1.6,h+4,T0*h*1.6+2.66,P);
 f(x,-h,z+T0*h*1.15,x,-H+.7,z+H*T0*1.06,1.86,H*.07,A,'base');
 }
 }
 if(d){
 const k=d===1?20:d===2?46:112;
 for(let i=0;i<k;i++){
 let x=L*((i+.5)/k-.5),z=front(x);
 for(let s of sides)b(x,.62,z+s*w*.47,.16,.58,.16,K,'steel');
 if(T0<1.4&&Math.abs(x)>m*bay*.54)f(x,-.55,z+w*.507,x,-H,z+toe,.23,.22,I,'base');
 }
 for(let s of sides)ribbon(out,p,'steel',.13,s*w*.47,1.16,1.29,K)
 }
for(let j=1;j<12;j++){let y=j*H/12;b(0,-y,w/2+y*T0,L+.1,1.73,8.63,j%2?A:S)}b(-L*.37,0,0,22,7,14,P)
 // Crest edging, gate operating frames and the rhythm of the concrete lifts.
 const railTone=C('665952'),qPoint=(x,y,z)=>{const a=Math.atan(8*q*x/L/L);return [x-sin(a)*z,y,front(x)+cos(a)*z]};
 const lower=-.22,pitch=T0;
 const lay=(cost,phase,build)=>{if(room(cost))build()};
 const numPosts=Math.min([11,22,64,151][d],Math.ceil(L/3.1));
 if(d){
  for(let side of sides)lay(8*p.length,0,()=>ribbon(out,p,'steel',.163,side*w*.482,.863,.942,railTone));
  const gateLeft=-m*bay*.5;
  for(let k=0;k<m;k++){
   const center=gateLeft+(k+.5)*bay;
   for(const s of sides)lay(36,1,()=>{
    const z=w*.47,top=2.43;
    beam(out,'steel',qPoint(center+s*.433*bay,.791,z),qPoint(center+s*.433*bay,top,z),.205,.181,railTone);
    beam(out,'steel',qPoint(center+s*.433*bay,top,z),qPoint(center,top,z),.317,.251,railTone);
    beam(out,'steel',qPoint(center+s*.401*bay,top,z),qPoint(center+s*.061*bay,.991,z),.128,.164,railTone);
   })
  }
  for(let i=0;i<numPosts;i++){
   const x=L*((i+.5)/numPosts-.5);
   for(let s of sides)lay(12,2,()=>b(...qPoint(x,.079,s*w*.482),.17,.947,.17,railTone,'steel'))
  }
  // Vary neighbouring cast panels or bands of exposed fill.
  const courses=Math.min([0,3,7,27][d],Math.ceil(H/1.16)),bays=Math.min([0,19,58,168][d],Math.ceil(L/3.42));
  const material=C('877166');
  for(let j=0;j<courses&&room(12);j++)for(let i=0;i<bays&&room(12);i++){
   const u=L*((i+.5)/bays-.5);
   if(m&&Math.abs(u)<(m*bay+L/bays)*.52)continue;
   const v=(j+.5)/courses,dx=L*.499/bays,y=lower-(H+lower)*v,z=w*.5+pitch*H*v;
   const factor=.945+.14*sin(j*63+i*22);
   const thick=Math.min(1.02,(H+lower)*.941/courses);
   const near=qPoint(u-dx,y,z),far=qPoint(u+dx,y,z)
   if(Math.hypot(near[0]-far[0],near[2]-far[2])>.16)beam(out,'base',near,far,.31,thick,material.map(x=>x*factor))
  }
 }

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
