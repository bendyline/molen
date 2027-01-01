// Kasuga-taisha — Four vermilion sanctuaries beneath cypress roofs, encircling corridors and rows of bronze and stone lanterns.
export const site = {
  "id": "kasuga_taisha",
  "title": "Kasuga-taisha",
  "anchor": [
    135.84844257,
    34.68145177
  ],
  "heading": 0,
  "description": "Four vermilion sanctuaries beneath cypress roofs, encircling corridors and rows of bronze and stone lanterns.",
  "footprint": [
    57,
    43
  ],
  "estimates": [
    "Focus on the inner shrine precinct. Corridors form a simplified rectangle. Lantern rows, ridge fittings and gate proportions represent the traditional ensemble without individual reproduction."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/kasuga-taisha-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A Shinto shrine founded in 768 CE where a god rode a white deer down a mountainside, sacred deer still roam freely, and three thousand stone and bronze lanterns are lit simultaneously twice each year in one of Japan's most spectacular rituals."
    },
    {
      "url": "https://www.openstreetmap.org/way/1134481288",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "OSM ways 1134481288, 1134481289 and 360648242 indicate the alignment and roughly five metre spacing of the sanctuaries. Ancillary structures frame the approach."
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


 const red='a42a19',bark='563729',cream='f2e6cc',bronze='576452'
 for(let i=0;i<4;i++){
   const x=i*5.1-7.65
   box(x,-.6,-13,4.23,1.54,6.7,'b29b7e')
   box(x,.86,-13,3.95,4.12,6.1,cream)
   hip(x,4.72,-12.4,5.06,3.34,8.41,bark,.87,.37)
   box(x,7.91,-12.4,5.27,.43,.47,'aa7845')
   box(x,1.01,-9.91,2.91,3.57,.23,red)
   if(L)for(let j of [-1,1]){
     box(x+j*1.87,.86,-9.48,.32,4.13,.37,red)
     for(let s of [-1,1])beam([x+j*2.13,7,-12.4-s*1.7],[x+j*2.13,9,-12.4+s*1.42],.108,'d4a553')
   }
 }
 const hall=(x,z,w,d,h)=>{
   box(x,-.43,z,w,.92,d,'a69883')
   box(x,h-.57,z,w,.63,d,red)
   if(L){
     box(x,.362,z,w+.068,.284,d+.068,'bcb399')
     box(x,.614,z,w>d?w:.174,1.175,w>d?.173:d,cream)
     box(x,1.77,z,w>d?w:.314,.154,w>d?.32:d,red)
   }
   hip(x,h,z,w+.89,1.89,d+.83,bark,.78)
   let N=S(5,10,15,20)
   for(let i=0;i<=N;i++){
     const u=i/N-.5,a=x+(w>d?w*u:0),b=z+(w>d?0:d*u)
     box(a,.32,b,.42,h-.7,.42,red)
     if(L){
       box(a,h-.93,b,.81,.43,.78,cream)
       if(i<N){
         const X=a+(w>d?w/N/2:0),Z=b+(w>d?0:d/N/2)
         box(X,h-1.66,Z,.55,.7,.55,'b79753')
         hip(X,h-1.03,Z,.96,.3,.86,bronze)
          if(L>1){
            box(X,h-1.733,Z,.686,.142,.679,bronze)
            box(X,h-.796,Z,.047,.359,.046,bronze)
            box(X,h-1.912,Z,.164,.186,.164,bronze)
          }
         if(L>1)for(let j=-2;j<=2;j++)box(X+j*.11,h-1.64,Z+.282,.054,.65,.053,bronze)
       }
     }
   }
 }
 hall(0,12,49,3.7,4.1)
 for(let s of [-1,1])hall(s*24,-3,3.86,31,4)
 hall(0,14,10,6,7.04)
 hip(0,4.71,14,12.2,1.59,7.13,'654b37')
 if(L>=2)for(let s of [-1,1])for(let i=0;i<S(0,0,7,15);i++){
   const x=s*6,z=-6+i*15/S(0,0,7,15)
   profile(x,z,[[0,.48],[.26,.25],[1.1,.18],[1.23,.38],[1.74,.37],[1.88,.63],[2.35,.09]],'968e75',S(4,4,6,10))
 }

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
