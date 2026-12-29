import { quad4, tri, rgb, abox, lathe } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "norwegian_petroleum_museum",
  "title": "Norwegian Petroleum Museum",
  "anchor": [
    5.73472222,
    58.97361111
  ],
  "heading": -32.5,
  "footprint": [
    63,
    96
  ],
  "description": "Stavanger waterfront museum with a stone gallery block and three offshore steel cylinders linked by glazed gangways.",
  "estimates": [
    "Axis along the three mapped cylinders is 32.5 degrees north of east. Datum is harbor level. The quay plinth rises 2.2 m and the offshore supports extend below the water.",
    "Main hall heights, roof equipment, suspended passages, glazing bays and the platform steelwork are architectural estimates."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/norwegian-petroleum-museum-wp",
      "license": "Qualla local overlay, factual attributes only. No images, text or mesh reused.",
      "date": "2026-12-27",
      "facts": "Museum built from stone, glass and concrete with the silhouette of an offshore platform."
    },
    {
      "url": "https://en.wikipedia.org/?curid=2106989",
      "license": "Wikipedia contributors, CC BY-SA. Citation in Qualla story, facts only.",
      "date": "2026-12-27",
      "facts": "Background reference identified by the Qualla overlay."
    },
    {
      "url": "https://www.openstreetmap.org/way/31722952",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16905/9699. Element revision not encoded in vector tiles. Main building plan is about 63 m along the quay and 43 m deep, with a diagonal east end.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/31820507",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16905/9699. Element revision not encoded in vector tiles. Western drum center approximately 34 m west and 25 m north of story coordinates.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/32323150",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16905/9699. Element revision not encoded in vector tiles. Middle drum about 15 m wide at (-18,-36) m east and south.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/32323166",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16905/9699. Element revision not encoded in vector tiles. Eastern drum about 16 m wide at (-2,-46) m east and south.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.norskolje.museum.no/wp-content/uploads/2016/02/3512_29ecd327d0a44bf993b6ea96a4ded94d.pdf#page=2",
      "license": "Reference for measurements and factual attributes only. No graphics, designs or text copied.",
      "facts": "Architectural concept of a solid stone block and three cylinders in the sea.",
      "date": "2026-12-27"
    }
  ],
  "elevation": 0
};

export const surfaces={
  "stone": {
    "slot": "wall",
    "graph": "stone_granite",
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
    "graph": "metal_stainless_beadblasted",
    "roughness": 0.75,
    "metallic": 0.42
  },
  "base": {
    "slot": "foundation",
    "graph": "concrete_plain",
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

export function build(out,d){
 const stone=rgb('938e83'),steel=rgb('c6cbce'),iron=rgb('475a63'),glass=rgb('406980'),roof=rgb('778383');
 const b=(...a)=>block(out,...a),n=[9,20,32,64][d];
 b('base',-8,-1,0,42,3.26,43,stone);
 b('stone',-9,2.17,-.45,34,11.67,41.6,stone);
 b('roof',-9,13.76,-.45,34.5,.46,41.88,roof);
 b('glazing',-26.7,2.2,13.6,16.45,6.52,13.9,glass);
 b('roof',-26.7,8.64,13.6,17.04,.51,14.56,steel);
 b('trim',-12,14.09,-3,11.43,4.57,11,iron);
 b('roof',-12,18.52,-3,12.21,.5,11.72,steel);
 // Triangular glazed end facing the quay.
 const corner=(x,y,z)=>[x,y,z],plan=[[7.91,20.21],[27.96,-10],[7.91,-20.94]];
 for(let i=0;i<3;i++){
  const [x,z]=plan[i],[u,v]=plan[(i+1)%3];
  quad4(out,'glazing',[x,1,z],[u,1,v],[u,12.2,v],[x,12.2,z],glass);
 }
 const [a,c,e]=plan.map(([x,z])=>corner(x,12.2,z));
 tri(out,'roof',a,c,e,roof);
 tri(out,'base',...plan.map(([x,z])=>corner(x,1,z)).reverse(),stone);
 for(const x of [-15,4,23]){
  const z=x===-15?-39:-40;
  const cylinder=(slot,y,h,r,c)=>lathe(out,slot,[x,z],[[y,r,r],[y+h,r,r]],n,c,{capBottom:true});
  cylinder('base',-2.5,8.08,4.62,iron);
  cylinder('glazing',5.56,2.44,7.44,glass);
  cylinder('trim',7.93,7.72,7.95,steel);
  cylinder('roof',15.62,.54,8.1,roof);
  if(x<23){
   b('trim',x+9.5,5.61,z,6.51,.57,3.52,iron);
   b('glazing',x+9.5,6.15,z,6.36,3.4,3.27,glass);
   b('roof',x+9.5,9.46,z,6.33,.28,3.51,steel);
  }
  if(x<10){
   b('trim',x,5.59,-26,4.74,.68,14.24,iron);
   b('glazing',x,6.21,-26,4.27,3.34,14.38,glass);
   b('roof',x,9.49,-26,4.76,.29,14.32,steel);
  }
  if(d>0){
   cylinder('trim',16.12,1.15,3.88,iron);
   for(let i=0;i<12;i++){
    const t=Math.PI*i/6;
    b('trim',x+Math.cos(t)*7.46,5.45,z+Math.sin(t)*7.46,.14,2.59,.14,iron);
    if(d>1)b('trim',x+Math.cos(t)*7.98,8.07,z+Math.sin(t)*7.98,.085,7.46,.085,roof);
   }
  }
  if(d>1)for(const y of [8.67,9.54,10.41,11.28,12.15,13.02,13.89,14.76,15.52])cylinder('trim',y,.091,8.05,roof);
  if(d===3)for(let j=0;j<24;j++)b('trim',x+7.92*Math.cos(j*Math.PI/12),16.1,z+7.92*Math.sin(j*Math.PI/12),.061,1.05,.061,iron);
 }
 if(d>0){
  for(let i=0;i<14;i++)b('glazing',-24.64+i*2.37,4.31,20.37,1.51,4.2,.24,glass);
  for(let i=0;i<11;i++)b('trim',-34.82+i*1.49,2.16,20.57,.15,6.41,.22,steel);
  for(let i=0;i<=12;i++)b('trim',7.99+i*1.67,1.44,20.25-i*2.52,.16,10.87,.18,steel);
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
