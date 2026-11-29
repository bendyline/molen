import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {extrude,fan,fbox,lathe,opening,outwardRing,pointedArch,quad4,rgb,roundArch,tri,wallFace}
  from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with {type:'json'};

export const surfaces={
  marble:{slot:'wall',graph:'stone_limestone_raw',roughness:.94},
  stone:{slot:'trim',graph:'stone_ashlar',roughness:.93},
  brick:{slot:'wall',graph:'brick',roughness:.96},
  roof:{slot:'roof',graph:'tile_ceramic',roughness:.93},
  glass:{slot:'window',localRef:'palette:#ffffff',roughness:.73},
};
const C={marble:rgb('ded7c3'),stone:rgb('c7c0ad'),brick:rgb('ac947d'),roof:rgb('a67458'),
  glass:rgb('65716d'),dark:rgb('746b5a')};
const F=wallFace(...site.front),L=F.length,Y=y=>site.grade+y;
const P=(u,y,d=0)=>F.P(u,Y(y),d);
const prism=(out,slot,l,r,b,t,d,e,color)=>fbox(out,slot,F,l,r,Y(b),Y(t),d,e,color);
const xz=([x,,z])=>[x,z];
function slabs(mesh,polygons,a,b,slot,color){
  for(const [r,...holes] of polygons)extrude(mesh,slot,r,Y(a),Y(b),color,{holes,topSlot:'roof',topColor:C.roof});
}
function course(out,y,d,h=.19){
  prism(out,'stone',-.085,L+.07,y,y+h,-.49,d,C.stone);
}
function band(out,u,y,r,level){
  const n=level===1?12:20;
  const at=(t,offset,d)=>{
    const k=r*(.85+.15*Math.cos(4*t))+offset;
    return P(u+k*Math.cos(t),y+k*Math.sin(t),d);
  };
  for(let j=0;j<n;j++){
    const a=j*Math.PI*2/n,b=(j+1)*Math.PI*2/n;
    quad4(out,'marble',at(a,.081,.159),at(b,.081,.159),at(b,-.032,.141),at(a,-.032,.141),C.marble);
  }
}
function col(out,u,b,t,r,level){
  if(level>=1){
    const x=xz(P(u,0,.079));
    const rows=[[b,r*1.31],[b+.15,r],[t-.27,r*.85],[t-.12,r*1.19],[t,r*1.23]];
    lathe(out,'marble',x,rows.map(([y,r])=>[Y(y),r,r]),level===1?6:8,C.marble);
  }
}
function upperOpening(out,l,r,b,t,level,round){
  const mid=(l+r)*.5,R=(r-l)*.42,w=R*2;
  const rise=round?R:R*.94,s=t-rise-.26;
  const arc=round?roundArch(R,[4,5,7,10][level]):pointedArch(R,rise,level<=1?3:5);
  const a=mid-R,k=mid+R,back=-.70,d=.033;
  if(level===0){
    for(const [x,z] of [[l,a],[k,r]])
      quad4(out,'marble',P(x,b,d),P(z,b,d),P(z,t,d),P(x,t,d),C.marble);
    const profile=round?roundArch(R,4):pointedArch(R,rise,2);
    for(const [i,[x,y]] of profile.slice(0,-1).entries()){
      const [u,v]=profile[i+1];
      quad4(out,'marble',P(mid+x,s+y,d),P(mid+u,s+v,d),P(mid+u,t,d),P(mid+x,t,d),C.marble);
    }
    return;
  }
  for(const [x,z] of [[l,a],[k,r]])prism(out,'marble',x,z,b,t,back,d,C.marble);
  for(const [i,[x,y]] of arc.slice(0,-1).entries()){
    const [u,v]=arc[i+1],lo=s+y,hi=s+v;
    quad4(out,'marble',P(mid+x,lo,d),P(mid+u,hi,d),P(mid+u,t,d),P(mid+x,t,d),C.marble);
    quad4(out,'stone',P(mid+u,hi,d),P(mid+x,lo,d),P(mid+x,lo,back),P(mid+u,hi,back),C.stone);
    if(level>=2){
      const outer=(p,h)=>P(mid+p*1.07,s+h*1.087+.065,.091);
      quad4(out,'marble',P(mid+x,lo,.091),P(mid+u,hi,.091),outer(u,v),outer(x,y),C.marble);
    }
  }
  if(level>=1&&!round){
    band(out,mid,t-.57,w*.206,level);
    for(const sign of [-1,1]){
      const u=mid+sign*R*.76;
      prism(out,'marble',u-.07,u+.07,s-.08,t-.056,.01,.107,C.marble);
    }
  }
}

function loggia(out,{levelY,height,bays,run,round},level){
  const [a,z]=run,w=(z-a)/bays,end=levelY+height;
  for(let i=0;i<bays;i++){
    const l=a+i*w,r=l+w;
    upperOpening(out,l,r,levelY,end,level,round);
    if(!round||i===0)col(out,l+.10,levelY+(round?.04:.37),end-w*.63,.105,level);
  }
  col(out,z-.08,levelY+(round?.03:.36),end-w*.63,.13,level);
  if(round)return;
  prism(out,'stone',a-.14,z+.14,levelY-.13,levelY+.095,-.60,.56,C.stone);
  prism(out,'marble',a-.07,z+.073,levelY+.77,levelY+.91,.29,.56,C.marble);
  const n=level===0?10:level===1?21:32;
  for(let i=0;i<=n;i++){
    const u=a+(z-a)*i/n;
    const q=[P(u-.044,levelY+.08,.48),P(u+.044,levelY+.08,.48),P(u+.034,levelY+.79,.48),P(u-.034,levelY+.79,.48)];
    quad4(out,'marble',...q,C.marble);
  }
}

function wings(out,mesh,level){
  const split=L*.608;
  prism(out,'marble',-.088,.54,.02,19.61,-4.44,.069,C.marble);
  prism(out,'marble',split,L+.058,.02,19.61,-4.44,.044,C.marble);
  prism(out,'marble',.52,split,5.63,6.29,-4.40,.053,C.marble);
  prism(out,'marble',.52,split,11.99,12.52,-4.40,.052,C.marble);
  prism(out,'marble',.51,split,18.41,19.61,-4.40,.052,C.marble);
  const left=[.56,split];
  loggia(out,{levelY:.03,height:5.65,bays:5,run:left,round:true},level);
  loggia(out,{levelY:6.24,height:5.79,bays:6,run:left,round:false},level);
  loggia(out,{levelY:12.49,height:5.97,bays:6,run:left,round:false},level);
  for(const t of [.646,.888,.958]){
    const u=L*t;
    for(const [b,h] of [[1.0,2.93],[7.12,3.74],[13.49,3.52]]){
      opening(out,F,u,Y(b),t<.9?1.19:.91,h,{
        head:'pointed',d:.073,glassSlot:'glass',glass:C.glass,frameSlot:'stone',
        frame:C.stone,frameWidth:level===0?0:.127,frameDepth:.081,mullions:level>=2?1:0,
      });
      if(level>=1)prism(out,'marble',u-.84,u+.84,b-.11,b+.025,.052,.29,C.marble);
    }
  }
  for(const b of [2.77,8.94,15.11]){
    const u=L*.77;
    opening(out,F,u,Y(b),1.15,1.03,{d:.075,glassSlot:'glass',glass:C.dark,frameSlot:'stone',frame:C.stone,frameWidth:level===0?0:.18});
  }
  for(const [y,d] of [[-.07,.26],[5.89,.20],[6.2,.23],[12.10,.21],[18.64,.27],[19.36,.29]])course(out,y,d);
  if(level>=1){
    for(const u of [.12,split,L-.07]){
      col(out,u,.10,19.41,.10,level);
      for(const y of [6.25,12.42,18.1])prism(out,'stone',u-.20,u+.20,y,y+.37,.045,.21,C.stone);
    }
  }
}
function roofs(out,mesh,level){
  for(const [polygons,eave,ridge] of [[site.core,19.58,21.54],[site.service,15.18,17.31]]){
    slabs(mesh,polygons,14.69,eave,'brick',C.brick);
    for(const [r] of polygons){
      const c=r.reduce(([x,z],[a,b])=>[x+a/r.length,z+b/r.length],[0,0]);
      const g=outwardRing(r),a=g.map(([x,z])=>[x,Y(eave),z]),b=g.map(([x,z])=>[c[0]+(x-c[0])*.30,Y(ridge),c[1]+(z-c[1])*.30]);
      for(let i=0;i<g.length;i++){
        const k=(i+1)%g.length;
        quad4(out,'roof',a[i],a[k],b[k],b[i],C.roof);
      }
      fan(out,'roof',b,C.roof);
    }
  }
  prism(out,'marble',-.07,L+.08,19.61,20.09,-.22,.215,C.marble);
  const n=level===0?10:level===1?20:29;
  for(let i=0;i<=n;i++){
    const u=(i+.08)*L/(n+.17);
    const t=i%2===0?.73:.57,d=.184;
    flatTip(out,u,t,d,level);
  }
}
function flatTip(out,u,h,d,level){
  const low=19.99;
  tri(out,'marble',P(u-.103,low,d),P(u+.103,low,d),P(u,low+h,d),C.marble);
  if(level>=1){
    quad4(out,'marble',P(u-.225,low+.34,d),P(u+.225,low+.34,d),P(u+.18,low+.41,d),P(u-.18,low+.41,d),C.marble);
  }
}
function loggiaInterior(out,level){
  if(level===0)return;
  const split=L*.608,rows=[[.08,5.64],[6.29,12.02],[12.55,18.42]];
  for(const [i,[low,high]] of rows.entries()){
    const depth=-4.305;
    quad4(out,'stone',P(.57,low,depth),P(split,low,depth),
      P(split,high,depth),P(.57,high,depth),rgb('a59b85'));
    if(level===1)continue;
    const n=i===0?5:6,w=(split-.57)/n;
    for(let j=0;j<n;j++){
      const u=.57+(j+.5)*w;
      opening(out,F,u,Y(low+(i===0?.17:.38)),w*.70,high-low-(i===0?1.18:1.61),{
        head:i===0?'round':'pointed',d:depth+.02,glassSlot:'glass',glass:rgb('5e5e54'),
        frameSlot:'stone',frame:C.stone,frameWidth:.12,
        frameDepth:.06,sill:i!==0,mullions:1,
      });
    }
  }
}
function draw(out,level){
  const mesh=withFootprintCaps(out);
  extrude(mesh,'stone',site.outline,site.foundation,Y(.025),C.stone);
  slabs(mesh,site.far,.01,15.28,'brick',C.brick);
  wings(out,mesh,level);
  loggiaInterior(out,level);
  roofs(out,mesh,level);
}
export const buildSkyline=out=>draw(out,0);
export const buildDistrict=out=>draw(out,1);
export const buildStreet=out=>draw(out,2);
export const buildCloseup=out=>draw(out,3);
export const buildMaster=buildCloseup;
