import { abox, facade, fbox, wallFace, rgb, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "castle_of_silves",
  "title": "Castle of Silves",
  "anchor": [
    -8.4378271,
    37.1910159
  ],
  "heading": 0,
  "footprint": [
    106,
    147
  ],
  "description": "Red sandstone curtain walls surrounding the Silves hilltop, with a paired entrance, four high towers, seven lower posts and partially excavated interior ranges.",
  "estimates": [
    "The enclosure interpolates the map’s individual tower and building outlines. Wall heights, crenellations, northern opening and low foundations are estimated. The cistern is represented by its roof."
  ],
  "sources": [
    {
      "url": "https://qualla.com/castle-of-silves/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Irregular red sandstone polygon with four towers, seven crenellated posts, main gate between towers and a secondary opening to the north."
    },
    {
      "url": "https://www.openstreetmap.org/way/810164990",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Northwestern post near the meeting of outer walls. Other fixed projections on ways 810164989, 810164988, 810164987, 810164986, 810164985 and 810164984 define the footprint. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/433030650",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Southern entrance complex. Eastern remains from way 1146544927 and western interior from 1122588135. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/433030645",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Square cistern pavilion position west of center. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_sandstone",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "stone_ashlar",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "tile_ceramic",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_punched",
    "roughness": 0.26,
    "metallic": 0
  },
  "door": {
    "slot": "door",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  }
};

// Short vertical fascia beneath a four-sided sloping roof. Half spans in metres.
function hip(out, slot, x, z, y, h, w, b, a, c, color, lip = .13) {
  const ring = (Y, X, Z) => [[x-X,Y,z-Z],[x+X,Y,z-Z],[x+X,Y,z+Z],[x-X,Y,z+Z]];
  const low=ring(y-lip,w,b), mid=ring(y,w,b), high=ring(y+h,a,c);
  quad4(out,slot,...low,color);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad4(out,slot,low[i],mid[i],mid[j],low[j],color);
    quad4(out,slot,mid[i],high[i],high[j],mid[j],color);
  }
  quad4(out,slot,...high.reverse(),color);
}

function walls(x,z,w,b) {
  return [ [facade([x,z+b],[1,0]),w], [facade([x,z-b],[-1,0]),w],
    [facade([x+w,z],[0,-1]),b], [facade([x-w,z],[0,1]),b] ];
}


export function build(out,d) {
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
  const stone=rgb('994e39'),cap=rgb('ae6a56'),dark=rgb('382920'),rust=rgb('834635');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
  const arc=(F,u,y,w,h,c)=>fbox(out,'window',F,u-w,u+w,y,y+h,-.13,.13,c,{bottom:true});
  function curtain(path,H,t,step=2.46){
    for(let j=0;j<path.length;j++){
      const F=wallFace(path[(j+1)%path.length],path[j]),L=F.length;
      const rail=(slot,a,b,y,h,c,v)=>fbox(out,slot,F,a,b,y,h,-v,v,c,{bottom:true});
      rail('wall',-.68,L+.68,0,H,stone,t);
      if(!d)continue;
      rail('trim',-.48,L+.48,H-.56,H-.17,cap,t+.16);
      const n=Math.max(1,Math.round(L/(step*(d===1?1.68:1))));
      for(let i=0;i<n;i++){
        const u=L*(i+.5)/n,r=L*.25/n;
        rail('wall',u-r,u+r,H-.12,H+1.07,i%5===1?cap:stone,t-.064);
        if(d>=2 && i%3===1)fbox(out,'window',F,u-.16,u+.16,H-2.31,H-1.26,t-.18,t+.08,dark,{bottom:true});
      }
    }
  }
  function square(x,z,w,b,h){
    box('wall',x,z,w,b,0,h,stone);
    box('trim',x,z,w+.21,b+.21,h-.6,h-.18,cap);
    if(!d)return;
    for(const [F,a] of walls(x,z,w,b)){
      arc(F,0,h-3.39,.26,1.4,dark);
      const n=d===1?2:4;
      for(let i=0;i<n;i++){
        const u=((i+.5)*2/n-1)*a;
        band('wall',F,u,a*.63/n,h-.13,h+1.27,stone,.068,-.87);
        if(d>=3)band('trim',F,u,a*.69/n,h+1.18,h+1.36,cap,.147,-.95);
      }
    }
  }

  const path=[[-44,-50],[-8,-63],[25,-69],[48,-50],[60,-36],[49,-4],[43,21],[38,47],[21,62],[-5,65],[-24,68],[-36,59],[-38,26]];
  curtain(path,8.2,1.55,2.92);
  for(const [x,z,h] of [[-44,-50,10.2],[25,-69,13.3],[60,-36,11.2],[43,21,10.34],[38,47,10.6],[21,62,10.2],[-5,65,14.3],[-24,68,14.1],[-36,59,10.42],[-38,26,10.6],[-40,-11,13.7]])
    square(x,z,4.67,5,h);
  box('door',-14.7,68.31,2.34,2.44,.02,5.72,dark);
  box('trim',-14.7,68.69,3.21,2.23,5.47,6.46,cap);
  box('door',-8,-63.85,1.08,1.33,.02,3.38,dark);
  // Covered cistern and governor's range.
  box('wall',-27,-18,9.4,9.18,0,4.82,rust);
  hip(out,'roof',-27,-18,4.73,1.35,9.8,9.6,7.38,7.38,cap);
  box('wall',-32,34,5.75,14,0,7.31,stone);
  hip(out,'roof',-32,34,7.22,2.97,6.02,14.6,.15,9.6,rgb('a64127'));
  if(d){
    for(let i=0;i<4;i++)box('wall',16+i*5.3,20,1,18-i*.91,0,1.22+.21*i,rust);
    for(let i=0;i<5;i++)box('wall',24,2+8*i,9.42,.72,0,1.15,cap);
  }
  if(d>=2) {
    for(let i=-2;i<=2;i++)for(const h of [1.29,4.76])
      arc(facade([-26.25,34],[0,-1]),i*4.8,h,.73,1.5,dark);
    for(let j=-2;j<=2;j++)box('trim',-27,-18+3.11*j,6.92,.24,6.05,6.31,stone);
  }
  function exteriorDetails(){
  if(d)for(let x of [-18,-11,-3,6])if(room(60)){
   box('wall',x,21,.32,10.16,0,.71,rgb('cba784'));
   for(let k=0;k<4;k++)box('wall',x+3,11+k*6.5,3,.32,0,.57+.14*Math.sin(x+k),rgb('d6b995'));
 }
  }
  exteriorDetails();

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
