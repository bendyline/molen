import { abox, lathe, rgb, facade, fbox, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "monterey_bay_aquarium",
  "title": "Monterey Bay Aquarium",
  "anchor": [
    -121.901576,
    36.618097
  ],
  "heading": 55,
  "footprint": [
    188,
    108
  ],
  "description": "Hovden Cannery waterfront complex with repeated factory bays, glazed gallery, seawater plant wing, piling-supported viewing decks and intake pipes.",
  "estimates": [
    "The mapped 12 m height guides the main mass. Roof breaks, gallery windows, deck shapes, supports and intake hardware are stylized. Deck elevations are relative to the model ground plane."
  ],
  "sources": [
    {
      "url": "https://qualla.com/monterey-bay-aquarium/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "monterey-bay-aquarium-wk identifies the converted Hovden Cannery and its position on Cannery Row."
    },
    {
      "url": "https://www.openstreetmap.org/way/7037898",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Mapped aquarium footprint and 12 m height. Long Cannery Row facade trends southeast about 55 degrees clockwise from east. Anchor near middle of main spine, about 20 m east and 56 m south of the story point. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "metal_corrugated",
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
    "graph": "concrete_plain",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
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

function walls(x,z,w,b) {
  return [ [facade([x,z+b],[1,0]),w], [facade([x,z-b],[-1,0]),w],
    [facade([x+w,z],[0,-1]),b], [facade([x-w,z],[0,1]),b] ];
}


export function build(out,d) {
  const zinc=rgb('bdc0bd'), blue=rgb('3a6676'), bright=rgb('bdd0d1'), tile=rgb('555f66'), red=rgb('ab6249'), base=rgb('8e867a'), glass=rgb('275563');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  // Bay floors are held above the waterline. The long spine sits on concrete.
  const sheds=[
    [-74,18,20.8,18,10.7,zinc,3],[-45,13,15,14,9.9,bright,2],[-25,36,8.1,34,8.8,zinc,1],
    [1,14.6,33.1,13.6,10.1,zinc,4],[63.2,14.8,29.4,14.3,11.1,bright,4],
    [-70.3,-15,13.3,21.3,9.4,blue,2],[6,-17.2,18.2,19.2,12.2,zinc,2],
    [65.8,-9.9,22.5,11.1,9.7,zinc,3],[81.3,-22,7.7,8.6,9.2,blue,1],
  ];
  const fascia = .27;
  for(const [x,z,w,b,h,c,n] of sheds){
    box('foundation',x,z,w+.18,b+.18,0,2.07,base);
    // Terminate the corrugated siding at the lower edge of the standing-seam fascia.
    box('wall',x,z,w,b,1.94,h-fascia,c);
    const r=w/n;
    for(let j=0;j<n;j++){
      const u=x-w+(j*2+1)*r;
      hip(out,'roof',u,z,h,2.15,r,b+.44,.17,b+.44,j%2===0?tile:zinc,fascia);
      if(d) {
        box('trim',u,z,.27,b+.47,h+2,h+2.38,bright);
        if(d>=2)for(let k=-b+2;k<b-1;k+=5.4)
          box('window',u,k+z,.83,1.96,h+1.82,h+2.53,glass);
      }
    }
    if(!d)continue;
    for(const [F,a] of walls(x,z,w,b)){
      fbox(out,'window',F,-a+.52,a-.52,h-3.61,h-.71,-.09,.15,glass,{bottom:true});
      fbox(out,'trim',F,-a+.32,a-.32,h-3.81,h-3.49,-.08,.38,blue,{bottom:true});
      if(d>=2) for(let i=-a+1.4;i<a-.4;i+=3.44){
        fbox(out,'trim',F,i,i+.15,h-3.58,h-.69,.08,.22,bright,{bottom:true});
        if(d===3) {
          fbox(out,'window',F,i,i+1.06,3,4.75,-.07,.14,glass,{bottom:true});
          for(let k=0;k<6;k++)fbox(out,'wall',F,i+k*.43,i+k*.43+.08,2.15,2.91,-.04,.095,zinc,{bottom:true});
        }
      }
    }
  }
  const decks=[[-68,-41,8.7,5.4],[1,-39,16.3,4.1],[33,-9,11.56,11.8],[66,-24,17,4.1]];
  for(const [x,z,w,b] of decks){
    box('foundation',x,z,w,b,1.78,2.4,base);
    const n=d?Math.ceil(w/2.35):2;
    for(let j=0;j<n;j++){
      const u=x-w+(j+.5)*2*w/n;
      box('foundation',u,z-b+.61,.33,.33,0,1.81,base);
      if(d)box('trim',u,z-b+.11,.06,.06,2.32,3.54,blue);
    }
    if(d)for(const y of [2.93,3.47])box('trim',x,z-b+.11,w,.07,y,y+.12,blue);
  }
  for(const x of [-71.5,-68.9]){
    box('trim',x,-49,.56,7.3,1.02,2.25,blue);
    lathe(out,'trim',[x,-56],[[0,.77,.77],[2.36,.77,.77]],d?12:6,tile);
  }
  // Cannery Row entrance canopy, steel posts and recessed doors.
  box('trim',10,31,14.2,3.65,5.6,6.22,blue);
  if(d){
    for(let j=0;j<7;j++)box('trim',-3+j*4.33,33.96,.19,.19,0,5.76,red);
    for(let j=0;j<4;j++)box('door',1+j*5,28.38,1.95,.31,.1,4.48,glass);
    box('window',35,3,6.5,7.8,0,9.27,glass);
    box('roof',35,3,6.85,8,9.2,9.68,bright);
  }
  for(let j=0;j<2;j++){const x=1+j*4.27,H=22+j*8;lathe(out,'trim',[x,14.6],[[9.77,.972,.972],[H,.778,.778]],d?16:7,bright,{capBottom:true});if(d)for(let k=0;k<5;k++)lathe(out,'trim',[x,14.6],[[H-1.2-k*1.73,.899,.899],[H-.96-k*1.73,.899,.899]],16,tile,{capBottom:true})}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
