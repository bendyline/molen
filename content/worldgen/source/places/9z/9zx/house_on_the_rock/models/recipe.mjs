import { quad4, tri, rgb, abox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "house_on_the_rock",
  "title": "House on the Rock",
  "anchor": [
    -90.13491845,
    43.10130898
  ],
  "heading": 6.2,
  "footprint": [
    16,
    93
  ],
  "description": "Original house atop Deer Shelter Rock, centered on the long glass Infinity Room tapering northward over the slope.",
  "estimates": [
    "Choose the distinctive northern point of the house polygon over the more southerly visitor pins. Origin at the attachment of the projecting room, 6.2 degrees east of north along its spine.",
    "Datum is local summit grade. Irregular sandstone skirt extends downhill. Generic clustered roof heights, window bands and timber beams convey the exposed cantilever. The separate exhibition buildings are outside the modeled area."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/house-on-rock-wisconsin-wk",
      "license": "Qualla local overlay, factual attributes only. No images, text or mesh reused.",
      "date": "2026-12-27",
      "facts": "House on the Rock attraction. The story gives 218 feet of cantilever, a narrowing tip and 3,264 windows."
    },
    {
      "url": "https://en.wikipedia.org/?curid=1450824",
      "license": "Wikipedia contributors, CC BY-SA. Citation in Qualla story, facts only.",
      "date": "2026-12-27",
      "facts": "Background reference identified by the Qualla overlay."
    },
    {
      "url": "https://www.openstreetmap.org/way/217431995",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/8179/12027. Element revision not encoded in vector tiles. Tapered footprint around [-90.1349,43.1013], pointed tip (5,-67), inner corners (-8,-8) and (5,3), and broad house end near (-18,17) m east and south of that coordinate.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/3063669034",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/8179/12027. Element revision not encoded in vector tiles. Named Deer Shelter Rock near (-1,21) m from the same control.",
      "date": "2026-12-27"
    }
  ]
};

export const surfaces={
  "stone": {
    "slot": "wall",
    "graph": "wood_vertical",
    "roughness": 0.86,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_standing_seam",
    "roughness": 0.73,
    "metallic": 0.36
  },
  "trim": {
    "slot": "trim",
    "graph": "wood_plain",
    "roughness": 0.75,
    "metallic": 0
  },
  "base": {
    "slot": "foundation",
    "graph": "stone_sandstone_raw",
    "roughness": 0.93,
    "metallic": 0
  },
  "glazing": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
    "metallic": 0.21
  }
};

const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
// Irregular skirt with a broad shoulder, fractured faces and a pinched crown.
function outcrop(out,x,z,rx,rz,y,h,n,seed,colors,lean=0){
 const p=(i,level)=>{
  i=(i+n)%n;
  const a=2*Math.PI*i/n, f=1+.091*Math.sin(3*a+seed)+.085*Math.cos(5*a-seed)+.082*Math.sin(8.47*i+seed);
  const r=f*[1,.82,.61][level];
  return [x+rx*(Math.cos(a)*r+level*lean),y+h*([0,.56,1][level]+[0,.095,.043][level]*Math.sin(42*i+seed)),z+rz*Math.sin(a)*r];
 };
 for(let i=0;i<n;i++){
  for(let j=0;j<2;j++){
   const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),e=p(i,j+1);
   tri(out,'base',b,a,e,colors[(i+seed+j)%colors.length]);
   tri(out,'base',b,e,c,colors[(i*3+seed+j)%colors.length]);
  }
  tri(out,'base',p(i+1,2),p(i,2),[x+2*rx*lean,y+1.05*h,z],colors[(i%2)+1]);
 }
}
// Hipped envelope with a narrow ridge or a small flat crown.
function hip(out,x,y,z,w,b,h,tw,tb,c){
 const layer=(Y,a,t)=>[[x-a/2,Y,z+t/2],[x+a/2,Y,z+t/2],[x+a/2,Y,z-t/2],[x-a/2,Y,z-t/2]];
 const lo=layer(y,w,b),hi=layer(y+h,tw,tb);
 for(let i=0;i<4;i++)quad4(out,'roof',lo[i],lo[(i+1)%4],hi[(i+1)%4],hi[i],c);
 quad4(out,'roof',...hi,c);
 quad4(out,'roof',...lo.reverse(),c);
}
function bay(out,d,x,y,z,w,h,s,c,t){
 const b=(...args)=>block(out,...args);
 b('glazing',x,y,z,w,h,.13,c);
 if(d>1){
  b('trim',x,y-.1,z+.08*s,w+.24,.14,.23,t);
  b('trim',x,y+h*.61,z+.08*s,w,.058,.08,t);
 }
 if(d===3){
  for(const u of [-.5,0,.5])b('trim',x+w*u,y,z+.09*s,.059,h,.09,t);
  b('trim',x,y+h,z+.08*s,w+.17,.11,.18,t);
 }
}

export function build(out,d){
 const rust=rgb('773c2a'),wood=rgb('77533a'),glass=rgb('567b78'),dark=rgb('392d24'),tile=rgb('544e49');
 const b=(...a)=>block(out,...a),colors=['8f6c52','ab7f5c','9a765a','b99573'].map(c=>rgb(c));
 outcrop(out,-5,10,13,16,-25,25,[10,15,26,38][d],4,colors,.06);
 outcrop(out,-8,18,10,11,-22,22,[8,13,20,24][d],7,colors);
 b('base',-4,-6,11,13,6.31,20,colors[2]);
 for(const [x,z,w,a,y] of [[-2,4,14,9,5],[-6,12,15,11,6.6],[-9,20,13,7,4.4]]){
  b('stone',x,-.35,z,w,y+.36,a,wood);
  hip(out,x,y,z,w+2.68,a+2.45,1.38,w*.43,1.35,tile);
  if(d>0)for(const s of [-1,1]){
   b('glazing',x+s*w/2,y-2,z,.17,1.46,a*.82,glass);
   for(let j=-3;j<=3;j++)b('trim',x+s*(w/2+.09),y-2,z+j*a*.123,.11,1.51,.12,dark);
  }
 }
 b('base',-11,4.4,11,2.35,4.42,2.6,colors[2]);
 // Transverse trapezoids narrow with distance along the cantilever.
 const profile=(z,y,w)=>[w*(6.41+.093*z),y*(1+.007*z),z];
 const band=(slot,z,t,lo,hi,c,w)=>{
  const at=q=>[profile(q,lo,-w),profile(q,lo,w),profile(q,hi,w),profile(q,hi,-w)];
  const A=at(z),B=at(t);
  for(let i=0;i<4;i++)quad4(out,slot,A[i],B[i],B[(i+1)%4],A[(i+1)%4],c);
  quad4(out,slot,...A,c);quad4(out,slot,...B.reverse(),c);
 };
 band('trim',.23,-66.4,-.82,1.21,wood,1);
 band('glazing',.21,-66.37,1.18,4.27,glass,.984);
 band('roof',.25,-66.5,4.22,4.73,rust,1.052);
 for(const s of [-1,1])for(const y of [2.2,3.26])if(d>0){
  const q=(z,v)=>profile(z,v,s*1.001);
  const corners=[q(.14,y),q(.14,y+.09),q(-66.36,y+.09),q(-66.36,y)];
  quad4(out,'trim',...corners,dark);quad4(out,'trim',...corners.reverse(),dark);
 }
 if(d>0)for(let j=0;j<[0,26,88,170][d];j++){
  const z=-.33-65.58*j/[1,26,88,170][d];
  band('trim',z,z-.108,1.12,4.31,dark,1.009);
  if(d>1&&j%3===0)band('roof',z,z-.15,4.61,4.84,tile,1.06);
 }
 if(d>1)for(let i=0;i<8;i++)bay(out,d,-14.3+i*1.52,1.09,23.55,1.12,2.61,1,glass,wood);
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
