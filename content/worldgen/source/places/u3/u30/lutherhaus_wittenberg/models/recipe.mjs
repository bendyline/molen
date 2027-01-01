import { quad4, rgb, abox, lathe } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "lutherhaus_wittenberg",
  "title": "Lutherhaus, Wittenberg",
  "anchor": [
    12.65253637,
    51.8639889
  ],
  "heading": 11.9,
  "footprint": [
    54,
    15
  ],
  "description": "Lutherhaus along the south side of the Wittenberg courtyard. A tall tiled roof links stepped ends above rows of pale masonry windows.",
  "estimates": [
    "Rotate the long face 11.9 degrees south of east from the mapped line. The courtyard and main portal face north. Foundations drop below garden grade.",
    "Model the former monastery residence. The separate Augusteum and neighboring wings are excluded. Generic Renaissance roof profile, staircase tower, dormers, entry hood, bays and finish approximate the complex."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/lutherhaus-wp",
      "license": "Qualla local overlay, factual attributes only. No images, text or mesh reused.",
      "date": "2026-12-27",
      "facts": "Wittenberg former Augustinian monastery and long-time home of Martin Luther."
    },
    {
      "url": "https://en.wikipedia.org/?curid=32345271",
      "license": "Wikipedia contributors, CC BY-SA. Citation in Qualla story, facts only.",
      "date": "2026-12-27",
      "facts": "Background reference identified by the Qualla overlay."
    },
    {
      "url": "https://www.openstreetmap.org/way/118113727",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/17535/10843. Element revision not encoded in vector tiles. 52 to 54 m long southern wing about 14 m deep. Corners at (30,22), (27,36), (-25,25) and (-22,11) m from the story point. The court is north of this range.",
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
    "graph": "stone_sandstone",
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
 const wall=rgb('e5cea5'),stone=rgb('aa8864'),roof=rgb('994633'),ivory=rgb('eedebb'),glass=rgb('34434a');
 const b=(...a)=>block(out,...a);
 b('base',0,-1,0,53.72,2,14.43,stone);
 b('stone',0,.94,0,53.36,12.47,14.08,wall);
 hip(out,0,13.25,0,53.41,14.98,8.21,53.33,.28,roof);
 for(const s of [-1,1]){
  b('trim',0,13.04,7.1*s,53.51,.26,.53,ivory);
  for(let j=0;j<7;j++){
   const z=14.68-j*2.09;
   b('stone',s*26.77,13.22+j*1.22,0,.43,1.24,z,wall);
   if(d>0)b('trim',s*26.77,14.37+j*1.22,0,.58,.13,z+.14,stone);
  }
  for(const x of [-21,-12,12,21])b('base',x,18,1.24*s,.95,4.05,.79,stone);
 }
 const at=(slot,p,c)=>lathe(out,slot,[-3.24,-7.18],p.map(([y,r])=>[y,r,r]),8,c,{rotation:Math.PI/8,capBottom:slot==='roof'});
 at('stone',[[-.61,3.4],[16.51,3.4]],wall);
 at('roof',[[16.47,3.83],[18.7,2.09],[20.28,1.9],[21.84,2.1],[25.23,.27]],rgb('4a5048'));
 b('trim',-3.24,25, -7.18,.18,1.81,.18,ivory);
 b('trim',4.2,0,-7.4,3.21,3.65,.85,stone);
 b('glazing',4.2,0,-7.85,2.32,3.04,.16,glass);
 if(d>0){
  for(const s of [-1,1]){
   for(let i=0;i<15;i++){
    const x=-24.5+3.5*i;
    for(const y of [1.35,5.51,9.62])if(s>0||Math.abs(x+3.24)>3.55&&(y>2||Math.abs(x-4.2)>2))bay(out,d,x,y,s*7.08,1.47,2.29,s,glass,ivory);
    if(i%2===1&&(s>0||Math.abs(x+3.24)>3)){
     b('stone',x,14.68,5.14*s,2.49,2,1.86,wall);
     hip(out,x,16.66,5.14*s,2.87,2.28,1.21,.28,2.18,roof);
     b('glazing',x,15.09,6.07*s,1.25,1.27,.14,glass);
    }
   }
   for(const y of [1.28,5.42,9.53,13.93])for(const z of [-3.41,0,3.41])b('glazing',s*26.82,y,z,.41,2.18,1.43,glass);
  }
  for(const y of [2.71,6.84,10.97,14.1])b('glazing',-3.24,y,-10.33,1.12,1.64,.14,glass);
 }
 if(d>1)for(const s of [-1,1])for(let j=0;j<40;j++)b('trim',j*1.32-25.76,12.78,7.15*s,.19,.3,.32,stone);
 if(d===3)for(let j=0;j<16;j++)for(const s of [-1,1])b('roof',0,13.36+j*.5,s*(7.4-j*.448),53.39,.09,.16,rgb('aa5b42'));
  if(d>1)for(let j=0;j<8;j++){let t=Math.PI*j/4;b('trim',-3.24+1.98*Math.cos(t),18.811,-7.18+1.98*Math.sin(t),.171,2.783,.174,stone)}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
