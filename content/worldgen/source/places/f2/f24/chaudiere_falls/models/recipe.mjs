// Chaudière Falls — Chaudière’s arc of falling water, ribbed spillway and pale plunge pool beneath the curved Ring Dam.
export const site = {
  "id": "chaudiere_falls",
  "title": "Chaudière Falls",
  "anchor": [
    -75.72222,
    45.42056
  ],
  "heading": 0,
  "description": "Chaudière’s arc of falling water, ribbed spillway and pale plunge pool beneath the curved Ring Dam.",
  "estimates": [
    "A representative flowing state of the gated falls. Upstream level, gate widths, pier spacing and foam pattern are approximations. Water heights use the local terrain control and an estimated ten metre drop."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/chaudi-re-falls-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Where the Ottawa River plunges through the heart of Canada's capital, a waterfall sacred to the Anishinaabe for millennia became the engine of an industrial empire - and is now finding its way back to the light."
    },
    {
      "url": "https://www.openstreetmap.org/way/39453398",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Way 39453398 defines the dam, from about 85 m west of the river anchor to the northern and southern returns. Follow its curved western section."
    }
  ],
  "waterCutout": {
    "outlines": [
      [
        [
          -36.58,
          -132.68
        ],
        [
          -51.28,
          -117.68
        ],
        [
          -64.25,
          -101.17
        ],
        [
          -75.34,
          -83.33
        ],
        [
          -84.42,
          -64.39
        ],
        [
          -91.37,
          -44.57
        ],
        [
          -96.12,
          -24.11
        ],
        [
          -98.61,
          -3.26
        ],
        [
          -98.8,
          17.74
        ],
        [
          -96.7,
          38.64
        ],
        [
          -92.33,
          59.18
        ],
        [
          -85.74,
          79.13
        ],
        [
          -77.01,
          98.23
        ],
        [
          -66.24,
          116.26
        ],
        [
          -53.57,
          133.02
        ],
        [
          -39.15,
          148.28
        ],
        [
          -23.15,
          161.88
        ],
        [
          -5.75,
          173.66
        ],
        [
          12.82,
          183.46
        ],
        [
          49.57,
          103.5
        ],
        [
          39.51,
          98.19
        ],
        [
          30.09,
          91.81
        ],
        [
          21.42,
          84.45
        ],
        [
          13.61,
          76.18
        ],
        [
          6.74,
          67.1
        ],
        [
          0.91,
          57.33
        ],
        [
          -3.82,
          46.98
        ],
        [
          -7.38,
          36.18
        ],
        [
          -9.75,
          25.06
        ],
        [
          -10.89,
          13.74
        ],
        [
          -10.79,
          2.36
        ],
        [
          -9.44,
          -8.94
        ],
        [
          -6.87,
          -20.02
        ],
        [
          -3.1,
          -30.75
        ],
        [
          1.81,
          -41.01
        ],
        [
          7.82,
          -50.67
        ],
        [
          14.85,
          -59.62
        ],
        [
          22.81,
          -67.74
        ]
      ]
    ],
    "basis": "Replace the river only under the modeled falling sheet, upstream lip and downstream pool."
  },
  "elevation": 44,
  "camera": [
    1.3,
    0.8
  ]
};
export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_sandstone_raw",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "concrete_plain",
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


 const n=S(13,29,87,154)
 const node=(i,r,h)=>[93-r*cos(-.84+1.99*i/n),h,9+r*sin(-.84+1.99*i/n)]
 function band(i,r,y,R,Y,c){
  const radius=(k,u)=>u===149?149+4*sin(k):u
  const a=node(i,radius(i,r),y),b=node(i+1,radius(i+1,r),y),d=node(i,radius(i,R),Y),e=node(i+1,radius(i+1,R),Y)
  tri(out,'trim',a,b,d,rgb(c));tri(out,'trim',b,e,d,rgb(c))
  const floor=([x,,z])=>[x,-4.5,z],k=rgb('325b5b')
  const wall=(p,q)=>quad4(out,'trim',q,p,floor(p),floor(q),k)
  tri(out,'trim',floor(d),floor(b),floor(a),k)
  tri(out,'trim',floor(d),floor(e),floor(b),k)
  if(r===194)wall(a,b)
  if(R===102)wall(e,d)
  if(!i)wall(d,a)
  if(i===n-1)wall(b,e)
 }
 for(let i=0;i<n;i++){
   band(i,194,10,175,10,'395a62')
   band(i,175,10,166,.18,i%4?'78b8bb':'a5d5d0')
   band(i,166,.18,149,.04,'d6e5d8')
   band(i,149,.04,102,-.03,'345560')
   beam(node(i,177,12.1),node(i+1,177,12.1),1.26,'62686b')
   if(L>1)beam(node(i,177,12.1),node(i,177,13.63),.186,'737573')
   if(L)beam(node(i,177,13.6),node(i+1,177,13.6),.23,'afb7b5')
 }
 for(let i=0;i<=S(13,29,29,29);i++){
   const [x,,z]=node(i*n/S(13,29,29,29),174,0)
   profile(x,z,[[-4,3.1,3.4],[11.9,2.3,2.54],[14.8,1.6,1.82]],'a39480',S(5,7,11,21))
 }
 if(L>1)for(let i=0;i<S(0,0,149,612);i++){
   const [x,,z]=node(n*(i+.5)/S(0,0,149,612),161+5*cos(i),0)
   rock(x,-.37,z,1.9,1.4+sin(i),1.96,'e6eee4',S(0,0,5,8))
 }

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
