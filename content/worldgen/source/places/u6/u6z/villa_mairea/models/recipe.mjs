import { abox, lathe, rgb, facade, fbox, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "villa_mairea",
  "title": "Villa Mairea",
  "anchor": [
    21.8744513,
    61.597443
  ],
  "heading": -25,
  "footprint": [
    35,
    46
  ],
  "description": "Aalto’s forest villa with staggered white and timber volumes, ribbon windows, projecting entrance canopy, pool and low sauna wing.",
  "estimates": [
    "The mapped extremities constrain the L-shaped house and minor wing. The shaded canopy, pool contour, material boundaries, studio and sauna proportions are interpretive."
  ],
  "sources": [
    {
      "url": "https://qualla.com/villa-mairea/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The house curves around a freeform pool with a turf-covered timber sauna. Slender columns and birch and rattan accents echo the surrounding trees."
    },
    {
      "url": "https://www.openstreetmap.org/way/959169859",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Mapped L-shaped footprint rotates about 25 degrees counterclockwise from east. Main block near 8 m high. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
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
  }
};


export function build(out,d) {
  const plaster=rgb('f4ebdc'),wood=rgb('9d5734'),glass=rgb('3c555d'),frame=rgb('382f2a'),cap=rgb('676c66');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
  function ribbon(F,u,w,y,h,n){
    band('window',F,u,w,y,h,glass,.115);
    if(!d)return;
    for(const q of [y,h])band('trim',F,u,w+.11,q-.09,q+.08,frame,.26);
    if(d>=2)for(let i=0;i<=n;i++){
      const x=u-w+i*2*w/n;
      band('trim',F,x,.064,y,h,frame,.21);
      if(d===3&&i<n)band('trim',F,x+w/n,.034,y,h,frame,.17);
    }
  }

  // Main volumes, lower living wing and the turf roof at the north end.
  for(const [x,z,w,b,h,c] of [[5,4,8,13,7.81,plaster],[1,-13,4.04,4.86,4.84,plaster],[-2.5,-20.5,8.55,4.55,3.22,wood],[-10.5,13,7.59,7.88,4.15,plaster],[-19.28,10,1.84,3.77,3.74,wood]]){
    box('foundation',x,z,w+.11,b+.11,0,.35,cap);
    box(c===wood?'trim':'wall',x,z,w,b,.29,h,c);
    box('roof',x,z,w+.29,b+.28,h-.12,h+.22,h===3.22?rgb('7b8857'):cap);
  }
  box('trim',-4,11,6.29,5.56,4.21,7.73,wood);
  box('roof',-4,11,6.68,5.85,7.71,7.98,cap);
  lathe(out,'trim',[5.3,14.86],[[3.96,4.06,4.6],[7.79,4.06,4.6]],12+d*6,wood,{capBottom:true});
  lathe(out,'roof',[5.3,14.86],[[7.67,4.31,4.83],[8.06,4.31,4.83]],12+d*6,cap,{capBottom:true});
  ribbon(facade([-3,-1],[0,1]),0,5.35,.62,3.53,7);
  ribbon(facade([-10.5,5.12],[-1,0]),0,6,.49,3.78,6);
  ribbon(facade([13,4],[0,-1]),1,9.98,5.3,6.91,10);
  ribbon(facade([5,-9],[-1,0]),-2,4.2,1.38,3.58,5);
  ribbon(facade([-10.5,20.88],[1,0]),0,4.94,1.23,3.65,5);
  ribbon(facade([-4,16.56],[1,0]),-.84,3.92,5.1,7.14,5);
  box('trim',13.07,3,.14,1.76,.24,3.41,wood);
  lathe(out,'trim',[14.68,3],[[3.28,4.77,3.67],[3.68,4.77,3.67]],12+d*6,wood,{capBottom:true});
  for(const [x,z] of [[18,3],[16.12,.3],[15.63,5.65]])box('trim',x,z,.128,.128,0,3.37,frame);
  box('wall',8,-5,.9,.68,6.6,9.42,plaster);
  // A shallow freeform basin. Concentric edges give the stone coping real width.
  const N=12*(d+1),cx=-12.1,cz=-5.3;
  const P=(i,y,r)=>{
    const a=i*Math.PI*2/N,s=Math.sin(a),c=Math.cos(a);
    return [cx+(5.43*c+1.65*s*s)*r,y,cz+8.26*s*r];
  };
  for(let i=0;i<N;i++){
    const j=i+1;
    quad4(out,'foundation',P(i,0,1),P(i,.31,1),P(j,.31,1),P(j,0,1),cap);
    quad4(out,'wall',P(i,.31,1),P(i,.31,.88),P(j,.31,.88),P(j,.31,1),plaster);
    tri(out,'wall',[cx,.31,cz],P(j,.31,.88),P(i,.31,.88),rgb('399ea6'));
  }
  if(!d)return;
  for(let i=0;i<8;i++)box('trim',17.41+i*.124,3.53+.27*Math.sin(i),.049,.052,.03,3.41,i%2?wood:frame);
  if(d>=2)for(let i=0;i<47;i++)
    box('trim',-10.1+i*.248,5.39,.036,.088,4.33,7.71,rgb('734828'));
  if(d>1)for(let i=0;i<112;i++){let t=i*Math.PI/56;box('trim',5.3+4.04*Math.cos(t),14.86+4.59*Math.sin(t),.044,.041,4.178,7.723,i%4?wood:frame)}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
