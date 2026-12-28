// Cave of Altamira — A cutaway of the Altamira polychrome ceiling with ochre bison across rounded bosses.
export const site = {
  "id": "altamira_polychrome_chamber",
  "title": "Cave of Altamira",
  "anchor": [
    -4.11975,
    43.37684563
  ],
  "heading": 180,
  "description": "A cutaway of the Altamira polychrome ceiling with ochre bison across rounded bosses.",
  "estimates": [
    "Surface display of a representative chamber. Fold a 10.8 m panel into view on the rear face for legibility. Animal silhouettes are original illustrations of the reported subjects. Location, proportions and arrangement inside the cave are estimates."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/cave-of-altamira-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Home to the first recognized prehistoric cave paintings in Europe, Altamira's polychrome bison stunned the world in 1880 and nearly destroyed their discoverer's reputation before science caught up with the truth. "
    },
    {
      "url": "https://www.openstreetmap.org/node/418842011",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Follow the mapped cave point. Open the illustrative section toward the downhill side."
    }
  ],
  "camera": [
    0.06,
    0.18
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

 const [w,h,d,exponent,lean,seed,pale,tone,deep,limestone]=[6.8,4.6,5.1,0.38,0.05,1,"bd996a","d5ae78","6b4732","e2bc8a"]
 // A vaulted shell with a continuous soffit, shoulders, outer brow and buried returns.
 const n=S(12,24,48,80),rows=S(3,5,9,16)
 const vertex=(i,j,outer)=>{
  const t=i*Math.PI/n,f=j/rows,co=cos(t),si=sin(t)
  const facet=.056*sin(7*t+seed)+.052*cos(11*t-f*2)+.039*sin(23*t+f*3+seed)
  const x=w*(co*(outer?1.93-.3*f:1-.36*f)*(1+facet)+.09*sin(4*t+seed)+lean*si)
  const y=h*(Math.pow(si,exponent)*(outer?1.37-.16*f:1-.43*f)*(1+facet)+.076)-h*(si<.001?.25:0)
  const z=d*(-f+.056*sin(8*t+f*1.2+seed)+.053*cos(t*5+f)+(outer?.05-.32*f:0))
  return [x,y,z]
 }
 const patch=(a,b,c,d,color,f=1)=>{
  tri(out,'wall',a,c,b,shade(color,f));tri(out,'wall',a,d,c,shade(color,f*.974))
 }
 for(let i=0;i<n;i++){
  for(let j=0;j<rows;j++){
    const a=(u,v,k)=>vertex(i+u,j+v,k), variation=1+.082*cos(41*i+seed+j)
    patch(a(0,0,1),a(1,0,1),a(1,1,1),a(0,1,1),pale,variation)
    patch(a(0,0,0),a(0,1,0),a(1,1,0),a(1,0,0),deep,variation*(1-j/rows*.64))
    if(j===0)patch(a(0,0,0),a(1,0,0),a(1,0,1),a(0,0,1),tone,variation)
    if(j===rows-1)patch(a(0,1,0),a(0,1,1),a(1,1,1),a(1,1,0),deep)
    if(!i)patch(a(0,0,0),a(0,0,1),a(0,1,1),a(0,1,0),deep)
    if(i===n-1)patch(a(1,0,0),a(1,1,0),a(1,1,1),a(1,0,1),deep)
  }
 }
 rock(0,-.18*h,-d*.91,1.13*w,h*1.16,d*.45,'372c25',S(7,12,21,36),.048)
 profile(0,0,[[-.19*h,1.78*w,d*1.18],[.009*h,1.67*w,d*1.07],[.06*h,1.3*w,d*.94]],deep,S(10,18,28,54),.073)
 for(let s of [-1,1]){
  for(let i=0;i<S(1,5,13,24);i++){
   const t=i/S(2,6,13,24)
   rock(s*w*(1.47-.29*t),h*(t*.64-.19),d*(.07+.09*cos(7*t)),w*(.53-.15*t),h*(.48+.09*sin(14*t)),.25*d,i%3?pale:tone,S(5,7,10,15),.16)
  }
 }
 if(L)for(let i=0;i<S(0,5,28,70);i++){
   const u=.034+.109*(.55+.45*sin(i*13))
   rock(w*(.76+cos(9*i)*.41)*(i%2?-1:1),.02*h,d*(.43+.33*cos(i*4)),w*u,h*u,d*u,i%2?pale:tone,S(0,4,6,9))
 }
 const dark='362920',ochre='b36e3c'
 // A tilted ochre panel is displayed vertically inside the cut section for readability.
 box(0,.24,-1.72,10.8,4.12,1.26,limestone)
 for(let i=0;i<5;i++)rock(-5.7+i*2.79,-.56,-2.31,2.6,4.5+.7*cos(i),1.16,i%2?tone:pale,S(5,7,9,19))
 const panel=(x,y,k,mirror,kind)=>{
   const point=(u,v,w)=>[x+u*k*mirror,y+v*k,w]
   const mark=(a,b,c,d,r=.046,color=dark,z=-.954)=>beam(point(a,b,z),point(c,d,z),k*r,color)
   const mass=(u,v,a,b,c,w=-1.04)=>rock(x+u*k*mirror,y+(v-b)*k,w,a*k,2*b*k,.108,c,S(4,5,9,13),.036)
   if(kind==='bison'){
     mass(0,0,1.1,.54,'863f25')
     mass(.61,.34,.56,.43,'69301d',-1.01)
     mass(1.16,-.18,.49,.43,dark,-1)
     if(L){
       mark(.99,.22,1.2,.58,.052);mark(1.2,.58,1.37,.67,.035)
       mass(1.27,-.14,.051,.048,'dfbc80',-.89)
       mark(.84,-.4,1.17,-.76,.084)
       for(let j=-5;j<=5;j++)mark(j*.174,.17+.11*sin(j),.16*j,-.31,.032,ochre,-.927)
     }
   }else{
     const rhino=kind==='rhino'
     mass(0,0,1.16,rhino?.53:.34,dark)
     mass(1.11,.09,.49,.32,dark,-1.01)
     if(L){
       mass(.01,.018,1.03,rhino?.41:.259,limestone,-.987)
       mass(1.09,.091,.39,.23,limestone,-.967)
       mass(1.17,.18,.05,.05,dark,-.852)
       mark(.87,.34,.84,.5)
       if(rhino){mark(1.51,.09,1.86,.59,.073);mark(1.35,.19,1.43,.47)}
       else {mark(-1.04,0,-1.47,-.58);mark(-1.47,-.58,-1.91,-.31)}
     }
   }
   if(L>1)for(let t of [-.78,.71])for(let off of [-.13,.12]){
     mark(t+off,-.2,t+off*1.3,-.66,.067)
     mark(t+off*1.3,-.66,t+off*2+.12,-.94,.045)
   }
 }
panel(-2.3,2.82,1.21,1,'bison')
 panel(2.2,2.68,1.38,-1,'bison')
 if(L)panel(.12,1.22,.6,1,'bison')

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
