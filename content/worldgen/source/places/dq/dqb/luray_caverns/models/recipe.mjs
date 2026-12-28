// Luray Caverns — Open-sided cave section framing the Great Stalacpipe Organ, pendant limestone and a fluted floor.
export const site = {
  "id": "luray_caverns",
  "title": "Luray Caverns",
  "anchor": [
    -78.48356554,
    38.66328135
  ],
  "heading": 0,
  "description": "Open-sided cave section framing the Great Stalacpipe Organ, pendant limestone and a fluted floor.",
  "estimates": [
    "The cutaway illustrates a chamber at the surface so the organ can be seen. It does not locate the console underground. Curved rows, pendants and organ console dimensions are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/luray-caverns-organ-wk",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The Virginia cave system where an engineer spent three years wiring stalactites to create the world's largest musical instrument - covering 3.5 acres, producing eerie tones when rubber mallets strike ancient rock formations in a subterranean concert hall."
    },
    {
      "url": "https://www.openstreetmap.org/node/8993636471",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "The mapped attraction anchors a representative display section. The town gas station by the original story point lies outside the model."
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


 rock(0,-1.8,0,18,2.3,12,'a68259')
 rock(0,-1,-8,17,11,4.2,'866242')
 for(let i=0;i<2;i++)rock((i*2-1)*13,0,-.5,4,10,6,'b79468')
 rock(0,9,-4,17,3.1,8,'907051')
 for(let i=0;i<S(14,46,128,330);i++){
  const t=2.55*i,x=12*sin(t),z=-2+4*cos(t*4),h=1.8+2.8*(1+sin(i*9))+.33*cos(t)
  const a=S(1.15,.64,.46,.32)*(1+.39*cos(i*5)),n=S(4,6,8,11)
  profile(x,z,[[9.8-h,.06],[9.1-h*.51,a*.5],[10,a]],['d2bc8e','ca9f65'],n,.13)
  if(i%3===1)profile(x,z,[[-.35,a*1.7],[1,a],[1.7+2*cos(i)**2,.09]],'c69e69',n,.12)
 }
 box(0,.23,5.2,3.1,1.73,1.13,'5b3524')
 box(0,1.95,5.2,3.27,.22,1.24,'805139')
 box(0,.4,6.65,2,.61,.47,'593e2d')
 for(let i=0;i<4;i++){
   box(0,1.13+.18*i,6.12-.11*i,2.41,.09,.41,'ffeed8')
   if(L>1)for(let j=0;j<23;j++)if(j%7!==2&&j%7!==6)box(-1.1+.1*j,1.22+.18*i,6.05-.11*i,.049,.061,.22,'261b16')
 }
 if(L)for(let i=-6;i<=6;i++)rock(i*2.31,.2,-5,.88,5+2*sin(i),1,'c29668')


}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
