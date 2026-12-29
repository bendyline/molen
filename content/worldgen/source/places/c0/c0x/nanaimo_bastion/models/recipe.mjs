import { facade, fbox, lathe, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "nanaimo_bastion",
  "title": "The Nanaimo Bastion",
  "anchor": [
    -123.935647,
    49.167069
  ],
  "heading": 0,
  "footprint": [
    10,
    10
  ],
  "description": "White octagonal blockhouse at Nanaimo Harbour. A projecting upper gallery overhangs the narrower gun floor below a dark hipped shingle roof and central pole.",
  "estimates": [
    "Octagon vertices are aligned to compass axes from the footprint. Door side, timber courses, proportions of the projecting storey and pole height are estimates."
  ],
  "sources": [
    {
      "url": "https://qualla.com/nanaimo-bastion/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Three levels, interlocking horizontal timbers on a masonry plinth and a second-floor arsenal."
    },
    {
      "url": "https://www.openstreetmap.org/way/386577451",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Octagonal waterfront tower about ten metres across with an indicated height of eleven metres. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.historicplaces.ca/en/rep-reg/place-lieu.aspx?id=1351",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "Historic register confirms a projecting top floor, gun ports and shingled roof."
    },
    {
      "url": "https://www.nanaimo.ca/docs/social-culture-environment/heritage/2020-0205-coaltrail-bleed-reduced.pdf",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "City heritage guide identifies the black and white palette and 16-inch timbers."
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "wood_plain",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "wood_plain",
    "roughness": 0.83,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_granite",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "wood_painted_shingle",
    "roughness": 0.83,
    "metallic": 0
  },
  "door": {
    "slot": "door",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
    "metallic": 0
  }
};


export function build(out,d) {
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
  const white=rgb('e4e3dc'),coal=rgb('484641'),grey=rgb('968e84'),roof=rgb('423d39');
  const oct=(slot,a,b,r,R,c)=>lathe(out,slot,[0,0],[[a,r,r],[b,R,R]],8,c,{capBottom:true});
  oct('foundation',0,.56,4.04,4.04,grey);
  oct('wall',.51,6.14,3.92,3.92,white);
  oct('trim',5.45,6.37,3.92,4.92,white);
  oct('wall',6.33,8.83,4.8,4.8,white);
  oct('trim',8.77,9.02,5.17,5.17,coal);
  oct('roof',8.96,11,5.22,.24,roof);
  oct('trim',10.87,13.74,.083,.068,grey);
  for(let j=0;j<8;j++){
    const a=(j+.5)*Math.PI/4,x=Math.cos(a),z=Math.sin(a);
    const F=facade([0,0],[z,-x]);
    function beam(s,u,w,y,h,r,v,c){
      const ap=r*Math.cos(Math.PI/8);
      fbox(out,s,F,u-w,u+w,y,h,ap-.04,ap+v,c,{bottom:true});
    }
    beam('door',0,.53,4.21,5.19,3.92,.13,coal);
    beam('window',0,.4,7.05,7.94,4.8,.12,coal);
    if(j===2)beam('door',0,.62,.34,2.69,3.92,.15,coal);
    if(!d)continue;
    for(const k of [-1,1]){
      const u=1.14*k;
      beam('door',u,.065,4.18,5.02,3.92,.11,coal);
      beam('trim',u,.113,5.67,6.19,3.92,.76,roof);
      beam('door',u,.07,7.02,7.83,4.8,.105,coal);
      if(d>=2) {
        beam('trim',k*1.45,.079,.56,6.13,3.92,.096,grey);
        beam('trim',k*1.78,.08,6.33,8.8,4.8,.1,grey);
      }
    }
    beam('trim',0,.55,6.92,7.06,4.8,.22,coal);
    beam('trim',0,.036,7.05,7.94,4.8,.19,white);
    beam('trim',0,.42,7.46,7.55,4.8,.2,white);
    if(d>=2)for(const [a,b,r] of [[.6,6.04,3.92],[6.47,8.7,4.8]]){
      for(let y=a;y<b;y+=.4064)
        beam('wall',0,r*.3826,y,y+.036,r,.041,rgb('cdc6b9'));
    }
  }
  if(d>=2)for(let i=1;i<(d===3?12:7);i++) {
    const f=i/(d===3?12:7),y=8.96+f*2.04,r=5.22-f*4.98;
    oct('roof',y,y+.071,r+.09,r-.11,coal);
  }
  function exteriorDetails(){
  if(d&&room(28))oct('trim',8.56,8.8,4.82,5.07,white);
  }
  exteriorDetails();

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
