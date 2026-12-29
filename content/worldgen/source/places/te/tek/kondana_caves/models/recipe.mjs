// Kondana Caves — Kondana’s basalt chaitya with a horseshoe opening, recessed nave, dagoba and fragments of the adjacent cells.
export const site = {
  "id": "kondana_caves",
  "title": "Kondana Caves",
  "anchor": [
    73.38440647,
    18.8393629
  ],
  "heading": 90,
  "description": "Kondana’s basalt chaitya with a horseshoe opening, recessed nave, dagoba and fragments of the adjacent cells.",
  "estimates": [
    "Outer rock, eroded portal, partial flanking cells, pillar spacing and tones are interpretive. The focus is the first chaitya in the group."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/kondana-caves-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A group of 16 Buddhist caves from the 1st century BCE, hidden behind thick forest at the base of Rajmachi Fort, where water damage and time have created a haunting puzzle of early rock-cut architecture. The main hall is about 20.27 by 8.13 m, 8.66 m to crown, with a 2.9 m dagoba and vestiges of the lattice."
    },
    {
      "url": "https://www.openstreetmap.org/node/4982135572",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Mapped entrance at the west-facing scarp."
    }
  ],
  "camera": [
    0.25,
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


 const basalt='534942',lip='a58970',dark='251f1e'
 box(0,-1.4,-6,29,1.47,30,'827163')
 for(let s of [-1,1]){
  rock(9.8*s,-1.8,-10,6.7,15,15,basalt,S(7,12,16,24),.065)
  box(5.05*s,0,-10.3,1.97,9,21,dark)
  for(let i=0;i<2;i++){
    const x=s*(7.7+i*3.9)
    box(x,.07,3-i,3.85,5,2,'75695b')
    box(x,.11,4.05-i,2.4,2.93,.22,'271e19')
    box(x,3.08,4.12-i,3.5,.32,.5,lip)
    if(L)for(let t of [-1,1])box(x+t*1.34,.064,4.21-i,.27,3.09,.41,'9c7c62')
  }
  if(L)for(let i=0;i<12;i++)profile(s*2.6,-1.6-i*1.29,[[.04,.32],[.48,.22],[4.58,.17],[4.79,.32]],'84684e',8)
 }
 rock(0,8.59,-10,13,6,14,'776960',S(7,10,17,29))
 box(0,0,-20.85,12,10,1.2,dark)
 profile(0,-16.4,[[0,1.45],[2,1.45],[2.3,1.6],[3.3,1.1],[3.7,.55],[4.22,.55]],'b49a7d',S(7,12,24,36))

 const N=S(10,22,36,60)
 const pt=(i,z)=>[4.06*cos(i*Math.PI/N),4.61+4.38*sin(i*Math.PI/N),z]
 for(let i=0;i<N;i++){
   beam(pt(i,.43),pt(i+1,.43),.37,lip)
   if(L)for(let k=0;k<(L===3?5:1);k++){
    const P=j=>[(4.52+.174*k)*cos(Math.PI*j/N),4.61+(4.87+.174*k)*sin(Math.PI*j/N),.33-.049*k]
    beam(P(i),P(i+1),.114,k%2?basalt:'937862')
   }
   beam(pt(i+.5,.12),pt(i+.5,-20.4),.45*10/N+.13,dark)
   if(L>1)for(let j=0;j<7;j++)beam(pt(i,-j*2.6),pt(i+1,-j*2.6),.134,'8d765f')
 }
 for(let s of [-1,1]){
   beam(pt(s>0?0:N,.43),[3*s,.02,.43],.46,lip)
   if(L)for(let i=0;i<4;i++)box(s*(1.5+.48*i),.1,.27,.22,3.83,.53,'7c6651')
 }
 box(0,3.85,.19,7.74,.5,1.06,lip)
 if(L)for(let i=0;i<6;i++)box(0,-.72,.86+i*.54,6,.99-i*.12,.66,'977e67')




 if(L>1)for(let s of [-1,1])for(let j=0;j<7;j++){
  let y=5.3+j*.87,x=s*(10.2-.19*j)
  rock(x,y,-1,5.51,.84+.21*cos(j*4),5.1+.56*sin(4*j),j%2?'64564c':'786454',S(5,7,11,21))
  if(L===3)for(let k=0;k<8;k++)rock(x+s*.98*(k-3),y,3.38+.56*sin(4*j),.72,.69,.73,k%2?'695345':'856e59',13)
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
