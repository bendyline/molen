// Waitomo Glowworm Cave — Water-level cutaway through the Waitomo glowworm grotto with a guided boat below a field of blue pinpoints.
export const site = {
  "id": "waitomo_glowworm_cave",
  "title": "Waitomo Glowworm Cave",
  "anchor": [
    175.10326822,
    -38.26172526
  ],
  "heading": 180,
  "description": "Water-level cutaway through the Waitomo glowworm grotto with a guided boat below a field of blue pinpoints.",
  "estimates": [
    "Schematic grotto mouth and boat. Cyan patches and their reflection suggest light using diffuse color. Dimensions, positions and extent are illustrative."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/waitomo-glowworm-cave-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A limestone cave in the North Island's King Country where thousands of bioluminescent larvae turn an underground grotto into a constellation, first explored by candlelight in 1887 by a local Maori chief and a British surveyor. Limestone formations above a boat tour lit by glowworms."
    },
    {
      "url": "https://www.openstreetmap.org/node/1123061417",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Mapped cave south of the visitor centre."
    }
  ],
  "camera": [
    0.13,
    0.2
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


 const [w,h,d,exponent,lean,seed,pale,tone,deep]=[11,9,19,.75,.06,5,'786a60','62574f','161f31']
 // A vaulted shell with a continuous soffit, shoulders, outer brow and buried returns.
 const n=S(10,18,36,70),rows=S(3,4,8,15)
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
 if(L)for(let i=0;i<S(0,4,22,90);i++){
   const u=.034+.109*(.55+.45*sin(i*13))
   rock(w*(.76+cos(9*i)*.41)*(i%2?-1:1),.02*h,d*(.43+.33*cos(i*4)),w*u,h*u,d*u,i%2?pale:tone,S(0,4,6,9))
 }

 profile(0,1,[[.34,12.1,15],[.62,12.15,15.1]],'185368',S(9,15,31,75),.067)
 profile(-1.2,4,[[.6,1.09,2.63],[1.17,1.32,3.12],[1.24,1.37,3.14]],['612c18','cb8a37'],S(8,13,20,30))
 for(let i=0;i<4;i++){
   box(-1.2,1.21,2.45+i,1.94,.14,.41,'9b652d')
   if(L)for(let x of [-1.66,-.72]){
     box(x,1.33,2.46+i,.47,.52,.36,i%2?'802f18':'29323c')
     rock(x,1.84,2.46+i,.16,.28,.16,'bc8264',6)
   }
 }
 for(let i=0;i<S(5,19,67,145);i++){
    const x=7*sin(i*19),z=-5+6*cos(i*8.33),y=7.1-.26*Math.abs(x)+z*.14,r=.3+.23*sin(i)
    profile(x,z,[[y-r*3,.033],[y,r*.6],[y+4,r]],i%4?'3e4446':'675649',S(4,6,8,12),.12)
 }
 for(let i=0;i<S(15,60,295,1380);i++){
   const x=7.12*sin(i*77.178),z=-5+5.76*cos(i*35.783),y=5.98-.033*x*x+.14*z+.53*sin(i*9.67),r=S(.156,.09,.057,.036)
   profile(x,z,[[y-r,.013],[y,r],[y+r,.013]],i%3?'56d9fe':'c2faff',4)
   if(L&&i%3===1)box(x,.619,7+z,r,.013,r*5,'45aaba')
 }



}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
