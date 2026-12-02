/** Original medium-fi exterior of the Almaty Central Mosque. */
import {
  facade, fbox, lathe, opening, pointedArch, quad4, rgb, tri, wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  core, roofRidge, drum, mihrabDome, bridge, bridgeFootings, bridgePassage, entry, towers, doorway,
  approach, groundPadTop, tallTowerTop,
} from './site-outline.mjs';

export const surfaces={
  marble:{slot:'wall',graph:'stone_marble',roughness:.90},
  foundation:{slot:'foundation',graph:'stone_granite',roughness:.92},
  trim:{slot:'trim',graph:'stone_limestone',roughness:.90},
  blueTile:{slot:'roof',graph:'tile_ceramic',roughness:.84},
  gold:{slot:'trim',graph:'metal_painted',metallic:.06,roughness:.69},
  glass:{slot:'window',localRef:'palette:#ffffff',metallic:.15,roughness:.49},
};
const ivory=rgb('dfdcd2');
const light=rgb('e8e2d2');
const shade=rgb('d1cfc7');
const stone=rgb('aaa9a0');
const roof=rgb('6785a5');
const blue=rgb('527c9f');
const turquoise=rgb('5c999f');
const glass=rgb('283c49');
const deep=rgb('344248');
const metal=[rgb('dfb74c'),rgb('d4a93e'),rgb('e4bd56'),rgb('d9af46')];
const P=([x,z],y)=>[x,y,z];
const C=(u,y,F,d,t)=>F.P(u,y,d).map((v,k)=>(k===1?v+t:v));
const samplePoint=(x,z,y)=>[x,y,z];
const wallTop=16.75;

function top(out,piece,y,slot,color){
  for(let i=0;i<piece.triangles.length;i+=3){
    const [a,b,c]=piece.triangles.slice(i,i+3).map(index=>P(piece.outline[index],y));
    tri(out,slot,a,c,b,color);
  }
}
function sides(out,loop,lo,hi,slot,color){
  for(const [i,a] of loop.entries()){
    const b=loop[(i+1)%loop.length];
    quad4(out,slot,P(a,lo),P(a,hi),P(b,hi),P(b,lo),color);
  }
}
function foundation(out,piece,y,tier){
  const ring=tier<2?piece.base.filter(p=>p.edge):piece.base;
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    const upperA=Math.max(y,a.y+.16),upperB=Math.max(y,b.y+.16);
    quad4(out,'foundation',samplePoint(a.x,a.z,a.y-.65),samplePoint(a.x,a.z,upperA),
      samplePoint(b.x,b.z,upperB),samplePoint(b.x,b.z,b.y-.65),stone);
  }
}
function block(out,piece,lower,upper,slot,color){
  sides(out,piece.outline,lower,upper,slot,color);
  top(out,piece,upper,slot,color);
}
function stripe(out,F,a,b,y0,y1,depth,slot,color){
  quad4(out,slot,F.P(a,y0,depth),F.P(b,y0,depth),F.P(b,y1,depth),F.P(a,y1,depth),color);
}
function hall(out,tier){
  const ring=tier<2?core.base.filter(p=>p.edge):core.base;
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    const atop=a.y+.72,btop=b.y+.72;
    const at=samplePoint(a.x,a.z,atop),bt=samplePoint(b.x,b.z,btop);
    quad4(out,'foundation',samplePoint(a.x,a.z,a.y-.65),at,bt,
      samplePoint(b.x,b.z,b.y-.65),stone);
    quad4(out,'marble',at,samplePoint(a.x,a.z,wallTop),
      samplePoint(b.x,b.z,wallTop),bt,ivory);
  }
  top(out,core,wallTop,'blueTile',roof);
  block(out,roofRidge,wallTop-.05,18.82,'blueTile',roof);
  for(const [i,a] of core.outline.entries()){
    const F=wallFace(core.outline[(i+1)%core.outline.length],a);
    const width=F.length;
    if(width<4)continue;
    stripe(out,F,0,width,16.05,16.62,.06,'trim',light);
    if(tier===0)continue;
    stripe(out,F,0,width,14.91,15.10,.05,'blueTile',blue);
    stripe(out,F,0,width,4.44,4.74,.058,'trim',light);
    const n=Math.min(tier===1?6:9,Math.floor(width/4.4));
    for(let j=0;j<n;j++){
      const u=(j+.5)*width/n;
      if(width>20&&Math.abs(F.P(u,0,0)[0]-doorway.x)<6.0&&F.normal[1]>.88)continue;
      const w=Math.min(1.94,width/n*.52);
      opening(out,F,u,5.18,w,7.2,{head:'pointed',rise:1.36,frame:light,glass,
        frameWidth:tier===1?0:.18,frameDepth:.11,transoms:tier===3?3:0,mullions:tier>=2?2:0,sill:tier>=2});
      if(tier>=2){
        stripe(out,F,u-w*.41,u+w*.41,13.33,14.26,.044,'blueTile',j%2?blue:turquoise);
        if(tier===3)stripe(out,F,u-.14,u+.14,13.36,14.23,.065,'trim',light);
      }
    }
  }
}
function stepTreads(out,F){
  const y=doorway.platform;
  const under=Math.min(...approach.slice(0,5).map(p=>p.ground))-.36;
  fbox(out,'foundation',F,-3.21,3.21,under,y,-.48,.29,stone);
  fbox(out,'foundation',F,-3.25,3.24,under,y-.18,.29,.63,stone);
  fbox(out,'foundation',F,-3.29,3.28,under,y-.36,.63,.95,stone);
  fbox(out,'foundation',F,-3.35,3.33,under,y-.54,.95,1.16,stone);
}
function portal(out,tier){
  const front=wallFace(entry.outline[3],entry.outline[2]);
  const length=front.length;
  const F=facade(front.P(length/2,0,0).filter((_,i)=>i!==1),front.along);
  const y=doorway.platform;
  const sideMin=Math.min(...entry.base.map(p=>p.y))-.65;
  const lip=19.55;
  const doorHalf=3.05,spring=9.75;
  fbox(out,'marble',F,-length/2, -doorHalf, sideMin,lip,-5.58,-.012,ivory);
  fbox(out,'marble',F,doorHalf, length/2,sideMin,lip,-5.58,-.012,ivory);
  const crown=pointedArch(doorHalf,4.55,tier===0?3:tier===1?5:8);
  for(const [i,a] of crown.slice(0,-1).entries()){
    const b=crown[i+1];
    quad4(out,'marble',F.P(a[0],spring+a[1],0),F.P(b[0],spring+b[1],0),F.P(b[0],lip,0),F.P(a[0],lip,0),ivory);
    quad4(out,'marble',F.P(b[0],spring+b[1],0),F.P(a[0],spring+a[1],0),F.P(a[0],spring+a[1],-3.98),
      F.P(b[0],spring+b[1],-3.98),shade);
  }
  fbox(out,'marble',F,-doorHalf,doorHalf,14.27,lip,-5.58,-1.18,shade);
  fbox(out,'trim',F,-length/2,length/2,19.52,19.85,-5.51,.14,light);
  if(tier>=1){
    opening(out,F,0,y,5.58,11.45,{head:'pointed',rise:2.1,frame:shade,glass:deep,frameWidth:0,
      transoms:tier>=2?2:0,mullions:tier>=2?3:0,sill:false,d:-3.89});
    const backDoor=facade(F.P(0,0,-3.81).filter((_,i)=>i!==1),F.along);
    for(const x of [-1.65,0,1.65])
      fbox(out,'trim',backDoor,x-.67,x+.67,y,y+2.55,0,.035,rgb('62655c'));
    for(const x of [-4.72,4.72]){
      stripe(out,F,x-.89,x+.89,2.46,15.38,.034,'blueTile',blue);
      stripe(out,F,x-.66,x+.66,2.65,15.19,.045,'blueTile',turquoise);
      if(tier>=2)
        for(let v=3.28;v<15.02;v+=.76){
          const d=.055;
          quad4(out,'trim',C(x-.37,v,F,d,0),C(x,v,F,d,-.24),C(x+.37,v,F,d,0),C(x,v,F,d,.24),light);
        }
    }
    stripe(out,F,-5.61,5.61,16.2,17.54,.046,'blueTile',blue);
    if(tier>=2){
      for(let x=-5.20;x<5.53;x+=.49){
        const yBand=16.86, d=.063;
        quad4(out,'trim',C(x-.19,yBand,F,d,0),C(x,yBand,F,d,-.25),C(x+.19,yBand,F,d,0),C(x,yBand,F,d,.25),light);
      }
    }
  }
  stepTreads(out,F);
}
function scaledProfile(profile,origin,scale){
  return profile.map(([y,r])=>[origin+y*scale,r*scale,r*scale]);
}
const capProfile=[
  [0,1],[.10,1.025],[.23,1.012],[.38,.974],[.53,.89],[.69,.74],
  [.82,.55],[.92,.34],[.973,.16],[1,.02],
];
function goldenCap(out,center,base,top,radius,tier){
  const n=[10,10,24,28][tier];
  const profile=tier===0?capProfile.filter((_,i)=>[0,3,5,8,9].includes(i)):
    tier===1?capProfile.filter((_,i)=>i!==2&&i!==4&&i!==7):capProfile;
  const point=(layer,i)=>{
    const a=(i/n)*2*Math.PI;
    const r=layer[1]*radius;
    return [center[0]+r*Math.cos(a),base+(top-base)*layer[0],center[1]+r*Math.sin(a)];
  };
  for(let j=1;j<profile.length;j++)
    for(let i=0;i<n;i++){
      const a=point(profile[j-1],i),b=point(profile[j-1],i+1);
      const c=point(profile[j],i+1),d=point(profile[j],i);
      quad4(out,'gold',a,d,c,b,metal[(i*3+j)%metal.length]);
    }
}
function crescent(out,center,y,size,tier){
  const [x,z]=center;
  lathe(out,'gold',center,scaledProfile([[0,.14],[.83,.10],[.88,.32],[1,.25]],y,size),tier===0?6:9,metal[1]);
  if(tier===0)return;
  const r=.45*size, centerY=y+1.15*size;
  let a;
  for(let i=0;i<=10;i++){
    const angle=(-.40-i*.164)*Math.PI;
    const b=[x+r*Math.cos(angle),centerY+r*Math.sin(angle),z];
    if(a)beam(out,'gold',a,b,.11*size,.11*size,metal[2]);
    a=b;
  }
}
function circles(out,tier){
  const domeRadius=drum.radius-.15;
  const y1=16.66, y2=21.15, y3=24.22;
  const rings=[10,12,24,28][tier];
  lathe(out,'marble',drum.centroid,[[y1,domeRadius,domeRadius],[y2,domeRadius,domeRadius],
    [y2+.40,domeRadius-.5,domeRadius-.5],[y3,domeRadius-.5,domeRadius-.5]],rings,ivory);
  lathe(out,'blueTile',drum.centroid,[[y2-.32,domeRadius+.06,domeRadius+.06],
    [y2+.11,domeRadius+.06,domeRadius+.06]],rings,blue);
  lathe(out,'blueTile',drum.centroid,[[y3-.59,domeRadius-.38,domeRadius-.38],
    [y3+.17,domeRadius-.38,domeRadius-.38]],rings,turquoise);
  if(tier>=2){
    const radius=domeRadius-.39;
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      const F=facade(drum.centroid.map((v,k)=>v+radius*(k?Math.sin(a):Math.cos(a))),[Math.sin(a),-Math.cos(a)]);
      opening(out,F,0,21.73,1.26,1.76,{head:'round',frameWidth:.10,frameDepth:.17,frame:light,glass,sill:false,d:.044});
    }
  }
  goldenCap(out,drum.centroid,24.20,34.38,domeRadius-.52,tier);
  crescent(out,drum.centroid,34.31,1.30,tier);
  lathe(out,'blueTile',mihrabDome.centroid,[[16.62,1.95,1.95],[19.34,1.95,1.95]],rings,blue);
  goldenCap(out,mihrabDome.centroid,19.34,23.27,1.98,tier);
  crescent(out,mihrabDome.centroid,23.26,.65,tier);
}
function minaret(out,piece,tall,tier){
  const count=tier<2?10:14;
  const center=piece.centroid;
  const radius=piece.radius;
  const ground=piece.ground;
  const topY=tall?tallTowerTop:27;
  const shoulder=tall?ground+28.5:17.65;
  const topBase=tall?topY-6.3:21.05;
  const capTop=tall?topY-1.14:topY-1.03;
  const base=Math.max(ground+.70,...piece.base.map(p=>p.y+.16));
  foundation(out,piece,base,tier);
  block(out,piece,base-.02,tall?ground+4.82:6.38,'marble',ivory);
  const r0=radius*.96, r1=radius*(tall?.59:.80);
  lathe(out,'marble',center,[[tall?ground+4.78:6.36,r0,r0],[shoulder-.66,r1,r1]],count,ivory);
  lathe(out,'trim',center,[[shoulder-.74,r1,r1],[shoulder-.42,r1*1.19,r1*1.19],
    [shoulder+.23,r1*1.19,r1*1.19],[shoulder+.28,r1,r1]],count,light);
  lathe(out,'marble',center,[[shoulder+.19,r1*.90,r1*.90],[topBase,r1*.83,r1*.83]],count,ivory);
  lathe(out,'blueTile',center,[[topBase-.63,r1*.92,r1*.92],[topBase+.06,r1*.92,r1*.92]],count,blue);
  goldenCap(out,center,topBase,capTop,r1*.87,tier);
  if(tall) {
    lathe(out,'gold',center,[[capTop-.02,.155,.155],[topY-.12,.095,.095],[topY,0,0]],count,metal[2]);
  } else {
    crescent(out,center,capTop-.05,.79,tier);
  }
  if(tier>=2){
    for(let j=0;j<4;j++){
      const a=j*Math.PI*.5+.12;
      const F=facade(center.map((v,k)=>v+(r1*.90)*(k?Math.sin(a):Math.cos(a))),[Math.sin(a),-Math.cos(a)]);
      opening(out,F,0,shoulder+.44,tall?.86:.64,tall?2.55:1.97,{
        head:'pointed',rise:.51,frameWidth:.13,frameDepth:.08,frame:light,glass,sill:false,
      });
    }
    if(tall){
      for(let j=0;j<4;j++){
        const a=j*Math.PI*.5;
        const radiusAt16=r0+(r1-r0)*.48;
        const F=facade(center.map((v,k)=>v+radiusAt16*(k?Math.sin(a):Math.cos(a))),[Math.sin(a),-Math.cos(a)]);
        stripe(out,F,-.13,.13,15.41,17.38,.05,'blueTile',blue);
      }
    }
  }
}

function minaretLink(out,tier){
  for(const footing of bridgeFootings){
    foundation(out,footing,groundPadTop,tier);
    block(out,footing,groundPadTop-.04,bridgePassage.undersideY,'marble',ivory);
  }
  block(out,bridge,bridgePassage.undersideY,8.55,'marble',ivory);
  for(let i=0;i<bridge.triangles.length;i+=3){
    const [a,b,c]=bridge.triangles.slice(i,i+3).map(index=>P(bridge.outline[index],bridgePassage.undersideY));
    tri(out,'marble',a,b,c,shade);
  }
  if(tier>=1)block(out,bridge,8.51,8.80,'blueTile',roof);
}
function build(out,tier){
  hall(out,tier);
  portal(out,tier);
  circles(out,tier);
  minaretLink(out,tier);
  towers.forEach((tower,i)=>minaret(out,tower,i===4,tier));
}
export function buildSkyline(out){
  hall(out,0);
  block(out,entry,doorway.platform-.75,19.85,'marble',ivory);
  minaretLink(out,0);
  const radius=drum.radius-.31;
  lathe(out,'marble',drum.centroid,[[16.5,radius,radius],[24.2,radius-.4,radius-.4]],8,ivory);
  goldenCap(out,drum.centroid,24.2,34.4,radius-.4,0);
  goldenCap(out,mihrabDome.centroid,17.05,23.30,1.93,0);
  for(const [i,piece] of towers.entries()){
    const tall=i===4, topY=tall?tallTowerTop:27;
    const r=piece.radius;
    const shoulder=tall?piece.ground+28.5:17.5;
    lathe(out,'marble',piece.centroid,[[piece.ground-.94,r,r],[shoulder,r*.79,r*.79],
      [topY-5.8,r*.67,r*.67]],7,ivory);
    lathe(out,'gold',piece.centroid,[[topY-5.8,r*.71,r*.71],[topY-3.5,r*.65,r*.65],[topY,0,0]],7,metal[2]);
  }
}
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
