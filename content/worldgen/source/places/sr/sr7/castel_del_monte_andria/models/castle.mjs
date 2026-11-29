import {beam,beamPath} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {extrude,facade,fbox,opening,outwardRing,pointedArch,quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../native-map.json' with {type:'json'};

export const surfaces={
  limestone:{slot:'wall',graph:'stone_limestone_weathered',roughness:.94},
  ashlar:{slot:'foundation',graph:'stone_ashlar',roughness:.96},
  slate:{slot:'roof',graph:'slate',roughness:.92},
  breccia:{slot:'trim',graph:'stone_marble',roughness:.91},
  oak:{slot:'door',graph:'wood_weatherboard',roughness:.93},
  rail:{slot:'trim',graph:'metal_painted',roughness:.83,metallic:.16},
  recess:{slot:'window',localRef:'palette:#ffffff',roughness:.91},
};
const colors={
  body:'d6cab2',wall:'e0d4b9',plinth:'c3b89e',roof:'655e58',shed:'706760',molding:'dfd0b6',
  coral:'bb937a',coralShadow:'8d6d5d',shadow:'423f38',glazing:'363c3b',door:'4c3128',reveal:'6a5b4b',metal:'6d665c',
};
for(const key of Object.keys(colors))colors[key]=rgb(colors[key]);
const body=plan.body, court=plan.inner.slice(0,-1);
const alignedCourt=[...court.slice(1),court[0]];
const blend=(a,b,t)=>a.map((u,i)=>u+(b[i]-u)*t);
const p=([x,z],y)=>[x,y,z];
const scaleRing=(ring,center,factor)=>ring.map(x=>blend(center,x,factor));
const bodyRoof=24.10;
const towerTop=26.0;
const {local:entry,faceNormal:e}=plan.entrance;
const portal=facade(entry,[e[1],-e[0]]);
const landing=2.58;

function roofStrip(out,outer,inner,y0,y1,tone){
  for(let i=0;i<outer.length;i++){
    const j=(i+1)%outer.length;
    quad4(out,'slate',p(outer[j],y0),p(outer[i],y0),p(inner[i],y1),p(inner[j],y1),tone);
  }
}
function circle(center,r,count,phase=0){
  return Array.from({length:count},(_,i)=>{
    const a=phase+2*Math.PI*i/count;
    return [center[0]+r*Math.cos(a),center[1]+r*Math.sin(a)];
  });
}
function castle(out,lod){
  const shell=withFootprintCaps(out);
  extrude(shell,'limestone',body,-1.66,bodyRoof-.14,colors.body,{holes:[court],topSlot:'slate',topColor:colors.roof});
  const roofTop=scaleRing(body,[0,0],.986);
  const nearCourt=scaleRing(alignedCourt,[0,0],1.05);
  if(lod===0){
    roofStrip(out,roofTop,nearCourt,bodyRoof-.08,bodyRoof+.48,colors.roof);
  }else{
    const ridge=roofTop.map((a,i)=>blend(a,nearCourt[i],.50));
    roofStrip(out,roofTop,ridge,bodyRoof-.08,bodyRoof+.86,colors.roof);
    roofStrip(out,ridge,nearCourt,bodyRoof+.86,bodyRoof+.38,colors.shed);
    const parapet=scaleRing(court,[0,0],1.075);
    extrude(shell,'limestone',parapet,bodyRoof-.26,bodyRoof+.92,colors.wall,{holes:[court]});
    extrude(shell,'ashlar',scaleRing(body,[0,0],.999),bodyRoof-.38,bodyRoof-.13,colors.molding,{holes:[scaleRing(body,[0,0],.98)]});
  }
  for(let i=0;i<plan.towers.length;i++){
    const {ring,center,roofOpening}=plan.towers[i];
    const skirt=plan.terrariumGrades.towerBases[i]+.91;
    extrude(shell,'ashlar',ring,Math.min(skirt-1.6,-2.6),skirt,colors.plinth);
    const upper=scaleRing(ring,center,.997);
    const hatch=lod>0?circle(center,roofOpening==='oculus'?.80:1.03,[0,8,12,18][lod]):null;
    extrude(shell,'limestone',upper,skirt-.05,lod===0?towerTop:towerTop-.31,colors.wall,
      {topSlot:'slate',topColor:colors.roof});
    if(lod===0)continue;
    extrude(shell,'slate',upper,towerTop-.32,towerTop,colors.roof,{holes:[hatch]});
    const inset=scaleRing(hatch,center,.79);
    extrude(shell,'ashlar',hatch,towerTop-.22,towerTop+.20,colors.molding,{holes:[inset]});
    if(roofOpening==='stair'){
      const H=facade(center,[1,0]);
      fbox(out,'ashlar',H,-.63,.63,towerTop+.07,towerTop+.50,-.82,.02,colors.plinth);
      fbox(out,'slate',H,-.67,.67,towerTop+.50,towerTop+.62,-.88,.08,colors.shed);
    }
    const rim=outwardRing(upper);
    for(let k=0;k<rim.length;k++){
      const f=wallFace(rim[k],rim[(k+1)%rim.length]);
      const dot=f.normal[0]*center[0]+f.normal[1]*center[1];
      if(dot<21.0)continue;
      const u=f.length*(k%2?.52:.47), lo=8.0+i%3*.62;
      fbox(out,'recess',f,u-.09,u+.09,lo,lo+1.28,.009,.018,colors.shadow);
      if(lod>1){
        fbox(out,'recess',f,u-.095,u+.095,17.2,18.56,.009,.021,colors.shadow);
        fbox(out,'ashlar',f,u-.22,u+.22,lo-.10,lo,.019,.14,colors.plinth);
      }
    }
  }
}
function ornamentalWindow(out,f,u,y,width,height,lod,triple=false){
  const arches=triple?3:2;
  opening(out,f,u,y,width,height,{head:'pointed',rise:width*.58,glassSlot:'recess',frameSlot:'breccia',
    glass:colors.glazing,frame:colors.molding,frameWidth:lod<2?0:.145,frameDepth:.23});
  if(lod<2)return;
  const gap=(width-.19)/arches;
  for(let j=0;j<arches;j++) {
    const x=u-width*.5+.10+(j+.5)*gap;
    opening(out,f,x,y+.10,gap*.81,height*.59,{head:'pointed',rise:gap*.39,glassSlot:'recess',frameSlot:'ashlar',
      d:.052,glass:colors.shadow,frame:colors.wall,frameWidth:.068,frameDepth:.155,sill:false});
  }
  for(let j=1;j<arches;j++){
    const x=u-width*.5+.10+j*gap;
    fbox(out,'breccia',f,x-.055,x+.055,y+.055,y+height*.60,.08,.23,colors.molding);
  }
  if(lod>2){
    const hub=f.P(u,y+height*.76,.195);
    const rosette=Array.from({length:12},(_,j)=>{
      const az=j*Math.PI/6;
      return f.P(u+Math.cos(az)*.19,y+height*.76+Math.sin(az)*.19,.195);
    });
    beamPath(out,'ashlar',rosette,.036,.032,colors.molding,true);
    for(let j=0;j<4;j++)beam(out,'ashlar',hub,rosette[j*3],.026,.026,colors.molding);
  }
}
function openings(out,lod){
  if(lod===0)return;
  for(let i=0;i<body.length;i++){
    const f=wallFace(body[(i+1)%8],body[i]);
    const u=f.length*.5;
    ornamentalWindow(out,f,u,14.91,i===6?2.7:1.78,i===6?3.5:2.9,lod,i===6);
    if(i!==2)opening(out,f,u,5.34,1.15,2.42,{head:'pointed',rise:.56,glassSlot:'recess',frameSlot:'ashlar',
      frame:colors.molding,glass:colors.shadow,frameWidth:lod>1?.12:0,frameDepth:.17,sill:false});
    const c=wallFace(court[i],court[(i+1)%8]);
    const center=c.length*.5;
    opening(out,c,center,1.05,i%2?1.94:1.74,3.82,{head:'pointed',rise:.79,glassSlot:'oak',
      glass:colors.door,frameSlot:'breccia',frame:colors.coral,frameWidth:lod>1?.15:0,sill:false});
    if(lod>=2){
      opening(out,c,center,11.60,1.52,2.58,{head:'pointed',rise:.70,glassSlot:'recess',
        glass:colors.shadow,frameSlot:'breccia',frame:colors.coral,frameWidth:.135});
      fbox(out,'ashlar',c,.10,c.length-.10,10.72,10.96,.006,.095,colors.plinth);
    }
  }
}
function portalStonework(out,lod){
  const sill=landing+.10;
  const arch=pointedArch(1.365,1.51,lod<2?3:8);
  const spring=sill+3.75;
  const corners=[[-1.365,sill],...arch.map(([x,y])=>[x,spring+y]),[1.365,sill]];
  opening(out,portal,0,sill,2.72,5.25,{head:'pointed',rise:1.50,glassSlot:'recess',frameSlot:'breccia',
    glass:colors.reveal,frame:colors.coral,frameWidth:lod===0?.19:.28,frameDepth:.60,sill:false,d:.052});
  fbox(out,'oak',portal,-1.08,1.08,sill,sill+3.43,.065,.112,colors.door);
  for(let j=0;j+1<corners.length;j++){
    const [a,b]=corners[j],[x,y]=corners[j+1];
    quad4(out,'breccia',portal.P(x,y,.59),portal.P(a,b,.59),portal.P(a,b,.052),portal.P(x,y,.052),colors.coralShadow);
  }
  for(const unit of [-1,1]){
    const u=unit*2.11;
    fbox(out,'breccia',portal,u-.32,u+.32,sill-.23,10.68,.07,.66,colors.coral);
    fbox(out,'ashlar',portal,u-.42,u+.42,sill-.16,sill+.28,.051,.76,colors.molding);
    if(lod>0){
      fbox(out,'breccia',portal,u-.46,u+.46,10.45,10.84,.05,.79,colors.molding);
      fbox(out,'breccia',portal,u-.43,u+.43,10.14,10.38,.055,.70,colors.coral);
    }
  }
  fbox(out,'breccia',portal,-2.72,2.72,10.76,11.14,.07,.73,colors.coral);
  tri(out,'limestone',portal.P(-2.55,11.15,.31),portal.P(2.55,11.15,.31),portal.P(0,13.47,.31),colors.molding);
  const pediment=[[-2.64,11.18],[0,13.52],[2.64,11.18]];
  for(const [d,w,tone] of [[.56,.19,'coral'],[.70,.10,'molding'],[.42,.13,'molding']])
    beamPath(out,'breccia',pediment.map(([u,y])=>portal.P(u,y,d)),w,w,colors[tone]);
  if(lod>1)for(let j=1;j<14;j++){
    const x=-2.56+j*.366;
    fbox(out,'breccia',portal,x-.057,x+.057,10.86,11.05,.69,.81,colors.molding);
  }
}
function stair(out,lod){
  const shell=withFootprintCaps(out);
  const [l,r]=plan.steps.map(o=>o.points);
  const apron=[...l.slice(0,2),r[1],r[0]];
  extrude(shell,'ashlar',apron,-.85,landing,colors.plinth);
  const lintel=[portal.P(-1.85,0,0),portal.P(1.85,0,0),l[0].toSpliced(1,0,0),r[0].toSpliced(1,0,0)]
    .map(([x,,z])=>[x,z]);
  extrude(shell,'ashlar',lintel,-.71,landing+.025,colors.plinth);
  for(const way of plan.steps){
    const [start,base]=way.points.slice(1);
    const delta=base.map((x,j)=>x-start[j]), length=Math.hypot(...delta);
    const cross=[-delta[1]/length,delta[0]/length];
    const steps=lod===0?3:lod===1?6:way.count;
    const half=.56;
    const point=(t,side)=>blend(start,base,t).map((x,j)=>x+cross[j]*side*half);
    const y=t=>landing+(way.toeHeight+.04-landing)*t;
    for(let i=0;i<steps;i++){
      const a=i/steps,b=(i+1)/steps;
      const ring=[point(a,-1),point(a,1),point(b,1),point(b,-1)];
      extrude(shell,'ashlar',ring,Math.min(-.50,way.toeHeight-.45),y(a),i%2?colors.plinth:colors.molding);
    }
    if(lod<1)continue;
    for(const side of [-1,1]){
      beam(out,'rail',p(point(0,side),y(0)+.98),p(point(1,side),y(1)+.98),.058,.052,colors.metal);
      for(let k=0;k<=4;k++){
        const t=k/4;
        beam(out,'rail',p(point(t,side),y(t)+.04),p(point(t,side),y(t)+.99),.042,.052,colors.metal);
      }
    }
  }
}
function build(out,lod){
  castle(out,lod);
  openings(out,lod);
  portalStonework(out,lod);
  stair(out,lod);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;
