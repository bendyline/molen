import { abox, quad4, rgb, facade, fbox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "ponte_city_johannesburg",
  "title": "Ponte City",
  "anchor": [
    28.0571631,
    -26.1905785
  ],
  "heading": -5.7,
  "footprint": [
    83,
    82
  ],
  "description": "Ponte City's open cylindrical apartment tower above a curved parking podium in Johannesburg, with a continuous advertising band at the crown.",
  "estimates": [
    "The central opening is kept clear to ground. Inner radius, vertical ribs, spacing within 54 levels and red crown treatment are estimates. Signage is abstracted."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/ponte-city-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Hollow concrete cylinder, 54 storeys and 173 metres tall, with a prominent illuminated ring."
    },
    {
      "url": "https://www.openstreetmap.org/way/759354705",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Main building diameter about 44 m, height 173 m. Center about eight metres east of the article marker. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/759354703",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Parking structure curves around the east side with a west return, 27 m high. The straight southern edge trends approximately six degrees north of east. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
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


export function build(out,d){
  const concrete=rgb('afb1b3'),glass=rgb('374a54'),red=rgb('b03836'),edge=rgb('c0c1c1'),base=rgb('888683');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});

  // Continuous annular skin with an open vertical shaft. Radius increases outwards.
  function drum(n,lo,outer,ri,half=false){
    const inc=Math.PI*(half?1:2)/n;
    const p=(i,y,r)=>[r*Math.sin(i*inc),y,-r*Math.cos(i*inc)];
    for(let i=0;i<n;i++){
      const slab=(a,b,s,c)=>quad4(out,s,p(i,...a),p(i,...b),p(i+1,...b),p(i+1,...a),c);
      let last=[lo,ri];
      for(const [y,r,s,c] of outer){
        slab(last,[y,r],s,c);
        last=[y,r];
      }
      slab(last,[last[0],ri],'wall',edge);
      slab([last[0],ri],[lo,ri],'foundation',base);
    }
    if(half){
      const [h,r]=outer.at(-1);
      quad4(out,'foundation',p(0,lo,ri),p(0,h,ri),p(0,h,r),p(0,lo,r),base);
      quad4(out,'foundation',p(n,lo,ri),p(n,lo,r),p(n,h,r),p(n,h,ri),base);
    }
  }
  const n=[12,13,48,64][d],outer=[[0,21.78,'foundation',base]];
  if(d)for(let i=0;i<54;i++){
    const y=i*3.03;
    outer.push([y+1.37,21.78,'wall',concrete],[y+3.03,21.78,'window',glass]);
  }
  else {
    // Combine six adjacent floors into one ribbon in distant views.
    for(let i=0;i<9;i++)outer.push([i*18.18+2.1,21.78,'wall',concrete],[(i+1)*18.18,21.78,'window',rgb('657079')]);
  }
  outer.push([164.6,22.24,'wall',edge],[171.5,22.24,'trim',red],[173,21.96,'wall',edge]);
  drum(n,0,outer,8.78);
  const park=[[0,40.44,'foundation',base]];
  if(d)for(let j=0;j<9;j++)park.push([3*j+1.72,40.44,'window',glass],[3*j+3,40.44,'wall',concrete]);
  else park.push([27,40.44,'wall',concrete]);
  drum([8,8,28,42][d],0,park,21.57,true);
  box('foundation',-21,31.18,21.02,9.26,0,26.92,base);

  if(d){
    for(const s of [-1,1])for(let j=0;j<9;j++)
      box('window',-20.96,31.18+s*9.26,20.63,.12,j*3+.17,j*3+1.81,glass);
    for(let i=0;i<(d===3?64:16);i++){
      const t=i*Math.PI/(d===3?32:8),side=facade([21.78*Math.sin(t),-21.78*Math.cos(t)],[-Math.cos(t),-Math.sin(t)]);
      band('wall',side,0,i%4===0?.374:.145,0,163.91,edge,.29,-.87);
      if(i%(d===3?16:4)===0)band('trim',side,0,.37,165.3,170.73,edge,.69);
    }
    if(d===3){
      for(let i=0;i<54;i++)for(let j=0;j<n;j++){
        const t=j*Math.PI*2/n,side=facade([8.78*Math.sin(t),-8.78*Math.cos(t)],[Math.cos(t),Math.sin(t)]);
        band('window',side,0,.31,i*3.03+1.12,i*3.03+2.64,glass,.054,-.11);
      }
    }
  }
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
