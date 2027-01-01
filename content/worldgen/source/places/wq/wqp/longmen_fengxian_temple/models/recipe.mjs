// Longmen Grottoes — Fengxian Temple on the west bank of the Yi, with the enthroned Vairocana, a carved halo, eight flanking figures, niche bands, terrace and approach steps.
export const site = {
  "id": "longmen_fengxian_temple",
  "title": "Longmen Grottoes",
  "anchor": [
    112.47018033,
    34.55273486
  ],
  "heading": -90,
  "description": "Fengxian Temple on the west bank of the Yi, with the enthroned Vairocana, a carved halo, eight flanking figures, niche bands, terrace and approach steps.",
  "estimates": [
    "Model the monumental group only. Set a 55 m cliff front around a central figure of the stated height. The guardian poses, smaller niches, stepped court and weathered limestone tints are interpretive."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/longmen-grottoes-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Along a kilometer of limestone cliffs on the Yi River south of Luoyang, more than 2,300 caves and niches hold almost 110,000 Buddhist statues, from Northern Wei carvings to a giant Tang Buddha said to bear the face of Empress Wu Zetian. The central Buddha stands 17.14 m including the base, with two-metre ears. The river flows north."
    },
    {
      "url": "https://www.openstreetmap.org/node/4223817597",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Use the Fengxian Temple point, south of the Ten Thousand Buddha Cave. The open court faces the river to the east."
    }
  ],
  "camera": [
    0.22,
    0.28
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

 const cliff='948273',stone='bda891',light='d9c8b6'
 rock(0,-4,-7,32,28,9.1,cliff,S(10,19,27,51),.077)
 for(let s of [-1,1])rock(s*23,-2,1,7,23,11,'938477',S(7,10,21,38))
 box(0,-2,5,47,3.12,16,'998776')
 for(let i=0;i<S(4,8,14,18);i++){
 const t=i/S(4,8,14,18)
 box(0,-.65,16-3*t,14, .75+t*1.01,2,'b7a389')
 }
 const n=S(4,6,8,24)
 for(let i=-4;i<=4;i++){
 if(!L&&Math.abs(i)>3)continue;const j=Math.abs(i),x=i*5.18,z=j?4.0+.42*j*j:4.35,f=j?.64:.99
 const part=(u,y,a,h,b,c,o=0)=>rock(x+u*f,1.13+y*f,z+o*f,a*f,h*f,b*f,c,n,.017)
 if(!j){
  rock(0,5.42,1.6,5.72,15.8,1.79,'75624f',S(6,12,24,36))
  profile(0,z,[[1.1,4.88,3.4],[2.7,4.71,3.38],[3.43,5.09,3.54],[4,4.59,3.11]],stone,S(8,13,25,46))
  part(0,2.6,4.77,3.27,3.22,light)
  if(L>1)for(let k=0;k<18;k++){
   const t=tau*k/18
   rock(4.64*cos(t),2.26,z+3.1*sin(t),.7,1.2,.49,k%2?light:stone,n,.046)
  }
 }else if(L)part(0,0,2.42,1.29,1.87,cliff)
 part(0,j?0:4.3,j?2.36:3.22,j?12:8.42,j?1.7:2.43,stone)
 if(!j&&L)profile(x,z,[[12.35,1.15,1.15],[12.84,1.72,1.81],[13.74,2.06,1.97],[15.29,2.13,2],[16.12,2.01,1.98],[16.7,1.66,1.52]],light,S(5,12,22,37),.015)
 else part(0,11.4,j?1.68:2.2,4.47,1.92,light)
 part(0,14.83,j?1.71:2.34,2.48,2,'82705d')
 if(L>1||L&&j===0){
 for(let s of [-1,1]){
  part(s*(j?2.06:2.93),j?4.1:5.1,.81,5.73,1.32,stone)
  part(s*(j?1.47:2.14),12.53,.33,2,.36,light)
  part(s*.82,13.91,.49,.125,.22,'664e3a',1.71)
  if(L>1)part(s*.83,14.21,.66,.16,.21,stone,1.66)
  if(j>=3)beam([x+s*1.2,3,z+1],[x+s*1.1,10,z+1],.114,light)
 }
 part(0,13.13,.28,1.16,.42,light,1.86)
 part(0,12.78,.59,.18,.22,'946b53',1.78)
 if(L>1&&!j)for(let s of [-1,1])for(let k=0;k<4;k++){
 const u=.18+k*.37,y=15.08-.072*k*k*.12
 beam([x+s*u,y,z+1.92],[x+s*(u+.33),y-.038*k,z+1.87-.014*k*k],.072,'a5917f')
 }
 if(L>1)for(let k=0;k<8;k++){
 const y=11-k*.64,v=j?1.27:2.09
 beam([x-1.4*f,y*f+1,z+v*f],[x+1.2*f,y*f+.12,z+v*f],.083,light)
 }
 }
 }
 if(L)for(let s of [-1,1])for(let i=0;i<6;i++){
 const x=s*(7+i*2.41)
 rock(x,-1,-1,3,20+2*cos(i),4.2,i%2?'a48e75':cliff,n)
 if(L>2)for(let k=0;k<5;k++){
 rock(x,13+.97*k,3.28,.38,.86,.25,'594738',n)
 rock(x,13+.97*k,3.49,.21,.51,.16,stone,n)
 }
 }



}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
