import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {extrude,fan,fbox,lathe,opening,outwardRing,quad4,rgb,roundArch,tri,wallFace}
  from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with {type:'json'};

export const surfaces={
  plaster:{slot:'wall',graph:'plaster_lime',roughness:.95},
  ashlar:{slot:'foundation',graph:'stone_ashlar',roughness:.97},
  trim:{slot:'trim',graph:'stone_limestone_raw',roughness:.94},
  roof:{slot:'roof',graph:'metal_painted',roughness:.88},
  glass:{slot:'window',localRef:'palette:#ffffff',roughness:.73},
};
const C={
  plaster:rgb('dedbd1'),ashlar:rgb('c7c3ba'),shadow:rgb('928e84'),trim:rgb('d6d2c7'),
  roof:rgb('a2a09a'),glass:rgb('686f6c'),metal:rgb('ad9569'),
};
const {grade,foundation,center,axis,cross}=site;
const Y=y=>grade+y;
const point=(x,z)=>[center[0]+axis[0]*x+cross[0]*z,center[1]+axis[1]*x+cross[1]*z];
const at=([x,z],y)=>[x,Y(y),z];
const box=(x,z)=>[point(x[0],z[0]),point(x[1],z[0]),point(x[1],z[1]),point(x[0],z[1])];
const faces=r=>outwardRing(r).map((p,i,a)=>wallFace(p,a[(i+1)%a.length]));
const rot=Math.atan2(axis[1],axis[0])+Math.PI/8;
const polygon=(r,sides=8)=>Array.from({length:sides},(_,i)=>{
  const a=rot+i*Math.PI*2/sides;
  return [center[0]+r*Math.cos(a),center[1]+r*Math.sin(a)];
});

function openingPanel(out,F,u,base,w,h,level){
  if(level<2){
    const a=w*.5,d=.042,r=Math.min(h*.69,a*1.4),s=base+h-r;
    const P=(x,y)=>F.P(u+x,Y(y),d);
    fan(out,'glass',[P(-a,base),P(a,base),P(a,s),P(a*.64,s+r*.68),P(0,s+r),P(-a*.64,s+r*.68),P(-a,s)],C.glass);
  }else{
    opening(out,F,u,Y(base),w,h,{head:'pointed',d:.042,glassSlot:'glass',glass:C.glass,
      frameSlot:'trim',frame:C.trim,frameWidth:.11,frameDepth:.13,mullions:1,sill:true});
  }
}
function arcade(out,S,level){
  const n=Math.max(1,Math.round(S.length/5.6));
  const P=(u,y,d=.002)=>S.P(u,Y(y),d);
  const y=foundation-grade,top=6.87;
  for(let i=0;i<n;i++){
    const w=S.length/n,u=(i+.5)*w,r=Math.min(w*.34,1.63),spring=top-r-.88;
    if(level===0){
      fbox(out,'ashlar',S,i*w,(i+1)*w,foundation,Y(top),-.5,.002,C.ashlar);
      const head=roundArch(r,4).reverse().map(([x,y])=>P(u+x,spring+y,.018));
      fan(out,'glass',[P(u-r,-.22,.018),P(u+r,-.22,.018),...head],C.shadow);
      continue;
    }
    for(const [a,b] of [[i*w,u-r],[u+r,(i+1)*w]])
      fbox(out,'ashlar',S,a,b,Y(y),Y(top),-.64,.008,C.ashlar);
    const head=roundArch(r,level===1?5:8);
    for(const [j,[x,y]] of head.slice(0,-1).entries()){
      const [a,b]=head[j+1],p=u+x,q=u+a,h=y+spring,k=b+spring;
      quad4(out,'ashlar',P(p,h),P(q,k),P(q,top),P(p,top),C.ashlar);
      quad4(out,'trim',P(q,k),P(p,h),P(p,h,-.65),P(q,k,-.65),C.trim);
    }
  }
  if(level>=1){
    fbox(out,'trim',S,0,S.length,Y(6.81),Y(7.22),-.61,.19,C.trim);
    if(S.length>4){
      for(const t of [.16,.50,.84])
        fbox(out,'plaster',S,S.length*t-.21,S.length*t+.21,Y(7.20),Y(10.42),-.56,.14,C.plaster);
      fbox(out,'trim',S,0,S.length,Y(10.35),Y(10.56),-.81,.19,C.trim);
      quad4(out,'roof',P(0,10.55,.20),P(S.length,10.55,.20),
        P(S.length,10.98,-1.32),P(0,10.98,-1.32),C.roof);
    }
  }
}
function terrace(out,mesh,level){
  const core=site.body.map(([x,z])=>[center[0]+(x-center[0])*.83,center[1]+(z-center[1])*.83]);
  extrude(mesh,'ashlar',core,foundation,Y(6.94),C.shadow);
  for(const F of faces(site.body)){
    if(F.length>3.0)arcade(out,F,level);
    else fbox(out,'ashlar',F,0,F.length,foundation,Y(7.22),-.56,.012,C.ashlar);
  }
  extrude(mesh,'trim',site.body,Y(7.01),Y(7.32),C.trim);
  const flights=[
    [[-13.78,-26.48],[5.48,-21.51],[4.65,-18.29],2.77],
    [[-27.71,-15.01],[-18.55,-10.25],[-16.75,-8.65],2.61],
    [[-22.31,8.01],[-4.27,14.05],[-2.71,8.01],2.76],
  ];
  for(const [i,r] of site.stair.entries()){
    extrude(mesh,'ashlar',r,foundation,Y(1.03),C.ashlar);
    const [a,b,end,w]=flights[i],F=wallFace(a,b),n=level===0?6:level===1?10:17;
    for(let j=0;j<n;j++){
      const t=j/n,y=1.07+6.17*(j+1)/n;
      fbox(out,'ashlar',F,t*F.length,(j+1)*F.length/n+.025,Y(.91),Y(y),-.5*w,.5*w,C.ashlar);
      if(level>=1&&j%3===0)
        fbox(out,'trim',F,t*F.length,(j+1)*F.length/n+.059,Y(y-.18),Y(y+.28),-.64*w,-.48*w,C.trim);
    }
    const landing=wallFace(b,end);
    fbox(out,'ashlar',landing,-.58,landing.length+.19,foundation,Y(7.30),-w*.54,w*.54,C.ashlar);
    if(level>=1)fbox(out,'trim',landing,-.41,landing.length+.23,Y(7.24),Y(7.39),-w*.57,w*.57,C.trim);
  }
  if(level>=1){
    for(const S of faces(box([-9.67,9.67],[-9.14,9.14]))){
      fbox(out,'roof',S,-.11,S.length+.10,Y(10.22),Y(10.45),-2.48,.26,C.roof);
      const n=level===1?3:5;
      for(let i=0;i<n;i++){
        const u=S.length*(i+.5)/n;
        fbox(out,'plaster',S,u-.17,u+.17,Y(7.28),Y(10.27),-.27,.08,C.plaster);
      }
    }
  }
}
function gables(out,S,level){
  const u=S.length*.5;
  const rows=level===0?[[18.9,8.07,1]]:[[17.95,9.31,.27],[19.6,8.84,.43],[22.18,8.46,.58]];
  for(const [base,w,d] of rows){
    const P=(x,y,dz=0)=>S.P(u+x,Y(y),d+dz);
    const h=w*.76,a=w*.5;
    const contour=[[-a,0],[-a*.72,h*.435],[-a*.34,h*.72],[0,h],[a*.34,h*.72],[a*.72,h*.435],[a,0]];
    fan(out,'plaster',contour.toReversed().map(([x,y])=>P(x,y+base)),C.plaster);
    if(level>=1)for(const [i,[x,y]] of contour.slice(0,-1).entries()){
      const [z,v]=contour[i+1],lo=base+y,hi=base+v;
      quad4(out,'trim',P(x,lo-.15,.063),P(z,hi-.15,.063),P(z,hi+.13,.063),P(x,lo+.13,.063),C.trim);
    }
  }
}
function tower(out,mesh,level){
  const main=box([-7.68,7.68],[-7.42,7.42]);
  extrude(mesh,'plaster',main,Y(7.15),Y(24.1),C.plaster);
  for(const S of faces(main)){
    gables(out,S,level);
    for(const u of [.165,.835])
      if(level>=1)fbox(out,'trim',S,S.length*u-.28,S.length*u+.28,Y(7.44),Y(24.29),-.43,.34,C.trim);
    if(level>=1)openingPanel(out,S,S.length*.5,13.12,1.27,5.07,level);
  }
  const ring=polygon(6.92);
  extrude(mesh,'plaster',ring,Y(23.86),Y(37.17),C.plaster);
  for(const S of faces(ring)){
    if(level>=1){
      fbox(out,'trim',S,-.055,S.length+.056,Y(36.88),Y(37.24),-.16,.32,C.trim);
      openingPanel(out,S,S.length*.48,30.07,1.24,4.44,level);
      const mid=S.length*.5;
      for(const [r,base,h,d] of [[S.length*.43,24.36,4.05,.60],[S.length*.36,26.46,3.67,.35]]){
        const P=(u,y,depth)=>S.P(mid+u,Y(y),depth);
        tri(out,'plaster',P(-r,base,d),P(r,base,d),P(0,base+h,d),C.plaster);
        quad4(out,'roof',P(-r,base,d+.01),P(0,base+h,d+.01),
          P(0,base+h+.21,-.41),P(-r,base+.30,-.41),C.roof);
        quad4(out,'roof',P(0,base+h,d+.01),P(r,base,d+.01),
          P(r,base+.30,-.41),P(0,base+h+.21,-.41),C.roof);
      }
      if(level>=2)for(const u of [.15,.83])
        fbox(out,'trim',S,S.length*u-.12,S.length*u+.12,Y(28.27),Y(36.94),-.25,.18,C.trim);
    }
  }
  const profiles=level===0?[[37.12,7.19],[57.1,1.48]]:[[37.12,7.21],[38.55,6.82],[46.49,4.59],[54.03,2.36],[57.1,1.48]];
  lathe(out,'plaster',center,profiles.map(([y,r])=>[Y(y),r,r]),8,C.plaster,{rotation:rot});
  if(level>=2){
    for(const i of [0,1,2,3,4,5,6,7]){
      const a=rot+i*Math.PI/4;
      const point=(y,r,delta)=>at([center[0]+r*Math.cos(a+delta),center[1]+r*Math.sin(a+delta)],y);
      for(const [j,[l,r]] of profiles.slice(0,-1).entries()){
        const [h,k]=profiles[j+1];
        quad4(out,'trim',point(l+.02,r+.059,-.012),point(l+.02,r+.059,.013),
          point(h+.02,k+.059,.013),point(h+.02,k+.059,-.012),C.trim);
      }
    }
  }
  lathe(out,'trim',center,[[Y(57.07),1.57,1.57],[Y(57.49),1.57,1.57],[Y(59.3),1.31,1.31]],
    8,C.trim,{rotation:rot});
  lathe(out,'roof',center,[[Y(59.29),1.47,1.47],[Y(59.61),1.43,1.43],[Y(60.14),.86,.86],[Y(60.64),.22,.22]],8,C.roof);
  const S=wallFace(point(-2,0),point(2,0));
  fbox(out,'roof',S,1.93,2.07,Y(60.56),Y(62),-.069,.071,C.metal);
  fbox(out,'roof',S,1.53,2.47,Y(61.37),Y(61.51),-.063,.073,C.metal);
}
function draw(out,level){
  const mesh=withFootprintCaps(out);
  terrace(out,mesh,level);
  tower(out,mesh,level);
}
export const buildSkyline=out=>draw(out,0);
export const buildDistrict=out=>draw(out,1);
export const buildStreet=out=>draw(out,2);
export const buildCloseup=out=>draw(out,3);
export const buildMaster=buildCloseup;
