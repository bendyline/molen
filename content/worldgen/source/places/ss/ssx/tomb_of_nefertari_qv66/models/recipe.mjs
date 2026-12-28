// Tomb of Nefertari — An open section of QV66 with a descent, painted pillared burial hall and carved alcoves.
export const site = {
  "id": "tomb_of_nefertari_qv66",
  "title": "Tomb of Nefertari",
  "anchor": [
    32.59271796,
    25.72809881
  ],
  "heading": 171,
  "description": "An open section of QV66 with a descent, painted pillared burial hall and carved alcoves.",
  "estimates": [
    "Schematic section above grade. Column figures, star bands and colors are original geometric motifs. No claim to reproduce historical inscriptions or the exact floor plan."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/tomb-of-nefertari-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Ramesses II built the most beautiful tomb in Egypt for the wife he called the one for whom the sun shines, and her painted walls still glow. About 5,200 square feet of wall paintings in red, blue, green and gold."
    },
    {
      "url": "https://www.openstreetmap.org/way/1239469212",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "QV66 outline and position in the Valley of the Queens. The story coordinate points across the Theban hills."
    }
  ],
  "camera": [
    0.57,
    0.85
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


 const limestone='dab783',plaster='f5dfb2',blue='233357',red='ab4528',gold='edb144'
 box(0,-.42,-1,13,.7,12.3,limestone)
 box(0,-.41,6,5.4,.68,4.2,limestone)
 for(let s of [-1,1]){
   box(s*5.96,.25,-1,1.08,3.98,12.3,limestone)
   box(s*3.62,.26,4.64,4.75,3.9,.81,plaster)
   box(s*2.05,.13,6.33,1.32,3.7,3.64,limestone)
   box(s*4.11,3.4,-1,2.87,.39,10.57,blue)
 }
 box(0,.22,-6.7,10.98,4.02,.83,plaster)
 for(let i=0;i<9;i++)box(0,.24,4.1+i*.45,2.84,.24+i*.31,.48,limestone)
 for(let x of [-2.44,2.44])for(let z of [-3.13,1.21]){
   box(x,.27,z,1.15,3.42,1.15,plaster)
   for(let i of [0,1,2])box(x,.29+i*1.37,z,1.24,.29,1.24,[red,gold,blue][i])
   if(L) for(let s of [-1,1]){
      box(x,.84,z+s*.59,.41,1.49,.07,'138687')
      box(x,2.25,z+s*.6,.31,.45,.11,red)
      box(x,2.66,z+s*.59,.55,.18,.16,gold)
   }
 }
 box(0,.25,-1,2.56,.1,4.12,'74533d')
 if(L){
   for(let i=-7;i<=7;i++){
     box(.67*i,.42,-6.26,.54,.52,.15,red)
     box(.67*i,1.35,-6.24,.18,1.54,.14,i%2?blue:'0e8887')
     box(.67*i,2.83,-6.23,.31,.33,.15,gold)
   }
   for(let s of [-1,1])for(let i=0;i<S(0,8,15,30);i++)for(let j=0;j<S(0,4,9,15);j++){
     let x=s*(2.84+2.55*j/S(0,4,9,15)),z=-6+10.26*i/S(0,8,15,30)
     profile(x,z,[[3.77,.106],[3.81,.08]],gold,5,.04)
   }
 }



}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
