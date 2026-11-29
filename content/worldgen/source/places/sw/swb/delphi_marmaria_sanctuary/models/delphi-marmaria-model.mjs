import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { extrude, facade, fbox, quad4, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  doric, foundation, mix, pale, ruinWall, shadow, tints,
} from '../../../../../structure-catalog/delphi-ruin-geometry.mjs';
export { surfaces } from '../../../../../structure-catalog/delphi-ruin-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

const {tholos, bath, gym}=site;
const {center,grade}=tholos;
const polar=(a,r)=>[center[0]+r*Math.cos(a),center[1]+r*Math.sin(a)];
const point=(a,r,y)=>{
  const [x,z]=polar(a,r);
  return [x,grade+y,z];
};
const ring=(radius,count,rotation=0)=>Array.from({length:count},(_,i)=>polar(rotation+2*Math.PI*i/count,radius));

function partialEntablature(out,level) {
  const [start,,end]=tholos.columns;
  const count=[2,4,8,12][level], a0=start-.138,a1=end+.138;
  for(let i=0;i<count;i++){
    const a=mix(a0,a1,i/count), b=mix(a0,a1,(i+1)/count);
    for(const {y,thickness,inner,outer,tint} of [
      {y:5.45,thickness:.30,inner:4.41,outer:5.95,tint:pale},
      {y:5.75,thickness:.48,inner:4.52,outer:5.8,tint:tints[2]},
      {y:6.23,thickness:.15,inner:4.41,outer:5.92,tint:pale},
    ]){
      const ua=point(a,outer,y), ub=point(b,outer,y), va=point(a,inner,y), vb=point(b,inner,y);
      const upper=p=>p.map((v,k)=>v+(k===1?thickness:0));
      quad4(out,'stone',ub,ua,upper(ua),upper(ub),tint);
      quad4(out,'stone',va,vb,upper(vb),upper(va),tint);
      quad4(out,'marble',upper(ua),upper(va),upper(vb),upper(ub),tint);
      quad4(out,'stone',va,ua,ub,vb,shadow);
      if(i===0)quad4(out,'stone',ua,va,upper(va),upper(ua),tint);
      if(i===count-1)quad4(out,'stone',vb,ub,upper(ub),upper(vb),tint);
    }
    if(level<2)continue;
    const f=wallFace(polar(b,5.81),polar(a,5.81));
    const u=f.length/2;
    fbox(out,'marble',f,u-.082,u+.082,grade+5.79,grade+6.19,.002,.064,pale);
  }
}

function tholosRuin(out,mesh,level) {
  const count=[12,20,28,40][level];
  const base=Math.min(...tholos.edge.map(e=>e[2]))-.59;
  extrude(mesh,'paving',tholos.outline,base,grade-.12,tints[2]);
  for(const [i,r] of [6.53,6.19,5.84].entries())
    extrude(mesh,'paving',ring(r,count,.07),grade-.14+i*.22,grade+.08+i*.22,tints[i]);
  const platform=grade+.52;
  const inner=ring(3.05,count,.07), outer=ring(3.67,count,.07);
  extrude(mesh,'stone',outer,platform-.018,platform+.40,tints[3],{holes:[inner]});
  const broken=level===0?4:level===1?9:20, baseLine=-1.32;
  for(let i=0;i<broken;i++){
    const a=baseLine+i*2*Math.PI/broken;
    if(tholos.columns.some(c=>Math.abs(Math.atan2(Math.sin(a-c),Math.cos(a-c)))<.125))continue;
    const height=.17+((i*11+7)%9)*.092;
    doric(out,polar(a,5.14),platform,height,.46,level);
  }
  for(const a of tholos.columns)doric(out,polar(a,5.14),platform,4.93,.49,level,true);
  partialEntablature(out,level);
  if(level===0)return;
  for(let i=0;i<(level===1?4:13);i++){
    const a=.86+i*.231, r=3.55+(i%3)*.21;
    const f=facade(polar(a,r),[-Math.sin(a),Math.cos(a)]);
    fbox(out,'stone',f,-.41,.46,platform+.07,platform+.50+(i%5)*.13,-.37,.39,tints[(i+2)%tints.length]);
  }
}

function gymnasium(out,mesh,level) {
  // The two surviving retaining lines establish the terraces without filling the entire mapped hillside.
  for(const {line,id} of gym.walls) {
    const h=id===565373484?1.86:2.32;
    ruinWall(out,line,h,.86,level,id%5);
    const paved=[];
    for(let i=0;i<line.length;i++){
      const a=line[Math.max(0,i-1)], b=line[Math.min(line.length-1,i+1)], p=line[i];
      const f=wallFace(a.slice(0,2),b.slice(0,2));
      const width=id===565373484?4.0:5.8;
      paved.push([p[0]+f.normal[0]*width,p[1]+f.normal[1]*width,p[2]-.12]);
    }
    for(let i=1;i<line.length;i++){
      const [x,z,g]=line[i-1], [X,Z,G]=line[i], [a,b,y]=paved[i-1], [c,d,Y]=paved[i];
      quad4(out,'paving',[x,g+.11,z],[a,y,b],[c,Y,d],[X,G+.11,Z],tints[2]);
    }
  }
  const openY=bath.grade-1.12;
  const base=Math.min(...bath.edge.map(e=>e[2]))-.71;
  extrude(mesh,'paving',bath.outline,base,openY,tints[3]);
  const exactEdge=bath.edge.map(([x,z,g])=>[x,z,Math.max(openY+.11,g-.30)]);
  const c=bath.outline.reduce(([x,z],[a,b])=>[x+a/bath.outline.length,z+b/bath.outline.length],[0,0]);
  const inward=exactEdge.map(([x,z,g])=>[mix(x,c[0],.19),mix(z,c[1],.19),openY+.11]);
  for(let i=0;i<exactEdge.length;i++){
    const j=(i+1)%exactEdge.length;
    const [ax,az,ay]=exactEdge[i], [bx,bz,by]=exactEdge[j];
    const [cx,cz,cy]=inward[j], [dx,dz,dy]=inward[i];
    quad4(out,'stone',[bx,by,bz],[ax,ay,az],[dx,dy,dz],[cx,cy,cz],tints[i%tints.length]);
  }
}

function build(out, level) {
  const mesh=withFootprintCaps(out);
  tholosRuin(out,mesh,level);
  for(const ruin of site.remains){
    const temple=ruin.id===145690140||ruin.id===145690141;
    foundation(out,mesh,ruin,level,{height:temple?1.02:.55+(ruin.id%5)*.146,width:.62+(ruin.id%4)*.11});
    if(level<2||!temple)continue;
    const [a,b,c,d]=ruin.edge;
    for(const [p,q,u,v] of [[a,b,d,c],[d,c,a,b]]) {
      const point=(t,k)=>p.map((n,i)=>mix(mix(n,q[i],t),mix(u[i],v[i],t),k));
      const pieces=level===3?4:2;
      for(let i=0;i<pieces;i++){
        const start=(i+.2)/pieces, end=Math.min(.96,start+(i%2?.11:.17));
        ruinWall(out,[point(start,.19),point(end,.2)],.49+i*.09,.51+i*.08,level,i+ruin.id%5);
      }
    }
  }
  gymnasium(out,mesh,level);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;
