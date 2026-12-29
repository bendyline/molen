// Plymouth Rock — Plymouth Rock beneath its waterfront granite canopy with grilles and a carved date.
export const site = {
  "id": "plymouth_rock",
  "title": "Plymouth Rock",
  "anchor": [
    -70.66208456,
    41.95808559
  ],
  "heading": -22,
  "description": "Plymouth Rock beneath its waterfront granite canopy with grilles and a carved date.",
  "footprint": [
    7,
    12
  ],
  "estimates": [
    "Use a rectangular colonnade with paired end ranks. Fluting, rails, boulder and date are stylized."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/plymouth-rock-pilgrims-wk",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The Massachusetts boulder where the Pilgrims allegedly first stepped - identified 121 years after the fact, broken by attempted moves, carved with the wrong date, and now protected in a monument because America needed an origin story."
    },
    {
      "url": "https://www.openstreetmap.org/node/4723616343",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Node under the mapped canopy. The corners of way 215736426 indicate a 7 by 12 m canopy running north northwest to south southeast."
    }
  ]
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
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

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
 function beam(p,q,r,c,slot='wall'){
   const [dx,dy,dz]=q.map((v,i)=>v-p[i]),d=Math.hypot(dx,dy,dz)
   if(d<.00001)return
   const a=Math.atan2(dz,dx),u=[-sin(a),0,cos(a)],v=[dy*cos(a)/d,-Math.hypot(dx,dz)/d,dy*sin(a)/d]
   const ring=b=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>b.map((a,i)=>a+r*(s*u[i]+t*v[i])))
   const A=ring(p),B=ring(q)
   for(let i=0;i<4;i++){let k=(i+1)%4;quad4(out,slot,A[i],A[k],B[k],B[i],rgb(c))}
   quad4(out,slot,...A.reverse(),rgb(c));quad4(out,slot,...B,rgb(c))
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


 const pale='d3cbbc',granite='a9a599',iron='424542'
 for(let s of [-1,1]){
   box(s*3,-1.5,0,1,2.24,12,granite)
   box(0,-1.48,s*5.52,5.1,2.19,.94,granite)
   for(let i=0;i<6;i++){
     const x=3*s,z=-5.5+2.2*i
     profile(x,z,[[.71,.42],[4.87,.34]],pale,S(8,14,26,42))
     if(L){box(x,4.81,z,.99,.29,.99,pale);box(x,.72,z,.93,.24,.93,pale)}
     if(L>=2)for(let k=0;k<S(0,0,10,20);k++){
       const a=tau*k/S(0,0,10,20)
       beam([x+.414*cos(a),1,z+.414*sin(a)],[x+.34*cos(a),4.75,z+.34*sin(a)],.021,'c2bdaf')
     }
   }
   for(let x of [-1,1])profile(x,5.5*s,[[.69,.43],[4.9,.35]],pale,S(8,14,26,42))
   if(L)for(let k of [0,1]){
     const w=k?11:6,N=Math.ceil(w*S(0,2,4,7))
     box(k?s*3:0,1.69,k?0:s*5.5,k?.07:6,.09,k?11:.07,iron)
     for(let i=1;i<N;i++)box(k?s*3:w*(i/N-.5),.69,k?w*(i/N-.5):s*5.5,.036,1.02,.036,iron)
   }
 }
 box(0,4.85,0,7.3,.93,12.31,pale)
 if(L){
   box(0,5.01,0,7.43,.117,12.44,'aaa69c')
   box(0,5.64,0,7.48,.092,12.52,'bdbbb0')
   for(let s of [-1,1])for(let [x,z] of [...Array.from({length:6},(_,i)=>[s*3,-5.5+i*2.2]),[-1,5.5*s],[1,5.5*s]]){
    profile(x,z,[[4.59,.353],[4.66,.361],[4.75,.461],[4.84,.474]],pale,S(6,8,15,32))
    if(L>1)profile(x,z,[[.91,.457],[1,.442],[1.07,.412]],'bcb7ac',S(6,8,16,30))
   }
 }
 box(0,5.77,0,7.66,.24,12.65,'e5dccc')
 hip(0,6,0,7.7,.42,12.67,'7e8580')
 rock(0,-.64,.3,1.88,1.44,1.26,'968a7a')
 if(L>1)for(let [i,d] of ['22222','44757','71747','75557'].entries())for(let j=0;j<5;j++)for(let k=0;k<3;k++)
   if(+d[j]&(4>>k))box(-.43+.24*i+k*.057,.801,.26+j*.067,.062,.025,.07,'493e32')

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
