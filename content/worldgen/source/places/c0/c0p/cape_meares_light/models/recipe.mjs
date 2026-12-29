import { quad4, rgb, lathe, abox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "cape_meares_light",
  "title": "Cape Meares Light",
  "anchor": [
    -123.97830259,
    45.48648298
  ],
  "heading": 0,
  "footprint": [
    14,
    8
  ],
  "description": "Octagonal iron-sheathed light at Cape Meares, with an attached eastern workroom, dark gallery and octagonal lantern.",
  "estimates": [
    "Use the mapped tower center with the workroom due east. Datum is the bluff surface and the stepped base extends below it.",
    "Fit the gallery at the top of the mapped 8 m tower body. A 3.9 m lantern brings the total near the reported 12 m. Apertures, roof pitch, rail spacing and colors are simplified estimates."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/cape-meares-light-wp",
      "license": "Qualla local overlay, factual attributes only. No images, text or mesh reused.",
      "date": "2026-12-27",
      "facts": "Iron-plated lighthouse at the Oregon coast, with a Fresnel lens."
    },
    {
      "url": "https://en.wikipedia.org/?curid=739952",
      "license": "Wikipedia contributors, CC BY-SA. Citation in Qualla story, facts only.",
      "date": "2026-12-27",
      "facts": "Background reference identified by the Qualla overlay."
    },
    {
      "url": "https://www.openstreetmap.org/way/661653959",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5099/11724. Element revision not encoded in vector tiles. Eight-sided footprint approximately 7 by 6 m centered near the Qualla point. Building height 8 m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/854380191",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5099/11724. Element revision not encoded in vector tiles. Contiguous room east of the light, approximately 5 by 5 m, height 5 m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.history.uscg.mil/Browse-by-Topic/Assets/Land/All/Article/1911515/cape-meares-lighthouse/",
      "license": "Reference for measurements and factual attributes only. No graphics, designs or text copied.",
      "facts": "Eight-sided white tower, attached workroom, black trim.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.ibiblio.org/lighthouse/or.htm",
      "license": "Reference for measurements and factual attributes only. No graphics, designs or text copied.",
      "facts": "Approximately 12 m overall height, black lantern.",
      "date": "2026-12-27"
    }
  ]
};

export const surfaces={
  "stone": {
    "slot": "wall",
    "graph": "metal_painted",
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
    "graph": "metal_painted",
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
    "graph": "window_punched",
    "roughness": 0.26,
    "metallic": 0.21
  }
};

// Hipped envelope with a narrow ridge or a small flat crown.
function hip(out,x,y,z,w,b,h,tw,tb,c){
 const layer=(Y,a,t)=>[[x-a/2,Y,z+t/2],[x+a/2,Y,z+t/2],[x+a/2,Y,z-t/2],[x-a/2,Y,z-t/2]];
 const lo=layer(y,w,b),hi=layer(y+h,tw,tb);
 for(let i=0;i<4;i++)quad4(out,'roof',lo[i],lo[(i+1)%4],hi[(i+1)%4],hi[i],c);
 quad4(out,'roof',...hi,c);
 quad4(out,'roof',...lo.reverse(),c);
}
const brick=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
function lantern(out,d,x,y,z,R,h,trim,roof){
 const n=8;
 const spin=(slot,p,c)=>lathe(out,slot,[x,z],p.map(([v,r])=>[y+v*h,r*R,r*R]),n,c,{capBottom:true});
 spin('trim',[[0,1.48],[.09,1.48],[.14,1.06],[.26,1.06]],trim);
 spin('glazing',[[.25,1],[.73,1]],rgb('555e63'));
 spin('roof',[[.71,1.12],[.76,1.12],[.865,.62],[.94,.24],[.96,.17],[1,.14]],roof);
 if(d>0){
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   brick(out,'trim',x+R*Math.cos(a),y+.22*h,z+R*Math.sin(a),.105,h*.51,.105,trim);
  }
  if(d>1)for(const v of [.34,.49,.64])spin('trim',[[v,1.026],[v+.012,1.026]],trim);
 }
}
function gallery(out,d,x,y,z,r,c){
 const n=[8,12,24,36][d],ring=(i,t)=>[x+Math.cos(i*2*Math.PI/n)*r,y+t,z+Math.sin(i*2*Math.PI/n)*r];
 for(let i=0;i<n;i++){
  const a=ring(i,0);
  brick(out,'trim',a[0],y,a[2],.079,1.11,.079,c);
  for(const v of d>1?[.39,.73,1.04]:[1.04]){
   const p=ring(i,v),q=ring(i+1,v),t=ring(i+1,v+.064),s=ring(i,v+.064);
   quad4(out,'trim',q,p,s,t,c);
   quad4(out,'trim',p,q,t,s,c);
  }
 }
}

export function build(out,d){
 const chalk=rgb('f2f0df'),iron=rgb('272e30'),glass=rgb('485858'),grey=rgb('9d9c90'),red=rgb('4e4540');
 const spin=(slot,y,h,r,t,c)=>lathe(out,slot,[0,0],[[y,r,r],[h,t,t]],8,c,{rotation:Math.PI/8,capBottom:slot==='trim'});
 const b=(...a)=>brick(out,...a);
 spin('base',-.95,.15,3.52,3.52,grey);
 spin('base',.13,.52,3.34,3.34,chalk);
 spin('stone',.5,7.19,3.25,2.43,chalk);
 spin('trim',7.16,7.5,2.46,2.72,iron);
 spin('trim',7.48,7.93,2.72,3.14,iron);
 lantern(out,d,0,7.9,0,2.18,4.05,iron,iron);
 b('base',5,-.74,.74,5.63,1.04,5.67,grey);
 b('stone',5,.24,.74,5.37,3.49,5.4,chalk);
 hip(out,5,3.7,.74,5.95,5.94,1.25,5.94,.17,red);
 b('glazing',7.66,.33,.74,.21,2.47,1.28,iron);
 if(d>0){
  gallery(out,d,0,8.24,0,3,iron);
  for(const s of [-1,1]){
   b('glazing',0,4.49,2.52*s,.75,1.33,.34,glass);
   for(const x of [4.16,6.41])b('glazing',x,1.31,.74+s*2.7,1,.99,.16,glass);
  }
  b('base',8.08,.06,.74,1.1,.23,1.89,grey);
 }
 if(d>1){
  for(let i=0;i<8;i++){
   const a=Math.PI*(i+.5)/4;
   for(let j=0;j<19;j++){
    const y=.56+j*.34,r=3.25-.1226*(y-.5);
    b('trim',r*Math.cos(a),y,r*Math.sin(a),.072,.35,.072,grey);
    if(d===3)b('trim',r*1.01*Math.cos(a),y+.1,r*1.01*Math.sin(a),.08,.083,.08,iron);
   }
  }
  for(const s of [-1,1])for(const x of [4.16,6.41]){
   b('trim',x,1.22,.74+s*2.76,1.16,.13,.22,grey);
   b('trim',x,1.3,.74+s*2.82,.058,.99,.076,chalk);
  }
 }


 lathe(out,'trim',[0,0],[[11.88,.16,.16],[12.12,.15,.15],[12.24,.266,.266],[12.39,.33,.33],[12.58,.25,.25],[12.67,.091,.091],[12.96,.043,.043]],d?18:8,iron,{capBottom:true})
 if(d){
   b('trim',7.96,3.71,.74,.163,.12,5.91,chalk)
   b('trim',7.97,3.73,.74,.151,1.19,.134,chalk)
   for(let z of [-1,1]){
    b('trim',5,3.66,.74+z*2.91,5.93,.21,.19,chalk)
    for(let t of [-1,1])b('trim',5+t*2.6,.25,.74+z*2.66,.23,3.48,.23,chalk)
   }
 }
 if(d>1){
   for(let i=0;i<8;i++){
    const t=i*Math.PI/4
    b('trim',2.204*Math.cos(t),8.73,2.204*Math.sin(t),.044,2.14,.044,rgb('c6ad71'))
   }
   for(let j=0;j<14;j++){
    const y=8.98+j*.124
    lathe(out,'glazing',[0,0],[[y,1.33,1.33],[y+.055,1.43,1.43],[y+.103,1.31,1.31]],d===3?32:16,rgb(j%3?'9d443e':'bf6c44'),{capBottom:true})
   }
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
