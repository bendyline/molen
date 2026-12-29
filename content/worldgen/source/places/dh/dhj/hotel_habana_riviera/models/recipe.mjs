import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "hotel_habana_riviera",
  "title": "Hotel Habana Riviera",
  "anchor": [
    -82.404,
    23.1397
  ],
  "heading": -40,
  "footprint": [
    132,
    68
  ],
  "description": "A midcentury Malecón hotel with turquoise glazed wings and continuous white terraces over a broad low entertainment podium.",
  "estimates": [
    "The 21 levels are apportioned within the mapped tower height. The three diverging wall runs approximate the mapped shape. Podium elevation, club roof, room divisions and the treatment of balconies are estimates."
  ],
  "sources": [
    {
      "url": "https://qualla.com/hotel-habana-riviera/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A 21-floor midcentury hotel on Havana's seafront, with the Copa entertainment venue."
    },
    {
      "url": "https://www.openstreetmap.org/way/279927642",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Tower height 53 m, three angled branches. The longest straight tower edge aligns 40 degrees west of north. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/279927646",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Long base approximately 131 m along the axis 40 degrees north of east with a rounded projection near the northeast end. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/node/3562571393",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Copa room near the northern side of the hotel. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "plaster_lime",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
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

function walls(x,z,w,b) {
  return [ [facade([x,z+b],[1,0]),w], [facade([x,z-b],[-1,0]),w],
    [facade([x+w,z],[0,-1]),b], [facade([x-w,z],[0,1]),b] ];
}

export function build(out,d){
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
  const cyl=(slot,x,z,y,h,r,c,n=10,R=r)=>lathe(out,slot,[x,z],[[y,r,r],[h,R,R]],n,c,{capBottom:true});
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

  const frame=rgb('f3eadd'),aqua=rgb('62969a'),glass=rgb('406676'),tile=rgb('ac7757'),sand=rgb('d6bd97');
  const slab=[[-66,-5],[-24,-31],[22,-40],[53,-38],[64,-21],[64,23],[-66,23]];
  plan('foundation',slab,0,7.28,sand);
  plan('trim',slab,7.22,7.89,frame);
  box('wall',-21,-2,9.31,11.68,7.56,53,aqua);
  for(const [x,z,X,Z,w] of [[-21,-2,-21,-36.7,8.78],[-21,-2,-36.88,17.94,4.15],[-21,-2,1.28,16.64,4.51]]){
    const lift=X===-21?0:X<0?.076:.152;
    const L=Math.hypot(X-x,Z-z),ax=(X-x)/L,az=(Z-z)/L;
    const F=facade([(x+X)/2,(z+Z)/2],[ax,az]);
    band('wall',F,0,L/2,7.71,52.47,aqua,w,-w);
    band('window',F,0,L/2-.34,8.12,52.1,glass,w+.071,-w-.071);
    band('trim',F,0,L/2+.42,52.24+lift,52.77+lift,frame,w+.77,-w-.77);
    if(!d)continue;
    for(let j=0;j<18;j++){
      const y=8.1+lift+j*2.45;
      band('trim',F,0,L/2+.08,y,y+.353,frame,w+1.128,-w-1.128);
      if(d>=2)for(const s of [-1,1]){
        const v=s*(w+.82);
        band('trim',F,0,L/2-.24,y+1.044,y+1.21,frame,v+.153,v-.153);
      }
    }

    if(d>=2)for(let j=0;j<8;j++){
      const u=L*(j/8-.45);
      band('trim',F,u,.146,8.14,52.46,frame,w+.21,-w-.21);
      if(d===3)for(const s of [-1,1]){
        const v=s*(w+.82);
        band('trim',F,u,.051,8.64,51.67,frame,v+.094,v-.094);
      }
    }
  }
  lathe(out,'roof',[6,-23],[[7.73,13.8,13.8],[9.41,13.35,13.35],[11.38,10.73,10.73],[13.76,6.41,6.41],[14.39,.61,.61]],[10,14,20,32][d],tile,{capBottom:true});
  cyl('wall',46,-26,0,9.77,12.18,aqua,[8,12,20,28][d]);
  cyl('trim',46,-26,9.49,10.32,12.57,frame,[8,12,20,28][d]);
  box('roof',-41,-11,12.34,9.74,4.94,5.66,frame);
  if(d){
    for(let i=0;i<24;i++){
      const F=facade([0,23],[1,0]);
      band('window',F,(i-11.5)*5.16,2.16,.74,6.63,glass,.21);
    }
    for(let i=0;i<5;i++)box('trim',-51+i*4.61,-19.34,.23,.24,0,5.23,frame);
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
