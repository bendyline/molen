// Salvation Mountain — Stepped adobe hillside with a white cross, a red heart, painted lettering, flower banks and a yellow trail.
export const site = {
  "id": "salvation_mountain",
  "title": "Salvation Mountain",
  "anchor": [
    -115.47262402,
    33.2540539
  ],
  "heading": 87,
  "description": "Stepped adobe hillside with a white cross, a red heart, painted lettering, flower banks and a yellow trail.",
  "footprint": [
    66,
    60
  ],
  "estimates": [
    "Model the west face as tapering painted terraces and represent the side chambers as arched domes. Colours, letter spacing, flower patterns and paths are illustrative."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/salvation-mountain-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Leonard Knight spent nearly three decades building a fifty-foot mountain of adobe, tires, and thousands of gallons of paint in the California desert, driven by nothing more than a desire to tell the world that God is love."
    },
    {
      "url": "https://www.openstreetmap.org/way/752866262",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Mapped artwork spans about 67 by 72 m. The west approach faces the sign and parking area."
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


 const paint=['c25739','d38a44','f3c947','629a66','388eac','ede4ce','b63f43']
 for(let k=0;k<6;k++){
   const y=k*2.3,w=29-k*3.8,d=25-k*3.5
   profile(-4,-2,[[k?y-.22:-2,w,d],[y+1.35,w-.72,d-1],[y+2.34,w-2.32,d-2.1]],k<2?['bda77e',paint[k+2]]:['f6ead4',k===5?'ece2ca':'70afc2'],S(10,17,32,55),.044)
   if(L)for(let i=0;i<S(0,9,21,37);i++){
     const t=.35+2.38*(i+.5)/S(0,9,21,37),x=-4+(w-2.5)*cos(t),z=-2+(d-2.3)*sin(t)
     if(Math.abs(x+4)<(k===4||k===5?7.9:3))continue
     rock(x,y+1.2,z,.69,1.68,.64,paint[(i+k)%7],S(0,4,6,10),.05)
   }
 }
 box(-4,13.5,-2,.52,5,.56,'faffee')
 box(-4,16.8,-2,3.05,.57,.63,'f9f8ef')
 for(let s of [-1,1])rock(-4+1.6*s,7.8,12.3,2.1,3.5,1.12,'cf3448',S(6,9,14,20))
 for(let i=0;i<5;i++)box(-4,6.1+i*.4,14.5-i*.38,.8+i*1.11,.65,.86,'cb2431')
 for(let i=0;i<11;i++)box(-4+1.05*sin(i*.62),-.6+i*.61,23-i*.94,2.7,1.03,1.21,'f6c72f')
 for(let i=0;i<3;i++){rock(19+3*i,-1,-14+i*9,6,8+i,6,['dbad77','8dbece','e1cba3'][i])
 if(L)rock(19+3*i,-.4,-9+i*9,2,5.4,1.26,'513b2c')}
 if(L>=2){
 // Painted three by five capitals.
 const letters=['75557','75557','65556','72227','74717','44447','75557','55552','74747']
 letters[0]='74757'
 for(let [j,row] of letters.entries())for(let i=0;i<5;i++)for(let k=0;k<3;k++)
 if(Number(row[i])&(4>>k))box(-10.8+j*1.39+(j>2?.73:0)+(j>4?.73:0)+k*.33,10.8+(4-i)*.34,7.8+.37*i,.35,.37,.62,'b83131')
 }


  function exteriorDetails(){
    if(L>1)for(let i=0;i<18;i++){
 const a=i*tau/18;
 rock(-4+3.16*cos(a),8.16+1.56*sin(a),13.04-.81*sin(a),.34,.49,.32,i%2?'e54466':'e5839a',S(0,5,7,10),.046);
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
