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
  "id": "fuling_mausoleum",
  "title": "Fuling Mausoleum",
  "description": "Fuling upper court, layered golden roofs, side pavilions and axial forecourt",
  "anchor": [
    123.58351603,
    41.83291203
  ],
  "heading": -15,
  "estimates": [
    "Offset from the story by 0.5 m east and 2 m south using the mapped reference. Local X heads -15 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/fuling-mausoleum-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Fuling Mausoleum article coordinate 123.58351,41.83293. Upper precinct centered on imperial halls and gate flanked by subsidiary pavilions. Principal roof envelopes follow four mapped footprints. The longer sacred way and staircase are outside this scene."
    },
    {
      "url": "https://en.wikipedia.org/?curid=22056949",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Fuling Mausoleum."
    },
    {
      "url": "https://www.openstreetmap.org/way/480569005",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184852657837, building bounds -15, -14, 16, 18 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/480569006",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184852657838, building bounds -19, -39, 5, -14 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/480569007",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184852657839, building bounds -44, -21, -32, -9 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/480569008",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184852657840, building bounds 19, -39, 30, -27 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/node/1006042947",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17593192087363, 清福陵 bounds 19, 54, 19, 54 m in local east and south offsets from story."
    }
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('b9422f'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 // Measure generated triangles while choosing the number of real fittings at each distance.
 let used=0;const writer=out;
 const count=name=>(slot,ref,pts,...args)=>{used+=pts.length-2;writer[name](slot,ref,pts,...args)};
 out={addQuad:count('addQuad'),addTriangle:count('addTriangle'),addConvexPolygon:count('addConvexPolygon')};
 const limit=[990,3970,15950,63800][d],room=n=>limit-used>=n;
 
 // House elements keep useful features at a distance. Complete groups of smaller details
 // enter with the remaining budget, in the order skyline trim, bays, roof and masonry.
 const phases=Array.from({length:8},()=>[]),defer=(p,n,f)=>phases[p].push([n,f]);
 const fill=()=>{for(let list of phases)for(let [cost,put] of list)if(room(cost))put()};
 const shade=(color,a)=>color.map(v=>a*v);
 const blue=C('46697e'),ash=C('a99886'),oak=C('78513a'),dusk=C('364248'),cream=C('e3cb9e'),russet=C('a34e32'),mint=C('78a794');

 const blocks=(x,z,y,w,t,h,c,rise=.31)=>{
 let M=Math.max(2,Math.round(h/rise)),H=h/M;
 for(let q=0;q<M;q++)for(let s of sides)for(let side of [1,0]){
 const L=side?w:t,l=Math.max(1,Math.round(L/(rise*2.3))),Z=(side?t:w)*.5+.009;
 defer(7,12*l,()=>{for(let k=0;k<l;k++){
 let a=k===0?0:(k-(q%2)*.5)*L/l,b1=k===l-1?L:(k+1-(q%2)*.5)*L/l;
 let X=(a+b1-L)*.5,dy=(b1-a)*.975,cl=shade(c,.87+.113*(1+cos(k*7.73+q*21))),Y=y+H*q;
 if(side)b(x+X,Y,z+Z*s,dy,H*.957,.069,cl,'stone');else b(x+Z*s,Y,z+X,.068,H*.957,dy,cl,'stone')
 }})
 }
 };

 const jade=C('427069'),gold=C('c78926'),red=C('963d28');
 const eaves=(x,z,w,t,y,h,n)=>{
 let W=w/2,T=t/2,L=Math.max(.64,W-T*.8),R=Math.max(.52,T-W*.85);
 const point=(j,lift,r=0)=>{
 let q=j*4/n,face=Math.floor(q)%4,v=(q%1)*2-1;
 let u=face===0?-1:face===1?v:face===2?1:-v,a=face===0?v:face===1?1:face===2?-v:-1;
 let e=lift**.72;
 return [x+u*(W*(1-e)+e*L),y+h*(lift+.205*(1-lift)*v**8)+r,z+a*(T*(1-e)+R*e)]
 };
 const m=[1,3,4,6][d];
 for(let i=0;i<n;i++){
 for(let j=0;j<m;j++){
 let a=point(i,j/m),q=point(i+1,j/m),b=point(i,(j+1)/m),v=point(i+1,(j+1)/m);
 tri(out,'roof',a,q,v,gold);tri(out,'roof',a,v,b,gold);
 defer(3,12,()=>f(...a,...b,.117,.151,Y,'roof'));
 }
 let a=point(i,0),q=point(i+1,0),b=point(i,0,-.34),v=point(i+1,0,-.34);
 tri(out,'roof',b,v,q,jade);tri(out,'roof',b,q,a,jade);
 tri(out,'roof',v,b,[x,y-.379,z],oak);tri(out,'roof',point(i,1),point(i+1,1),[x,y+h,z],gold);
 defer(2,12,()=>f(...a,...q,.242,.215,gold,'roof'))
 if(i%(n/4)===0)for(let k=0;k<8;k++){
 let [u,Y0,Z]=point(i,(.5+k)/12);defer(2,24,()=>{b0(u,Y0,Z,.147,.32,.18,Y,'roof');b0(u,Y0+.3,Z,.251,.158,.241,Y,'roof')})
 }
 }
 };
 const b0=b;
 const temple=(x,z,w,t,y,h,double=false)=>{
 b(x,-.47,z,w+2,y+.45,t+2,A,'stone');b(x,y-.09,z,w*.81,h,w*.81*t/w,red,'wall');
 eaves(x,z,w+2.37,t+2.34,y+h-.28,Math.min(6.6,t*.348),[8,20,40,72][d]);
 if(double){
 b(x,y+h,z,w*.62,h*.44,t*.62,red,'wall');
 eaves(x,z,w*.95,t*.95,y+1.35*h,Math.min(5.6,t*.312),[8,20,36,60][d])
 }
 for(let s of sides){
 b(x,y+h-.75,z+s*t*.433,w*.954,.68,.48,jade,'stone');
 for(let i=-3;i<=3;i++){
 let X=x+w*.154*i;
 defer(0,28,()=>{l(X,z+s*t*.456,[[y-.05,.248],[y+h,.247]],red,'wall',7)})
 for(let k=0;k<6;k++){
 let V=y+h-.97+.172*k;
 defer(5,12,()=>b(X,V,z+s*(t*.456+.068*k),.384+k*.117,.149,.507+k*.115,k%2?blue:jade,'wall'))
 }
 }
 for(let j=-2;j<=2;j++){
 let X=x+j*w*.145,Z=z+s*t*.402;
 defer(1,12,()=>b(X,y+.33,Z,.113*w,h*.699,.214,oak,'wall'));
 for(let k=0;k<7;k++)defer(4,12,()=>b(X+(k-3)*w*.0147,y+.48,Z+s*.118,.051,h*.62,.113,Y,'steel'))
 }
 if(s>0)blocks(x,z,0,w+2,t+2,y-.1,A,.591)
 }
 };
temple(0,0,22.2,22,1.37,8.46,true);
 temple(0,-29.21,17.48,17.74,4.65,6.81,true);
 for(let s of sides){
 temple(32*s,-26.8,7.13,7.26,.94,4.13);
 b(30.96*s,-.21,3.1,1.04,3.42,53.74,B,'wall');
 b(30.96*s,3.19,3.1,1.48,.3,53.92,gold,'roof');
 }
 for(let j=0;j<7;j++)defer(0,12,()=>b(0,j*.198-.121,15.05-j*.485,13.46,.24+j*.011,.58,A,'stone'))
 
  function exteriorDetails(){
    if(d)for(let s of sides)if(room(48)){
 b(s*7.71,.11,11.53,6.97,1.63,.84,A,'stone');
 b(s*7.71,1.56,11.53,7.17,.36,1.11,S,'stone');
 b(s*7.71,1.91,11.53,6.87,.81,.63,B,'wall');
 b(s*7.71,2.67,11.53,7.07,.166,.81,gold,'roof');
}
  }
  exteriorDetails();
  fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
