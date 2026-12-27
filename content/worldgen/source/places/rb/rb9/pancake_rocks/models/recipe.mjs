// Pancake Rocks and Blowholes — Thin limestone beds stepped above surf channels and a vent with a pale spray column at Punakaiki.
export const site = {
  "id": "pancake_rocks",
  "title": "Pancake Rocks and Blowholes",
  "anchor": [
    171.327,
    -42.11687424
  ],
  "heading": 0,
  "description": "Thin limestone beds stepped above surf channels and a vent with a pale spray column at Punakaiki.",
  "estimates": [
    "A short section representing the stack and blowhole landform. Use jointed oval blocks with repeating recessed beds and a still representation of wind-blown spray."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/pancake-rocks-and-blowholes-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A 30-million-year geological marvel where limestone stacked like enormous flapjacks meets the Tasman Sea, sending plumes of seawater skyward through vertical blowholes."
    },
    {
      "url": "https://www.openstreetmap.org/node/1257059553",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Mapped Pancake Rocks viewpoint feature on the Tasman coast near the trail. The section faces the sea to the west."
    }
  ],
  "elevation": 0,
  "camera": [
    -0.73,
    0.65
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


 const stacks=[[-14,-6,7,9,8],[1,-10,9,7,11],[14,-6,7,11,13],[16,9,5,6,9],[4,10,8,5,7],[-10,5,5,4,5]]
 for(const [x,z,w,d,h] of stacks){
  const n=S(5,8,12,20),N=S(3,6,13,26),bands=[[-2,w,d]],palette=[]
  for(let j=0;j<N;j++){
   const k=1-.22*j/N+.06*sin(j*5)
   bands.push([h*(j+.22)/N,w*k*.93,d*k*.91],[h*(j+.82)/N,w*k,d*k],[h*(j+1)/N,w*k*.96,d*k*.95])
   palette.push('514e43',j%2?'908477':'a79880','c0b7a6')
  }
  profile(x,z,bands,palette,n,.13)
  if(L)rock(x,h-.25,z,w*.64,1.32,d*.66,'667043',S(0,6,12,22))
 }
 profile(2,1,[[-1,2.7],[6,1.8,1.3],[9,2.3,1.5,1],[11,1,1,2]],['a6cbcd','c1dcde','e4eeed'],S(6,9,15,22),.18)
 if(L)for(let i=0;i<S(0,14,74,216);i++){
 const f=sin(23*i),g=cos(18*i)
 rock(4+3*f,11+1.8*g,1+f*3*g,.16,.67,.23,'e0ecec',S(0,4,5,7))
 }

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
