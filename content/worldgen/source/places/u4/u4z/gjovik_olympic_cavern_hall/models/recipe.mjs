// Gjøvik Olympic Cavern Hall — Section through the Gjøvik mountain hall with ice, boards, seating banks and exposed transverse vault ribs.
export const site = {
  "id": "gjovik_olympic_cavern_hall",
  "title": "Gjøvik Olympic Cavern Hall",
  "anchor": [
    10.68434477,
    60.79321797
  ],
  "heading": -64,
  "description": "Section through the Gjøvik mountain hall with ice, boards, seating banks and exposed transverse vault ribs.",
  "estimates": [
    "Above-grade explanatory section with an open face and exposed roof structure. Assumes a 60 by 30 metre rink, estimated vault, orientation and seating."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/gj-vik-olympic-cavern-hall-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The world's largest public cavern hall, carved into a Norwegian mountain for the 1994 Winter Olympics, where the idea began on a restaurant napkin. A 5,500-seat underground arena, 120 metres into the mountain with 25–55 metres of overburden."
    },
    {
      "url": "https://www.openstreetmap.org/node/389566373",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Mapped arena in the hillside."
    }
  ],
  "camera": [
    0.56,
    0.68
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


 const ice='d5ebed',red='bc352a',concrete='89857e',blue='256992'
 box(0,-1,0,86,1.18,58,'756e67')
 box(0,.12,0,60,.32,30,ice)
 for(let i of [-1,0,1]) box(i*8.5,.435,0,.26,.04,29.8,i?blue:red)
 for(let s of [-1,1]){
   box(s*30,.36,0,.28,1.27,30.35,'eee4d0')
   box(0,.36,s*15,60,1.27,.28,'eee4d0')
   const n=S(4,10,17,25)
   for(let i=0;i<n;i++){
     const t=i/n
     box(0,.14,s*(16+11*t),65+t*14,1.22+t*9,11/n+.04,i%3?'366584':'558398')
     box(s*(31+10*t),.15,0,10/n+.04,1.18+t*8.9,31+20*t,i%3?'555f6a':'2e5c78')
   }
   rock(s*43,-1.9,0,5,23,34,concrete,S(7,11,24,48),.063)
   if(L)for(let x=-27;x<=27;x+=9)for(let i=0;i<n;i++)
     box(x,1.35+i*9/n,s*(16+i*11/n),1,.12,11/n,'c8c4b2')
 }
 rock(0,-2,-29,55,25,6,'655e5a',S(9,14,29,60),.076)

 const n=S(5,10,18,24)
 for(let j=-2;j<=2;j++){
   const pt=(i)=>[j*19,13+10*sin(i*Math.PI/n),27*cos(i*Math.PI/n)]
   for(let i=0;i<n;i++)beam(pt(i),pt(i+1),.53,'cbc5b5')
   for(let s of [-1,1])box(j*19,7.71,27*s,1.19,5.65,1.19,concrete)
 }
 if(L){
   for(let [x,z] of [[0,0],[-20,7],[20,7],[-20,-7],[20,-7]]){
     const n=S(0,10,26,48),pt=i=>[x+4.43*cos(i*tau/n),.463,z+4.43*sin(i*tau/n)]
     for(let i=0;i<n;i++)beam(pt(i),pt(i+1),.052,red)
   }
   for(let s of [-1,1]){
     box(26*s,.44,0,.99,1.22,1.8,red)
     box(0,1.54,s*15,60,.18,.42,blue)
   }
 }
 box(0,14,0,6,3.87,5,'202b39')
 beam([0,17.49,0],[0,23,0],.22,concrete)



}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
