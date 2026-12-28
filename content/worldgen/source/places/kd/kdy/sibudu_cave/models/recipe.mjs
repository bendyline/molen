// Sibudu Cave — A sandstone ledge with an open stepped excavation through the Sibudu occupation sequence.
export const site = {
  "id": "sibudu_cave",
  "title": "Sibudu Cave",
  "anchor": [
    31.08596626,
    -29.52229562
  ],
  "heading": 0,
  "description": "A sandstone ledge with an open stepped excavation through the Sibudu occupation sequence.",
  "estimates": [
    "Schematic excavation section, open to view. The cut and sediment lenses are interpretive. The surrounding terrace is cropped."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/sibudu-cave-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A sandstone shelter above the Tongati River in KwaZulu-Natal holds evidence of the world's earliest bone arrows, the oldest known use of insecticidal bedding, and a technological record that rewrites the timeline of human ingenuity. Six metres of stratified deposits and evidence of ochre and early arrows."
    },
    {
      "url": "https://www.openstreetmap.org/node/14296633555",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Mapped cave above the Tongati valley."
    }
  ],
  "camera": [
    0.47,
    0.67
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


 const [w,h,d,exponent,lean,seed,pale,tone,deep]=[12,8,11,.77,-.13,7,'b09876','825542','654236']
 // A vaulted shell with a continuous soffit, shoulders, outer brow and buried returns.
 const n=S(12,24,48,80),rows=S(3,5,9,16)
 const vertex=(i,j,outer)=>{
  const t=i*Math.PI/n,f=j/rows,co=cos(t),si=sin(t)
  const facet=.056*sin(7*t+seed)+.052*cos(11*t-f*2)+.039*sin(23*t+f*3+seed)
  const x=w*(co*(outer?1.93-.3*f:1-.36*f)*(1+facet)+.09*sin(4*t+seed)+lean*si)
  const y=h*(Math.pow(si,exponent)*(outer?1.37-.16*f:1-.43*f)*(1+facet)+.076)-h*(si<.001?.25:0)
  const z=d*(-f+.056*sin(8*t+f*1.2+seed)+.053*cos(t*5+f)+(outer?.05-.32*f:0))
  return [x,y,z]
 }
 const patch=(a,b,c,d,color,f=1)=>{
  tri(out,'wall',a,c,b,shade(color,f));tri(out,'wall',a,d,c,shade(color,f*.974))
 }
 for(let i=0;i<n;i++){
  for(let j=0;j<rows;j++){
    const a=(u,v,k)=>vertex(i+u,j+v,k), variation=1+.082*cos(41*i+seed+j)
    patch(a(0,0,1),a(1,0,1),a(1,1,1),a(0,1,1),pale,variation)
    patch(a(0,0,0),a(0,1,0),a(1,1,0),a(1,0,0),deep,variation*(1-j/rows*.64))
    if(j===0)patch(a(0,0,0),a(1,0,0),a(1,0,1),a(0,0,1),tone,variation)
    if(j===rows-1)patch(a(0,1,0),a(0,1,1),a(1,1,1),a(1,1,0),deep)
    if(!i)patch(a(0,0,0),a(0,0,1),a(0,1,1),a(0,1,0),deep)
    if(i===n-1)patch(a(1,0,0),a(1,1,0),a(1,1,1),a(1,0,1),deep)
  }
 }
 rock(0,-.18*h,-d*.91,1.13*w,h*1.16,d*.45,'372c25',S(7,12,21,36),.048)
 profile(0,0,[[-.19*h,1.78*w,d*1.18],[.009*h,1.67*w,d*1.07],[.06*h,1.3*w,d*.94]],deep,S(10,18,28,54),.073)
 for(let s of [-1,1]){
  for(let i=0;i<S(2,6,13,24);i++){
   const t=i/S(2,6,13,24)
   rock(s*w*(1.47-.29*t),h*(t*.64-.19),d*(.07+.09*cos(7*t)),w*(.53-.15*t),h*(.48+.09*sin(14*t)),.25*d,i%3?pale:tone,S(5,7,10,15),.16)
  }
 }
 if(L)for(let i=0;i<S(0,10,41,110);i++){
   const u=.034+.109*(.55+.45*sin(i*13))
   rock(w*(.76+cos(9*i)*.41)*(i%2?-1:1),.02*h,d*(.43+.33*cos(i*4)),w*u,h*u,d*u,i%2?pale:tone,S(0,4,6,9))
 }

 for(let i=0;i<S(4,8,20,36);i++){
   const t=i/S(4,8,20,36),thick=5.8/S(4,8,20,36)
   const c=['885236','c49569','975031','583f32','86705e'][i%5]
   box(-5.3,.18+t*5.8,3.5,4.6,thick+.01,9.6-.13*sin(32*t),c)
   box(.65,.2+t*5.8,.1,7.4,thick+.01,2.8+.21*sin(21*t),c)
   box(4.12,.19+t*5.8,4,2.4,thick+.01,6.8, c)
 }
 for(let j=0;j<5;j++)box(0,.4,1.83+j,5.99,3.9-j*.89,.98,'905f45')
 if(L)for(let x of [-3.48,3.61]){
   for(let j=0;j<12;j++)box(x,6+j*.17,6,.13,.17,.13,j%2?'f9eee3':'bc4025')
   for(let k=0;k<6;k++)box(x,6,k-.2,.08,.5,.08,'d5c8a6')
 }


}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
