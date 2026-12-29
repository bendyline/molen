import { quad4, rgb, abox, lathe } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "casa_de_estudillo",
  "title": "Casa de Estudillo",
  "anchor": [
    -117.19669558,
    32.75425153
  ],
  "heading": 39,
  "footprint": [
    31,
    36
  ],
  "description": "Old Town adobe residence around a three-sided court with a low tiled roof, shaded corridor and roof lookout.",
  "estimates": [
    "Orient the 31 m wings 39 degrees south of east. Court opens southeast. The 36 m front range occupies the northwest side. Embed the foundation and courtyard edge in the ground.",
    "Assume one-story room heights and a sheltered timber corridor. Tile rolls, planter layout, doors, window spacing and the rooftop mirador are generic details informed by the period."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/casa-de-estudillo-wp",
      "license": "Qualla local overlay, factual attributes only. No images, text or mesh reused.",
      "date": "2026-12-27",
      "facts": "1827 Spanish colonial residence in San Diego Old Town."
    },
    {
      "url": "https://en.wikipedia.org/?curid=14284460",
      "license": "Wikipedia contributors, CC BY-SA. Citation in Qualla story, facts only.",
      "date": "2026-12-27",
      "facts": "Background reference identified by the Qualla overlay."
    },
    {
      "url": "https://www.openstreetmap.org/way/158967014",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5716/13225. Element revision not encoded in vector tiles. La Casa de Estudillo has a U plan at offsets (28,-52), (52,-33), (45,-25), (31,-36), (22,-25), (37,-14), (29,-4), (5,-24) m east and south of the article coordinate.",
      "date": "2026-12-27"
    },
    {
      "url": "https://parks.ca.gov/?page_id=28012",
      "license": "Reference for measurements and factual attributes only. No graphics, designs or text copied.",
      "facts": "Whitewashed adobe, twelve rooms around a courtyard and a rooftop viewing balcony.",
      "date": "2026-12-27"
    }
  ]
};

export const surfaces={
  "stone": {
    "slot": "wall",
    "graph": "plaster_lime",
    "roughness": 0.86,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "tile_ceramic",
    "roughness": 0.73,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "wood_plain",
    "roughness": 0.75,
    "metallic": 0
  },
  "base": {
    "slot": "foundation",
    "graph": "earth_adobe",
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
 const lime=rgb('eae9df'),tile=rgb('8f4935'),cane=rgb('704027'),glass=rgb('3f4841'),sand=rgb('ccad80');
 const b=(...a)=>block(out,...a);
 b('base',0,-.56,0,31,.66,36,sand);
 b('stone',-10.1,.05,0,10.8,3.46,36,lime);
 hip(out,-10.1,3.48,0,12.21,37.32,1.77,.23,32,tile);
 b('stone',-10.1,4.58,0,4.53,1.38,4.71,lime);
 for(const s of [-1,1]){
  b('stone',5.35,.07,s*12.66,20.12,3.44,10.68,lime);
  hip(out,3.3,3.49,12.66*s,25.64,11.94,1.72,20,.27,tile);
  b('trim',5.81,2.69,5.94*s,19.58,.19,.22,cane);
  hip(out,5.92,2.81,6.58*s,19.77,2.66,.38,19.6,.18,tile);
  for(let i=0;i<6;i++){
   const x=-3.25+3.55*i;
   b('trim',x,.08,5.94*s,.21,2.68,.21,cane);
   if(d>0){
    if(i===1||i===4)b('trim',x,.12,s*7.34,1.38,2.21,.19,cane);
    else bay(out,d,x,1,s*7.34,.89,1.37,-s,glass,cane);
    bay(out,d,x,1,s*18,.9,1.28,s,glass,cane);
   }
  }
  for(const u of [-1.91,1.91])b('trim',-10.1+u,5.78,1.89*s,.19,2.1,.19,cane);
 }
 hip(out,-10.1,7.77,0,5.32,5.31,1.04,.28,.28,tile);
 b('trim',-15.52,.13,0,.17,2.32,2.1,cane);
 if(d>0){
  for(let i=-4;i<=4;i++)if(i)b('glazing',-15.51,1.03,i*3.9,.15,1.19,.91,glass);
  for(let i=-3;i<=3;i++){
   b('trim',-4.68,i===0?.12:.92,i*2,.17,i===0?2.36:1.32,1.03,cane);
   for(const s of [-1,1])b('trim',-10.1+i*.66,5.94,2.07*s,.1,.81,.1,cane);
  }
  for(const s of [-1,1]){
   b('trim',-10.1,6.69,2.06*s,4.19,.13,.16,cane);
   b('trim',-10.1+2.06*s,6.69,0,.16,.13,4.19,cane);
  }
  lathe(out,'base',[5.7,0],[[.07,1.81,1.81],[.61,1.98,1.98]],12,lime);
  lathe(out,'trim',[5.7,0],[[.6,1.58,1.58],[.64,1.58,1.58]],12,rgb('62867b'));
  lathe(out,'base',[5.7,0],[[.61,.3,.3],[1.07,.17,.17],[1.31,.76,.76]],12,lime);
 }
 if(d>1){
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const x=-3.25+3.55*i;
   b('base',x,.11,5.94*s,.39,.36,.39,sand);
   b('trim',x,2.47,5.94*s,.76,.22,.31,cane);
   for(const v of [-.28,0,.28])b('trim',x+v,.98,18.12*s,.052,1.28,.053,cane);
  }
  for(const s of [-1,1])for(let i=0;i<6;i++)b('trim',15.45,2.98,(8.05+i*1.8)*s,.68,.14,.17,cane);
 }
 if(d===3)for(let i=0;i<92;i++){
  const z=-17+i*.37;
  b('roof',-15.98,3.47,z,.53,.17,.19,i%2?tile:rgb('c47146'));
  for(const s of [-1,1])b('roof',z*.86,3.47,18.45*s,.18,.17,.47,i%2?tile:rgb('c47146'));
 }
  if(d>1)for(let s of [-1,1])for(let j=0;j<23;j++)b('trim',-4.66+j*.91,3.234,s*18.09,.152,.243,.826,cane)
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
