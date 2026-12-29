// Cabazon Dinosaurs — Dinny’s long rising neck, thick legs and small gift shop door face east. To the north, Mr. Rex stands upright with a spread jaw, tiny bent forelimbs and a long tapering tail.
export const site = {
  "id": "cabazon_dinosaurs",
  "title": "Cabazon Dinosaurs",
  "anchor": [
    -116.77285413,
    33.92047966
  ],
  "heading": 0,
  "description": "Dinny’s long rising neck, thick legs and small gift shop door face east. To the north, Mr. Rex stands upright with a spread jaw, tiny bent forelimbs and a long tapering tail.",
  "footprint": [
    49,
    85
  ],
  "estimates": [
    "Use the long axes of the two mapped footprints and smooth sections scaled to the story dimensions. The stance, door, and gray and green paint are approximate. Seasonal repainting is omitted."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/cabazon-dinosaurs-wk",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Two enormous concrete dinosaurs loom over Interstate 10 in the California desert, the eleven-year obsession of a sculptor who wanted drivers to remember his diner. Dinny is 150 feet long, 45 feet high. Mr. Rex is 65 feet tall."
    },
    {
      "url": "https://www.openstreetmap.org/way/1083077563",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "The elongated east-west footprint of Dinny and its separation from the second dinosaur follow the mapped outlines at the roadside stop."
    },
    {
      "url": "https://www.openstreetmap.org/way/1084676154",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps sequence 123645 dated 2026-10-21, element revision unavailable.",
      "facts": "Mr. Rex footprint extends from the tail to the northwest toward the jaws at its southern end."
    }
  ],
  "camera": [
    -0.86,
    0.42
  ],
  "buildingCutout": {
    "outline": [
      [
        -26,
        27
      ],
      [
        -16,
        26
      ],
      [
        0,
        25
      ],
      [
        6,
        24
      ],
      [
        17,
        28
      ],
      [
        22,
        29
      ],
      [
        22,
        32
      ],
      [
        7,
        34
      ],
      [
        -3,
        36
      ],
      [
        -25,
        36
      ]
    ],
    "minimumCoverage": 0.6,
    "basis": "Follow Dinny’s long narrow footprint. The independently mapped Rex is beyond the footprint."
  }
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

const grey='888e85', moss='687c6d', warm='c1b78e', cream='e9dfc9', dark='251d18'
 // The longitudinal sections wind round the horizontal spine. The tyrannosaur points south.
 function spine(stations,color,turn=false){
 const n=S(6,12,21,36)
 const sections=stations.map(([x,y,z,h,w])=>Array.from({length:n},(_,i)=>{
 const t=tau*i/n,v=y+h*cos(t),u=z+w*sin(t)
 return turn?[-u,v,x]:[x,v,u]
 }))
 for(let i=0;i<n;i++){
 const k=(i+1)%n
 for(let j=1;j<sections.length;j++){
 const a=sections[j-1],b=sections[j]
 const tint=shade(cos(tau*(i+.5)/n)<-.64?warm:color,.96+cos(i*3)*.046)
 tri(out,'wall',a[i],a[k],b[k],tint);tri(out,'wall',a[i],b[k],b[i],tint)
 }
 if(i>0&&i<n-1){
 const a=sections[0],b=sections.at(-1)
 tri(out,'wall',a[0],a[k],a[i],rgb(color))
 tri(out,'wall',b[0],b[i],b[k],rgb(color))
 }
 }
 }
 spine([[-24,1.33,33,.23,.23],[-21,2.1,30,.62,.57],[-16,3.78,30,1.16,.76],[-10,5.71,30,1.86,1.41],[-6,6.12,30,3.12,2.52],[-2,5.91,30,4.26,3.49],[2,5.88,30,4.01,3.21],[5,6.17,30,3.28,2.81],[8,7.04,30,1.91,1.63],[12,8.95,30,1.27,1.27],[16,11.07,30,.92,.85],[18,12.27,30,.94,.92],[19,12.64,30,1.03,.94],[21.22,12.17,30,.7,.76],[21.72,12.16,30,.42,.6]],grey)
 spine([[-40,2.2,7,.37,.35],[-37,3.07,5.4,1,1],[-33,5,3,2.76,1.83],[-30,7.3,2,4.53,2.65],[-28,9.49,1.72,4.68,2.61],[-26,12.64,1.48,3.22,2.04],[-25,15.6,1.35,3.15,1.91],[-24,17.11,1.39,2.61,1.98],[-21,17.77,1.51,1.66,1.72],[-19.89,17.38,1.58,1.19,1.23]],moss,true)
 spine([[-25,14.16,1.41,1.39,1.67],[-23,14.29,1.5,.7,1.44],[-20.14,14.71,1.59,.48,1.12]],moss,true)
 for(let s of [-1,1]){
 const x=-2.16+s*1.66
 profile(x,-30,[[-.47,1.04,2.03],[.61,.93,2.1,.03,.45],[2.3,.69,1.2],[4.6,1.02,1.08,.09,1.25],[7.34,1.37,2.11]],moss,S(5,11,19,30))
 for(let a of [-4.6,4.16]){
 const z=30+s*1.94
 profile(a,z,[[-.38,1.14,1.13],[.93,1.29,1.18],[3.21,.89,.96],[5.65,1.41,1.28],[7.59,1.12,.98]],grey,S(5,10,18,31))
 }
 beam([-1.5+2*s,11.52,-26],[-1.4+2.71*s,10.1,-24.5],.42,moss)
 beam([-1.4+2.71*s,10.1,-24.5],[-1.4+2.66*s,10.77,-22.78],.32,moss)

 if(L){
 const n=S(0,5,8,15)
 for(let i=-1;i<=1;i++){
 rock(x+i*.67,-.06,-27.97,.38,.51,1.1,warm,n,.04)
 for(let a of [-4.6,4.16])rock(a+i*.59,-.11,30+s*2.78,.31,.58,.48,warm,n,.036)
 }
 rock(19.14,12.51,30+s*.86,.23,.43,.113,cream,n,.01)
 rock(19.21,12.56,30+s*.958,.111,.27,.06,dark,n,.01)
 beam([19.65,11.96,30+.82*s],[21.47,11.91,30+.65*s],.046,dark)
 rock(-1.43+s*1.87,17.94,-23.62,.29,.64,.44,'e1ad49',n,.012)
 rock(-1.43+s*2.11,18,-23.58,.092,.53,.2,dark,n,.018)
 for(let i=0;i<7;i++){
 const z=-23.45+i*.46
 profile(-1.51+s*(1.28-i*.046),z,[[15.22+.065*i,.025],[16.65,.218]],cream,n)
 profile(-1.55+s*(1.16-i*.043),z,[[14.65,.152],[15.42+i*.044,.022]],cream,n)
 }
 for(let i of [-1,1])beam([-1.4+2.66*s,10.77,-22.78],[-1.4+2.66*s+i*.3,10.18,-22.23],.104,warm)
 if(L>1){
 for(let i=0;i<9;i++){
 const x=-5.1+1.27*i
 rock(x,7.55+.45*cos(i*9),30+s*(2.87-.037*x*x),.43,.47,.22,'696e62',n)
 }
 for(let i=0;i<7;i++)rock(-1.9+s*2.39,6+i*.86,-30+i*.57,.37,.67,.53,'526747',n)
 }
 }
 }
 box(1,.01,30,2.4,3.44,5.39,'837b64')
 box(1,.02,32.72,1.55,2.48,.13,'453526')
 if(L){
 box(1,2.55,32.83,2.29,.61,.24,'9f402e')
 for(let i=0;i<5;i++)box(.22+i*.37,2.67,32.98,.18,.35,.08,cream)
 box(-1.6,14.69,-22.47,1.91,.34,3.54,'974544')
 }


  function exteriorDetails(){
    if(L>1)for(let s of [-1,1])for(let j=0;j<6;j++)rock(-1.62+s*(1.23-.026*j),16.64+.23*sin(.58*j),-23.81+j*.39,.153,.37,.23,'778872',S(4,5,7,11));
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
