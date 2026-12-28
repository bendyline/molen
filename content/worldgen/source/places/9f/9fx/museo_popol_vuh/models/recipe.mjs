// Museo Popol Vuh — The campus museum wing with warm brick screens and a shaded gallery opening to a stepped terrace.
export const site = {
  "id": "museo_popol_vuh",
  "title": "Museo Popol Vuh",
  "anchor": [
    -90.50513878,
    14.60802594
  ],
  "heading": 38,
  "description": "The campus museum wing with warm brick screens and a shaded gallery opening to a stepped terrace.",
  "footprint": [
    39,
    29
  ],
  "estimates": [
    "Models the museum section of the shared building. Rear partition, floor elevations, recessed glazing, colors and the ceramic display are interpretive."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/museo-popol-vuh-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Named for the K'iche' Maya creation epic, the Museo Popol Vuh on the campus of Universidad Francisco Marroquin houses one of the world's major collections of Maya art, spanning nine thousand years from Archaic pottery to colonial-era sculpture. Maya ceramics and sculpture displayed on the campus."
    },
    {
      "url": "https://www.openstreetmap.org/node/2074064510",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "The museum marker at Universidad Francisco Marroquín and the northeastern wing containing the museum."
    }
  ],
  "camera": [
    0.43,
    0.43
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


 const brick='ac6949',pale='d9c29b',glass='374b50'
 box(0,-.57,-1,38.92,1.7,27,brick)
 box(0,1.08,-4,38.85,10.98,21,brick)
 box(-4,1.1,8,25,9.1,3.19,glass)
 box(13.86,1.07,8.5,11.18,10.94,7.87,brick)
 box(-3,5.48,8.74,32.1,.58,5.91,pale)
 box(0,10.1,9.2,39.86,.51,7.1,pale)
 box(0,12,-1,39.79,.37,27.8,'b1967a')
 for(let i=0;i<7;i++){
   box(-18+i*4.11,1.11,11.3,.82,9.53,1.09,brick)
   box(-5,.01,12.5+i*.37,9.7,1.18-.16*i,.43,pale)
   box(i*5.32-16,11.36,-1,1.17,1.42,17,'64757b')
 }
 for(let s of [-1,1])for(let j=0;j<5;j++) box(s*19.41,3,-11.2+j*3.64,.21,5.97,1.24,glass)
 if(L)for(let i=0;i<4;i++){
   const x=-16+i*3
   box(x,1.1,10.26,.81,1.04,.81,pale)
   profile(x,10.26,[[2.13,.23],[2.52,.46],[2.83,.42],[2.98,.27],[3.22,.3]],['773b2e','c88745','342d29','93452c'],S(6,9,16,32))
 }
 if(L)for(let i=0;i<S(0,15,40,76);i++)box(9.25+i*9.6/S(0,15,40,76),2,12.46,.085,7.82,.27,'884a36')


}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
