import { abox, rgb, lathe, facade, fbox, wallFace, quad4, opening } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "fortress_of_sagres",
  "title": "Fortress of Sagres",
  "anchor": [
    -8.9482375,
    37.0008799
  ],
  "heading": 31,
  "footprint": [
    185,
    148
  ],
  "description": "Fortress of Sagres, with a cross-headland rampart, angular bastions, a central gate and cavalier, stone compass and small white chapel.",
  "estimates": [
    "The entrance front, wind rose and chapel form the landmark. Scattered distal gun batteries and the rocky promontory are outside this model. Wall heights, gallery apertures, spoke count and chapel detailing are schematic."
  ],
  "sources": [
    {
      "url": "https://qualla.com/fortress-of-sagres/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The Sagres story describes the bulwarks, central cavalier, stone compass and small church."
    },
    {
      "url": "https://www.openstreetmap.org/way/1328757662",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Map outline of the entrance front and two angled bastions. Main curtain runs 31 degrees clockwise from east, through the central passage. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/node/5137672062",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Wind rose marker behind the eastern bastion. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/93407333",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Chapel southwest of the front, approximately twenty by nine metres. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://en.wikipedia.org/wiki/Sagres_Point",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "The circular pebble compass measures approximately 43 metres in diameter."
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
  "roof": {
    "slot": "roof",
    "graph": "tile_ceramic",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "plaster_lime",
    "roughness": 0.83,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_granite",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_punched",
    "roughness": 0.26,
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


export function build(out,d) {
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
  const ochre=rgb('c7b69e'),chalk=rgb('e9e0cf'),stone=rgb('96846d'),shade=rgb('494239');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});

  const walls=[[-78,-49],[-43,-35],[-43,-21],[-55,-18],[-49,1],[-37,-1.43],[45,-1.43],[59,5],[66,-17],[53,-21],[51,-34],[79,-46],[96,-1],[94,20]];
  for(let i=1;i<walls.length;i++){
    const F=wallFace(walls[i-1],walls[i]), a=F.length/2, h=i===6?8.25:7.21;
    band('wall',F,a,a+1.66,0,h,ochre,3.61,-3.61);
    band('trim',F,a,a+1.92,h-.54,h+.14,chalk,3.86,-3.86);
    if(d) {
      for(let u=2;u<a*2-1;u+=6.01)band('window',F,u,.38,h-2.26,h-1.47,shade,-3.45,-3.76);
      if(d>=2)for(let u=1;u<a*2-.54;u+=2.9)
        band('wall',F,u,.81,h+.08,h+1.04,ochre,-2.49,-3.58);
    }
  }
  box('trim',4,-1.42,7.27,5.29,0,9.6,chalk);
  box('wall',4,-1.42,7.56,5.53,9.44,10.1,stone);
  const portal=facade([4,-6.74],[-1,0]);
  opening(out,portal,0,.04,4.43,6.2,{head:'round',glassSlot:'door',glass:shade,frame:ochre,frameDepth:.54,frameWidth:d?.46:0});
  for(const sign of [-1,1])band('wall',portal,sign*5.48,.56,0,9.48,stone,.31,-.12);
  box('wall',15,17,6.36,8.79,0,8.4,ochre);
  box('trim',15,17,6.59,9,8.17,8.84,chalk);
  lathe(out,'wall',[9,40],[[0,5.84,5.84],[10.46,5.22,5.22]],10,stone);
  lathe(out,'trim',[9,40],[[10.35,5.58,5.58],[11.07,5.58,5.58]],10,chalk,{capBottom:true});
  // The ground compass is a low stone disc with raised radial strips.
  const n=[12,24,48,64][d];
  lathe(out,'foundation',[38,46],[[0,21.5,21.5],[.33,21.5,21.5]],n,stone);
  lathe(out,'foundation',[38,46],[[.23,20.78,20.78],[.36,20.78,20.78]],n,rgb('ddccac'));
  if(d){
    for(let j=0;j<32;j++){
      const t=j*Math.PI/16;
      band('foundation',facade([38,46],[Math.cos(t),Math.sin(t)]),11.3,9.79,.33,.48,stone,.2,-.2);
    }
    lathe(out,'foundation',[38,46],[[.28,1.85,1.85],[.62,1.85,1.85]],n,ochre);
    for(const [x,z] of [[-73,-47],[77,-43],[94,16]]){
      lathe(out,'trim',[x,z],[[6.64,1.63,1.63],[10.2,1.63,1.63]],[8,10,16,24][d],chalk);
      lathe(out,'roof',[x,z],[[10.18,1.92,1.92],[11.97,.19,.19]],8,stone,{capBottom:true});
    }
  }
  box('trim',-56,82,10.31,4.49,0,6.4,chalk);
  hip(out,'roof',-56,82,6.36,2.88,10.65,4.8,10.65,.12,rgb('b16044'));
  box('trim',-65,85,1.36,1.1,5.24,10.92,chalk);
  box('window',-66.4,85,.12,.49,8.1,10.25,shade);
  box('door',-66.37,82,.17,1.03,.07,3.75,shade);
  if(d>=2)for(let j=0;j<5;j++)box('window',-63+j*3.55,86.5,.46,.12,3.19,5.11,shade);
  if(d===3)for(let i=0;i<18;i++)box('trim',-3.1+i*.81,-6.71,.27,.21,8.54,8.82,ochre);
  function exteriorDetails(){
  if(d)for(let [x,z] of [[-73,-47],[77,-43],[94,16]])if(room(44))lathe(out,'trim',[x,z],[[9.34,1.73,1.73],[9.66,1.88,1.88]],12,chalk,{capBottom:true});
  }
  exteriorDetails();

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
