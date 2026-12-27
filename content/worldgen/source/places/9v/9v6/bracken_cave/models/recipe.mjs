// Bracken Cave — A funnel of fractured limestone opens below a broken cedar rim. A thin rising spiral of bats marks the dusk flight.
export const site = {
  "id": "bracken_cave",
  "title": "Bracken Cave",
  "anchor": [
    -98.35253362,
    29.68705119
  ],
  "heading": 0,
  "description": "A funnel of fractured limestone opens below a broken cedar rim. A thin rising spiral of bats marks the dusk flight.",
  "estimates": [
    "A symbolic entrance only. Use a 30 m elliptical opening and an asymmetric rear overhang. The flight path and bat count are illustrative. No passage survey or visitor route is implied."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/bracken-cave-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A sinkhole in the Texas Hill Country where twenty million Mexican free-tailed bats pour out each summer evening in a living tornado visible on weather radar."
    },
    {
      "url": "https://www.openstreetmap.org/node/5703795443",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Bracken Cave attraction point at the preserve. Meadow Loop runs to the southeast."
    }
  ]
};
export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_sandstone_raw",
    "roughness": 0.83,
    "metallic": 0
  }
};
import { abox, extrude, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// Local metres. Profiles run from the bottom up with two horizontal radii.
export function build(out, level) {
 const L=level,S=(a,b,c,d)=>[a,b,c,d][L],tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
 const shade=(color,f=1)=>rgb(color).map(v=>Math.min(1,v*f))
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


 const n=S(12,24,48,48)
 profile(0,0,[[-6,24,17],[.4,24,17],[2,22,15]],'927951',n,.075)
 profile(0,0,[[2.01,15,9],[2.18,14.3,8.9]],'231d1a',n,.076)
 for(let i=0;i<n;i++){
  const t=tau*i/n,h=(1.8-1.35*sin(t))*(2.6+sin(i*7))
  rock(18*cos(t),.5,12*sin(t),70/n,h,4.25,i%3?'b49b72':'d2c398',S(4,6,9,13))
  if(L&&sin(t)<.44)rock(20*cos(t),h-.25,13*sin(t),2.2,2.8,2.7,i%2?'55633a':'69724a',S(0,5,7,10))
 }
 if(L)rock(-4,3,-10,12,6,5,'907456')
 for(let i=0;i<S(23,96,620,620);i++){
   const f=i/S(23,96,620,620),a=8*f+i*.021,b=1+f*5+2*sin(i*13)
   const x=cos(a)*b+8*f,z=sin(a)*b,y=3+f*22+sin(i)*1.1
   const u=S(.76,.54,.29,.29)
   for(const s of [-1,1]){
     let p=[x,y,z-u*.52],q=[x,y,z+u*.52],r=[x+u*s,y+u*sin(i*6),z]
     tri(out,'wall',p,q,r,rgb('392f26'));tri(out,'wall',q,p,r,rgb('392f26'))
   }
 }


}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
