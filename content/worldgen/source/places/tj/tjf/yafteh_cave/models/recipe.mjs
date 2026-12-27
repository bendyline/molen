// Yafteh — A low asymmetric rock shelter over a stepped excavation. Thin ochre and umber bands show the layered deposits.
export const site = {
  "id": "yafteh_cave",
  "title": "Yafteh",
  "anchor": [
    48.21130477,
    33.50824873
  ],
  "heading": 0,
  "description": "A low asymmetric rock shelter over a stepped excavation. Thin ochre and umber bands show the layered deposits.",
  "estimates": [
    "Use a shelter almost three times as broad as its rise. The trial trench and sediment colors explain excavation and do not reconstruct any excavation plan."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/yafteh-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A cave in the Zagros Mountains near Khorramabad whose Upper Palaeolithic layers, around 30,000 to 35,000 radiocarbon years old, hold stone bladelets and ornaments of marine shell, tooth and hematite. Yafteh Cave in the Zagros has deep deposits containing bladelets, marine shells and other ornaments."
    },
    {
      "url": "https://www.openstreetmap.org/node/14208011536",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "The mapped cave lies north of the approach road. Face downslope toward the south."
    }
  ],
  "camera": [
    0.2,
    0.33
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
 function beam(p,q,r,c,slot='wall'){
   const [dx,dy,dz]=q.map((v,i)=>v-p[i]),d=Math.hypot(dx,dy,dz)
   if(d<.00001)return
   const a=Math.atan2(dz,dx),u=[-sin(a),0,cos(a)],v=[dy*cos(a)/d,-Math.hypot(dx,dz)/d,dy*sin(a)/d]
   const ring=b=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>b.map((a,i)=>a+r*(s*u[i]+t*v[i])))
   const A=ring(p),B=ring(q)
   for(let i=0;i<4;i++){let k=(i+1)%4;quad4(out,slot,A[i],A[k],B[k],B[i],rgb(c))}
   quad4(out,slot,...A.reverse(),rgb(c));quad4(out,slot,...B,rgb(c))
 }

 const [w,h,d,exponent,lean,seed,pale,tone,deep]=[11.1,8,13,0.68,-0.28,8,"be976d","997052","745236"]
 // A vaulted shell with a continuous soffit, shoulders, outer brow and buried returns.
 const n=S(12,24,48,80),rows=S(3,5,9,16)
 const vertex=(i,j,outer)=>{
  const t=i*Math.PI/n,f=j/rows,co=cos(t),si=sin(t)
  const facet=.056*sin(7*t+seed)+.052*cos(11*t-f*2)+.039*sin(23*t+f*3+seed)
  const x=w*(co*(outer?1.86-.27*f+.1*cos(5*t+f*7):1-.36*f)*(1+facet)+.09*sin(4*t+seed)+lean*si)
  const y=h*(Math.pow(si,exponent)*(outer?1.32-.15*f+.06*sin(7*t+4*f+seed):1-.43*f)*(1+facet)+.076)-h*(si<.001?.25:0)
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
  // Broken strata wrap the cut at the rear slope, tapering to a scree skirt.
 const strata=S(5,8,8,8)
 for(let i=0;i<strata;i++){
 const t=(i+.5)/strata,u=(t-.5)*3.11
 const reach=1.11+.3*cos(u*1.95+seed*.12)+.17*sin(seed+i*11)
 rock(w*u,-h*.23,-d*(1.14+.088*cos(i*7)),w*(.37+1.62/strata),h*(reach+.27),d*.43,i%3?tone:pale,S(5,6,12,23),.125)
 if(L)rock(w*u,h*reach*.71,-d*(.89+.12*sin(i)),w*(.21+1.18/strata),h*(.38+.13*cos(i*7)),d*.52,i%2?pale:tone,S(0,5,11,22),.188)
 }
 if(L)for(let i=0;i<12;i++){
 const v=i*.981,u=1.07+.68*sin(i*11),side=i%2?1:-1
 rock(side*w*u,-.13*h,-d*(.48+.51*cos(v)),w*(.48+.09*cos(3*i)),h*(1.05+.23*cos(i*5)),.28*d,i%3?tone:pale,S(0,4,9,19),.21)
 }
 rock(0,-.18*h,-d*.91,1.13*w,h*1.16,d*.33,'372c25',S(7,12,21,36),.048)
 profile(0,0,[[-.19*h,1.78*w,d*1.18],[.009*h,1.67*w,d*1.07],[.06*h,1.3*w,d*.94]],deep,S(10,18,28,54),.073)
 for(let s of [-1,1]){
  for(let i=0;i<S(2,6,8,8);i++){
   const t=i/S(2,6,8,8)
   rock(s*w*(1.47-.29*t+.11*sin(22*t+seed)),h*(t*.64-.19),d*(.07+.09*cos(7*t)),w*(.53-.15*t),h*(.48+.09*sin(14*t)),.25*d,i%3?pale:tone,S(5,7,10,15),.16)
  }
 }
 if(L)for(let i=0;i<S(0,8,32,72);i++){
   const u=.034+.109*(.55+.45*sin(i*13))
   rock(w*(.76+cos(9*i)*.41)*(i%2?-1:1),.02*h,d*(.43+.33*cos(i*4)),w*u,h*u,d*u,i%2?pale:tone,S(0,4,6,9))
 }
for(let i=0;i<6;i++){
 const y=.39+.22*i,t=i%2?'ad784f':'e0ae70'
 box(-3.5,y,2.55-i*.24,4.9,.223,6-i*.48,t)
 box(3,y,2.55-i*.19,3.3,.223,6-i*.38,t)
 box(.2,y,-.94,6,.223,1.25,t)
 }
 if(L)for(let x of [-1,1])for(let z of [0,2.35,4.7]){
 beam([x,.4,z],[x,1.55,z],.044,'dfc58c')
 if(z<4)beam([x,1.3,z],[x,1.3,z+2.35],.019,'e2d3ac')
 }


}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
