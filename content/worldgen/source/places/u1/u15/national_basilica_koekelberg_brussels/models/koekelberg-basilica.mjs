/** Koekelberg Basilica, original medium-fi Art Deco exterior in the retained metre frame. */
import {
  abox,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {base,center,entrance,entranceY,lower,skyline,portico,sideFlights} from './site-outline.mjs';

export const surfaces={
  brick:{slot:'wall',graph:'brick_flemish',roughness:.9},
  limestone:{slot:'trim',graph:'stone_limestone',roughness:.86},
  granite:{slot:'foundation',graph:'stone_granite',roughness:.91},
  copper:{slot:'roof',graph:'metal_copper',metallic:.26,roughness:.73},
  bronze:{slot:'trim',graph:'metal_bronze_cast',metallic:.40,roughness:.59},
  glass:{slot:'window',localRef:'palette:#ffffff',metallic:.16,roughness:.43},
};
const buff=rgb('bf947e');
const brickShade=rgb('ae826b');
const darkBrick=rgb('9e745e');
const pale=rgb('d7c6a5');
const inside=rgb('b19a79');
const steps=rgb('a89a8e');
const plinth=rgb('87786c');
const green=rgb('709c85');
const darkGreen=rgb('426b58');
const bronze=rgb('575645');
const darkGlass=rgb('475852');
const stained=[rgb('5f6252'),rgb('5a5b64'),rgb('4b6464')];
const level1=11.8;
const passageFloor=-2.14;
const dome=[center,-7.4];
const q=([x,z],y)=>[x,y,z];
const stretch=(r,y0,y1)=>[[y0,r,r],[y1,r,r]];
const box=(out,slot,a,b,color)=>abox(out,slot,a,b,color,{bottom:false});
const interval=(a,b,v)=>a+(b-a)*v;
const subdivided=(rows,stride)=>rows.filter((_,i)=>i%stride===0||i===rows.length-1);

function cap(out,panel,y,slot,color,underside=false){
  for(let i=0;i<panel.triangles.length;i+=3){
    const [a,b,c]=panel.triangles.slice(i,i+3).map(j=>q(panel.points[j],y));
    tri(out,slot,a,underside?b:c,underside?c:b,color);
  }
}
function perimeter(out,points,bottom,top,slot,color){
  for(const [i,a] of points.entries()){
    const b=points[(i+1)%points.length];
    quad4(out,slot,q(a,bottom),q(a,top),q(b,top),q(b,bottom),color);
  }
}
function apronPoint(point,y){
  return [point[0],y,point[2]];
}
function externalFlight(out,rows,stride,curved){
  const ordered=subdivided(rows,stride);
  for(const [i,near] of ordered.slice(0,-1).entries()){
    const far=ordered[i+1];
    const tail=i===ordered.length-2;
    const top=(p,height)=>tail?Math.max(height,p[1]+.463):height;
    const columnStride=curved&&stride>2?2:1;
    const nearPoints=subdivided(near.edges,columnStride),farPoints=subdivided(far.edges,columnStride);
    for(let k=0;k<nearPoints.length-1;k++){
      const [a,b]=nearPoints.slice(k,k+2),[c,d]=farPoints.slice(k,k+2);
      const P=apronPoint(a,top(a,far.top)),Q=apronPoint(b,top(b,far.top));
      const R=apronPoint(c,top(c,far.top)),S=apronPoint(d,top(d,far.top));
      const flip=!curved&&((d[0]-c[0])*(a[2]-c[2])-(d[2]-c[2])*(a[0]-c[0]))<0;
      if(flip){
        tri(out,'granite',P,Q,R,steps);tri(out,'granite',Q,S,R,steps);
        quad4(out,'granite',d,c,R,S,plinth);
      }else{
        tri(out,'granite',P,R,Q,steps);tri(out,'granite',Q,R,S,steps);
        quad4(out,'granite',c,d,S,R,plinth);
      }
    }
    for(const sign of [0,-1]){
      const a=near.edges.at(sign),b=far.edges.at(sign);
      const hi=apronPoint(a,top(a,far.top)),Hi=apronPoint(b,top(b,far.top));
      if((sign===0)===curved)quad4(out,'granite',a,b,Hi,hi,inside);
      else quad4(out,'granite',b,a,hi,Hi,inside);
    }
  }
}
function lowerWalls(out,tier){
  // Always keep all the mapped corners, including the ten radial chapel projections.
  const plan=lower;
  const controls=tier===1?plan.points.map(p=>{
    const nearest=base.find(b=>Math.hypot(p[0]-b[0],p[1]-b[2])<.002);
    return nearest??[p[0],-5.0,p[1]];
  }):base;
  const upper=tier===1?level1:2.20;
  for(const [i,a] of controls.entries()){
    const b=controls[(i+1)%controls.length];
    const aStone=apronPoint(a,upper),bStone=apronPoint(b,upper);
    quad4(out,tier===1?'brick':'granite',a,aStone,bStone,b,tier===1?brickShade:plinth);
  }
  if(tier>=2){
    perimeter(out,plan.points,2.20,level1,'brick',brickShade);
    perimeter(out,plan.points,level1-.56,level1+.10,'limestone',pale);
  }
  cap(out,plan,level1,'copper',darkGreen);
  cap(out,portico,entranceY+.03,'granite',steps);
  cap(out,portico,8.95,'limestone',pale);
  cap(out,portico,7.52,'limestone',inside,true);
  perimeter(out,portico.points,7.52,9.04,'limestone',pale);
  if(tier>=2){
    for(const [i,a] of lower.points.entries()){
      const b=lower.points[(i+1)%lower.points.length],F=wallFace(b,a);
      const onChapel=Math.abs((a[0]+b[0])*.5-center)>31&&(a[1]+b[1])*.5<9;
      if(!onChapel||F.length<2.95)continue;
      opening(out,F,F.length*.5,3.18,Math.min(1.45,F.length*.44),4.55,
        {head:'round',frameSlot:'limestone',glass:darkGlass,frame:inside,frameWidth:tier===1?0:.13,frameDepth:.12,d:.05,mullions:tier>=3?1:0,sill:tier>=2});
    }
  }
}
function openArch(out,F,length,spring,width,capY,segments){
  const half=width/2,head=width*.46;
  function pts(t){
    const u=half*Math.cos(Math.PI*(1-t));
    return [u,spring+head*Math.sin(Math.PI*(1-t))];
  }
  for(let j=0;j<segments;j++){
    const [a,b]=pts(j/segments),[c,d]=pts((j+1)/segments);
    quad4(out,'limestone',F.P(a,b,.08),F.P(c,d,.08),F.P(c,capY,.08),F.P(a,capY,.08),pale);
    quad4(out,'limestone',F.P(c,d,-.86),F.P(a,b,-.86),F.P(a,capY,-.86),F.P(c,capY,-.86),inside);
    quad4(out,'limestone',F.P(c,d,.08),F.P(a,b,.08),F.P(a,b,-.86),F.P(c,d,-.86),inside);
  }
  for(const [a,b] of [[-length/2,-half],[half,length/2]])
    fbox(out,'limestone',F,a,b,spring,capY,-.86,.08,pale);
}
function mainPortico(out,tier){
  const x0=center;
  const piers=[[-8.31,72.94],[-5.37,76.40],[-1.80,78.68],[1.80,78.68],[5.37,76.40],[8.31,72.94]]
    .map(([x,z])=>[x0+x,z]);
  for(const [i,a] of piers.slice(0,-1).entries()){
    const b=piers[i+1];
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const F=facade(a.map((v,k)=>(v+b[k])*.5),b.map((v,k)=>v-a[k]));
    openArch(out,F,length,3.37,length-1.21,7.55,[4,5,8,12][tier]);
  }
  for(const [i,P] of piers.entries()){
    const before=piers[Math.max(0,i-1)],after=piers[Math.min(i+1,piers.length-1)];
    const F=facade(P,after.map((v,k)=>v-before[k]));
    fbox(out,'limestone',F,-.66,.66,passageFloor,3.40,-1.12,.10,pale);
    if(tier>=2)fbox(out,'limestone',F,-.75,.75,passageFloor,passageFloor+.41,-1.19,.14,inside);
  }
  for(const [i,offset] of [-4.7,0,4.7].entries()){
    opening(out,facade([x0,69.61],[1,0]),offset,passageFloor,3.36,7.55,{
      head:'round',glassSlot:'bronze',frameSlot:'limestone',glass:bronze,frame:inside,d:.065,
      frameWidth:tier<1?0:.31,frameDepth:.32,mullions:tier>=2?1:0,transoms:tier===3?2:0,sill:false,
    });
    if(tier>=2&&i!==1)box(out,'limestone',[x0+offset-1.87,5.72,69.55],[x0+offset+1.87,6.1,70.0],inside);
  }
  if(tier>=2)for(const [i,x] of [-6.0,-2.5,2.5,6.0].entries()){
    const z=[75.93,77.27,77.27,75.93][i];
    box(out,'limestone',[x0+x-.60,8.94,z-.62],[x0+x+.60,9.61,z+.51],inside);
    lathe(out,'limestone',[x0+x,z],[[9.61,.41,.32],[10.68,.54,.38],[11.45,.33,.28],[11.82,.23,.24]],tier>=2?7:5,pale);
  }
  externalFlight(out,entrance,[8,4,2,1][tier],true);
  for(const flight of sideFlights)externalFlight(out,flight,[7,4,2,1][tier],false);
  const F=facade([x0,66.7],[1,0]);
  box(out,'brick',[x0-10.65,9,58.3],[x0+10.65,29.5,66.7],buff);
  tri(out,'brick',F.P(-10.65,29.49),F.P(10.65,29.49),F.P(0,36.55),brickShade);
  gableRoof(out,'copper',[x0,58.3],[x0,66.7],21.3,29.5,36.55,darkGreen,{overhang:.03});
  if(tier>=1){
    opening(out,F,0,13.3,10.5,14.3,{
      head:'round',frameSlot:'limestone',glass:stained[1],frame:pale,frameDepth:.42,
      frameWidth:tier===1?.18:.43,mullions:tier>=2?5:3,transoms:tier===3?2:0,
    });
    for(const offset of [-9.4,9.4])
      fbox(out,'limestone',F,offset-.46,offset+.46,12,27.8,0,.37,inside);
    for(const sign of [-1,1])
      beam(out,'limestone',F.P(sign*10.67,29.6,.105),F.P(0,36.69,.105),.55,.36,pale);
  }
}
function hip(out,a,b,width,lowerY,eave,high,tone){
  const [x,z]=a,[X,Z]=b;
  if(x===X)box(out,'brick',[x-width/2,lowerY,z],[x+width/2,eave,Z],tone);
  else box(out,'brick',[x,lowerY,z-width/2],[X,eave,z+width/2],tone);
  gableRoof(out,'copper',a,b,width,eave,high,darkGreen,{overhang:.26,endSlot:'brick',endColor:tone});
}
function mainVessels(out,tier){
  const x=center;
  hip(out,[x,11.85],[x,60.4],24.3,level1-.09,30.15,36.2,buff);
  hip(out,[x,-66.2],[x,-26.0],25.0,level1-.04,27.9,33.8,brickShade);
  const naveZ=-7.43;
  hip(out,[-34.48,naveZ],[34.1,naveZ],24.8,level1-.06,30.10,36.1,buff);
  box(out,'brick',[x-17.70,14.1,-25.5],[x+17.70,34.1,11.1],brickShade);
  const apse=[[12.1,8.5,8.0],[23.2,8.5,8.0],[30.2,5.3,5.8],[31.65,.5,.65]];
  lathe(out,'brick',[x,-66.25],apse,8,buff,{rotation:Math.PI/8});
  lathe(out,'copper',[x,-66.25],[[23.22,8.57,8.1],[30.30,5.34,5.89],[31.84,.50,.60]],12,darkGreen,{rotation:Math.PI/8});
  for(const [sideX,detailX] of [[-32.14,-38.4],[24.92,33.4]]){
    lathe(out,'brick',[detailX,naveZ],[[level1-1.,8.75,15.2],[21.18,8.75,15.2],[27.3,6.1,9.3]],12,brickShade);
    lathe(out,'copper',[detailX,naveZ],[[21.22,8.89,15.3],[27.50,6.15,9.34],[29.70,.1,.1]],12,darkGreen);
    box(out,'brick',[sideX-1.38,level1-.4,-18.65],[sideX+1.38,31.2,3.9],buff);
  }
  for(const sign of [-1,1]){
    const sideX=x+sign*15.4;
    const z=34.22;
    lathe(out,'brick',[sideX,z],[[11.72,3.7,4.5],[24.22,3.63,4.34],[25.83,3.36,4.15]],8,buff,{rotation:Math.PI/8});
    lathe(out,'copper',[sideX,z],[[25.81,3.49,4.23],[27.71,3.10,3.68],[29.70,1.92,2.16],[30.9,.22,.27]],12,green);
  }
  if(tier<1)return;
  for(const sign of [-1,1]){
    for(const [from,to,wallX,y] of [[17.55,51.38,x+sign*12.15,18.05],[-56.65,-34.17,x+sign*12.50,15.50]]){
      const F=facade([wallX,0],[0,-sign]);
      const count=tier===1?3:4;
      for(let i=0;i<count;i++){
        const z=interval(from,to,i/(count-1));
        opening(out,F,-sign*z,y,4.59,8.92,{
          head:'round',frameSlot:'limestone',glass:stained[i%3],frame:inside,frameDepth:.22,
          frameWidth:tier===1?.0:.23,mullions:tier===1?0:tier===2?1:2,transoms:tier===3?1:0,sill:tier>=2,
        });
        if(i>0&&tier>=2){
          const u=-sign*(z-(to-from)/(count-1)*.50);
          fbox(out,'brick',F,u-.59,u+.59,level1,29.03,-.06,.85,brickShade);
          fbox(out,'limestone',F,u-.67,u+.67,28.6,29.14,-.07,.92,pale);
        }
      }
    }
    const F=facade([x,naveZ+sign*12.41],[sign,0]);
    const u=sign*(sign<0?-.4:-.8);
    for(const realX of [-30.52,-22.1,18.42,27.03]){
      opening(out,F,sign*(realX-x)+u,16.7,3.8,9.62,{
        head:'round',frameSlot:'limestone',glass:darkGlass,frame:inside,frameDepth:.22,
        frameWidth:tier===1?0:.27,mullions:tier===3?2:0,sill:tier>=2,
      });
    }
  }
}
function frontTowers(out,tier){
  const sides=[6,10,16,16][tier];
  for(const x of [center-12.42,center+12.42]){
    const z=58.66;
    const p=[x,z];
    lathe(out,'brick',p,[[10.9,6.46,5.00],[26.6,5.87,4.35],[36.0,5.12,4.03],
      [41.2,4.48,3.98],[54.05,4.32,3.88]],8,buff,{rotation:Math.PI/8});
    lathe(out,'limestone',p,[[53.1,4.46,4.03],[54.14,4.46,4.03],[55.1,4.26,3.82]],8,pale,{rotation:Math.PI/8});
    lathe(out,'copper',p,[[55.1,4.25,3.81],[57.0,4.04,3.77],[60.37,3.04,2.82],[62.88,1.47,1.32],[63.34,.57,.53]],sides,green,{rotation:Math.PI/8});
    lathe(out,'bronze',p,[[63.2,.24,.24],[64.60,.16,.16],[64.95,0,0]],6,bronze);
    if(tier>=1){
      for(const azimuth of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
        const nx=Math.cos(azimuth),nz=Math.sin(azimuth);
        const r=3.62;
        const F=facade([x+r*nx,z+r*nz],[nz,-nx]);
        opening(out,F,0,44.7,2.09,7.77,{
          head:'round',frameSlot:'limestone',glass:darkGlass,frame:inside,frameDepth:.24,
          frameWidth:tier===1?0:.15, d:.38, mullions:tier===3?1:0,sill:tier>=2,
        });
        for(const sign of [-1,1]){
          const u=sign*1.70;
          fbox(out,'brick',F,u-.26,u+.26,28.3,52.7,-.28,.67,brickShade);
          if(tier>=2)fbox(out,'limestone',F,u-.31,u+.31,51.7,53.23,-.31,.75,pale);
        }
      }
    }
  }
}
function skirtedDomeTowers(out,tier){
  const x=center,z=-7.4;
  for(const [X,Z] of [[x-14.17,z-14.03],[x+14.17,z-14.03],[x-14.17,z+14.03],[x+14.17,z+14.03]]){
    lathe(out,'brick',[X,Z],[[29.1,4.03,4.03],[41.2,3.84,3.84],[44.72,3.48,3.48]],8,buff);
    lathe(out,'copper',[X,Z],[[44.70,3.52,3.52],[46.41,3.28,3.28],[49.08,1.77,1.77],[50.35,.26,.26]],tier>=2?14:8,green);
    if(tier>=2)lathe(out,'bronze',[X,Z],stretch(.19,50.17,51.05),6,bronze);
  }
}
function mainDome(out,tier){
  const fronts=[10,14,24,32][tier];
  lathe(out,'brick',dome,[[31.73,18.0,18.0],[38.59,19.65,19.65],[43.80,19.65,19.65],
    [45.70,18.89,18.89],[50.71,18.40,18.40],[52.8,19,19]],16,brickShade,{rotation:Math.PI/16});
  lathe(out,'limestone',dome,[[51.86,19.13,19.13],[52.80,19.13,19.13],[53.51,18.98,18.98]],fronts,pale);
  lathe(out,'brick',dome,[[52.64,16.5,16.5],[59.52,16.49,16.49],[60.3,16.92,16.92]],fronts,buff);
  const profile=[[60.32,16.49,16.49],[62.61,16.38,16.38],[66.52,15.51,15.51],[70.84,13.66,13.66],
    [74.05,11.25,11.25],[76.70,8.18,8.18],[78.92,4.47,4.47],[79.48,2.70,2.70]];
  lathe(out,'copper',dome,subdivided(profile,tier<=1?2:1),fronts,green);
  lathe(out,'bronze',dome,[[79.31,2.65,2.65],[80.13,2.76,2.76],[82.9,1.91,1.91],[83.21,2.23,2.23]],tier>=2?14:8,bronze);
  lathe(out,'copper',dome,[[83.06,2.28,2.28],[83.76,1.95,1.95],[85.58,.43,.43],[86.13,.21,.21]],tier>=2?16:8,green);
  box(out,'bronze',[dome[0]-.155,85.88,dome[1]-.155],[dome[0]+.155,89,dome[1]+.155],bronze);
  box(out,'bronze',[dome[0]-1.01,87.37,dome[1]-.14],[dome[0]+1.01,87.68,dome[1]+.14],bronze);
  if(tier<1)return;
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    const [nx,nz]=[Math.cos(a),Math.sin(a)];
    const r=16.53;
    const F=facade([dome[0]+r*nx,dome[1]+r*nz],[nz,-nx]);
    opening(out,F,0,54.0,2.24,4.93,{
      head:'round',frameSlot:'limestone',glass:darkGlass,frame:inside,frameDepth:.22,
      frameWidth:tier===1?0:.18,mullions:tier===3?1:0,sill:false,
    });
    if(tier>=2)
      fbox(out,'limestone',F,-2.74,-2.47,53.35,59.82,-.16,.25,pale);
  }
  if(tier>=2){
    for(let i=0;i<(tier===3?24:16);i++){
      const a=i*Math.PI*2/(tier===3?24:16);
      const radial=([y,r])=>[dome[0]+(r+.063)*Math.cos(a),y,dome[1]+(r+.063)*Math.sin(a)];
      const lip=profile.map(radial);
      for(let j=1;j<lip.length;j++)
        beam(out,'copper',lip[j-1],lip[j],.095,.110,darkGreen);
    }
  }
}
function build(out,tier){
  lowerWalls(out,tier);
  mainVessels(out,tier);
  skirtedDomeTowers(out,tier);
  mainPortico(out,tier);
  frontTowers(out,tier);
  mainDome(out,tier);
}
export function buildSkyline(out){
  const walls=skyline.points.map(([x,z])=>{
    const hit=base.find(p=>Math.hypot(p[0]-x,p[2]-z)<.002);
    return [x,hit?.[1]??-5,z];
  });
  for(const [i,a] of walls.entries()){
    const b=walls[(i+1)%walls.length];
    quad4(out,'brick',a,apronPoint(a,level1),apronPoint(b,level1),b,brickShade);
  }
  cap(out,skyline,level1,'copper',darkGreen);
  hip(out,[center,11.85],[center,61.3],24.3,level1-.04,30.15,36.2,buff);
  hip(out,[center,-72.1],[center,-26.0],19.2,level1-.04,27.9,33.8,brickShade);
  hip(out,[-42.2,-7.43],[38.3,-7.43],23.9,level1-.06,30.10,36.1,buff);
  cap(out,portico,8.95,'limestone',pale);
  perimeter(out,portico.points,7.52,9.04,'limestone',pale);
  for(const [offset,z] of [[-8.8,73.05],[-5.4,76.1],[-1.65,77.5],[1.65,77.5],[5.4,76.1],[8.8,73.05]])
    box(out,'limestone',[center+offset-.49,passageFloor,z-.58],[center+offset+.49,7.55,z+.52],pale);
  externalFlight(out,entrance,16,true);
  for(const x of [center-12.42,center+12.42]){
    const p=[x,58.66];
    lathe(out,'brick',p,[[10.9,6.46,5.0],[38,4.62,4.04],[54.1,4.31,3.87]],8,buff,{rotation:Math.PI/8});
    lathe(out,'copper',p,[[54.1,4.32,3.88],[58.75,3.57,3.28],[62.6,1.45,1.38],[64.95,0,0]],8,green,{rotation:Math.PI/8});
  }
  lathe(out,'brick',dome,[[31.73,18,18],[41.7,19.65,19.65],[52.8,19,19],[60.3,16.51,16.51]],12,buff);
  lathe(out,'copper',dome,[[60.3,16.51,16.51],[65.6,15.8,15.8],[72.12,12.7,12.7],
    [77.4,7.2,7.2],[79.48,2.67,2.67]],12,green);
  lathe(out,'bronze',dome,[[79.43,2.58,2.58],[83.21,2.02,2.02],[86.13,.23,.23]],6,bronze);
  box(out,'bronze',[dome[0]-.155,85.88,dome[1]-.155],[dome[0]+.155,89,dome[1]+.155],bronze);
  box(out,'bronze',[dome[0]-1.01,87.37,dome[1]-.14],[dome[0]+1.01,87.68,dome[1]+.14],bronze);
}
export function buildDistrict(out){build(out,1);}
export function buildStreet(out){build(out,2);}
export function buildMaster(out){build(out,3);}
