// Theodore A. Pappas House — A low Usonian Automatic house with a staggered block plan, perforated clerestory, central chimney and open carport.
export const site = {
  "id": "theodore_pappas_house",
  "title": "Theodore A. Pappas House",
  "anchor": [
    -90.484233,
    38.636872
  ],
  "heading": 0,
  "description": "A low Usonian Automatic house with a staggered block plan, perforated clerestory, central chimney and open carport.",
  "footprint": [
    31,
    23
  ],
  "estimates": [
    "Conceptual massing at the Qualla coordinate. No separate mapped footprint identified in the local tiles. Orientation, unit count and stagger, perforations, color, roof terraces and carport are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/theodore-a-pappas-house-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Theodore and Bette Pappas spent four years building their Frank Lloyd Wright house by hand, block by concrete block, creating Missouri's only Usonian Automatic and a landmark listed on the National Register when it was just fifteen years old. Four-bedroom Wright house with a mortarless modular concrete block system extending across the roof."
    }
  ],
  "camera": [
    0.77,
    0.42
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


 const adobe='ac5c40',cap='95584a',glass='314344',shadow='75402e'
 box(0,-.42,0,30.5,.62,20.22,'a16b52')
 const wings=[[-4,-4,21,11,3.16],[-7,4.7,15.1,6.5,4.19],[6,3,10.72,7.2,3.19]]
 for(let [x,z,w,d,h] of wings){
    box(x,.19,z,w,h-.18,d,adobe)
    box(x,h-.68,z,w+.08,.56,d+.09,glass)
    box(x,h-.06,z,w+1.73,.47,d+1.65,cap)
    box(x,h+.4,z,w+1.44,.1,d+1.41,'b59c87')
    for(let i=-2;i<=2;i++)box(x+.15*i*w,.28,z+d/2,w*.13,h-1.22,.23,glass)
    if(L)for(let s of [-1,1]){
      for(let j=1;j<h/.36-2;j++){
        box(x,.36*j,z+s*d/2,w+.06,.017,.09,shadow)
        box(x+s*w/2,.36*j,z,.09,.017,d-.01,shadow)
      }
      for(let k=0;k<w/.66;k++)box(x-w/2+.66*k,h-.72,z+s*(d/2+.08),.23,.66,.12,adobe)
      if(L===3)for(let k=0;k<w/.64;k++)box(x-w/2+.64*k,.21,z+s*d/2,.021,h-.92,.105,shadow)
      if(L>1)for(let k=0;k<d/.64;k++)box(x+s*w/2,.21,z-d/2+.64*k,.1,h-.92,.02,shadow)
    }
 }

 box(-2,.18,1,4.1,5.33,3.64,adobe)
 box(-2,5.46,1,4.34,.27,3.85,shadow)
 box(10.23,2.97,-5.07,10.09,.38,9.47,cap)
 for(let z of [-8.73,-1.45])box(14.14,.18,z,.73,2.85,.69,adobe)



  for(let s of [-1,1]){box(-2+.924*s,5.646,1,.889,1.133,.966,adobe);box(-2+.924*s,6.698,1,1.096,.178,1.084,'826c5c')}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
