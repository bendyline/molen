import { abox, gableRoof, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "r_dven_stave_church",
  "title": "Rødven Stave Church",
  "anchor": [
    7.493694,
    62.624194
  ],
  "heading": 81,
  "footprint": [
    8,
    17
  ],
  "description": "Rødven Stave Church — timber church with a slender ridge spire and external bracing posts.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/r-dven-stave-church-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "One of Norway's surviving medieval stave churches, built in the 12th century, battered by storms, propped up by support beams, and still hosting one worship service each year on the eve of St. Olav's Day."
    },
    {
      "url": "https://www.openstreetmap.org/way/557722756",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits -8, -5, 9, 6 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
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
    "graph": "stone_limestone",
    "roughness": 0.83,
    "metallic": 0
  },
  "door": {
    "slot": "door",
    "graph": "wood_vertical",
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

// The nave follows the mapped long range. West porch and north return
// have lower ridges. Local X points south and positive Z points west.
export function build(out,d){
 const S=(a,b,c,e)=>[a,b,c,e][d]
 const plank='79402b',log='492c22',tile='ad5b43',cream='ece2c9',glass='353932'
 const box=(x,y,z,w,h,b,c,slot='wall')=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],rgb(c))
 // Rectangular section beams in the transverse plane.
 function brace(x,y,u,v,z,r,b,c,slot='wall'){
  const length=Math.hypot(u-x,v-y),nx=(v-y)*r/length,ny=(x-u)*r/length
  const section=(x,y)=>[[x-nx,y-ny,z-b],[x+nx,y+ny,z-b],[x+nx,y+ny,z+b],[x-nx,y-ny,z+b]]
  const A=section(x,y),B=section(u,v),color=rgb(c)
  for(let k=0;k<4;k++)quad4(out,slot,A[k],B[k],B[(k+1)%4],A[(k+1)%4],color)
  quad4(out,slot,...B.reverse(),color)
  quad4(out,slot,...A,color)
 }
 function part(cx,cz,w,l,h,rise,main){
  box(cx,-.26,cz,w+.17,.54,l+.18,'867e71','foundation')
  box(cx,.22,cz,w,h-.22,l,plank)
  gableRoof(out,'roof',[cx,cz-l*.5],[cx,cz+l*.5],w,h,h+rise,rgb(tile),{overhang:.32,endSlot:'wall',endColor:rgb(plank)})
  box(cx,h+rise-.017,cz,.17,.12,l+.73,'753c32','roof')
  const k=2*rise/w
  for(let s of [-1,1]){
   // Close the sloping soffit between each gable and its outer verge.
   for(const sign of [-1,1]){
     const z=cz+sign*l*.5,face=cz+sign*(l*.5+.314)
     const A=[cx,h+rise-.022,z],B=[cx+s*w*.5,h-.022,z],C=[B[0],B[1],face],D=[cx,A[1],face]
     if(s===sign)quad4(out,'roof',A,B,C,D,rgb(log))
     else quad4(out,'roof',D,C,B,A,rgb(log))
   }
   const edge=cx+s*w/2
   box(edge,h-.36,cz,.23,.23,l+.41,log)
   for(let sign of [-1,1]){
    box(edge-s*.068,.11,cz+sign*(l/2-.09),.25,h-.26,.26,log)
    brace(cx,h+rise,edge+s*.33,h-.33*k,cz+sign*(l/2+.325),.106,.067,'633724')
   }
   if(d>=2){
    const rows=Math.ceil((h-.24)/.207)
    for(let i=0;i<rows;i++){
     const y=.24+(h-.24)*i/rows
     box(edge+s*.014,y,cz,.065,(h-.24)/rows-.008,l-.14,['8d4931','78402b','81432a','70402f'][i%4])
     if(d===3)box(edge+s*.042,y+.014,cz,.026,.019,l-.14,'572f24')
    }
    for(let sign of [-1,1])for(let j=0;j<Math.floor(rise/.204);j++){
      box(cx,h+j*.204,cz+sign*(l/2+.011),w*(1-j*.204/rise),.194,.037,j%2?plank:'884a32')
    }
   }
   if(d>=2){
    const rows=Math.ceil((w*.5+.31)/S(1,1,.49,.276))
    const cols=Math.ceil((l+.61)/S(1,1,.82,.236))
    for(let j=0;j<rows;j++){
     const a=(w/2+.31)*j/rows,b=(w/2+.31)*(j+1)/rows
     const n=(l+.61)/cols
     for(let i=0;i<cols;i++){
       const z=cz+(i+.5-cols/2)*n
       brace(cx+s*a,h+rise-k*a+.039,cx+s*b,h+rise-k*b+.066,z,.026,.491*n,['b75f43','bb694f','b1664c','a75740','a9543b'][(j*13+i*7)%5],'roof')
     }
    }
   }
   if(main){
    for(const z of [-5.94,-1.48,3.46]){
      if(s<0&&z< -4)continue
      brace(edge,3.55,edge+3.4*s,-.08,z,.124,.145,log)
      if(d){
        brace(edge,3.7,edge+3.4*s,.07,z,.034,.184,'67473b')
        box(edge+3.28*s,-.14,z,.52,.39,.53,'837b70','foundation')
        box(edge,3.13,z,.29,.66,.31,log)
      }
    }
    if(d)for(const z of [-4.1,1.18]){
     if(s<0&&z<0)continue
     box(edge+.082*s,1.36,z,.113,1.37,1.13,log)
     box(edge+.134*s,1.44,z,.059,1.21,.94,glass,'window')
     box(edge+.166*s,1.32,z,.218,.089,1.29,'ac8261','trim')
     for(let k=-2;k<=2;k++)box(edge+.175*s,1.43,z+.226*k,.04,1.23,k===0?.063:.028,cream,'trim')
     for(let k=0;k<=4;k++)box(edge+.174*s,1.44+.299*k,z,.045,.029,.95,cream,'trim')
    }
   }
  }
 }
 part(1.55,-1.72,7.37,13.82,4.05,3.82,true)
 part(1.3,6.39,3.75,2.83,2.65,1.85,false)
 part(-3.06,-5.21,2.41,3.42,2.52,1.55,false)
 box(1.3,.15,7.84,1.49,2.21,.16,log,'door')
 box(1.3,.22,7.94,1.15,2,.11,'75412c','door')
 if(d)for(let i=-3;i<=3;i++)box(1.3+.159*i,.24,8.01,.152,1.93,.05,i%2?plank:'7d462c','door')
 box(1.55,6.05,-1.65,2.15,3.06,2.15,log)
 hip(out,'roof',1.55,-1.65,9.12,3.37,1.59,1.59,.057,.057,rgb('423630'))
 box(1.55,12.35,-1.65,.083,.71,.083,'493c31')
 if(d)for(let s of [-1,1])for(let j of [-.38,.38]){
   box(1.55+s*1.09,8.05,-1.65+j,.065,.69,.44,'221f1c')
   box(1.55+j,8.05,-1.65+s*1.09,.44,.69,.065,'221f1c')
   if(d>1)for(let i=0;i<5;i++){
     box(1.55+s*1.15,8.075+i*.129,-1.65+j,.088,.048,.45,'78503a')
     box(1.55+j,8.075+i*.129,-1.65+s*1.15,.45,.048,.088,'78503a')
   }
 }
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
