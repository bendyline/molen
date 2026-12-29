// Ellora Caves — Kailasa, Cave 16 at Ellora. A stepped monolithic shrine above a court, with a Nandi pavilion, stone bridges, victory columns and excavated walls.
export const site = {
  "id": "ellora_kailasa_temple",
  "title": "Ellora Caves",
  "anchor": [
    75.1793391,
    20.02375695
  ],
  "heading": 74,
  "description": "Kailasa, Cave 16 at Ellora. A stepped monolithic shrine above a court, with a Nandi pavilion, stone bridges, victory columns and excavated walls.",
  "footprint": [
    65,
    95
  ],
  "estimates": [
    "One representative excavation. The court, stone tiers, reliefs and entrance proportions approximate the sequence of structures cut into the basalt. Use a 30 m roof height and a 95 m long precinct."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/ellora-caves-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A UNESCO World Heritage Site where Hindu, Buddhist, and Jain temples were carved side by side from the same basalt cliff over four centuries, including the Kailash Temple -- the largest monolithic rock excavation on Earth."
    },
    {
      "url": "https://www.openstreetmap.org/way/115566922",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Kailasa Temple is centred on the mapped temple area east of Cave 16 entrance nodes 3306484870 and 14089342470. The entrance is on the west side."
    }
  ],
  "elevation": 636
};
export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_sandstone_raw",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "wood_painted_shingle",
    "roughness": 0.83,
    "metallic": 0
  }
};
import { abox, extrude, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// Local metres. Profiles run from the bottom up with two horizontal radii.
export function build(out, level) {
 const L=level,S=(a,b,c,d)=>[a,b,c,d][L],tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
 const shade=(color,f=1)=>rgb(color).map(v=>Math.min(1,v*f))
 function box(x,y,z,w,h,d,c,slot='wall'){
   abox(out,slot,[x-w/2,y,z-d/2],[x+w/2,y+h,z+d/2],shade(c))
 }
 function profile(x,z,bands,c,n=8,jitter=0,slot='wall',phase=0){
   const rings=bands.map(([y,a,b=a,u=0,v=0],j)=>Array.from({length:n},(_,i)=>{
     const t=phase+tau*i/n,k=1+jitter*(.6*sin(3*t+x)+.3*cos(5*t-z)+.1*cos(j+t*2))
     return [x+u+a*k*cos(t),y,z+v+b*k*sin(t)]
   }))
   for(let i=0;i<n;i++){
     const k=(i+1)%n
     for(let j=1;j<rings.length;j++){
       const a=rings[j-1],b=rings[j],v=shade(Array.isArray(c)?c[(j-1)%c.length]:c,1+jitter*cos(3*i))
       tri(out,slot,a[i],b[i],b[k],v);tri(out,slot,a[i],b[k],a[k],v)
     }
     if(i>0&&i<n-1){
       const a=rings[0],b=rings.at(-1)
       tri(out,slot,a[0],a[i],a[k],shade(Array.isArray(c)?c[0]:c))
       tri(out,slot,b[0],b[k],b[i],shade(Array.isArray(c)?c[(rings.length-2)%c.length]:c))
     }
   }
 }
 function rock(x,y,z,a,h,b,c,n=S(5,8,11,16),j=.14){
   profile(x,z,[[y,a*.92,b*.87],[y+.52*h,a,b],[y+.86*h,a*.79,b*.8,a*.07],[y+h,a*.42,b*.36]],c,n,j)
 }
 function hip(x,y,z,w,h,d,c,top=.54,over=.1){
   const ring=(u,v,t)=>[[-u,-v],[-u,v],[u,v],[u,-v]].map(([a,b])=>[a+x,t+y,b+z])
   const A=ring(w/2,d/2,0),B=ring(w/2,d/2,over),C=ring(w*top/2,d*.09,h)
   for(let i=0;i<4;i++){let j=(i+1)%4
     quad4(out,'roof',A[i],A[j],B[j],B[i],shade(c,.79))
     quad4(out,'roof',B[i],B[j],C[j],C[i],rgb(c))
   }
   quad4(out,'roof',...A.reverse(),rgb(c));quad4(out,'roof',...C,rgb(c))
 }


 const rockFace='736456',carve='9d8a72',shadow='403933',gold='b5a087'
 box(0,-3,0,65,3,95,'ad9475')
 box(0,-2,-41.78,64,31,10.73,rockFace)
 for(let s of [-1,1]){
  box(s*28,-1,-1,8.57,25.5,83,'71685b')
  box(s*28,24, -5,9,2.2,77,'8a814d')
  if(L)for(let i=0;i<13;i++){
    box(s*23.69,.4,-34+i*5.6,.36,6.1,4.26,shadow)
    box(s*23.5,6.5,-34+i*5.6,1.8,.81,5.5,carve)
    if(L>1)for(let u of [-1.79,1.79])profile(s*22.63,-34+i*5.6+u,[[0,.42],[5.51,.31],[6.72,.63]],carve,S(4,5,8,13))
  }
  profile(12*s,13,[[0,2.2],[1.64,2],[2.43,1.09],[13,.89],[14.27,1.64],[15,.99]],carve,S(5,6,11,16))
 }
 function shrine(z,w,d,h,count){
   box(0,-.61,z,w,6.82,d,rockFace)
   box(0,6,z,w+2,1,d+2,gold)
   box(0,6.81,z,w*.87,h-6.8,d*.88,carve)
   for(let i=0;i<count;i++){
     const f=1-i*.69/count
     hip(0,h-.21+i*2.28,z,w*f,2.57,d*f,'977c60',.71,.67)
     if(L)box(0,h+.18+i*2.28,z,w*f+.21,.246,d*f+.21,gold)
     if(L>=2)for(let j=0;j<7;j++)for(let s of [-1,1])
       rock(s*w*f*.44,h+.22+i*2.28,z+(j-3)*d*f*.123,.78,1.44,.75,carve,6)
   }
   if(L)for(let s of [-1,1])for(let k=-3;k<=3;k++){
      box(s*w*.44,7.02,z+k*d*.121,.38,h-7.22,1.18,shadow)
      profile(s*w*.49,z+k*d*.121,L>1?[[6.94,.56],[7.42,.56],[7.61,.47],[h-1.06,.38],[h-.82,.55],[h-.67,.49],[h-.41,.67],[h-.13,.65]]:[[6.9,.52],[h-.23,.4]],gold,S(4,4,5,15))
   }
   profile(0,z,[[h+count*2.28-.42,2.1],[h+count*2.28+1.7,.55]],carve,S(5,8,13,18))
 }
 shrine(-21,19,19,14,6)
 shrine(-3,23,15,12,2)
 shrine(15,11,11,11,2)
 box(0,6.09,7,4.85,1.41,9,carve)
 box(0,6.41,29,4.52,1.15,19,carve)
 for(let s of [-1,1])box(14*s,0,40,21,9,7,rockFace)
 box(0,8.8,40,20,3.44,8,carve)




if(L>1)for(let s of [-1,1])for(let j=0;j<26;j++){
  let z=-36+j*2.92
  rock(24.11*s,7.04,z,.58+.32*cos(j*4),15.6+2.6*sin(5*j),1.8,j%2?'6c6052':'7b6b5b',S(0,0,5,14))
  if(L===3)for(let k=0;k<3;k++)box(s*23.45,7.45+5.4*k+.46*cos(j),z,.61,.25,2.76,'726451')
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
