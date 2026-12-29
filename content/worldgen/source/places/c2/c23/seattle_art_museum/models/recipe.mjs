import { quad4, rgb, abox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "seattle_art_museum",
  "title": "Seattle Art Museum",
  "anchor": [
    -122.33790947,
    47.60735092
  ],
  "heading": -31,
  "footprint": [
    69,
    34
  ],
  "description": "Downtown Seattle Art Museum south galleries, with the fluted limestone frontage, oversized lettering, mixed arch forms and an upper gallery setback.",
  "estimates": [
    "Center on the original south range along University Street, aligned 31 degrees north of east. The office tower, north extension and the two other campuses are separate structures. Plinth continues below sidewalk grade.",
    "Adapt the 22.9 m and 26.67 m mapped heights to the gallery frontage and rooftop tier. Stone joints, arch spans, color, glazing and the geometric lettering are approximated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/seattle-art-museum-wp",
      "license": "Qualla local overlay, factual attributes only. No images, text or mesh reused.",
      "date": "2026-12-27",
      "facts": "Downtown Seattle Art Museum, one of three campuses."
    },
    {
      "url": "https://en.wikipedia.org/?curid=690676",
      "license": "Wikipedia contributors, CC BY-SA. Citation in Qualla story, facts only.",
      "date": "2026-12-27",
      "facts": "Background reference identified by the Qualla overlay."
    },
    {
      "url": "https://www.openstreetmap.org/way/166911086",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5248/11443. Element revision not encoded in vector tiles. Podium of mapped height 22.9 m, street edges aligned with downtown grid.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/543950133",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5248/11443. Element revision not encoded in vector tiles. Southeast building part height 26.67 m, with projected corner facing University Street.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/1851741441",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5248/11443. Element revision not encoded in vector tiles. Museum point within the adjoining northern building part.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.usmodernist.org/DW/DW-1992-11.pdf#page=61",
      "license": "Reference for measurements and factual attributes only. No graphics, designs or text copied.",
      "facts": "South face uses limestone flutes and lettering about 14 feet high.",
      "date": "2026-12-27"
    },
    {
      "url": "https://westernspecialtycontractors.com/seattle-art-museum-facade-restoration/",
      "license": "Reference for measurements and factual attributes only. No graphics, designs or text copied.",
      "facts": "Museum facade combines a limestone frontage with an entrance arcade using several different arch forms.",
      "date": "2026-12-27"
    }
  ]
};

export const surfaces={
  "stone": {
    "slot": "wall",
    "graph": "stone_limestone",
    "roughness": 0.86,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "concrete_plain",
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
    "graph": "stone_granite",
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
 const sandstone=rgb('c8aa9b'),pale=rgb('e1d9c7'),dark=rgb('635d54'),glass=rgb('405664'),brick=rgb('a2665f'),grey=rgb('847e71');
 const b=(...a)=>block(out,...a);
 b('base',0,-1.2,0,68.4,1.58,33.5,grey);
 b('stone',0,.26,-1.24,68.15,22.64,30.98,sandstone);
 b('glazing',0,.36,14.86,67.63,7.16,1.88,glass);
 b('stone',0,7.23,14.77,68.3,15.69,3.34,sandstone);
 b('roof',0,22.84,-.2,68.78,.4,33.78,grey);
 b('stone',12,23.17,-6.05,38.27,3.42,18,pale);
 b('roof',12,26.55,-6.05,38.48,.26,18.17,grey);
 b('glazing',-32.95,.38,2,3.18,17.46,25,glass);
 const N=[4,9,23,49][d];
 for(let i=0;i<10;i++){
  const x=-30.24+6.72*i,arc=(j,k=0)=>{
   const t=2*j/N-1;
   const h=i%3===0?Math.sqrt(Math.max(0,1-t*t)):i%3===1?1-Math.abs(t):(1-Math.abs(t))**1.52;
   return [x+2.74*t,4.2+2.38*h+k,16.79];
  };
  for(let j=0;j<N;j++){
   const a=arc(j),q=arc(j+1),at=(p,y)=>[p[0],y,p[2]];
   quad4(out,'stone',a,q,at(q,7.48),at(a,7.48),pale);
   if(d>0){
    const deep=p=>[p[0],p[1],15.7];
    quad4(out,'trim',deep(a),deep(q),q,a,brick);
    quad4(out,'trim',a.map((t,k)=>k===2?t+.048:t),q.map((t,k)=>k===2?t+.048:t),[q[0],q[1]+.29,16.838],[a[0],a[1]+.29,16.838],brick);
   }
  }
  b('trim',x-3.36,.27,16.19,1.24,7.22,1.28,brick);
 }
 b('trim',33.6,.27,16.19,1.24,7.22,1.28,brick);
 b('trim',0,7.45,16.66,68.57,.58,.74,pale);
 if(d>0){
  for(let j=0;j<90;j++)b('trim',-33.37+j*.75,7.94,16.48,.16,8.14,.19,pale);
  for(let j=0;j<18;j++)b('glazing',-32.14+j*3.76,12.86,-16.74,2.32,6.15,.23,glass);
  for(let j=0;j<10;j++)b('trim',-34.56,.52,-9.6+j*2.54,.18,17.27,.15,grey);
 }
 if(d>1){
  // Original block letterforms on the south frieze.
  const glyph={S:[15,8,8,15,1,1,15],E:[15,8,8,14,8,8,15],A:[6,9,9,15,9,9,9],T:[15,6,6,6,6,6,6],L:[8,8,8,8,8,8,15],R:[14,9,9,14,12,10,9],M:[17,27,21,21,17,17,17],U:[9,9,9,9,9,9,6]};
  for(const [i,ch] of [...'SEATTLE ART MUSEUM'].entries())for(const [j,row] of (glyph[ch]||[]).entries())for(let k=0;k<5;k++)if(row&(1<<k)){
   b('trim',-29.33+i*3.59-k*.57,21.45-j*.61,16.49,.58,.63,.15,dark);
  }
  for(const s of [-1,1])for(let j=0;j<33;j++)b('trim',s*34.13,7.7,-16+j, .15,14.75,.15,pale);
 }
 if(d===3)for(let j=0;j<66;j++)b('trim',-32.5+j,.45,15.84,.075,6.72,.11,grey);
  if(d)for(let i=0;i<=10;i++){let x=-33.6+6.72*i;for(let j=0;j<3;j++)b('trim',x,3.17+j*.33,16.22,1.277,.233,1.333,j===1?glass:pale)}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
