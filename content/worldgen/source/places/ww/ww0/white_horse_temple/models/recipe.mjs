// White Horse Temple — White Horse Temple’s north–south sequence of walled courts, tile roofs, red columns and paired pale horses.
export const site = {
  "id": "white_horse_temple",
  "title": "White Horse Temple",
  "anchor": [
    112.59976594,
    34.72375414
  ],
  "heading": 0,
  "description": "White Horse Temple’s north–south sequence of walled courts, tile roofs, red columns and paired pale horses.",
  "footprint": [
    52,
    89
  ],
  "estimates": [
    "A representative central court. Ridge crests, horses, side hall cadence and roof sweep are estimated. Separate international temple groups are excluded."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/white-horse-temple-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Tradition holds this Luoyang temple as the birthplace of Chinese Buddhism, founded in 68 AD after Emperor Ming dreamed of a golden figure and sent emissaries who returned with monks and scriptures carried on white horses."
    },
    {
      "url": "https://www.openstreetmap.org/way/1320400649",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Mapped principal halls 1320400649 and 1320400648 are about 20 m wide and about 40 m apart. Side halls follow the courtyard."
    }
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
 function hip(x,y,z,w,h,d,c,top=.54,over=.1){
   const ring=(u,v,t)=>[[-u,-v],[-u,v],[u,v],[u,-v]].map(([a,b])=>[a+x,t+y,b+z])
   const A=ring(w/2,d/2,0),B=ring(w/2,d/2,over),C=ring(w*top/2,d*.09,h)
   for(let i=0;i<4;i++){let j=(i+1)%4
     quad4(out,'roof',A[i],A[j],B[j],B[i],shade(c,.79))
     quad4(out,'roof',B[i],B[j],C[j],C[i],rgb(c))
   }
   quad4(out,'roof',...A.reverse(),rgb(c));quad4(out,'roof',...C,rgb(c))
 }


 const roof='495650',red='ac392e',wall='d3ac7b'
 box(0,-1.2,0,53,1.37,89,'b5a588')
 for(let [x,z,w,h,d] of [[0,-19,20,6,14],[0,20,21,5,16],[0,39,14,4,6],[-19,0,7,4,36],[19,0,7,4,36],[-17,-33,8,4,10],[17,-33,8,4,10]]){
   box(x,.15,z,w+1,1,d+1,'b8b0a3')
   box(x,1,z,w-1.8,h-1,d-1.5,wall)
   hip(x,h,z,w+2,3.2,d+2,roof)
   if(x===0){
     if(z<30)hip(x,h+2.3,z,w-3,3,d-3,'57675e')
     const b=z<30?h+5.24:h+3.13
     beam([x-w*.36,b,z],[x+w*.36,b,z],.19,'85705b')
     for(let s of [-1,1])beam([x+s*w*.33,b,z],[x+s*w*.43,b+.66,z],.17,'786550')
   }
   if(L){
    for(let j=0;j<=6;j++){
     const a=x+w*(j/6-.5)*.96
     profile(a,z+d*.47,[[1.02,.22],[h+.08,.22]],red,S(4,5,9,15))
     if(j<6)box(a+w*.08,1.09,z+d*.455,w*.12,h*.67,.15,'583921')
    }
    if(L>1)for(let i=0;i<L*9;i++){
      let t=i/(L*9-1)-.5
      beam([x+t*(w+2),h+.12,z+d/2+1],[x+t*(w+2)*.54,h+3.23,z+d*.09+.18],.051,'778176')
    }
   }
 }
 for(let s of [-1,1]){
  box(s*25,.14,0,1.1,3.33,88,red)
  const x=s*8.7
  box(x,.12,41,2,1,3.9,'938674')
  rock(x,2.05,41,.62,1.29,1.61,'eee5cb')
  if(L){rock(x,2.53,42.18,.45,1.81,.56,'ebe2d3');rock(x,3.66,42.57,.42,.71,.76,'f9eedc')}
  for(let k of [-1,1])for(let j of [-1,1])box(x+k*.32,1.05,41+j*.88,.25,1.34,.23,'ded7c3')
 }



if(L){
    for(let j=-1;j<=1;j++)for(let i=0;i<12;i++){
      const t=i*Math.PI/11;
      box(4.038*j+1.192*cos(t),2.692+1.193*sin(t),42.082,.379,.299,.262,'d2b898');
    }
    for(let s of [-1,1])for(let j=0;j<6;j++)box(s*(5.927+j*.352),4.026+j*j*.023,39,.393,.231,7.673,roof);
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
