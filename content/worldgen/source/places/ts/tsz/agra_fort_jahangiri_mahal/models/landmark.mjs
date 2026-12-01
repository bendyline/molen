import { createRequire } from 'node:module';
import { facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../palace-plan.json' with { type: 'json' };

const require=createRequire(new URL('../../../../../../../../packages/worldgen/package.json',import.meta.url));
const earcut=require('earcut').default??require('earcut');
export const surfaces={
  wall:{slot:'wall',graph:'stone_sandstone',roughness:.93},
  trim:{slot:'trim',graph:'stone_sandstone_raw',roughness:.94},
  inlay:{slot:'trim',graph:'stone_marble',roughness:.87},
  floor:{slot:'foundation',graph:'stone_ashlar',roughness:.94},
  canopy:{slot:'roof',graph:'stone_limestone_weathered',roughness:.93},
  plaster:{slot:'wall',graph:'plaster_lime',roughness:.95},
};
const colors={
  red:rgb('ab5e43'), salmon:rgb('be7756'), shade:rgb('824435'), dark:rgb('502c23'),
  pale:rgb('e9cfa1'), plaster:rgb('cbb7a1'), cap:rgb('d5c5ae'),
  roof:rgb('a57861'), paving:rgb('a57660'),
};
const {frame:{origin,along,across},walls,courtyard,riverCourt,middle,floor}=site;
const [[west,north],,[east,south]]=walls;
const galleryStart=floor+6.18,galleryEnd=floor+8.71,roofLevel=floor+10.65;
const tau=2*Math.PI;
const tint=(rgb,value)=>rgb.map(v=>v*value);
const variation=i=>((i*43+11*(i%17)+49)%131)/131;
const world=(u,z)=>origin.map((p,i)=>p+u*along[i]+z*across[i]);
const P=(u,z,y)=>{const [x,v]=world(u,z);return [x,y,v];};
const plane=(u,z,du,dz)=>facade(world(u,z),along.map((v,i)=>v*du+across[i]*dz));
const general=plane(0,0,1,0), front=plane(west,middle,0,1);
const prism=(out,slot,a,b,c,d,y,h,color,bottom=false)=>fbox(out,slot,general,a,b,y,h,c,d,color,{bottom});

function skin(out,slot,a,b,c,d,color,reverse=false){
  tri(out,slot,a,reverse?c:b,reverse?b:c,color);
  tri(out,slot,a,reverse?d:c,reverse?c:d,color);
}

function tessellate(ring,holes){
  const pts=[...ring,...holes.flat()], offsets=[];
  let n=ring.length;
  for(const line of holes){offsets.push(n);n+=line.length;}
  const ids=earcut(pts.flat(),offsets), tris=[];
  for(let i=0;i<ids.length;i+=3){
    const [a,b,c]=ids.slice(i,i+3).map(k=>pts[k]);
    if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))>1e-6)tris.push([a,b,c]);
  }
  return tris;
}

function horizontal(out,slot,ring,holes,y,color,underside=false){
  for(const [a,b,c] of tessellate(ring,holes))tri(out,slot,P(...a,y),P(...(underside?b:c),y),P(...(underside?c:b),y),color);
}

function flat(out,slot,F,ring,holes,d,color,reverse=false){
  for(const [a,b,c] of tessellate(ring,holes))tri(out,slot,F.P(...a,d),F.P(...(reverse?c:b),d),F.P(...(reverse?b:c),d),color);
}

const rect=(a,b,y,h)=>[[a,y],[b,y],[b,h],[a,h]];
const groundRing=rect(west,east,north,south);
const courtRing=([a,b,c,d])=>rect(a,b,c,d);

function ogee(u,y,width,height,detail){
  const r=width*.50;
  const curve=detail<2?[[1,.35],[.81,.66],[0,1]]:detail===2?
    [[1,.27],[.95,.52],[.68,.73],[.27,.881],[0,1]]:
    [[1,.24],[.983,.41],[.916,.548],[.733,.674],[.431,.80],[.173,.907],[.064,.96],[0,1]];
  return [[u-r,y],[u+r,y],...curve.map(([x,v])=>[u+r*x,y+v*height]),
    ...curve.slice(0,-1).reverse().map(([x,v])=>[u-r*x,y+v*height])];
}

function reveal(out,F,ring,d0,d1,color){
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length];
    quad4(out,'trim',F.P(...b,d0),F.P(...a,d0),F.P(...a,d1),F.P(...b,d1),color);
  }
}

function mould(out,F,ring,u,y,w,h,d,detail,color,slot='inlay',margin=.09){
  const high=y+h;
  const expand=([a,b])=>[u+(a-u)*(1+margin*2/w),high+margin+(b-high)*(1+margin*.52/h)];
  for(let i=1;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],c=expand(a),e=expand(b);
    skin(out,slot,F.P(...b,d),F.P(...a,d),F.P(...c,d+.023),F.P(...e,d+.023),tint(color,.93+.14*variation(i)));
  }
}

function frame(out,F,a,b,y,h,thick,d,color,slot='inlay'){
  for(const [u,v,g,t] of [[a,b,y,y+thick],[a,b,h-thick,h],[a,a+thick,y+thick,h-thick],[b-thick,b,y+thick,h-thick]]){
    quad4(out,slot,F.P(u,g,d),F.P(v,g,d),F.P(v,t,d),F.P(u,t,d),color);
  }
}

function rosette(out,F,u,y,r,d,detail,color){
  const n=detail===3?12:8;
  const p=(a,r)=>F.P(u+r*Math.cos(a),y+r*Math.sin(a),d);
  for(let i=0;i<n;i++){
    const a=tau*i/n,b=tau*(i+1)/n;
    skin(out,'inlay',p(a,r*.74),p(a,r),p(b,r),p(b,r*.74),tint(color,.89+.11*variation(i)));
    if(detail===3)tri(out,'trim',p(a,r*.55),p(b,r*.55),p((a+b)*.5,r*.29),tint(colors.salmon,1.06));
  }
}

function arcade(out,F,a,b,low,high,openings,detail,{depth=.31,color=colors.red,ornate=true}={}){
  const ring=rect(a,b,low,high);
  const holes=openings.map(o=>o.ring);
  flat(out,'wall',F,ring,holes,0,color);
  if(detail>1){
    flat(out,'wall',F,ring,holes,-depth,tint(color,.98),true);
    for(const opening of openings)reveal(out,F,opening.ring,-depth,0,tint(colors.salmon,.84));
  }
  if(detail>0&&ornate)for(const {ring,u,y,w,h,kind} of openings){
    if(kind==='arch')mould(out,F,ring,u,y,w,h,.022,detail,colors.pale);
  }
}

function arch(u,y,w,h,detail){
  return {u,y,w,h,kind:'arch',ring:ogee(u,y,w,h,detail)};
}

function ledge(out,F,a,b,y,detail){
  fbox(out,'trim',F,a,b,y-.193,y+.033,-.12,.51,tint(colors.salmon,.93),true);
  if(detail>0)fbox(out,'trim',F,a,b,y+.033,y+.114,-.09,.60,tint(colors.pale,.81),true);
  if(detail>1)fbox(out,'trim',F,a,b,y-.33,y-.192,-.045,.27,colors.shade,true);
  if(detail===3)for(let u=a+.36;u<b-.29;u+=.84){
    fbox(out,'trim',F,u-.091,u+.091,y-.392,y-.115,.085,.43,tint(colors.salmon,.92+.16*variation(Math.round(u*23)+400)));
  }
}

function sandstoneNiches(out,F,a,b,detail,upper=false){
  const length=b-a,n=Math.max(1,Math.round(length/(detail===1?3.79:2.34)));
  for(let i=0;i<n;i++){
    const u=a+length*(i+.5)/n, width=Math.min(length/n*.72,1.72);
    const y=floor+(upper?2.42:1.79), h=2.69;
    const profile=ogee(u,y,width,h,detail);
    flat(out,'trim',F,profile,[],.013,tint(i%3===0?colors.shade:colors.salmon,.82+.19*variation(i)));
    mould(out,F,profile,u,y,width,h,.024,detail,colors.pale,'inlay',detail===3?.071:.076);
    if(detail>1){
      frame(out,F,u-width*.6,u+width*.6,floor+.42,y-.38,.062,.035,colors.pale);
      frame(out,F,u-width*.58,u+width*.58,y+h+.35,y+h+.96,.061,.036,colors.pale);
      if(detail===3){
        const h=y+1.61;
        rosette(out,F,u,h,.16,.037,detail,tint(colors.pale,.85));
        for(const v of [-1,1]){
          const x=u+v*width*.45;
          fbox(out,'trim',F,x-.033,x+.033,y+.144,y+1.76,.022,.069,tint(colors.salmon,1.02));
        }
      }
    }
  }
}

function westFront(out,detail){
  const a=north-middle+2.31,b=south-middle-2.31,port=5.58;
  for(const [low,high] of [[a,-port],[port,b]]){
    arcade(out,front,low,high,floor,galleryStart,[],detail,{depth:.77,color:colors.red});
    if(detail>0)sandstoneNiches(out,front,low,high,detail);
    ledge(out,front,low,high,galleryStart+.041,detail);
    if(detail===0){
      fbox(out,'wall',front,low,high,galleryStart,roofLevel,-.63,0,colors.red);
    }else{
      const bays=Math.round((high-low)/(detail===1?3.38:2.48)), holes=[];
      for(let i=0;i<bays;i++){
        const u=low+(high-low)*(i+.5)/bays, r=(high-low)/bays*.266;
        holes.push({ring:rect(u-r,u+r,galleryStart+.31,galleryEnd-.10)});
        if(detail>1){
          for(const step of [-1,1]){
            const x=u+step*(r+.096);
            fbox(out,'trim',front,x-.057,x+.057,galleryStart+.248,galleryEnd+.041,-.027,.093,
              tint(colors.pale,.68+.13*variation(i)));
          }
        }
      }
      arcade(out,front,low,high,galleryStart,roofLevel,holes,detail,{depth:.45,color:colors.shade,ornate:false});
      fbox(out,'trim',front,low,high,galleryStart+.05,galleryStart+.26,-1.47,-.06,colors.salmon,true);
      ledge(out,front,low,high,roofLevel,detail);
    }
  }

  const facade=plane(west-.69,middle,0,1);
  const portal=arch(0,floor+.029,6.44,7.57,detail);
  const portalTop=floor+11.56;
  arcade(out,facade,-port-.095,port+.095,floor,portalTop,[portal],detail,{depth:.69,color:colors.red,ornate:false});
  if(detail>0){
    mould(out,facade,portal.ring,0,portal.y,portal.w,portal.h,.051,detail,colors.pale,'inlay',.119);
    frame(out,facade,-3.85,3.85,floor+.114,floor+8.91,.119,.064,colors.pale);
    frame(out,facade,-1.53,1.53,floor+9.22,floor+10.69,.096,.059,colors.pale);
    ledge(out,facade,-port-.18,port+.18,portalTop-.062,detail);
  }
  if(detail>1){
    for(const u of [-3.20,3.20]){
      rosette(out,facade,u,floor+8.25,.274,.074,detail,colors.pale);
      frame(out,facade,u-.59,u+.59,floor+9.23,floor+10.66,.068,.060,colors.pale);
    }
    for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
      rosette(out,facade,i*.349,floor+9.50+j*.433,.131,.068,detail,colors.pale);
    }
  }

  // Carved piers frame a through passage under the vaulted gate.
  prism(out,'floor',west-1.27,west+.22,middle-3.48,middle+3.48,-.17,floor*.615,colors.salmon);
  for(const s of [-1,1]){
    const a=middle+s*3.39;
    prism(out,'wall',west+.018,courtyard[0],a-.236,a+.236,floor,floor+7.42,colors.shade);
  }
  prism(out,'plaster',west+.037,courtyard[0],middle-3.37,middle+3.37,floor+7.24,floor+7.42,colors.plaster,true);
  if(detail>1){
    const rear=plane(west+4.33,middle,0,1);
    arcade(out,rear,-3.38,3.38,floor,floor+7.37,[arch(0,floor+.028,2.56,4.65,detail)],
      detail,{depth:.65,color:colors.shade,ornate:false});
  }
}

function pavilion(out,u,z,y,r,detail,cream=true){
  const sides=detail===0?6:8, h=r*.87;
  const pos=world(u,z), roofY=y+h+.25;
  lathe(out,'trim',pos,[[y-.23,r*1.05,r*1.05],[y,r*1.05,r*1.05]],sides,colors.red);
  for(let i=0;i<sides;i++){
    const a=tau*(i+.5)/sides;
    const x=u+r*.81*Math.cos(a),v=z+r*.81*Math.sin(a);
    stonePost(out,x,v,y,h,detail,r*.090);
  }
  lathe(out,'trim',pos,[[roofY-.38,r*1.13,r*1.13],[roofY-.24,r*1.22,r*1.22],
    [roofY,r*.91,r*.91]],sides,tint(colors.salmon,1.03));
  const dome=detail===0?[[0,.88],[.52,.76],[.76,.54],[1,0]]:detail===1?[[0,.90],[.23,.92],[.63,.73],[.89,.48],[1,0]]:
    [[0,.88],[.115,.927],[.282,.915],[.506,.809],[.71,.64],[.883,.439],[.98,.197],[1,0]];
  lathe(out,'canopy',pos,dome.map(([a,b])=>[roofY+a*r*.79,r*b,r*b]),detail===3?32:detail===2?20:sides,cream?colors.cap:colors.roof);
  if(detail>0){
    const m=roofY+r*.785,q=r*.081;
    lathe(out,'trim',pos,[[m,q,q],[m+q*.41,q*1.18,q*1.18],[m+q*1.02,q*.61,q*.61],
      [m+q*2.15,q*.26,q*.26],[m+q*3.11,0,0]],detail===3?10:6,colors.salmon);
  }
}

function stonePost(out,u,z,y,h,detail,r=.18){
  if(detail<2){
    prism(out,'wall',u-r,u+r,z-r,z+r,y,y+h,colors.salmon);
    return;
  }
  prism(out,'trim',u-r*1.32,u+r*1.32,z-r*1.32,z+r*1.32,y,y+h*.117,colors.salmon);
  prism(out,'wall',u-r,u+r,z-r,z+r,y+h*.117,y+h*.849,colors.red);
  prism(out,'trim',u-r*1.34,u+r*1.34,z-r*1.34,z+r*1.34,y+h*.849,y+h,colors.salmon,true);
  if(detail===3){
    prism(out,'inlay',u-r*1.066,u+r*1.066,z-r*1.066,z+r*1.066,y+h*.201,y+h*.231,tint(colors.pale,.95));
    prism(out,'inlay',u-r*1.12,u+r*1.12,z-r*1.12,z+r*1.12,y+h*.731,y+h*.768,tint(colors.pale,.89));
  }
}

function frontTurret(out,u,z,detail){
  const r=2.55,pos=world(u,z),n=8;
  lathe(out,'wall',pos,[[floor-.03,r,r],[galleryStart-.21,r,r],[galleryStart-.03,r*1.05,r*1.05],
    [galleryStart+.18,r*1.05,r*1.05]],n,colors.red);
  lathe(out,'trim',pos,[[galleryStart+.12,r*1.06,r*1.06],[galleryStart+.33,r*1.06,r*1.06],
    [galleryStart+.54,r*.925,r*.925]],n,colors.salmon);
  if(detail>0){
    for(let i=0;i<n;i++){
      const a=(i+.5)*tau/n,x=u+r*.83*Math.cos(a),v=z+r*.83*Math.sin(a);
      stonePost(out,x,v,galleryStart+.36,roofLevel-galleryStart-.47,detail,.205);
      if(detail>1&&Math.cos(a)<.55){
        const F=plane(u+r*.933*Math.cos(a),z+r*.933*Math.sin(a),Math.sin(a),-Math.cos(a));
        sandstoneNiches(out,F,-.82,.82,detail);
      }
    }
  }
  lathe(out,'trim',pos,[[roofLevel-.25,r*.92,r*.92],[roofLevel-.115,r*1.10,r*1.10],
    [roofLevel+.15,r*1.16,r*1.16],[roofLevel+.28,r*.88,r*.88]],n,colors.salmon);
  pavilion(out,u,z,roofLevel+.28,r*.84,detail);
}

function base(out,detail){
  horizontal(out,'floor',groundRing,[],floor-.003,tint(colors.paving,1.065));
  const sampled=[...site.westGrades.map(([z,y])=>[west,z,y]),
    ...site.eastGrades.slice().reverse().map(([z,y])=>[east,z,y])];
  for(let i=0;i<sampled.length;i++){
    const [a,b,lower]=sampled[i],[c,d,upper]=sampled[(i+1)%sampled.length];
    const grade=Math.min(-.16,lower)-.47,next=Math.min(-.16,upper)-.47;
    const g=detail>0?grade*.44:floor,h=detail>0?next*.44:floor;
    skin(out,'floor',P(a,b,grade),P(c,d,next),P(c,d,h),P(a,b,g),tint(colors.shade,.87+.14*variation(i)));
    if(detail>0){
      skin(out,'wall',P(a,b,g),P(c,d,h),P(c,d,floor),P(a,b,floor),tint(colors.red,.89+.1*variation(i)));
    }
  }
}

function forecourt(out,detail){
  const {westEdge,grades}=site.apron,y=floor-.119;
  for(let i=0;i+1<grades.length;i++){
    const [a,grade]=grades[i],[b,next]=grades[i+1];
    skin(out,'floor',P(westEdge,a,y),P(westEdge,b,y),P(west,b,floor-.036),P(west,a,floor-.036),
      tint(colors.paving,.87+.11*variation(i)));
    const bottom=Math.min(grade,floor-.2)-.32,end=Math.min(next,floor-.2)-.32;
    skin(out,'floor',P(westEdge,a,bottom),P(westEdge,b,end),P(westEdge,b,y),P(westEdge,a,y),
      tint(colors.red,.82+.09*variation(i)));
    if(detail===3){
      const f=plane(westEdge,a,0,1), len=b-a;
      fbox(out,'trim',f,.006,len-.009,y-.12,y-.018,-.058,.059,tint(colors.salmon,.91));
    }
  }
}

function roof(out,detail){
  // The low river terrace is open through the east edge of the upper roof.
  const shell=[[west,north],[east,north],[east,riverCourt[2]],[riverCourt[0],riverCourt[2]],
    [riverCourt[0],riverCourt[3]],[east,riverCourt[3]],[east,south],[west,south]];
  horizontal(out,'canopy',shell,[courtRing(courtyard)],roofLevel,tint(colors.roof,1.02));
  if(detail>0){
    horizontal(out,'wall',shell,[courtRing(courtyard)],roofLevel-.21,colors.shade,true);
    const edge=plane(west+1.02,middle,0,1);
    fbox(out,'trim',edge,north-middle+4.22,south-middle-4.22,roofLevel-.03,roofLevel+.31,-.14,.117,colors.red,true);
    for(const [a,b,c,d] of [[16.23,24.28,north+3.8,north+11.15],[33.7,43.2,south-12.09,south-5.73],
      [49.43,53.30,middle-5.87,middle+5.87]]){
      prism(out,'wall',a,b,c,d,roofLevel-.01,roofLevel+.82,colors.red);
      prism(out,'trim',a-.11,b+.11,c-.11,d+.11,roofLevel+.82,roofLevel+.98,colors.salmon,true);
    }
  }
}

function sideWalls(out,detail){
  const length=east-west-.015;
  for(const [i,F] of [plane(east,north,-1,0),plane(west,south,1,0)].entries()){
    if(detail===0){
      fbox(out,'wall',F,.003,length,floor,roofLevel,-.64,0,colors.red);
      continue;
    }
    const count=detail===1?8:13, holes=[];
    for(let j=0;j<count;j++){
      const u=length*(j+.5)/count,w=i===0?.92:.79;
      holes.push(arch(u,floor+3.67,w,1.72,detail));
    }
    arcade(out,F,0,length,floor,roofLevel,holes,detail,{depth:1.07});
    ledge(out,F,0,length,roofLevel,detail);
    if(detail>1){
      ledge(out,F,.03,length-.02,floor+5.72,2);
      if(detail===3)for(const u of [length*.19,length*.36,length*.58,length*.78]){
        fbox(out,'trim',F,u-.087,u+.087,floor+.62,floor+5.42,.012,.097,tint(colors.salmon,1.05));
      }
    }
  }

  const southEnd=south-riverCourt[3],northEnd=riverCourt[2]-north;
  for(const [F,len] of [[plane(east,riverCourt[2],0,-1),northEnd],[plane(east,south,0,-1),southEnd]]){
    const count=detail===3?5:3, openings=[];
    if(detail>0)for(let i=0;i<count;i++){
      let z=len*(i+.5)/count;
      openings.push(arch(z,floor+3.57,.87,1.68,detail));
      if(detail>1){
        const w=.61;
        openings.push({ring:rect(z-w*.5,z+w*.5,floor+7.21,floor+8.48)});
      }
    }
    arcade(out,F,0,len,floor,roofLevel,openings,detail,{depth:.72});
    ledge(out,F,0,len,roofLevel,detail);
    if(detail>1)ledge(out,F,.016,len-.013,floor+5.2,detail===3?2:detail);
  }
}

function arrayCourt(plan){
  const [a,b,c,d]=plan,length=b-a,width=d-c;
  return [
    [plane(a,d,0,-1),width,'west'],[plane(b,c,0,1),width,'east'],
    [plane(a,c,1,0),length,'north'],[plane(b,d,-1,0),length,'south'],
  ];
}

function corbel(out,F,u,y,detail){
  const profile=detail===3?[[y-.92,.14],[y-.71,.26],[y-.51,.44],[y-.33,.63],[y-.13,.78]]:
    [[y-.63,.14],[y-.48,.26],[y-.38,.44],[y-.23,.57],[y-.09,.66]];
  for(const [i, [base,reach]] of profile.entries()){
    const q=.105+i*.029;
    const next=profile[i+1]?.[0]??y+.05;
    fbox(out,'trim',F,u-q,u+q,base,next,.04,reach,tint(colors.salmon,.86+.17*variation(Math.round(u*17)+i)));
  }
  const circle=tint(colors.pale,.80);
  if(detail===3){
    rosette(out,F,u,y-.13,.094,.792,2,circle);
    const scroll=[[u-.115,y-.61],[u+.115,y-.61],[u+.154,y-.37],[u,y-.267],[u-.154,y-.37]];
    flat(out,'inlay',F,scroll,[],.448,tint(colors.pale,.66));
  }
}

function balcony(out,F,u,y,width,detail){
  const a=u-width*.5,b=u+width*.5,roofBottom=y+2.57;
  fbox(out,'trim',F,a-.139,b+.139,y-.163,y+.084,.008,.96,colors.salmon,true);
  for(const x of [a+.113,b-.113]){
    fbox(out,'trim',F,x-.095,x+.095,y+.073,roofBottom,.739,.892,colors.salmon);
    fbox(out,'inlay',F,x-.109,x+.109,y+.10,y+.21,.709,.935,tint(colors.pale,.89));
    if(detail>2)fbox(out,'inlay',F,x-.104,x+.104,roofBottom-.23,roofBottom-.126,.72,.932,colors.pale);
    corbel(out,F,x,y-.075,detail);
  }
  fbox(out,'trim',F,a-.22,b+.22,roofBottom-.11,roofBottom+.098,.017,1.079,colors.red,true);
  const roof=F.P;
  skin(out,'canopy',roof(a-.131,roofBottom,.973),roof(b+.131,roofBottom,.973),
    roof(b-.228,roofBottom+.64,.152),roof(a+.228,roofBottom+.64,.152),tint(colors.roof,.98));
  tri(out,'canopy',roof(a-.131,roofBottom,.973),roof(a+.228,roofBottom+.64,.152),roof(a-.131,roofBottom,.017),colors.roof);
  tri(out,'canopy',roof(b+.131,roofBottom,.973),roof(b+.131,roofBottom,.017),roof(b-.228,roofBottom+.64,.152),colors.roof);
}

function centralCourt(out,detail){
  for(const [F,length,side] of arrayCourt(courtyard)){
    if(detail===0){
      fbox(out,'wall',F,.008,length-.011,floor,roofLevel,-.45,0,colors.red);
      continue;
    }
    const axial=side==='west'||side==='east', center=length*.5;
    const openings=[];
    if(axial){
      openings.push(arch(center,floor+.017,side==='west'?2.68:3.12,4.66,detail));
      for(const v of [-1,1])openings.push(arch(center+v*length*.323,floor+.47,.97,2.87,detail));
    }else{
      for(const f of [.237,.505,.762]){
        const u=length*f;
        openings.push({ring:rect(u-1.48,u+1.48,floor+.03,floor+4.10)});
      }
    }
    arcade(out,F,0,length,floor,roofLevel,openings,detail,{depth:.79});
    ledge(out,F,0,length,floor+4.89,detail);
    ledge(out,F,0,length,roofLevel,detail);
    if(detail>1){
      if(detail===3)for(const x of [length*.091,length*.188,length*.337,length*.663,length*.817,length*.909]){
        const w=.59,h=1.31,y=floor+1.31;
        const r=ogee(x,y,w,h,2);
        flat(out,'trim',F,r,[],.031,tint(colors.shade,.92));
        mould(out,F,r,x,y,w,h,.043,2,colors.salmon,'trim',.09);
      }
      for(const x of [length*.098,length*.207,length*.418,length*.586,length*.795,length*.906]){
        const y=floor+5.39,h=2.46,w=.91;
        const r=ogee(x,y,w,h,detail);
        flat(out,'trim',F,r,[],.026,tint(colors.shade,.89));
        mould(out,F,r,x,y,w,h,.035,detail,tint(colors.salmon,.93),'trim',.098);
        if(detail===3){
          frame(out,F,x-.685,x+.685,y-.185,y+h+.218,.038,.057,tint(colors.pale,.94));
          rosette(out,F,x,y+1.19,.177,.061,detail,tint(colors.pale,.83));
        }
      }
      for(const x of [length*.24,length*.76])balcony(out,F,x,floor+6.01,1.71,detail);
      if(detail===3)for(let x=1.04;x<length-.83;x+=1.61){
        corbel(out,F,x,floor+4.85,detail);
      }
    }
  }
}

function riverFacade(out,detail){
  const [a,b,c,d]=riverCourt,length=d-c;
  const edges=arrayCourt([a,b,c,d]);
  for(const [F,len,side] of edges.filter(([, ,kind])=>kind!=='east')){
    const openings=detail>0?[arch(len*.5,floor+.033,side==='west'?3.24:5.12,5.21,detail)]:[];
    const finish=side==='west'?colors.red:tint(colors.salmon,.98);
    arcade(out,F,0,len,floor,roofLevel,openings,detail,{depth:.85,color:finish});
    ledge(out,F,0,len,roofLevel,detail);
    if(detail>1){
      for(const v of [1,-1]){
        const u=len*(.5+v*.28),y=floor+.61,w=.98,h=2.39;
        const r=ogee(u,y,w,h,detail);
        flat(out,'plaster',F,r,[],.022,colors.plaster);
        mould(out,F,r,u,y,w,h,.056,detail,colors.pale,'trim',.08);
      }
      ledge(out,F,0,len,floor+6.32,detail===3?2:detail);
      if(detail===3)for(let u=.85;u<len-.73;u+=1.52){
        rosette(out,F,u,roofLevel-.72,.219,.058,2,tint(colors.pale,.87));
      }
    }
  }

  const F=plane(east,d,0,-1), openings=[];
  if(detail>0)for(let i=0;i<8;i++){
    const u=length*(i+.5)/8;
    openings.push({ring:rect(u-.87,u+.87,floor+1.09,floor+2.73)});
  }
  arcade(out,F,0,length,floor,floor+3.51,openings,detail,{depth:.66,ornate:false});
  ledge(out,F,0,length,floor+3.47,detail);
  if(detail>1)for(const {ring} of openings){
    const [[first,y],[last],[,top]]=ring;
    for(let j=1;j<4;j++){
      const u=first+(last-first)*j/4;
      fbox(out,'trim',F,u-.036,u+.036,y,top,-.12,.032,colors.salmon);
    }
  }
  for(const [i,v] of [c+.64,d-.61].entries()){
    const r=detail===0?1.42:i===0?1.74:1.68;
    const x=east-.98,n=detail===0?6:i===0?16:8;
    lathe(out,'wall',world(x,v),[[floor-.04,r,r],[floor+3.27,r,r],[floor+3.43,r*1.05,r*1.05]],n,colors.red);
    if(detail>0)pavilion(out,x,v,floor+3.41,r*.87,detail,i===0);
  }
}

function build(out,detail){
  base(out,detail);
  forecourt(out,detail);
  roof(out,detail);
  sideWalls(out,detail);
  westFront(out,detail);
  frontTurret(out,west+1.42,north+2.43,detail);
  frontTurret(out,west+1.42,south-2.45,detail);
  centralCourt(out,detail);
  riverFacade(out,detail);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;
