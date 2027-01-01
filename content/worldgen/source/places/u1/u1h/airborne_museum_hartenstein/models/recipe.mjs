import { quad4, rgb, abox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "airborne_museum_hartenstein",
  "title": "Airborne Museum Hartenstein",
  "anchor": [
    5.83263128,
    51.98768769
  ],
  "heading": -9,
  "footprint": [
    37,
    17.4
  ],
  "description": "Pale symmetrical Hartenstein villa with projecting central bay, balcony over the front steps, two end pavilions and paired chimneys.",
  "estimates": [
    "Principal street front faces north-northwest. The 37 m facade runs 9 degrees north of east. Foundation and front steps meet lawn grade.",
    "Use mapped height for the two-story wall. Interpret the villa with a low hipped slate roof. Projecting bays, balcony, color, cornice and windows are estimated. Omit underground galleries."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/airborne-museum-hartenstein-wp",
      "license": "Qualla local overlay, factual attributes only. No images, text or mesh reused.",
      "date": "2026-12-27",
      "facts": "Former hotel in Oosterbeek, used as airborne headquarters during the Battle of Arnhem."
    },
    {
      "url": "https://en.wikipedia.org/?curid=17440761",
      "license": "Wikipedia contributors, CC BY-SA. Citation in Qualla story, facts only.",
      "date": "2026-12-27",
      "facts": "Background reference identified by the Qualla overlay."
    },
    {
      "url": "https://www.openstreetmap.org/way/297652366",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16914/10825. Element revision not encoded in vector tiles. Named manor outline, 8 m height. Front corners near (-10,36) and (26,31) m from article point with a central recess and projecting bays.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/3015426195",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16914/10825. Element revision not encoded in vector tiles. Airborne Museum mapped inside this manor.",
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
    "graph": "slate",
    "roughness": 0.73,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "plaster_lime",
    "roughness": 0.75,
    "metallic": 0
  },
  "base": {
    "slot": "foundation",
    "graph": "stone_ashlar",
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
 const wall=rgb('e4ddbf'),white=rgb('f4edd9'),roof=rgb('4c5555'),stone=rgb('948e87'),glass=rgb('36494a');
 const b=(...a)=>block(out,...a);
 b('base',0,-.7,0,36.51,1.47,14.32,stone);
 b('stone',0,.72,0,36.17,7.28,14.04,wall);
 hip(out,0,7.91,0,37.14,15.04,2.7,27,.27,roof);
 for(const x of [-14,0,14]){
  const w=x===0?9.1:8.54,h=x===0?9.26:8.48;
  b('stone',x,.32,-.52,w,h-.3,16.08,wall);
  hip(out,x,h,-.51,w+.56,16.65,1.92,w-3,4,roof);
  for(const s of [-1,1]){
   b('trim',x,h-.34,s*8.14-.52,w+.43,.38,.42,white);
   for(const u of [-1,1])b('trim',x+u*(w/2-.18),.55,-.52+s*8.05,.42,h-.56,.26,white);
  }
 }
 for(const x of [-9,9])b('base',x,9.01,1.32,1.1,2.75,1.21,stone);
 for(let i=0;i<5;i++)b('base',0,i*.16,-10.58+i*.32,5.84,.18,1.14,stone);
 b('trim',0,4.37,-9.37,6.21,.32,1.99,white);
 for(const x of [-2.58,2.58])b('trim',x,.5,-9.91,.36,3.9,.36,white);
 b('glazing',0,.74,-8.59,1.8,2.97,.14,glass);
 if(d>0){
  for(const s of [-1,1])for(const x of [-16.38,-14,-11.62,-8.37,-5.86,-2.71,0,2.71,5.86,8.37,11.62,14,16.38]){
   const z=Math.abs(x)>9.6||Math.abs(x)<4.6?s*8.06-.52:s*7.03;
   for(const y of [1.23,5.09])if(x!==0||s===1||y>2)bay(out,d,x,y,z,1.22,2.27,s,glass,white);
  }
  for(const s of [-1,1])for(let i=0;i<5;i++)for(const y of [1.21,5.05])b('glazing',18.21*s,y,-5.78+i*2.65,.16,2.24,1.25,glass);
  b('trim',0,5.54,-10.29,6.06,.11,.14,white);
  for(let i=0;i<=18;i++)b('trim',-2.97+i*.33,4.63,-10.29,.1,.94,.12,white);
 }
 if(d>1)for(const s of [-1,1])for(const x of [-7.11,7.11]){
  b('trim',x,4.31,s*7.13,5.76,.21,.21,white);
  b('trim',x,7.75,s*7.13,5.76,.26,.33,white);
 }
 if(d===3)for(const s of [-1,1])for(let i=0;i<64;i++)b('trim',-17.64+i*.56,7.66,7.13*s,.17,.22,.26,white);
  if(d>1)for(let s of [-1,1])for(let x of [-14,0,14])for(let y of [1.497,4.189,5.366,7.632])b('trim',x,y,s*8.107-.52,8.731,.147,.255,white)
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
