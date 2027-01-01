// Yungang Grottoes — Cave 20 with a seated monumental Buddha, attendants and rows of rock-cut niches on a sandstone cliff.
export const site = {
  "id": "yungang_grottoes",
  "title": "Yungang Grottoes",
  "anchor": [
    113.12276252,
    40.11022528
  ],
  "heading": 0,
  "description": "Cave 20 with a seated monumental Buddha, attendants and rows of rock-cut niches on a sandstone cliff.",
  "estimates": [
    "A representative section of the cliff centred on Cave 20. Use a figure about 14 m tall, a recessed arch and regularly spaced niches. Carving detail is interpretive."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/yungang-grottoes-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "One of China's three great Buddhist cave temple complexes, where 51,000 Buddha statues carved into sandstone cliffs in the 5th century represent the fusion of Central Asian and Chinese artistic traditions."
    },
    {
      "url": "https://www.openstreetmap.org/node/5740709321",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Cave 20 lies between Cave 21 to the west and 19 to the east. The alignment of the numbered cave nodes defines the east–west facade."
    }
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

 const sand='c6aa96',sun='d4bda3'
 rock(0,-3,-7,31,23,9,sand,S(9,15,21,39),.055)
 for(let s of [-1,1])rock(17*s,-2,-1,10,21,6.4,'b79c8b',S(7,12,23,39))
 profile(0,3,[[-1,15,6.7],[.46,14.6,6.31]],'ac895e',S(8,14,18,32))
 rock(0,.4,1,8.2,16.3,2.2,'705641')
 for(let i=-1;i<=1;i++){
   const f=i?.6:1,x=i*9.1,z=i?5.4:4,y=.3,detail=S(5,9,15,24)
   const bulge=(a,b,u,v,w,c)=>rock(x+a*f,y+b*f,z,u*f,v*f,w*f,c,detail,.012)
   bulge(0,0,5.9,2.6,3.7,sun)
   bulge(0,2,3.68,6.7,2.75,'cbaa7c')
   bulge(0,7.9,2.29,4.82,2.31,'d5b481')
   bulge(0,11.4,2.33,2.26,2.39,'937453')
   if(L){
     for(let s of [-1,1]){
       bulge(3.17*s,2.77,1.2,5,1.93,'c29d69')
       bulge(2.21*s,8.91,.39,1.9,.7,sun)
       rock(x+s*.93*f,y+10.43*f,z+2.01*f,.66*f,.17*f,.28*f,'7c6043',detail)
     }
     rock(x,y+9.81*f,z+2.22*f,.32*f,1.42*f,.66*f,sun,detail)
     rock(x,y+9.41*f,z+2.11*f,.66*f,.23*f,.27*f,'956647',detail)
     for(let j=0;j<L*3;j++)beam([x-2*f,y+(8-j*.51)*f,z+1.98*f],[x+1.99*f,y+(6.1-j*.47)*f,z+2.48*f],.09*f,'ead1a5')
   }
 }
 if(L)for(let s of [-1,1])for(let i=0;i<4;i++){
   const x=s*(13+i*3)
   rock(x,-1,3,2.3,17+sin(i),2.59,i%2?sand:'bca293',S(0,5,10,16))
   if(L>1)for(let k=-2;k<=2;k++){
       const py=2.893+k*.846+(i%3)*1.51;
       rock(x+k*.346,py,5.331,.722,6.211+k*.973,.461,k%2?'b49985':'c4a997',S(4,6,8,10),.063)
     }
     for(let j=0;j<L+1;j++){
     rock(x,1+j*3.7+(i%2)*.59,5.794,1.1,2.82,.37,'6c5146',S(0,4,9,16))
     if(L>1)rock(x,1+j*3.7+(i%2)*.59,6.131,.53,1.83,.3,sun)
   }
 }

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
