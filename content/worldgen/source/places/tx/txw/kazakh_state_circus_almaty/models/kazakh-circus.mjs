/** Original exterior of the Kazakh State Circus arena and attached rear administration wing. */
import {
  fbox,
  facade,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {center,entry,drum,wings,roofMinRadius} from './site-outline.mjs';

export const surfaces={
  plaster:{slot:'wall',graph:'concrete_plain',roughness:.90},
  granite:{slot:'foundation',graph:'stone_granite',roughness:.92},
  trim:{slot:'trim',graph:'concrete_boardformed',roughness:.86},
  sheet:{slot:'roof',graph:'metal_standing_seam',metallic:.13,roughness:.82},
  steel:{slot:'trim',graph:'metal_painted',metallic:.14,roughness:.78},
  glass:{slot:'window',localRef:'palette:#ffffff',metallic:.20,roughness:.44},
};
const pale=rgb('d2cfc0');
const light=rgb('bdbbb0');
const plaster=rgb('b7b7af');
const shade=rgb('a1a39a');
const stone=rgb('8f9088');
const darkStone=rgb('7b7f77');
const roofTone=[rgb('b5b8b2'),rgb('b8bdb6'),rgb('aeb2ab'),rgb('b1b6b2')];
const glassTone=[rgb('5a7476'),rgb('597071'),rgb('5c7373'),rgb('627779')];
const rearGlass=rgb('606c6c');
const steel=rgb('92988f');
const gray=rgb('91968d');
const P=([x,z],y)=>[x,y,z];
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const planar=([x,,z])=>[x,z];
const low=2.26;
const upper=12.0;
const variableRoofRadius=Math.min(29.32,roofMinRadius-.3);
const depthRef=piece=>piece.base.reduce((sum,p)=>sum+p[1]+.72,0)/piece.base.length;

function cap(out,piece,y,slot,color,reverse=false){
  for(let i=0;i<piece.triangles.length;i+=3){
    const [a,b,c]=piece.triangles.slice(i,i+3).map(index=>P(piece.points[index],y));
    tri(out,slot,a,reverse?b:c,reverse?c:b,color);
  }
}
function groundWalls(out,piece,wallY,tier){
  const points=tier<=1?piece.outer.map(([x,z])=>piece.base.find(p=>Math.hypot(x-p[0],z-p[2])<.002)??[x,-3.2,z]):piece.base;
  for(const [i,a] of points.entries()){
    const b=points[(i+1)%points.length];
    const yA=Math.min(wallY-.05,a[1]),yB=Math.min(wallY-.05,b[1]);
    quad4(out,'granite',P(planar(a),yA),P(planar(a),wallY),P(planar(b),wallY),P(planar(b),yB),stone);
  }
}
function vertical(out,loop,lo,hi,slot,color){
  for(const [i,a] of loop.entries()){
    const b=loop[(i+1)%loop.length];
    quad4(out,slot,P(a,lo),P(a,hi),P(b,hi),P(b,lo),color);
  }
}
function rectangle(out,slot,F,u0,u1,y0,y1,depth,tone){
  quad4(out,slot,F.P(u0,y0,depth),F.P(u1,y0,depth),F.P(u1,y1,depth),F.P(u0,y1,depth),tone);
}
function arena(out,tier){
  const body=drum[0];
  const ring=body.outer;
  const inset=(p,t)=>blend(center,p,t);
  const glass=ring.map(p=>inset(p,.968));
  const heads=ring.map(p=>inset(p,.9973));
  const feet=ring.map(p=>inset(p,.9745));
  groundWalls(out,body,low,tier);
  for(const [i,a] of glass.entries()){
    const b=glass[(i+1)%glass.length],F=wallFace(b,a);
    rectangle(out,'glass',F,0,F.length,1.94,11.64,0,glassTone[i%4]);
    if(tier>=1){
      const width=F.length;
      for(const [j,y] of [3.83,6.48,9.17,11.24].entries()){
        if(tier===1){
          rectangle(out,'steel',F,0,width,y-.086,y+.086,.167,steel);
          continue;
        }
        fbox(out,'steel',F,0,width,y-.103,y+.103,.075,.218,j%2?gray:steel);
      }
      if(tier>=2&&width>.48)
        for(const f of tier===3?[.27,.5,.72]:[.5]){
          const x=f*width;
          rectangle(out,'steel',F,x-.026,x+.026,2.2,11.43,.036,gray);
        }
    }
    if(tier===0&&i%2===1)continue;
    const foot=P(feet[i],low-.1),head=P(heads[i],12.13);
    beam(out,'plaster',foot,head,tier===0?.55:tier===1?.70:.81,tier>=2?.94:.76,light);
    if(tier>=3){
      const kick=blend(feet[i],heads[i],.33);
      beam(out,'trim',P(kick,2.10),P(blend(feet[i],heads[i],.48),3.18),.40,.31,shade);
    }
  }
  for(const y of [5.35,8.50,11.78]){
    vertical(out,ring.map(p=>inset(p,.985)),y-.121,y+.088,'plaster',pale);
  }
  vertical(out,ring,upper-.62,upper+.22,'plaster',pale);
  for(const [i,a] of ring.entries()){
    const j=(i+1)%ring.length;
    const soffitY=11.59;
    quad4(out,'plaster',P(glass[i],soffitY),P(a,soffitY),P(ring[j],soffitY),P(glass[j],soffitY),shade);
  }
  cap(out,body,upper+.22,'plaster',pale);
  publicEntry(out,tier);
}
function publicEntry(out,tier){
  const F=facade([entry.x,34.38],[1,.08]);
  const grade=entry.grade,lo=entry.platform;
  fbox(out,'granite',F,-3.45,3.49,grade-.45,lo,-1.32,.76,stone);
  fbox(out,'granite',F,-3.45,3.49,grade-.43,grade+.098,.76,1.20,darkStone);
  if(tier===0)return;
  fbox(out,'trim',F,-3.42,3.42,lo+3.03,lo+3.38,-1.15,.29,light);
  fbox(out,'trim',F,-3.42,-3.18,lo,lo+3.30,-.34,.18,pale);
  fbox(out,'trim',F,3.18,3.42,lo,lo+3.30,-.34,.18,pale);
  for(const x of [-2.43,-.81,.81,2.43]){
    rectangle(out,'glass',F,x-.76,x+.76,lo,lo+3.08,.084,glassTone[0]);
    if(tier>=2){
      fbox(out,'steel',F,x-.73,x-.66,lo,lo+3.14,.094,.12,gray);
      rectangle(out,'steel',F,x+.36,x+.55,lo+1.14,lo+1.22,.14,steel);
    }
  }
}
function services(out,tier){
  for(const wing of wings){
    if(tier===0&&![1456279297,1456279298,1456279300,1456279302].includes(wing.osm))continue;
    const datum=depthRef(wing);
    const elevated=wing.lower!==null;
    const start=wing.osm===1456279298?7.92:wing.osm===1456279300?14.92:wing.lower??.92;
    const lo=elevated||start>1?datum+start:datum+.91;
    const hi=datum+wing.top;
    if(hi-lo<.12)continue;
    if(!elevated&&start<1)groundWalls(out,wing,lo,tier);
    vertical(out,wing.outer,lo,hi,'plaster',wing.top<4?shade:plaster);
    for(const hole of wing.inner)vertical(out,hole,lo,hi,'plaster',shade);
    cap(out,wing,hi,'sheet',roofTone[1]);
    if(elevated)cap(out,wing,lo,'plaster',light,true);
    if(tier===0||wing.top<5)continue;
    for(const [i,a] of wing.outer.entries()){
      const b=wing.outer[(i+1)%wing.outer.length],F=wallFace(b,a);
      const width=F.length;
      if(width<6.8)continue;
      for(const y of hi-lo>5?[lo+1.62,hi-2.1]:[hi-2.42]){
        rectangle(out,'glass',F,.54,width-.54,y,Math.min(hi-.26,y+1.15),.037,rearGlass);
        if(tier>=2){
          const n=Math.ceil(width/2.5);
          for(let j=1;j<n;j++){
            const x=j*width/n;
            rectangle(out,'trim',F,x-.081,x+.081,y-.06,Math.min(hi-.22,y+1.22),.054,light);
          }
        }
      }
      if(tier>=2)
        rectangle(out,'trim',F,0,width,hi-.42,hi-.06,.079,pale);
    }
  }
}
const domeProfile=[
  [11.95,variableRoofRadius],[12.64,variableRoofRadius-.62],[13.50,26.88],[14.30,24.50],[15.43,21.43],
  [17.00,18.32],[18.60,15.58],[20.70,12.87],[23.18,10.23],[25.57,8.43],[27.55,6.65],[28.00,5.21],
];
function coordinates(y,r,index,n,offset=0){
  const a=(index+offset)/n*Math.PI*2;
  return [center[0]+r*Math.cos(a),y,center[1]+r*Math.sin(a)];
}
function crown(out,tier){
  const n=[14,22,34,42][tier];
  let profile=domeProfile;
  if(tier<=1)profile=domeProfile.filter((_,i)=>[0,2,4,6,8,10,11].includes(i));
  if(tier===0)profile=profile.filter((_,i)=>[0,2,3,5,6].includes(i));
  if(tier<=1){
    lathe(out,'sheet',center,profile.map(([y,r])=>[y,r,r]),n,roofTone[1],{capTop:false});
  }else{
    for(let j=1;j<profile.length;j++){
      for(let i=0;i<n;i++){
        const low=profile[j-1],high=profile[j];
        const a=coordinates(...low,i,n),b=coordinates(...low,i+1,n);
        const c=coordinates(...high,i+1,n),d=coordinates(...high,i,n);
        const tint=roofTone[(i*3+j)%roofTone.length];
        quad4(out,'sheet',a,d,c,b,tint);
        if(tier===3&&i%2===0){
          const aOuter=a.map((v,k)=>k===1?v+.031:v),dOuter=d.map((v,k)=>k===1?v+.031:v);
          beam(out,'steel',aOuter,dOuter,.066,.062,steel);
        }
      }
    }
  }
  const layers=[[27.60,5.30],[28.07,5.30],[28.19,5.07]];
  lathe(out,'plaster',center,layers.map(([y,r])=>[y,r,r]),[9,12,18,22][tier],pale,{capTop:false});
  lathe(out,'glass',center,[[28.10,4.70,4.70],[30.03,4.62,4.62]],[10,14,20,24][tier],glassTone[1],{capTop:false});
  lathe(out,'sheet',center,[[29.93,4.89,4.89],[30.37,4.91,4.91],[31,4.05,4.05]],[10,14,20,24][tier],roofTone[0]);
  if(tier>=2)
    for(let i=0;i<(tier===3?24:20);i++){
      const n=tier===3?24:20;
      beam(out,'steel',coordinates(28.14,4.73,i,n),coordinates(30.01,4.65,i,n),.125,.13,gray);
    }
}
function build(out,tier){
  arena(out,tier);
  services(out,tier);
  crown(out,tier);
}
export function buildSkyline(out){
  const sides=18;
  const lo=Math.min(...drum[0].base.map(p=>p[1]));
  lathe(out,'granite',center,[[lo,33.3,33.2],[low,33.3,33.2]],sides,stone,{capTop:false});
  lathe(out,'glass',center,[[low,32.7,32.7],[11.66,33.12,33.12]],sides,glassTone[1],{capTop:false});
  lathe(out,'plaster',center,[[11.66,33.28,33.28],[12.21,33.31,33.31]],sides,pale);
  services(out,0);
  crown(out,0);
}
export function buildDistrict(out){build(out,1);}
export function buildStreet(out){build(out,2);}
export function buildMaster(out){build(out,3);}
