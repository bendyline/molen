// Mark Twain Cave — An opened section of the limestone maze near the show-cave entrance with narrow cross-passages, marking walls and a guided route.
export const site = {
  "id": "mark_twain_cave",
  "title": "Mark Twain Cave",
  "anchor": [
    -91.33165841,
    39.6887478
  ],
  "heading": 180,
  "description": "An opened section of the limestone maze near the show-cave entrance with narrow cross-passages, marking walls and a guided route.",
  "estimates": [
    "The circulation pattern, exposed beds, wall marks and rails are interpretive. A short cutaway, not a cave survey or complete route."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/mark-twain-cave-wk",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The Missouri cave where young Sam Clemens explored and later immortalized as the setting for Tom Sawyer's adventures - open for tours since 1886, its passages still bearing signatures from Jesse James and Civil War soldiers. Limestone labyrinth with visitors’ signatures on the walls."
    },
    {
      "url": "https://www.openstreetmap.org/node/8043882795",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Mapped cave entrance south of Hannibal, near the locator from Wikipedia."
    },
    {
      "url": "https://en.wikipedia.org/wiki/Mark_Twain_Cave",
      "license": "CC BY-SA, Wikipedia",
      "facts": "Coordinate used only to locate the mapped cave entrance."
    }
  ],
  "camera": [
    0.46,
    0.79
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


 // A jointed bedding plane exposed by a section cut. Narrow passages follow
 // the two intersecting directions of fracture, widening at lost piers.
 const plan=['1111111','1011010','1111011','0110110','1100111']
 const count=S(2,5,11,23),n=S(6,9,16,28)
 const shear=(x,z)=>x+.28*z+.56*sin(z*.57)-1.74
 profile(-1.74,0,[[-1.27,16.9,12.08],[.15,16.5,11.8]],'685642',S(12,24,36,66),.06)
 for(let row=0;row<5;row++)for(let col=0;col<7;col++){
   if(plan[row][col]==='0')continue
   const u=col*3.34-10,z=row*3.9-7.8+.24*sin(col*7.5)
   const x=shear(u,z),height=4.43+.61*sin(row*7+col*4)+.56*cos(4*row-col)
   const rings=Array.from({length:count},(_,j)=>{
     const t=j/(count-1),a=1.4+.14*cos(x+z)+.106*sin(t*19),b=1.66+.12*sin(col*2+row)+.1*cos(t*13)
     return Array.from({length:n},(_,i)=>{
       const k=i*tau/n
       const d=.92+.11*sin(row*7+col*5+3*k+t)+.035*sin(8*k+4*t)
       const shape=v=>Math.sign(v)*Math.pow(Math.abs(v),.55)
       const v=z+b*shape(sin(k))*d
       const h=.016+t*(height+.31*cos(x+z+k)+.15*cos(k*3))+.042*sin(14*t+k)
       return [x+a*shape(cos(k))*d+(v-z)*.26+.15*cos(t*8+col),h,v]
     })
   })

   const colors=['a9906f','927758','a48d76','b8997a','977453','7f6955']
   for(let i=0;i<n;i++){
      const m=(i+1)%n,A=rings[0],B=rings.at(-1)
      tri(out,'wall',[x,.03,z],A[i],A[m],rgb('675742'))
      tri(out,'wall',[x,height+.27,z],B[m],B[i],shade('baa180',1+.06*cos(i)))
      for(let j=1;j<count;j++){
        const a=rings[j-1],b=rings[j],c=shade(colors[j%6],.81+.14*j/count+.09*sin(i+col))
        tri(out,'wall',a[i],b[i],b[m],c)
        tri(out,'wall',a[i],b[m],a[m],c)
      }
   }
   if(L)for(let k=0;k<S(0,3,11,32);k++){
     const a=x+.68*cos(12*k),b=1.27+.42*sin(k*7)
     beam([a,b,z+1.43],[a+.13,b+.12*sin(k),z+1.47],.021,'634636')
   }
 }
 for(let i of [-1,1]){
   for(let z=4;z<10;z++){
     const x=v=>shear(0,v)+i*.47
     if(L)beam([x(z),.12,z],[x(z),1.1,z],.044,'664832')
     beam([x(z),1.09,z],[x(z+1),1.09,z+1],.046,'c59055')
   }
 }
 if(L)for(let i=0;i<21;i++){
   const z=4.11+i*.28
   box(shear(0,z),.14,z,.98,.06,.25,'c8ab79')
 }



}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
