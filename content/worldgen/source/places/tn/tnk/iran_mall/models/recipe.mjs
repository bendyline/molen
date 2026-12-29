import { abox, quad4, fan, rgb, facade, fbox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "iran_mall",
  "title": "Iran Mall",
  "anchor": [
    51.1928155,
    35.7538202
  ],
  "heading": -11,
  "footprint": [
    625,
    327
  ],
  "description": "Seven-level commercial complex with a glazed garden roof, long east hotel slab, layered podium and diagonal southeast terraces.",
  "estimates": [
    "Tile heights used as overall controls. Southeast stair steps grouped into larger terraces. Roof installations, hotel fenestration, entrance portals, garden roof shape and materials interpreted at district scale. Planned western tower excluded."
  ],
  "sources": [
    {
      "url": "https://qualla.com/iran-mall/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Seven levels, long glazed garden roof, multi-level garden, hotel at the east and proposed western tower."
    },
    {
      "url": "https://www.openstreetmap.org/relation/8129683",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Envelope about 625 by 327 m, height 70 m. North wall runs 11 degrees counterclockwise from east with a clipped, stepped southeast end. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/534185181",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Narrow 51 by 177 m roof feature west of center used as a control for the glazed garden. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/571175830",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Eastern hotel slab about 27 by 191 m, mapped height 150 m. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_limestone",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_standing_seam",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_granite",
    "roughness": 0.83,
    "metallic": 0
  }
};

function walls(x,z,w,b) {
  return [ [facade([x,z+b],[1,0]),w], [facade([x,z-b],[-1,0]),w],
    [facade([x+w,z],[0,-1]),b], [facade([x-w,z],[0,1]),b] ];
}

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
  const wall=rgb('b6a693'),frame=rgb('dcd5c8'),glass=rgb('526769'),blue=rgb('74a6b2'),roof=rgb('9d9d97'),base=rgb('69635c');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
// Closed positive-order plan, optional inset crown.
  function plan(s,p,y,h,c,upper=p){
    const lo=p.map(([x,z])=>[x,y,z]),hi=upper.map(([x,z])=>[x,h,z]);
    fan(out,s,lo,c);
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length;
      quad4(out,s,lo[i],hi[i],hi[j],lo[j],c);
    }
    fan(out,s,hi.reverse(),c);
  }

  const p=[[-313,-162],[215,-156],[249,-150],[312,27],[137,165],[-158,164],[-312,160]];
  const ring=k=>p.map(([x,z])=>[x*k,z*k]);
  for(const [y,h,k,mat,c] of [[0,12.25,1,'foundation',base],[12.1,30,.996,'wall',wall],[29.82,48,.977,'wall',wall],[47.83,62,.951,'wall',wall],[61.74,66,.92,'roof',roof]]){
    const outline=ring(k);
    plan(mat,outline,y,h,c);
    if(!d||mat!=='wall')continue;
    for(let j=0;j<p.length;j++){
      const [x,z]=outline[j],[a,b]=outline[(j+1)%p.length],u=x-a,v=z-b,L=Math.hypot(u,v);
      const F=facade([(x+a)/2,(z+b)/2],[u/L,v/L]);
      band('window',F,0,L*.495,y+3,h-1,glass,.64);
      band('trim',F,0,L*.501,h-.97,h+.18,frame,1.2,-.67);
      if(d>=2){
        const n=Math.ceil(L/(d===2?14:6.8));
        for(let i=0;i<n;i++)band('wall',F,L*((i+.5)/n-.5),1.17,y+.87,h-.73,wall,.97);
        band('trim',F,0,L*.494,(h+y)/2,(h+y)/2+.63,frame,.89);
      }
    }
  }
  for(let i=0;i<8;i++){
    const x=176+i*16.8,z=146-i*14.61;
    box('wall',x,z-11,9.93,14.56,.15,48.65,wall);
    if(d)for(let j=0;j<5;j++)band('window',facade([x,z+3.56],[1,0]),0,7.2,6+j*8,11+j*8,glass,.43);
  }

  box('wall',163,-22,13.94,95.5,58,150,frame);
  box('window',163,-22,14.29,90.42,68,146,glass);
  hip(out,'window',-16,-56,66.48,7.17,26.74,88.5,6.8,84.14,blue,.62);
  for(const x of [-251,-174,74,219]){
    const z=x===219?-37:-11;
    box('roof',x,z,23.1,x===219?54:102,65.68,70,frame);
  }
  if(!d)return;
  for(let i=0;i<18;i++)box('trim',163,-22,14.8,95.77,68+i*4.43,68.88+i*4.43,frame);
  for(const x of [-134,102]){
    box('wall',x,154,21.61,15.94,0,67,wall);
    box('window',x,163,15.83,7.52,.06,56.23,blue);
    for(const s of [-1,1])box('trim',x+s*17.24,168,1.21,3.42,.12,63.79,frame);
    box('trim',x,171,18.61,7.13,9.35,10.7,frame);
  }
  for(let j=0;j<12;j++)hip(out,'trim',-16,-137.5+j*14.82,66.69,7.43,26.84,.47,6.88,.38,frame,.89);
  if(d>=2){
    for(const [F] of walls(163,-22,14.29,90.42).slice(2)){
      for(let j=0;j<37;j++)band('trim',F,(j-18)*4.95,.25,68.51,145.92,frame,.87);
    }
    for(const x of [-251,-174,74,219])for(let i=0;i<(x===219?7:14);i++){
      box('roof',x,-84+12.94*i,18.67,3.83,69.82,71.35,base);
    }
  }
  box('trim',163,-22,14.422,95.825,146.263,150.272,rgb('465d57'));if(d>1)for(let j=-33;j<=33;j++)for(let s of [-1,1])box('trim',163+s*14.372,-22+j*2.741,.163,.122,68.141,146.29,frame)
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
