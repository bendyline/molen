import { quad4, rgb, lathe, abox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "matkiv_synaxis_church",
  "title": "Church of the Synaxis of the Blessed Virgin Mary, Matkiv",
  "anchor": [
    23.10892717,
    48.91549246
  ],
  "heading": -12.5,
  "footprint": [
    23,
    10
  ],
  "description": "Boyko log church with three stepped polygonal domes, a raised central crown, flared skirt roof and western porch.",
  "estimates": [
    "Long axis rises 12.5 degrees north of east, following the mapped church walls. Stone footings extend below local grade.",
    "Approximate roof tiers, heights, sheet metal finish, cruciform finials and porch joinery. The detached bell tower is outside the building outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/church-of-the-synaxis-of-the-blessed-virgin-mary-matkiv-wp",
      "license": "Qualla local overlay, factual attributes only. No images, text or mesh reused.",
      "date": "2026-12-27",
      "facts": "Three-domed 1838 wooden church with vertical boarding."
    },
    {
      "url": "https://en.wikipedia.org/?curid=82920937",
      "license": "Wikipedia contributors, CC BY-SA. Citation in Qualla story, facts only.",
      "date": "2026-12-27",
      "facts": "Background reference identified by the Qualla overlay."
    },
    {
      "url": "https://www.openstreetmap.org/way/298826669",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/18487/11264. Element revision not encoded in vector tiles. Rectangle approximately 23 m by 10 m with corners at (-13,-5), (9,-10), (12,0) and (-11,5) m east and south of the story point.",
      "date": "2026-12-27"
    },
    {
      "url": "https://nid.pl/en/wystawa-skarby-plansza-en-21/",
      "license": "Reference for measurements and factual attributes only. No graphics, designs or text copied.",
      "facts": "Elongated plan, stepped polygonal domes, porch on western side, timber log construction.",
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
    "graph": "stone_drywall",
    "roughness": 0.93,
    "metallic": 0
  },
  "glazing": {
    "slot": "window",
    "graph": "window_punched",
    "roughness": 0.26,
    "metallic": 0.21
  }
};

const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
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
 const timber=rgb('b36a34'),roof=rgb('666368'),rust=rgb('69442d'),light=rgb('cab089'),glass=rgb('334542');
 const b=(...a)=>block(out,...a);
 b('base',0,-.84,0,22.1,1.34,8.3,rgb('958674'));
 b('stone',0,.47,0,21.91,4.9,8.18,timber);
 hip(out,0,3.02,0,23.55,10.61,1.46,21.1,7.5,roof);
 b('stone',-11.21,0,0,2.56,3.05,3.87,rust);
 hip(out,-11.68,2.96,0,3.01,4.58,1.07,1.2,2.21,roof);
 b('trim',-12.5,.3,0,.16,2.45,1.68,light);
 for(const x of [-7.16,0,7.16]){
  const mid=x===0,N=mid?6:5,H=mid?1.68:1.51,R=mid?4.23:3.65;
  const stack=(slot,p,c)=>lathe(out,slot,[x,0],p.map(([y,r])=>[y,r,r]),8,c,{rotation:Math.PI/8,capBottom:true});
  for(let i=0;i<N;i++){
   const y=5.24+i*H,r=R*(1-i*.112),T=i===N-1?r*.33:r-R*.19;
   stack('roof',d===0?[[y,r],[y+H,T]]:[[y,r],[y+.14,r],[y+H-.39,T],[y+H,T-.04]],roof);
   if(d>1)stack('trim',[[y+.05,r+.04],[y+.13,r+.04]],rust);
  }
  const top=5.24+N*H;
  stack('roof',[[top-.15,.53],[top+.29,.72],[top+.58,.66],[top+1.36,.105]],rgb("c3bdad"));
  b('trim',x,top+1.19,0,.094,1.37,.094,light);
  b('trim',x,top+2.04,0,.74,.09,.1,light);
  if(d>0)for(const s of [-1,1])for(const u of [-1.32,1.32]){
   bay(out,d,x+u,1.21,s*4.11,.79,1.43,s,glass,light);
   b('trim',x+u,2.6,s*4.16,1.14,.16,.21,light);
  }
 }
 if(d>1)for(const s of [-1,1])for(let i=0;i<36;i++){
  const x=-10.6+i*.605;
  b('trim',x,4.39,s*4.11,.084,.99,.094,rust);
  if(i%2===0)b('trim',x,.37,s*4.69,.17,2.78,.17,rust);
 }
 if(d===3)for(const s of [-1,1])for(let i=0;i<16;i++)b('trim',10.94*s,.55+.15*i,0,.15,.065,8.42,rust);
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
