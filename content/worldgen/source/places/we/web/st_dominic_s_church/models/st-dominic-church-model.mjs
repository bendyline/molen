import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {MeshBufferBuilder} from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {extrude,fan,fbox,lathe,opening,outwardRing,quad4,rgb,tri,wallFace}
  from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with {type:'json'};

export const surfaces={
  plaster:{slot:'wall',graph:'plaster_lime',roughness:.93},
  moulding:{slot:'trim',graph:'stone_limestone_raw',roughness:.94},
  stone:{slot:'foundation',graph:'stone_granite',roughness:.96},
  roof:{slot:'roof',graph:'tile_ceramic',roughness:.93},
  wood:{slot:'door',graph:'wood_plain',roughness:.89},
  glazed:{slot:'window',localRef:'palette:#ffffff',roughness:.71},
  iron:{slot:'trim',graph:'metal_painted',roughness:.85},
};
const C={pale:rgb('e0c282'),wall:rgb('d9c089'),trim:rgb('e2dac5'),base:rgb('a6a096'),
  roof:rgb('a97758'),shutter:rgb('59776a'),panel:rgb('577364'),dark:rgb('484e44'),rail:rgb('62675b')};
const F=wallFace(...site.front),L=F.length, Y=y=>site.grade+y;
const P=(u,h,d)=>F.P(u,Y(h),d),xz=([x,,z])=>[x,z];
const prism=(out,slot,l,r,b,t,inset,depth,color)=>fbox(out,slot,F,l,r,Y(b),Y(t),inset,depth,color);
const flat=(out,slot,l,r,b,t,d,color)=>quad4(out,slot,P(l,b,d),P(r,b,d),P(r,t,d),P(l,t,d),color);
function order(out,u,y,h,w,d,level){
  prism(out,'moulding',u-w*.5,u+w*.5,y,y+h,d-.21,d+.11,C.trim);
  if(level>=1){
    prism(out,'moulding',u-w*.7,u+w*.7,y,y+.25,d-.20,d+.23,C.trim);
    prism(out,'moulding',u-w*.73,u+w*.73,y+h-.23,y+h,d-.21,d+.24,C.trim);
    flat(out,'plaster',u-w*.334,u+w*.334,y+.34,y+h-.36,d+.12,C.pale);
  }
}
function ledge(out,l,r,y,d,level){
  prism(out,'moulding',l,r,y,y+.32,-.43,d,C.trim);
  if(level>=1)
    prism(out,'moulding',l-.06,r+.06,y+.32,y+.52,-.29,d+.14,C.trim);
}
function port(out,u,level,main){
  const w=main?2.83:2.24,dy=main?4.58:3.94,b=.33,a=u-w*.5,c=u+w*.5;
  prism(out,'moulding',a-.20,c+.20,b,b+dy+.19,.28,.58,C.trim);
  flat(out,'wood',a,c,b+.071,b+dy,.598,C.panel);
  flat(out,'wood',u-.031,u+.031,b+.09,b+dy,.611,C.dark);
  if(level>=1){
    for(const y of [b+dy+.22,b+dy+.36])prism(out,'moulding',a-.31,c+.31,y,y+.11,.29,.66,C.trim);
    for(const m of [u-w*.24,u+w*.24])for(const [y,g] of [[b+.52,b+dy*.43],[b+dy*.57,b+dy-.34]])
      flat(out,'wood',m-w*.175,m+w*.175,y,g,.613,rgb('627e6e'));
  }
  if(main)for(const [j,d] of [.91,1.25,1.54].entries())
    prism(out,'stone',u-w*.74,u+w*.74,-.42,b-.02-j*.156,-.15,d,C.base);
}
function arcadeWindow(out,u,level,main){
  const w=main?2.77:2.22,y=7.86,h=3.66,l=u-w*.5,r=u+w*.5;
  prism(out,'moulding',l-.18,r+.18,y-.11,y+h+.22,.28,.535,C.trim);
  flat(out,'glazed',l,r,y,y+h,.554,C.dark);
  const shutter=w*.28;
  for(const side of [-1,1]){
    const a=side<0?l-shutter*.63:r-shutter*.31,b=a+shutter;
    prism(out,'wood',a,b,y+.10,y+h-.19,.546,.691,C.shutter);
    if(level>=2)
      for(let i=1;i<=7;i++){
        const y0=y+.19+i*(h-.55)/8;
        flat(out,'wood',a+.033,b-.033,y0,y0+.035,.697,C.panel);
      }
  }
  prism(out,'stone',l-.39,r+.39,y-.32,y-.12,.27,1.09,C.base);
  if(level===0)return;
  prism(out,'iron',l-.31,r+.31,y+.63,y+.73,1.02,1.09,C.rail);
  const n=level===1?5:9;
  for(let j=0;j<=n;j++){
    const u=l-.24+(w+.48)*j/n;
    flat(out,'iron',u-.027,u+.027,y-.13,y+.68,1.091,C.rail);
  }
  const base=y+h+.16;
  ledge(out,l-.37,r+.37,base,.66,0);
  if(!main){
    const p=[P(l-.35,base+.31,.63),P(r+.35,base+.31,.63),P(u,base+1.02,.63)];
    tri(out,'moulding',...p,C.trim);
  }
}
function oval(out,u,y,w,h,level){
  const n=level===0?8:level===1?12:18;
  const border=(rx,ry,d)=>Array.from({length:n},(_,i)=>{
    const a=i/n*Math.PI*2;
    return P(u+rx*Math.cos(a),y+ry*Math.sin(a),d);
  });
  const a=border(w,h,.65),b=border(w+.15,h+.16,.66);
  fan(out,'plaster',a,rgb('c2a976'));
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    quad4(out,'moulding',a[j],a[i],b[i],b[j],C.trim);
  }
}
function shoulders(out,level){
  const croft=[[.045,.272],[.728,.955]],segments=level===0?4:level===1?7:11;
  for(const [i,[a,b]] of croft.entries()){
    const elev=(u)=>{
      const t=(u-a)/(b-a),rise=i===0?t:1-t;
      return 13.34+3.22*rise*rise;
    };
    for(let j=0;j<segments;j++){
      const u=L*(a+(b-a)*j/segments),v=L*(a+(b-a)*(j+1)/segments),lo=elev(u/L),hi=elev(v/L);
      quad4(out,'plaster',P(u,13.03,.43),P(v,13.03,.43),P(v,hi,.43),P(u,lo,.43),C.pale);
      quad4(out,'moulding',P(u,lo-.13,.49),P(v,hi-.13,.49),P(v,hi+.047,.49),P(u,lo+.047,.49),C.trim);
      quad4(out,'moulding',P(u,lo,.49),P(v,hi,.49),P(v,hi,-.13),P(u,lo,-.13),C.trim);
    }
    const u=L*(i===0?a:b);
    if(level>=1){
      prism(out,'moulding',u-.23,u+.23,13.3,13.81,.13,.58,C.trim);
      lathe(out,'moulding',xz(P(u,0,.32)),[[Y(13.8),.18,.18],[Y(14.05),.18,.18],[Y(14.16),.038,.038]],
        6,C.trim);
    }
  }
}
function pediment(out,level){
  const left=.263*L,right=.737*L,u=L*.5;
  prism(out,'plaster',left,right,13.02,17.48,-.37,.48,C.pale);
  for(const f of [.277,.353,.647,.723])
    order(out,L*f,13.25,4.31,L*.029,.63,level);
  oval(out,u,15.38,1.02,1.23,level);
  const span=(right-left)*.5+.31;
  ledge(out,u-span-.11,u+span+.11,17.37,.66,level);
  const U=P(u-span,17.7,.59),V=P(u+span,17.7,.59),W=P(u,20.14,.59);
  tri(out,'plaster',U,V,W,C.pale);
  tri(out,'plaster',P(u+span,17.7,-.30),P(u-span,17.7,-.30),P(u,20.14,-.30),C.pale);
  for(const sign of [-1,1]){
    const a=P(u+sign*span,17.63,.74),b=P(u,20.13,.74),c=P(u,20.43,.72),d=P(u+sign*(span+.18),17.88,.72);
    quad4(out,'moulding',...(sign<0?[a,b,c,d]:[d,c,b,a]),C.trim);
    const slope=[d,c,P(u,20.43,-.37),P(u+sign*(span+.18),17.88,-.37)];
    quad4(out,'moulding',...(sign<0?slope:slope.toReversed()),C.trim);
  }
  if(level>=1)oval(out,u,18.86,.395,.361,level);
  prism(out,'moulding',u-.34,u+.34,20.21,20.64,.04,.55,C.trim);
  prism(out,'iron',u-.047,u+.047,20.59,21.46,.27,.34,C.rail);
  prism(out,'iron',u-.34,u+.34,21.03,21.105,.27,.34,C.rail);
}
function facade(out,level){
  prism(out,'plaster',-.17,L+.17,.04,13.34,-.65,.43,C.pale);
  prism(out,'stone',-.19,L+.19,-.25,.55,-.53,.48,C.base);
  for(const y of [6.43,12.77])ledge(out,-.29,L+.29,y,.61,level);
  for(const f of [.043,.236,.312,.688,.764,.957]){
    order(out,L*f,.55,5.93,.62,.58,level);
    order(out,L*f,6.82,6.01,.49,.60,level);
  }
  for(const [i,x] of [.140,.5,.86].entries()){
    port(out,L*x,level,i===1);
    arcadeWindow(out,L*x,level,i===1);
  }
  shoulders(out,level);
  pediment(out,level);
}
function roof(out,{u,eaves,ridge},outlines){
  const m=(u[0]+u[1])*.5,w=(u[1]-u[0])*.5;
  const across=([x,z])=>F.along[0]*(x-F.origin[0])+F.along[1]*(z-F.origin[1]);
  const top=([x,z])=>[x,Y(ridge-(ridge-eaves)*Math.min(1,Math.abs(across([x,z])-m)/w)),z];
  for(const [ring,...holes] of outlines){
    const cap=new MeshBufferBuilder();
    if(!cap.addCap('roof','palette:#ffffff',ring,holes,()=>0,[0,1,0],()=>[0,0],C.roof))continue;
    const {positions,indices}=cap.finalize();
    for(let i=0;i<indices.length;i+=3){
      const p=[0,1,2].map(j=>{const a=indices[i+j]*3;return top([positions[a],positions[a+2]]);});
      tri(out,'roof',...p,C.roof);
    }
    const edge=outwardRing(ring);
    for(const [i,p] of edge.entries()){
      const q=edge[(i+1)%edge.length];
      if(Math.abs(across(p)-m)<.01&&Math.abs(across(q)-m)<.01)continue;
      const a=top(p),b=top(q),A=[a[0],Y(eaves),a[2]],B=[b[0],Y(eaves),b[2]];
      if(a[1]-A[1]>.01&&b[1]-B[1]>.01)quad4(out,'plaster',A,B,b,a,C.wall);
      else if(a[1]-A[1]>.01)tri(out,'plaster',A,B,a,C.wall);
      else if(b[1]-B[1]>.01)tri(out,'plaster',A,B,b,C.wall);
    }
  }
}
function draw(out,level){
  const mesh=withFootprintCaps(out);
  extrude(mesh,'plaster',site.outline,site.foundation,Y(9.91),C.wall,{topSlot:'roof',topColor:C.roof});
  for(const [i,[section,parts]] of [[site.nave,site.raised],[site.rear,site.annex]].entries()){
    for(const [r,...holes] of parts)extrude(mesh,'plaster',r,Y(9.87),Y(section.eaves),C.wall,{holes,topSlot:'roof',topColor:C.roof});
    roof(out,section,site.roofFaces[i]);
  }
  facade(out,level);
  if(level>=1){
    const r=outwardRing(site.outline);
    for(const [i,a] of r.entries()){
      const S=wallFace(a,r[(i+1)%r.length]);
      if(S.length<4.3||S.normal[0]*F.normal[0]+S.normal[1]*F.normal[1]>.91)continue;
      const n=Math.round(S.length/5.5);
      for(let k=0;k<n;k++)
        opening(out,S,S.length*(k+.5)/n,Y(5.46),1.30,2.7,{
          head:'round',d:.068,glassSlot:'glazed',glass:C.dark,frameSlot:'moulding',
          frame:C.trim,frameWidth:level>=2?.12:0,frameDepth:.08,mullions:level>=2?1:0,
        });
    }
  }
}
export const buildSkyline=out=>draw(out,0);
export const buildDistrict=out=>draw(out,1);
export const buildStreet=out=>draw(out,2);
export const buildCloseup=out=>draw(out,3);
export const buildMaster=buildCloseup;
