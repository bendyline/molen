// Computer History Museum — The stepped Mountain View campus with its bowed south front, two gallery blocks and angled atrium.
export const site = {
  "id": "computer_history_museum",
  "title": "Computer History Museum",
  "anchor": [
    -122.07732595,
    37.4143171
  ],
  "heading": 0,
  "description": "The stepped Mountain View campus with its bowed south front, two gallery blocks and angled atrium.",
  "footprint": [
    82,
    134
  ],
  "estimates": [
    "Perimeter follows a simplified outline. Ribbon glazing, screens, entry canopy, service penthouses and interior wing divisions are estimates."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/computer-history-museum-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A converted DEC lobby coat closet grew into the world's largest collection of computing artifacts, housing everything from Babbage's mechanical dreams to Google's first server racks. Computing history collection in Mountain View."
    },
    {
      "url": "https://www.openstreetmap.org/way/31012132",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Mapped height 12.1 metres and the polygon of the former office building with its curved south elevation."
    }
  ],
  "camera": [
    0.7,
    0.52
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
 function beam(p,q,r,c,slot='wall'){
   const [dx,dy,dz]=q.map((v,i)=>v-p[i]),d=Math.hypot(dx,dy,dz)
   if(d<.00001)return
   const a=Math.atan2(dz,dx),u=[-sin(a),0,cos(a)],v=[dy*cos(a)/d,-Math.hypot(dx,dz)/d,dy*sin(a)/d]
   const ring=b=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>b.map((a,i)=>a+r*(s*u[i]+t*v[i])))
   const A=ring(p),B=ring(q)
   for(let i=0;i<4;i++){let k=(i+1)%4;quad4(out,slot,A[i],A[k],B[k],B[i],rgb(c))}
   quad4(out,slot,...A.reverse(),rgb(c));quad4(out,slot,...B,rgb(c))
 }


 const outline=[[-28,-23],[-19,-27],[-18,-23],[-12,-25],[-29,-62],[-21,-66],[-16,-51],[32,-51],[32,-15],[14,-7],[8,13],[39,14],[39,53],[11,53],[13,67],[4,65],[-4,61],[-10,55],[-17,48],[-21,41],[-18,32],[-25,32],[-37,-2],[-29,-6]]

 function solid(out,slot,ring,a,b,color){
    extrude(out,slot,ring,a,b,color,{top:false,bottom:false})
    const faces=ring===outline?[23,0,1,23,1,2,23,2,3,3,4,5,3,5,6,3,6,7,3,7,8,3,8,9,3,9,10,10,11,12,10,12,13,13,14,15,13,15,16,13,16,17,13,17,18,13,18,19,13,19,20,20,21,22,20,22,23,20,23,3,20,3,10,20,10,13]:[0,2,1,0,3,2]
    const p=(i,h)=>[ring[i][0],h,ring[i][1]]
    for(let k=0;k<faces.length;k+=3){
      let [i,j,l]=faces.slice(k,k+3)
      tri(out,slot,p(i,b),p(l,b),p(j,b),color)
      tri(out,slot,p(i,a),p(j,a),p(l,a),color)
    }
 }
 const ivory='e4e6e3',glass='52717e'
 const layer=(y,h,c)=>solid(out,'wall',outline,y,y+h,rgb(c),{bottom:true})
 layer(-.86,12.96,ivory)
 for(let i=0;i<outline.length;i++){
    const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length]
    const d=Math.hypot(u-x,v-z),count=Math.ceil(d/S(100,6,2.35,1.16))
    for(let k=0;k<count;k++){
      const p=(t,y)=>[x+(u-x)*t,y,z+(v-z)*t]
      for(let y of [3.45,8.67]){
        const f=(k+.035)/count,g=(k+.965)/count
        const edge=[p(f,y),p(g,y)].map(([a,_,b])=>[a,b])
        const strip=[...edge,...edge.slice().reverse().map(([a,b])=>[a+(v-z)*.24/d,b-(u-x)*.24/d])]
        solid(out,'wall',strip,y-1.39,y+1.39,rgb(glass),{bottom:true})
      }
      if(L>1)beam(p(k/count,.1),p(k/count,11.6),.18,'83969b')
    }
 }
 box(19,12,32,21,1.69,18,'948e82')
 box(11,12,-32,29,1.74,11,'a6a299')
 box(17,4.39,9,17,.8,12,'eeeadc')
 for(let x of [10,24])box(x,-.22,4,.66,4.66,.66,ivory)
 if(L)for(let k=0;k<7;k++)box(-9+k*3.08,12.06,-2,1.73,.64,16,'7197a4')


  if(L){for(let x=-6;x<=6;x++)box(17+x*1.812,-.074,3.686,.112,14.513,.167,ivory);for(let j=0;j<=7;j++)box(17,1.714+j*1.794,3.639,22.71,.132,.199,ivory);box(17,.117,3.756,15.251,1.471,.473,'b82522')}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
