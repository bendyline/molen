// Pagosa Hot Springs — A clear blue upwelling enclosed by layered travertine, mineral terraces and a short stone outlet.
export const site = {
  "id": "pagosa_hot_spring",
  "title": "Pagosa Hot Springs",
  "anchor": [
    -107.01025803,
    37.26553356
  ],
  "heading": 0,
  "description": "A clear blue upwelling enclosed by layered travertine, mineral terraces and a short stone outlet.",
  "estimates": [
    "The basin and upwelling illustrate the local springs at the mapped source. Assume a 12 m surface pool with several thin mineral rims. No subsurface depth or bath facilities are modeled."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/pagosa-hot-springs-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The world's deepest known geothermal hot springs, where 9,000 years of human history bubble up from volcanic depths that scientists still cannot measure. The story describes sulfur-rich geothermal water at the San Juan and a measurement exceeding 1,002 feet."
    },
    {
      "url": "https://www.openstreetmap.org/node/5673809772",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Use Pagosa Hot Spring next to the bath house and west of the San Juan River. The regional story coordinate lies farther west."
    }
  ],
  "camera": [
    0.41,
    1.06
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

const n=S(16,32,56,108)
 profile(0,0,[[-.68,8.4,7.7],[.14,8.26,7.42],[.45,7.84,6.94],[.66,7.27,6.5],[.88,6.52,5.92]],['ad8565','e3d7b9','af9271','e9ddbe'],n,.092)
 const basin=(x,z,r,y,c)=>profile(x,z,[[y-.119,r,r*.89],[y,r*.96,r*.85]],c,n,.083)
 basin(0,0,6.3,.953,'8fc8ae')
 basin(-.06,0,5.22,.976,'6db5b2')
 basin(.31,-.61,3.9,.994,'499ba4')
 basin(.62,-1.02,2.21,1.009,'357b8f')
 for(let i=0;i<S(16,46,107,179);i++){
 const t=i*tau/S(16,46,107,179),r=6.36+.237*sin(7*t),a=.242+9/n
 if(Math.abs(t-1.2)<.12)continue
 rock(r*cos(t),.44,r*.89*sin(t),a,.61+.24*cos(9*t),a*.89,i%3?'e7d1a0':'b38e66',S(4,6,10,15))
 }
 if(L){
 for(let i=0;i<3;i++)basin(2.23+i*.36,5.58+i*.64,1.08,.92-i*.17,'5ca9a0')
 for(let i=0;i<S(0,14,34,82);i++){
 const x=.65+1.56*sin(8*i)*cos(i),z=-1+1.15*cos(i*7),r=.06+.12*(.5+.5*cos(11*i))
 rock(x,1,z,r,r*(1.62+sin(i)),r,'a5d8ce',S(0,5,7,10))
 }
 }



if(L>1)for(let k=0;k<3;k++){
   const N=S(0,0,22,81)
   for(let j=0;j<N;j++){
    const t=1.2+(j/(N-1)-.5)*.61,r=6.48+.62*k,x=r*cos(t),z=.93*r*sin(t)
    profile(x,z,[[-.11,.22],[.41-k*.14,.199],[.85-k*.18+.07*cos(j*5),.127]],j%4?'ebe5ce':'b79979',S(0,0,5,10),.12)
   }
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
