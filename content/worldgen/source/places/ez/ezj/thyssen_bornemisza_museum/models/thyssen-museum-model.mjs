import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {extrude,fbox,gableRoof,lathe,opening,outwardRing,quad4,rgb,tri,wallFace}
  from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with {type:'json'};

export const surfaces={
  brick:{slot:'wall',graph:'brick',roughness:.95},
  stone:{slot:'trim',graph:'stone_ashlar',roughness:.94},
  roof:{slot:'roof',graph:'metal_painted',roughness:.87},
  iron:{slot:'trim',graph:'metal_painted',roughness:.76},
  wood:{slot:'door',graph:'wood_plain',roughness:.91},
  glass:{slot:'window',localRef:'palette:#ffffff',roughness:.69},
};
const C={
  brick:rgb('b27c63'),stone:rgb('c7c2b4'),pediment:rgb('d1c8b5'),
  roof:rgb('676865'),iron:rgb('41494a'),glass:rgb('596c70'),door:rgb('54483d'),
};
const Y=h=>site.grade+h,M=15.62;
const east=wallFace(...site.east),north=wallFace(...site.north),south=wallFace(...site.south);

function surface(out,slot,F,a,b,h,j,d,color){
  quad4(out,slot,F.P(a,Y(h),d),F.P(b,Y(h),d),F.P(b,Y(j),d),F.P(a,Y(j),d),color);
}

function balcony(out,F,u,y,w,level){
  fbox(out,'stone',F,u-w*.57,u+w*.57,Y(y-.16),Y(y-.026),-.06,.64,C.stone);
  if(level===1){
    surface(out,'iron',F,u-w*.54,u+w*.54,y+.63,y+.72,.60,C.iron);
    return;
  }
  const edge=level===3?.73:.58;
  for(const d of [.605,edge]){
    fbox(out,'iron',F,u-w*.53,u+w*.53,Y(y+.70),Y(y+.80),d-.04,d+.011,C.iron);
  }
  const divisions=level===3?9:5;
  for(let i=0;i<=divisions;i++){
    const x=u+w*(i/divisions-.5);
    surface(out,'iron',F,x-.034,x+.034,y+.012,y+.759,edge+.016,C.iron);
  }
  if(level===3)
    for(const x of [u-w*.51,u+w*.51])
      fbox(out,'iron',F,x-.039,x+.039,Y(y+.723),Y(y+.79),.11,edge,C.iron);
}

function window(out,F,u,floor,level,{entrance=false,accent=false}={}){
  const bottom=[1.15,6.01,10.69][floor],height=[3.29,3.48,3.05][floor];
  const w=entrance?2.42:floor===1?1.67:1.52,d=entrance?.193:accent?.13:.038;
  const low=entrance?.04:bottom;
  const high=low+(entrance?4.32:height);
  if(level<2){
    surface(out,'stone',F,u-w*.5-.11,u+w*.5+.11,low-.10,high+.13,d,C.stone);
    surface(out,entrance?'wood':'glass',F,u-w*.5,u+w*.5,low,high,d+.016,entrance?C.door:C.glass);
  }else opening(out,F,u,Y(low),w,high-low,{
    d,glassSlot:entrance?'wood':'glass',glass:entrance?C.door:C.glass,
    frameSlot:'stone',frame:C.stone,frameWidth:.17,frameDepth:.11,
    sill:level>=1&&!entrance,mullions:level>=2?1:0,transoms:level===3?1:0,
  });
  if(level===0)return;
  const capY=entrance?4.34:bottom+height;
  fbox(out,'stone',F,u-w*.5-.23,u+w*.5+.23,Y(capY),Y(capY+(floor===1?.27:.19)),d-.06,d+.29,C.stone);
  if(floor>0){
    balcony(out,F,u,bottom,w,level);
  }else if(!entrance&&level>=2){
    for(let j=-2;j<=2;j++){
      const q=u+j*w*.173;
      surface(out,'iron',F,q-.027,q+.027,bottom,bottom+height,d+.18,C.iron);
    }
    surface(out,'iron',F,u-w*.44,u+w*.44,bottom+2.26,bottom+2.30,d+.18,C.iron);
  }
}

function order(out,F,n,level,main=false){
  const L=F.length;
  for(const [h,t,depth] of [[-.04,.57,.11],[5.38,5.96,.18],[14.80,15.09,.24],[15.18,15.69,.29]]){
    fbox(out,'stone',F,-.08,L+.08,Y(h),Y(t),-.09,depth,C.stone);
  }
  for(const [a,b] of [[0,1.07],[L-1.07,L]]){
    if(level<2){
      surface(out,'stone',F,a,b,.48,15.16,.064,C.stone);
    }else{
      for(let i=0;i<26;i++){
        const y=.49+i*.563;
        surface(out,'stone',F,a,b,y,y+.54,.067+i%2*.009,C.stone);
      }
    }
  }
  for(let i=0;i<n;i++)for(let floor=0;floor<3;floor++){
    const central=main&&Math.abs(i-(n-1)*.5)<=1;
    window(out,F,L*(i+.5)/n,floor,level,{entrance:central&&floor===0,accent:central});
  }
}

function tympanum(out,level){
  const F=north,u=F.length*.5,r=F.length/6;
  for(const k of [-1.48,-.49,.49,1.48]){
    const x=u+k*r*.69;
    fbox(out,'stone',F,x-.34,x+.34,Y(.26),Y(15.31),-.12,.16,C.pediment);
  }
  fbox(out,'stone',F,u-r-.34,u+r+.34,Y(15.28),Y(15.87),-.11,.51,C.pediment);
  const P=(x,h,d)=>F.P(u+x,Y(h),d);
  fbox(out,'stone',F,u-r,u+r,Y(15.68),Y(15.88),-.36,.48,C.stone);
  tri(out,'stone',P(-r,15.77,.43),P(r,15.77,.43),P(0,18.48,.43),C.pediment);
  tri(out,'stone',P(r,15.77,-1.21),P(-r,15.77,-1.21),P(0,18.48,-1.21),C.stone);
  for(const sign of [-1,1]){
    const a=P(sign*r,15.76,.53),b=P(0,18.49,.53),c=P(0,18.77,.48),d=P(sign*r*1.07,16.01,.48);
    quad4(out,'stone',...(sign<0?[a,b,c,d]:[d,c,b,a]),C.stone);
    quad4(out,'roof',P(sign*r*1.07,16.01,.48),P(0,18.77,.48),P(0,18.77,-1.24),P(sign*r*1.07,16.01,-1.24),C.roof);
  }
  const [x,,z]=P(0,0,-.03);
  lathe(out,'stone',[x,z],[[Y(18.75),.42,.42],[Y(19.05),.41,.41],[Y(19.41),.23,.23],[Y(19.67),.06,.06]],6,C.pediment);
  if(level>=2){
    const shadow=rgb('a9a197');
    tri(out,'stone',P(-.92,16.45,.445),P(.92,16.45,.445),P(0,17.55,.445),shadow);
    surface(out,'stone',F,u-1.56,u+1.56,16.06,16.23,.462,shadow);
  }
}

function draw(out,level){
  const mesh=withFootprintCaps(out);
  extrude(mesh,'stone',site.outline,site.foundation,Y(.41),C.stone,{top:false});
  extrude(mesh,'brick',site.outline,Y(.41),Y(M),C.brick,{topSlot:'roof',topColor:C.roof});
  gableRoof(out,'roof',...site.roofRidge,20.8,Y(M-.05),Y(M+1.68),C.roof,
    {overhang:.02,endSlot:'roof',endColor:C.roof});
  order(out,north,9,level,true);
  for(const [i,localY] of site.entryGrades.entries()){
    const u=north.length*(i+3.5)/9,depth=Math.max(0,site.grade-localY);
    const steps=Math.ceil(depth/.22);
    for(let j=0;j<steps;j++){
      const y=site.grade-depth*j/steps;
      fbox(out,'stone',north,u-1.39,u+1.39,y-depth/steps-.04,y,-.03,.39+j*.32,C.stone);
    }
  }
  order(out,east,13,level);
  order(out,south,7,level);
  tympanum(out,level);
  if(level>=1){
    const ring=outwardRing(site.outline);
    for(let i=0;i<ring.length;i++){
      const F=wallFace(ring[i],ring[(i+1)%ring.length]);
      if(F.length<5||[north,east,south].some(k=>Math.abs(k.normal[0]*F.normal[0]+k.normal[1]*F.normal[1]-1)<.005))continue;
      fbox(out,'stone',F,0,F.length,Y(15.26),Y(M+.035),-.08,.17,C.stone);
      const n=Math.floor(F.length/4.75);
      for(let j=0;j<n;j++)for(const h of [6.07,10.71])
        surface(out,'glass',F,F.length*(j+.5)/n-.74,F.length*(j+.5)/n+.74,h,h+2.91,.045,C.glass);
    }
  }
}

export const buildSkyline=out=>draw(out,0);
export const buildDistrict=out=>draw(out,1);
export const buildStreet=out=>draw(out,2);
export const buildCloseup=out=>draw(out,3);
export const buildMaster=buildCloseup;
