import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot:'wall',graph:'stone_sandstone_raw',roughness:.98 },
  trim: { slot:'trim',graph:'stone_limestone_raw',roughness:.95 },
  shaft: { slot:'trim',graph:'stone_marble',roughness:.91 },
  tread: { slot:'foundation',graph:'stone_limestone_weathered',roughness:.98 },
  court: { slot:'foundation',graph:'stone_sandstone',roughness:.98 },
};
const sandstone=rgb('be9f7d'), sand=rgb('c8b293'), mould=rgb('c3a382');
const marble=rgb('c8b299'), worn=rgb('ad9375'), floorTint=rgb('b6a78c');
const {center,outer,grade,foundation,stageGrade}=site;
const xz=([x,,z])=>[x,z];
const limit=[Math.max(-.13,outer[0][0]),Math.min(Math.PI+.075,outer.at(-1)[0])];

function radiusAt(theta) {
  const idx=outer.findIndex(([x])=>x>=theta);
  if(idx<=0)return outer[idx===0?0:outer.length-1][1];
  const [a,r]=outer[idx-1], [b,s]=outer[idx];
  return r+(s-r)*(theta-a)/(b-a);
}

function point(angle,r,y) {
  return [center[0]+Math.cos(angle)*r,y,center[1]+Math.sin(angle)*r];
}

function bowl(out,mesh,level) {
  const n=[4,10,17,24][level], sectors=[11,20,34,48][level];
  const first=12.02;
  const empty=[];
  const theta=(p)=>limit[0]+(limit[1]-limit[0])*p/sectors;
  for(let i=0;i<=sectors;i++)empty.push(xz(point(theta(i),first+.028,0)));
  extrude(mesh,'court',empty,foundation,grade+.13,floorTint);
  for(let i=0;i<sectors;i++){
    const a=theta(i),b=theta(i+1);
    const A=radiusAt(a)-.71,B=radiusAt(b)-.71;
    const R=(j,outer)=>first+(outer-first)*j/n;
    const stair=level>=2&&[.245,.495,.745].some(x=>Math.abs((i+.49)/sectors-x)<.012);
    let start=grade+.13;
    for(let j=0;j<n;j++){
      const edge=start+(stair?.31:.18), h=grade+.13+6.1*(j+1)/n;
      const aa=R(j,A), bb=R(j,B), aa2=R(j+1,A), bb2=R(j+1,B);
      const P=(s,r,y)=>point(s,r,y);
      quad4(out,'tread',P(a,aa,start),P(b,bb,start),P(b,bb,h),P(a,aa,h),worn);
      quad4(out,'tread',P(a,aa,h),P(b,bb,h),P(b,bb2,h),P(a,aa2,h),
        stair?floorTint:j%6===3?sand:sandstone);
      if(level>=2&&stair&&h-edge>.097){
        quad4(out,'tread',P(a,aa+.17,edge),P(b,bb+.17,edge),
          P(b,bb+.17,h),P(a,aa+.17,h),floorTint);
      }
      start=h;
    }
  }
}

function openBay(out,F,b,top,depth,level,ruined=false) {
  const w=F.length, r=w*(ruined?.299:.331), mid=w/2;
  const spring=top-r-.63;
  const s=(l,e)=>fbox(out,'ashlar',F,l,e,b,top,-depth,0,sandstone);
  if(level===0){
    s(0,w);
    return;
  }
  s(0,mid-r); s(mid+r,w);
  const head=roundArch(r,[3,4,6,9][level]);
  const P=(u,y,d)=>F.P(mid+u,y,d);
  for(const [i,[u,h]] of head.slice(0,-1).entries()){
    const [v,k]=head[i+1], a=spring+h, e=spring+k;
    quad4(out,'ashlar',P(u,a,0),P(v,e,0),P(v,top,0),P(u,top,0),sandstone);
    quad4(out,'ashlar',P(v,e,-depth),P(u,a,-depth),P(u,top,-depth),P(v,top,-depth),worn);
    quad4(out,'trim',P(v,e,0),P(u,a,0),P(u,a,-depth),P(v,e,-depth),mould);
    if(level>=2)
      quad4(out,'trim',P(u,a,.035),P(v,e,.035),P(v,e+.17,.035),P(u,a+.17,.035),mould);
  }
  if(level>=2)
    for(const q of [mid-r,mid+r])
      fbox(out,'trim',F,q-.12,q+.12,b+.06,spring,-.04,.14,mould);
}

function rearArcades(out,level) {
  const n=[9,13,17,20][level];
  const ang=i=>limit[0]+(limit[1]-limit[0])*i/n;
  const layer=i=>xz(point(ang(i),radiusAt(ang(i)),0));
  for(let i=0;i<n;i++){
    const F=wallFace(layer(i+1),layer(i)), w=F.length;
    const y=grade+5.67+(i%5===0?.17:0);
    openBay(out,F,foundation,y,.65,level);
    if(level>0){
      const inner=j=>xz(point(ang(j),radiusAt(ang(j))-1.57,0));
      const I=wallFace(inner(i+1),inner(i));
      if(i===1||i===n-2)openBay(out,I,foundation,y,.52,level);
      else fbox(out,'ashlar',I,0,I.length,foundation,y,-.48,.01,worn);
    }
    fbox(out,'trim',F,.013,w-.013,y-.29,y+.012,-.71,.11,mould);
    if(i>=Math.floor(n*.62)&&i<=Math.floor(n*.72)){
      openBay(out,F,y+.012,y+4.81,.74,level,true);
      fbox(out,'trim',F,.02,w-.02,y+4.72,y+4.96,-.77,.08,worn);
    }
  }
}

const F=wallFace(...site.stage);
const W=F.length;
const Y=h=>stageGrade+h;

function structure(out,mesh,level) {
  for(const row of site.stageBlocks)
    for(const [outer,...holes] of row.parts)
      extrude(mesh,'ashlar',outer,row.bottom?Y(row.bottom):foundation,Y(row.top),sandstone,
        {holes,topSlot:'trim',topColor:sand});
  fbox(out,'court',F,.07,W-.08,foundation,Y(.53),-.07,6.43,floorTint);
  fbox(out,'trim',F,.035,W-.035,Y(.41),Y(.64),-.09,6.59,mould);
  for(const [a,b] of [[.05,.167],[.206,.417],[.52,.70],[.761,.925]]){
    const left=a*W,right=b*W,l=left+.47;
    fbox(out,'trim',F,left,right,Y(.51),Y(.94),1.98,5.78,mould);
    if(level>=2){
      const n=Math.max(2,Math.round((right-left)/1.18));
      for(let i=0;i<n;i++){
        const u=l+(right-l)*(i+.11)/n;
        fbox(out,'ashlar',F,u,u+.46,Y(.59),Y(.89),5.75,5.84,sandstone);
      }
    }
  }
}

function column(out,u,depth,b,t,r,level) {
  const center=xz(F.P(u,0,depth));
  if(level===0){
    quad4(out,'shaft',F.P(u-r,Y(b),depth),F.P(u+r,Y(b),depth),F.P(u+r,Y(t),depth),F.P(u-r,Y(t),depth),marble);
    return;
  }
  const edge=level===1?5:level===2?8:11;
  const bands=level===1?[[b,1.25],[b+.16,1.22],[t-.16,.87],[t,1.22]]:[
    [b,1.28],[b+.12,1.28],[b+.25,1.06],[b+.38,.95],[t-.37,.82],
    [t-.21,1.15],[t-.09,1.32],[t,1.26],
  ];
  lathe(out,'shaft',center,bands.map(([y,k])=>[Y(y),r*k,r*k]),edge,marble);
}

function colonnades(out,level) {
  const rows=[
    {b:1.02,t:7.15,scale:1,ranges:[[.06,.43],[.535,.917]]},
    {b:7.48,t:13.79,scale:.93,ranges:[[.081,.425],[.54,.904]]},
    {b:14.16,t:20.12,scale:.84,ranges:[[.11,.405],[.655,.849]]},
  ];
  for(const [k,{b,t,scale,ranges}] of rows.entries())
    for(const [l,r] of ranges){
      const left=l*W,right=r*W,n=level===0?4:level===1?5:Math.max(4,Math.round((right-left)/1.7));
      const depth=k===0?1.69:k===1?1.49:1.24;
      const curves=level===0?1:Math.max(3,n-1);
      for(let i=0;i<curves;i++){
        const ll=left+(right-left)*i/curves,rr=left+(right-left)*(i+1)/curves;
        const d=depth+.34*Math.sin(Math.PI*(i+.5)/curves);
        fbox(out,'trim',F,ll,rr,Y(t-.075),Y(t+.39),-.53,d+.60,mould);
        if(level>=2)
          fbox(out,'trim',F,ll+.026,rr-.031,Y(t+.37),Y(t+.55),-.37,d+.46,sand);
      }
      for(let i=0;i<n;i++){
        const f=(i+.12)/(n-.74);
        const u=left+(right-left)*f, d=depth+.34*Math.sin(f*Math.PI);
        column(out,u,d,b,t,.30*scale,level);
        if(level>=2)
          fbox(out,'trim',F,u-.37*scale,u+.37*scale,Y(b-.11),Y(b+.045),d-.38,d+.4,worn);
      }
    }
  if(level>=1)
    for(const [u,top] of [[.27,24.03],[.36,24.59],[.738,24.70],[.796,25.13]]){
      column(out,u*W,.89,20.42,top,.243,level);
      fbox(out,'trim',F,u*W-.51,u*W+.51,Y(top-.028),Y(top+.18),-.14,1.43,mould);
    }
}

function draw(out,level) {
  const mesh=withFootprintCaps(out);
  bowl(out,mesh,level);
  rearArcades(out,level);
  structure(out,mesh,level);
  colonnades(out,level);
}

export const buildSkyline = out => draw(out,0);
export const buildDistrict = out => draw(out,1);
export const buildStreet = out => draw(out,2);
export const buildCloseup = out => draw(out,3);
export const buildMaster = buildCloseup;
