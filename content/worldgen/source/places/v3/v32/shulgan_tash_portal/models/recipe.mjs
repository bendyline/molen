// Shulgan-Tash Cave — A weathered arch above Blue Lake, a spring outflow and birches along the banks.
export const site = {
  "id": "shulgan_tash_portal",
  "title": "Shulgan-Tash Cave",
  "anchor": [
    57.06518885,
    53.04374376
  ],
  "heading": 20,
  "description": "Shulgan-Tash limestone mouth with a shaded recess, dark water and broken stone banks.",
  "estimates": ["Only the visible entrance is intended. The depth of the shadowed recess, fracture pattern, approach and transition into the hillside are estimated. No subterranean survey was used."],
  "sources": [
    {
      "url": "https://qualla.com/a/shulgan-tash-cave-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A river cave in the southern Urals where, in 1959, a man searching for bats found Ice Age paintings of mammoths, rhinos and horses, proving that Palaeolithic cave art was not confined to France and Spain. The Portal reaches about 30 m. The underground Shulgan emerges at Blue Lake."
    },
    {
      "url": "https://www.openstreetmap.org/node/803980098",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "The entrance and the head of the mapped Shulgan river coincide. The mouth looks south-southwest down the valley."
    }
  ],
  "camera": [
    0.12,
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

 const [w,h,d,exponent,lean,seed,pale,tone,deep]=[15,29,22,0.69,0.08,3,"aaa998","716f5e","44463a"]
 // A vaulted shell with a continuous soffit, shoulders, outer brow and buried returns.
 const n=S(16,34,74,151),rows=S(4,8,17,46)
 const vertex=(i,j,outer)=>{
  const t=i*Math.PI/n,f=j/rows,co=cos(t),si=sin(t)
  const facet=.036*sin(7*t+seed)+.025*cos(11*t-f*2)+.016*sin(23*t+f*3+seed)
  const x=w*(co*(outer?1.86-.27*f+.1*cos(5*t+f*7):1-.36*f)*(1+facet)+.09*sin(4*t+seed)+lean*si)
  const y=h*(Math.pow(si,exponent)*(outer?1.32-.15*f+.029*sin(7*t+4*f+seed):1-.43*f)*(1+facet)+.076)-h*(si<.001?.25:0)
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
    if(j===rows-1)patch(a(0,1,0),a(0,1,1),a(1,1,1),a(1,1,0),deep)
    if(!i)patch(a(0,0,0),a(0,0,1),a(0,1,1),a(0,1,0),deep)
    if(i===n-1)patch(a(1,0,0),a(1,1,0),a(1,1,1),a(1,0,1),deep)
  }
 }
 // Follow the reveal all the way from the recess to the sunlit brow.
 const steps=S(3,6,13,24)
 const lip=(i,k)=>{
  const a=vertex(i,0,0),b=vertex(i,0,1),u=k/steps,t=Math.PI*i/n
  const f=sin(Math.PI*u),s=8*u+3*sin(t*3+seed)+t
  const joints=.074*sin(s*2)+.038*cos(8*s+t*9)+.009*sin(37*s+t*63)
  return [a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1]),a[2]+u*(b[2]-a[2])+d*f*(.07+joints)]
 }
 for(let i=0;i<n;i++){
   for(let j=0;j<steps;j++){
    const band=7*(j+.5)/steps+3*sin((i+.5)/n*9.42+seed)
    patch(lip(i,j),lip(i+1,j),lip(i+1,j+1),lip(i,j+1),cos(band*2)<-.68?tone:pale,.82+.156*j/steps+.065*cos(band*7))
   }
   const a=vertex(i,rows,0),b=vertex(i+1,rows,0),c=[0,-.15*h,-d*1.15]
   tri(out,'wall',a,b,c,shade(deep,.24))
   tri(out,'wall',c,b,a,shade(tone,.8))
 }
 // Broken stones sit directly in the terrain at the toe of the outcrop.
 for(let i=0;i<S(6,18,52,122);i++){
    const u=.018+.13*Math.pow(.5+.5*cos(i*21+seed),3)
    const x=(i%2?-1:1)*w*(.75+.66*(.5+.5*sin(i*17)))
    const z=d*(.18+.24*cos(i*23))
    rock(x,-u*h*.22,z,w*u,h*u*.78,d*u*.83,i%3?pale:tone,S(4,6,9,13),.18)
 }
 // The outflow occupies a shallow channel at grade.
 const N=S(6,15,34,66)
 const bank=(i,side)=>{
  const t=i/N
  return [w*((.66-.51*t*t)*side+.09*sin(9*t+side)+.031*cos(25*t+side)),.095+.01*cos(t*4),d*(1.52*t-.76)]
 }
 for(let j=0;j<N;j++){
   const a=bank(j,-1),b=bank(j,1),c=bank(j+1,1),e=bank(j+1,-1)
   patch(a,b,c,e,j<N*.53?'20403d':'295957')
   patch(e,c,b,a,'26514a')
   if(L)for(const p of [a,b])rock(p[0],-.36,p[2],w*(.05+.04*sin(j+5)),.58+.35*sin(j*7),d*1.42/N,j%2?'747665':'505748',S(0,5,9,13))
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
