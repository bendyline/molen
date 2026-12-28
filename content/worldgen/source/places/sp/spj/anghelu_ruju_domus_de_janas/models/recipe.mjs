// Domus de Janas — An open section through a Sardinian two-chamber rock tomb with a recessed entrance passage, carved posts and an ochre-framed false door.
export const site = {
  "id": "anghelu_ruju_domus_de_janas",
  "title": "Domus de Janas",
  "anchor": [
    8.32654264,
    40.63257779
  ],
  "heading": 0,
  "description": "An open section through a Sardinian two-chamber rock tomb with a recessed entrance passage, carved posts and an ochre-framed false door.",
  "estimates": [
    "Representative open-roof section of one tomb at the attraction marker. Assume a four-metre rear room, narrower antechamber and a sloping approach from the south. Show the excavation above grade to expose the interior."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/domus-de-janas-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Across Sardinia, prehistoric communities cut thousands of tombs into the rock and shaped them like the houses of the living; islanders came to call them domus de janas, the houses of the fairies. The story identifies tombs with house-like rooms, false doors and projecting lintels at Anghelu Ruju."
    },
    {
      "url": "https://www.openstreetmap.org/way/260477553",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "The Anghelu Ruju attraction point lies inside the path loops south of the entrance. This replaces a region-wide story pin for model placement only."
    }
  ],
  "camera": [
    0.4,
    1.11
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

const sand='c49e73', slab='b2895b',ochre='964832',floor='d9b785'
 profile(0,.82,[[-.78,5.8,7],[.14,5.52,6.85],[.24,5,6.68]],sand,S(15,24,38,62),.066)
 box(0,.17,-1.28,6.82,.175,6.36,floor)
 box(0,.13,4,1.62,.19,4.27,'c8ac84')
 box(0,.2,-4.2,6.71,2.35,1.29,sand)
 for(let s of [-1,1]){
 box(s*2.94,.22,-2,1.25,2.31,4.18,sand)
 box(s*1.74,.24,.13,2.39,2.21,.69,slab)
 box(s*1.97,.23,1.47,1.09,1.96,2.61,sand)
 box(s*1.29,.12,2.81,1.48,1.87,.67,'c2996e')
 box(s*.54,.34,-3.51,.19,1.66,.18,ochre)
 profile(s*1.32,-1.93,[[.27,.32],[1.96,.25],[2.16,.41]],slab,S(6,9,16,27),.031)
 const n=S(4,8,18,34)
 for(let i=0;i<n;i++){
  const t=i/n
  box(s*1.18,.15,3.2+t*3.38,.77,1.72-1.44*t,3.4/n,slab)
 }
 }
 box(0,1.91,-3.43,1.55,.23,.29,ochre)
 box(0,.35,-3.55,.83,1.51,.044,'a7734f')
 if(L){
 for(let i=0;i<S(0,21,71,141);i++){
 const t=tau*i/S(0,21,71,141),r=4.32+.25*sin(9*i),x=r*cos(t),z=.5+5.26*sin(t)
 if(Math.abs(x)<1.29&&z>0)continue
 rock(x,-.21,z,1.12+.14*sin(i),1.36-.94*sin(t)+.37*sin(i*11),.96,i%3?slab:sand,S(0,6,8,13))
 }
 for(let j=-4;j<=4;j++)box(j*.47,2.28,-3.48,.17,.23,.49,'975e3b')
 for(let i=0;i<5;i++)box(0,.19,5.9-.55*i,1.53,.14+i*.045,.54,'c5a679')
 }

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
