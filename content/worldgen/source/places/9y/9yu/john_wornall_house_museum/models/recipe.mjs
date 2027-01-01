import { abox, rgb, facade, fbox, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "john_wornall_house_museum",
  "title": "John Wornall House Museum",
  "anchor": [
    -94.5924879,
    39.0168323
  ],
  "heading": 2,
  "footprint": [
    20,
    17
  ],
  "description": "Two-story brick Greek Revival house facing Wornall Road. Four tall square columns lift a white pediment above the west entrance, with a lower gallery along the rear ell.",
  "estimates": [
    "The measured map shape fixes the portico and ell. The portico dimensions, gallery depth, brick tones, roof heights and sash proportions are estimates."
  ],
  "sources": [
    {
      "url": "https://qualla.com/john-wornall-house-museum/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The story identifies the Greek Revival brick farmhouse at 6115 Wornall Road."
    },
    {
      "url": "https://www.openstreetmap.org/way/532842611",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Named house footprint and POI approximately 23 m west and 198 m south of the story coordinates. West portico extends from the long face, about two degrees clockwise from north. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://mostateparks.com/sites/g/files/zuston361/files/media/pdf/2025/02/wornall-john-b-house.pdf",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "National Register text documents an L-shaped house, a central west portico with four square columns, painted cornice and south gallery."
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "brick",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "slate",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "wood_plain",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_limestone",
    "roughness": 0.83,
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


export function build(out,d){
  const brick=rgb('9c5041'),frame=rgb('efefea'),glass=rgb('35454a'),slate=rgb('474748'),base=rgb('baad94');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});

  for(const [x,z,w,b,h] of [[-2.65,0,4.27,8.38,7.47],[5.33,-3,4.64,5.33,7.01]]){
    box('foundation',x,z,w+.08,b+.08,0,.67,base);
    box('wall',x,z,w,b,.59,h,brick);
    box('trim',x,z,w+.18,b+.18,h-.41,h+.12,frame);
    hip(out,'roof',x,z,h+.06,2.03,w+.38,b+.38,w>b?w+.38:.11,b>w?b+.38:.11,slate);
  }
  box('foundation',-8.52,0,1.84,3.26,0,.67,base);
  box('trim',-8.44,0,1.94,3.38,6.88,7.48,frame);
  hip(out,'trim',-8.43,0,7.4,1.6,2.03,3.51,2.03,.072,frame);
  hip(out,'roof',-8.43,0,7.69,1.52,2.16,3.62,2.16,.064,slate);
  for(const u of [-2.88,-1.69,1.69,2.88]){
    box('trim',-9.84,u,.21,.21,.52,7.04,frame);
    if(d)for(let y of [.66,6.59])box('trim',-9.84,u,.374,.374,y,y+.358,frame);
  }
  box('door',-6.99,0,.13,.72,.66,3.34,rgb('564139'));
  for(const z of [-7.19,7.19]){
    box('wall',-2.7,z,.56,.78,7.11,10.67,brick);
    box('trim',-2.7,z,.66,.88,10.52,10.83,base);
  }
  box('trim',5.6,3.52,4.17,1.31,3.53,3.84,frame);
  box('roof',5.6,3.5,4.31,1.45,6.24,6.57,slate);
  for(let i=0;i<5;i++)box('trim',1.72+i*1.94,4.52,.086,.086,0,6.34,frame);
  if(!d)return;
  for(const [F,n,step] of [[facade([-6.92,0],[0,1]),5,3.27],[facade([5.33,2.33],[1,0]),3,2.66],[facade([9.97,-3],[0,-1]),3,3.06],[facade([-2.65,8.38],[1,0]),2,4.22]]){
    for(const y of [1.13,4.46])for(let j=0;j<n;j++){
      if(n===5&&j===2&&y<2)continue;
      const u=(j-(n-1)/2)*step;
      band('trim',F,u,.68,y-.11,y+2.24,frame,.096);
      band('window',F,u,.54,y,y+2.1,glass,.163);
      if(d>=2) {
        band('trim',F,u,.048,y,y+2.1,frame,.22);
        band('trim',F,u,.61,y+1,y+1.1,frame,.23);
      }
      if(d===3)for(let i=1;i<6;i++)band('trim',F,u,.55,y+.34*i,y+.34*i+.024,frame,.203);
    }
  }
  for(let i=0;i<4;i++)box('foundation',-10.42-i*.32,0,.174,1.42,0,.62-.159*i,base);
  if(d){box('trim',-8.432,0,1.832,2.794,3.716,3.936,frame);box('door',-9.806,0,.067,1.755,4.853,4.965,rgb('454142'));if(d>1)for(let j=-8;j<=8;j++)box('door',-9.806,.195*j,.049,.031,3.866,4.927,rgb('454142'))}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
