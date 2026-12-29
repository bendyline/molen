import { abox, lathe, rgb, quad4, facade, fbox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "point_isabel_light",
  "title": "Point Isabel Light",
  "anchor": [
    -97.207536,
    26.07776453
  ],
  "heading": 42,
  "footprint": [
    7.5,
    7.5
  ],
  "camera": [
    0.43,
    0.29
  ],
  "description": "White tapered beacon above Port Isabel. A flared gallery, open iron guard rails and a black cupola frame a warm glass lantern.",
  "estimates": [
    "Center the 7 m diameter base on the circular building outline. Face the door toward the southwest access steps at 42° west of south. Place the base on the existing knoll.",
    "Use the Texas Historical Commission’s 72 ft overall tower height (21.95 m). The 82 ft figure in the story is the historic lamp elevation above sea level per USCG. Gallery depth, windows, roof curvature and lantern proportions are estimates."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/point-isabel-light-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "The Point Isabel station on former Fort Polk grounds has a restored third-order Fresnel optic.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=21138401",
      "license": "Wikipedia contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Point Isabel Light.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/664956704",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/7535/13923. Element revision not encoded in vector tiles. Port Isabel Lighthouse building polygon extends from (−7,−2) to (0,5) m relative to article point.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/1125901385",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/7535/13923. Element revision not encoded in vector tiles. Approach steps run from (−14,13) to (−8,8) m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://thc.texas.gov/historic-sites/port-isabel-lighthouse",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Modern tower 72 feet, third-order lens.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.history.uscg.mil/Browse-by-Topic/Assets/Land/Lighthouses-Light-Stations/Article/1981896/port-isabel-lighthouse/",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "White marking, original lamp 57 feet above ground, 82 feet above sea level, later iron lantern.",
      "date": "2026-12-27"
    },
    {
      "url": "https://thc.texas.gov/state-historic-sites/port-isabel-lighthouse/port-isabel-lighthouse-history",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Concrete platform and raised lantern in preservation work.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "tower": {
    "slot": "wall",
    "graph": "brick",
    "roughness": 0.91,
    "metallic": 0
  },
  "ledge": {
    "slot": "trim",
    "graph": "concrete_plain",
    "roughness": 0.92,
    "metallic": 0
  },
  "iron": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "glass": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.28,
    "metallic": 0.22
  },
  "base": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.94,
    "metallic": 0
  }
};

const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
const turn=(out,slot,x,z,rows,n,c)=>lathe(out,slot,[x,z],rows.map(([y,r,s=r])=>[y,r,s]),n,c,{capBottom:true});
// Closed rectangular section with its long axis along the line from A to B.
function beam(out,slot,A,B,w,h,c){
 const [dx,dy,dz]=B.map((v,i)=>v-A[i]), length=Math.hypot(dx,dy,dz),t=Math.atan2(dz,dx);
 const a=[-Math.sin(t),0,Math.cos(t)],b=[dy*Math.cos(t)/length,-Math.hypot(dx,dz)/length,dy*Math.sin(t)/length];
 const loop=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>p.map((v,i)=>v+.5*(s*w*a[i]+t*h*b[i])));
 const L=loop(A),R=loop(B);
 for(let i=0;i<4;i++){const j=(i+1)%4;quad4(out,slot,L[i],L[j],R[j],R[i],c)}
 quad4(out,slot,...L.reverse(),c);quad4(out,slot,...R,c);
}

export function build(out,d){
 const white=rgb('f6f4ec'),black=rgb('2a3033'),gray=rgb('c6c3bb'),bronze=rgb('363431'),glass=rgb('68858e'),gold=rgb('ffd797'),blue=rgb('48595d');
 const b=(...a)=>block(out,...a),N=[13,27,51,89][d],body=(slot,rows,c,n=N)=>turn(out,slot,0,0,rows,n,c);
 body('base',[[-.7,3.66],[.54,3.64],[.68,3.47]],gray);
 body('tower',[[.52,3.5],[13.87,1.98],[14.55,1.89]],white);
 body('ledge',[[13.85,1.99],[14.07,2.09],[14.46,2.66],[14.72,2.72],[14.81,2.88],[15.15,2.88]],white);
 body('iron',[[15.07,1.75],[15.43,1.75],[15.51,1.49],[16.42,1.45],[16.52,1.57]],black);
 body('glass',[[16.49,1.481],[18.75,1.481]],d>0?glass:gold,12);
 body('iron',[[18.7,1.58],[18.85,1.83],[19.07,1.81],[19.36,1.46],[19.74,1.291],[20.08,.951],[20.29,.61],[20.38,.28]],black);
 body('iron',[[20.35,.31],[20.72,.27],[20.87,.12],[21.28,.097],[21.48,.168],[21.95,.047]],bronze);
 b('iron',0,.49,3.38,1.29,2.36,.25,black);
 b('ledge',0,2.84,3.33,1.73,.23,.51,white);
 for(let i=0;i<5;i++)b('base',0,-.14,5.34-i*.365,1.97,.269+i*.141,.39,gray);
 const P=(r,y,a)=>[r*Math.cos(a),y,r*Math.sin(a)];
 if(d){
  for(const s of [-1,1]){
   b('ledge',s*.704,.52,3.42,.19,2.38,.32,white);
   beam(out,'iron',[s*.92,1.01,5.47],[s*.92,1.65,3.54],.062,.07,black);
   for(let i=0;i<3;i++)b('iron',s*.92,.13+i*.261,5.34-i*.73,.062,.91,.062,black);
  }
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;
   beam(out,'iron',P(1.485,16.46,a),P(1.485,18.77,a),.092,.095,black);
   if(d>1){
    const mid=a+Math.PI/12;
    const f=facade([1.44*Math.cos(mid),1.44*Math.sin(mid)],[Math.sin(mid),-Math.cos(mid)]);
    for(let k=0;k<6;k++){
     const w=.192+.067*Math.sin(k*.61);
     fbox(out,'glass',f,-w,w,17.014+k*.19,17.178+k*.19,-.038,.017,k%2?gold:rgb('f1bf79'),{bottom:true});
    }
    beam(out,'iron',P(1.49,17.62,a),P(1.49,17.62,a+Math.PI/6),.058,.048,black);
   }
  }
  const count=[0,18,32,48][d];
  for(let i=0;i<count;i++){
   const a=i*2*Math.PI/count,u=(i+1)*2*Math.PI/count;
   beam(out,'iron',P(2.73,15.08,a),P(2.73,16.23,a),.056,.057,black);
   for(const y of d>1?[15.46,15.85,16.19]:[16.19])beam(out,'iron',P(2.73,y,a),P(2.73,y,u),.059,.051,black);
  }
  for(const [a,y] of [[.45,4.4],[3.55,6.89],[2.04,9.45],[4.66,11.7]]){
   const r=3.506-y*.114;
   const F=facade([r*Math.cos(a),r*Math.sin(a)],[Math.sin(a),-Math.cos(a)]);
   const panel=(x,y,w,h,l,c)=>fbox(out,'ledge',F,x-w/2,x+w/2,y,y+h,-.246,l,c,{bottom:true});
   panel(0,y,.79,1.46,.08,white);panel(0,y+.11,.59,1.21,.102,blue);
   panel(0,y-.03,.97,.14,.21,gray);
   if(d>1){panel(0,y+.11,.047,1.21,.128,white);panel(0,y+.699,.61,.058,.138,white)}
  }
  if(d===3)for(let i=0;i<32;i++)beam(out,'iron',P(1.466,19.32,i*Math.PI/16),P(.34,20.383,i*Math.PI/16),.041,.055,bronze);
 }


 if(d>1){
   for(let [y,r,h] of [[.37,3.69,.118],[14.68,2.76,.117],[15.071,2.92,.097],[16.43,1.64,.093],[18.82,1.87,.071]])
    body(y>15?'iron':'ledge',[[y,r],[y+h,r]],y>15?black:white)
   for(let j=0;j<12;j++){
    const a=Math.PI*j/6
    for(let y of [16.83,18.37])beam(out,'iron',P(1.522,y,a),P(1.522,y,a+Math.PI/6),.05,.064,black)
    if(d===3)for(let k=0;k<7;k++){
     const t=a+k*Math.PI/42
     beam(out,'iron',P(2.748,15.15,t),P(2.748,15.43,t),.014,.027,black)
    }
   }
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
