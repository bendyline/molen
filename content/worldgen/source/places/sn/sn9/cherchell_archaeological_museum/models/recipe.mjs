// Archaeological Museum of Cherchell — Cherchell’s galleries around an open courtyard with a portico facing the square.
export const site = {
  "id": "cherchell_archaeological_museum",
  "title": "Archaeological Museum of Cherchell",
  "anchor": [
    2.19132833,
    36.60833333
  ],
  "heading": -23,
  "description": "Cherchell’s galleries around an open courtyard with a portico facing the square.",
  "footprint": [
    31,
    34
  ],
  "estimates": [
    "The tiled hip roofs, arcade proportions, garden fragments, entry stairs and gallery windows are representative."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/archaeological-museum-of-cherchell-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A small-town museum on the Algerian coast that holds some of the finest Roman and Greek antiquities in all of Africa, relics of the days when Cherchell was Caesarea -- the wealthy capital of Roman Mauretania. Collection of Roman antiquities."
    },
    {
      "url": "https://www.openstreetmap.org/way/172032743",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Museum grounds and the approximately 31 × 34 metre courtyard building."
    }
  ],
  "camera": [
    -0.97,
    0.71
  ]
};
export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_sandstone_raw",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "wood_painted_shingle",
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
 function beam(p,q,r,c,slot='wall'){
   const [dx,dy,dz]=q.map((v,i)=>v-p[i]),d=Math.hypot(dx,dy,dz)
   if(d<.00001)return
   const a=Math.atan2(dz,dx),u=[-sin(a),0,cos(a)],v=[dy*cos(a)/d,-Math.hypot(dx,dz)/d,dy*sin(a)/d]
   const ring=b=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>b.map((a,i)=>a+r*(s*u[i]+t*v[i])))
   const A=ring(p),B=ring(q)
   for(let i=0;i<4;i++){let k=(i+1)%4;quad4(out,slot,A[i],A[k],B[k],B[i],rgb(c))}
   quad4(out,slot,...A.reverse(),rgb(c));quad4(out,slot,...B,rgb(c))
 }
 function hip(x,y,z,w,h,d,c,top=.54,over=.1){
   const ring=(u,v,t)=>[[-u,-v],[-u,v],[u,v],[u,-v]].map(([a,b])=>[a+x,t+y,b+z])
   const A=ring(w/2,d/2,0),B=ring(w/2,d/2,over),C=ring(w*top/2,d*.09,h)
   for(let i=0;i<4;i++){let j=(i+1)%4
     quad4(out,'roof',A[i],A[j],B[j],B[i],shade(c,.79))
     quad4(out,'roof',B[i],B[j],C[j],C[i],rgb(c))
   }
   quad4(out,'roof',...A.reverse(),rgb(c));quad4(out,'roof',...C,rgb(c))
 }


 const white='f0e6ce',red='b05e42',dark='493e3a'
 box(0,-.74,0,30.46,.99,34,'bb9d77')
 for(let s of [-1,1]){
    box(11.63*s,.22,0,7.24,5.9,34,white)
    hip(11.63*s,6.08,0,7.68,1.493,34.65,red,.4)
    box(0,.23,12.24*s,16.09,5.71,9.48,white)
    hip(0,5.92,12.24*s,16.7,1.441,10,red,.8)
    for(let i=-4;i<=4;i++){
      if(Math.abs(i)>1||s>0)box(s*15.27,1.69,i*3.65,.13,2.85,1.27,dark)
      if(Math.abs(i)<4)box(i*3.96,1.67,s*17.01,1.41,2.88,.12,dark)
    }
    box(6.97*s,4.17,0,2.78,.37,15.1,'cf9e75')
    for(let i=-2;i<=2;i++){
      box(5.87*s,.24,i*3.1,.47,4,.46,white)
      if(L)for(let t of [-1,1])beam([5.87*s,3.29,i*3.1],[5.87*s,4.23,i*3.1+t*1.16],.17,'d5b994')
    }
 }

 box(-15.28,.16,0,.27,4.22,5.53,dark)
 box(-16.49,4.79,0,3.38,.55,9.41,white)
 for(let i of [-3.98,-1.48,1.48,3.98])profile(-17.64,i,[[0,.31],[.4,.39],[.6,.29],[4.5,.23],[4.87,.39]],white,S(5,10,18,32))
 if(L)for(let i=0;i<9;i++){
   const x=3*cos(i*3),z=5*sin(i*7)
   profile(x,z,[[.25,.49],[.51,.51],[.62,.33],[2.4+sin(i)*1.22,.28]],'d2b68f',S(4,8,17,30),.05)
 }


  if(L>1)for(let s of [-1,1])for(let i=-3;i<=3;i++){box(i*3.96,4.486,s*17.064,1.584,.157,.227,white);box(i*3.96,1.551,s*17.082,1.538,.178,.308,white)}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
