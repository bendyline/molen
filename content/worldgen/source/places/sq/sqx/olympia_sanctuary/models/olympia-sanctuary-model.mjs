import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude, facade, fbox, quad4, rgb, wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  doric, foundation, gradeCap, mix, pale, ruinWall, shadow, tints,
} from '../../../../../structure-catalog/delphi-ruin-geometry.mjs';
import { surfaces as ruinSurfaces } from '../../../../../structure-catalog/delphi-ruin-geometry.mjs';
import site from '../site-controls.json' with { type:'json' };

export const surfaces={
  ...ruinSurfaces,
  turf:{slot:'foundation',localRef:'palette:#ffffff',roughness:.98},
};
const grass=rgb('838a60');
const ground=rgb('9a957b');
const lime=rgb('bab5a1');
const districtRuins=new Set([146770766,146770790,146770806,146770808,146770811,146770885,
  146770899,146770918,146770921,146770927,146770929,146770991]);

function partialTemple(out,mesh,ruin,level) {
  const {outline,edge,grade}=ruin;
  const [a,b,,d]=outline;
  const f=wallFace(a,b), U=f.length, V=Math.hypot(d[0]-a[0],d[1]-a[1]);
  const side=Math.sign((d[0]-a[0])*f.normal[0]+(d[1]-a[1])*f.normal[1]);
  const edgeDims=[Math.min(0,V*side),Math.max(0,V*side)];
  const floor=grade+.38;
  extrude(mesh,'paving',outline,Math.min(...edge.map(p=>p[2]))-.52,grade-.48,tints[3]);
  for(const [i,[inset,y0,y1]] of [[.16,-.48,-.21],[.44,-.21,.067],[.71,.067,.38]].entries())
    fbox(out,'paving',f,inset,U-inset,grade+y0,grade+y1,edgeDims[0]+inset,edgeDims[1]-inset,tints[i]);
  const point=(u,v)=>{const [x,,z]=f.P(u,0,v*side);return [x,z];};
  if(level>=1){
    const cella=[[7,4.9],[U-8,4.9],[U-8,V-4.9],[7,V-4.9],[7,4.9]]
      .map(([u,v])=>[...point(u,v),floor-.01]);
    ruinWall(out,cella,.8,1.05,level===1?0:level,6);
    for(const u of [8.13,U-8.65]){
      const span=[[u,5.9],[u,V-5.9]].map(([u,v])=>[...point(u,v),floor-.01]);
      ruinWall(out,span,.44,1.1,level===1?0:level,5);
    }
  }
  const places=[];
  const count=16;
  for(let i=0;i<count;i++)for(const v of [1.48,V-1.48])
    places.push({u:mix(1.53,U-1.53,i/(count-1)),v,i,row:v<2?0:1});
  for(let i=1;i<5;i++)for(const u of [1.53,U-1.53])
    places.push({u,v:mix(1.48,V-1.48,i/5),i,row:u<3?2:3});
  const raised=new Map([['0:15',5.12],['1:15',4.95],['3:2',5.44],['0:12',2.95],['0:8',2.49],['1:7',1.87]]);
  for(const [j,{u,v,i,row}] of places.entries()){
    const h=raised.get(row+':'+i);
    if(!h&&(level===0||level===1&&j%3!==1))continue;
    const height=h??.22+(j%6)*.15;
    const detail=level===3?(h?2:3):Math.min(1,level);
    doric(out,point(u,v),floor-.017,height,.56+(j%5)*.029,detail,h>=4.9);
    if(level===3&&!h&&j%5===1)fbox(out,'stone',f,u-.52,u+.49,floor,floor+.27,v*side-.53,v*side+.56,tints[j%tints.length]);
  }
}

function palaestra(out,mesh,ruin,level){
  const {outline,edge,grade}=ruin;
  const f=wallFace(outline[1],outline[0]), width=f.length;
  const northNormal=f.normal;
  const south=outline.at(-1), span=Math.abs((south[0]-outline[0][0])*northNormal[0]+(south[1]-outline[0][1])*northNormal[1]);
  const sign=(south[0]-outline[0][0])*northNormal[0]+(south[1]-outline[0][1])*northNormal[1]>0?1:-1;
  const point=(u,v)=>{const [x,,z]=f.P(u,0,v*sign);return [x,z];};
  extrude(mesh,'paving',outline,Math.min(...edge.map(e=>e[2]))-.68,grade+.08,tints[2],{topSlot:'turf',topColor:grass});
  const y=grade+.17;
  const borders=[[9.2,9.3],[width-9.2,9.3],[width-9.2,span-9.8],[9.2,span-9.8]];
  const terrace=borders.map(([u,v])=>point(u,v));
  for(const [i,a] of terrace.entries()){
    const b=terrace[(i+1)%terrace.length], w=wallFace(a,b);
    fbox(out,'paving',w,-.55,w.length+.46,grade+.064,y+.47,-.72,.73,tints[i]);
    const count=level===0?2:level===1?4:11;
    for(let j=1;j<count;j++){
      const h=(i===1&&j>2||i===2&&j<9)?3.38+(j%4)*.17:.40+(j%3)*.35;
      const [x,,z]=w.P(w.length*j/count,0,.04);
      doric(out,[x,z],y+.47,h,.31+(j%5)*.028,level>1?1:level,h>3.2);
    }
  }
  if(level===0)return;
  ruinWall(out,[...edge,edge[0]].map(([x,z])=>[x,z,grade+.08]),.68,.78,level===1?0:level,4);
  if(level<2)return;
  for(const [u,v,along] of [[3.5,19.1,0],[3.5,33.2,0],[3.5,51.6,0],[19.1,3.8,1],[31.8,3.8,1],[45.3,3.8,1]]) {
    const endpoints=along?[point(u,v),point(u+8,v)]:[point(u,v),point(u,v+7)];
    ruinWall(out,endpoints.map(p=>[...p,grade+.11]),.47,.66,level,6);
  }
}

function rotunda(out,mesh,ruin,level){
  const {center,grade,columns,outline,edge}=ruin;
  const count=[12,18,28,42][level];
  const xy=(a,r)=>[center[0]+r*Math.cos(a),center[1]+r*Math.sin(a)];
  const at=(a,r,y)=>{const [x,z]=xy(a,r);return [x,grade+y,z];};
  const ring=r=>Array.from({length:count},(_,i)=>xy(i*2*Math.PI/count,r));
  extrude(mesh,'paving',outline,Math.min(...edge.map(e=>e[2]))-.48,grade-.08,tints[3]);
  for(const [i,r] of [7.87,7.52,7.16].entries())
    extrude(mesh,'paving',ring(r),grade-.08+i*.245,grade+.164+i*.245,tints[i]);
  extrude(mesh,'stone',ring(4.9),grade+.64,grade+1.1,tints[4],{holes:[ring(4.12)]});
  for(const theta of columns)doric(out,xy(theta,6.51),grade+.66,5.92,.43,level===3?2:Math.min(1,level),true);
  const a=columns[0]-.08,b=columns.at(-1)+.08,parts=level===0?2:level===1?3:8;
  for(let i=0;i<parts;i++){
    const p=mix(a,b,i/parts),q=mix(a,b,(i+1)/parts);
    for(const [y,h,inner,outer,tint] of [[6.58,.28,5.94,6.97,pale],[6.86,.56,6.04,6.87,tints[1]],[7.42,.19,5.94,7.03,pale]]){
      const A=at(p,outer,y),B=at(q,outer,y),C=at(q,inner,y),D=at(p,inner,y),top=([x,y,z])=>[x,y+h,z];
      quad4(out,'marble',B,A,top(A),top(B),tint);
      quad4(out,'stone',D,C,top(C),top(D),tint);
      quad4(out,'marble',top(A),top(D),top(C),top(B),tint);
      quad4(out,'stone',D,A,B,C,shadow);
      if(i===0)quad4(out,'stone',A,D,top(D),top(A),tint);
      if(i===parts-1)quad4(out,'stone',C,B,top(B),top(C),tint);
    }
  }
  if(level===0)return;
  for(let i=0;i<16;i++){
    const a=i*2*Math.PI/16+.04;
    if(columns.some(b=>Math.abs(a-b)<.16)||level===1&&i%2===0)continue;
    doric(out,xy(a,6.51),grade+.652,.24+(i%6)*.103,.44,level);
  }
}

function nymphaeum(out,mesh,ruin,level){
  const {outline,edge,grade}=ruin;
  const y=grade-.3;
  gradeCap(mesh,'soil',edge,ground,.28);
  const [a,b,c,d]=outline, f=wallFace(b,c);
  const depth=Math.hypot(a[0]-b[0],a[1]-b[1]);
  fbox(out,'paving',f,.32,f.length-.32,y-.42,y+.39,-depth+.23,-.28,tints[3]);
  if(level===0)return;
  for(const [v,h] of [[-.35,.8],[-depth+.38,.67]]){
    const points=[f.P(.45,y,v),f.P(f.length-.49,y,v)].map(([x,y,z])=>[x,z,y]);
    ruinWall(out,points,h,.54,level,4);
  }
  const arc=edge.slice(4);
  ruinWall(out,arc.map(([x,z])=>[x,z,y+.62]),2.07,1.16,level,7);
  if(level<2)return;
  for(let i=1;i<arc.length-1;i+=2){
    const [x,z]=arc[i];
    const w=wallFace(arc[i-1].slice(0,2),arc[i+1].slice(0,2));
    const p=[x+w.normal[0]*.62,z+w.normal[1]*.62];
    const local=facade(p,w.along);
    fbox(out,'stone',local,-.42,.42,y+.48,y+2.1+(i%3)*.24,-.27,.43,lime);
  }
}

function halls(out,mesh,primary,level){
  for(const key of ['echo','gymnasium','workshop','leonidaion','octagon']){
    const ruin=primary[key];
    if(level===0){
      gradeCap(mesh,'paving',ruin.edge,tints[2],.47);
      continue;
    }
    foundation(out,mesh,ruin,level===1?0:level,{height:key==='workshop'?1.52:.81,width:key==='workshop'?1.03:.76});
    if(ruin.court){
      const {edge}=ruin.court;
      ruinWall(out,[...edge,edge[0]],.65,.72,level===1?0:level,8);
    }
    const [a,b,c,d]=ruin.edge;
    if(key==='workshop'&&level>=2){
      for(const t of [.37,.68]) {
        const interp=(p,q)=>p.map((x,i)=>mix(x,q[i],t));
        ruinWall(out,[interp(a,b),interp(d,c)],1.44,1.07,level,4);
      }
    }
    if(!['echo','gymnasium'].includes(key))continue;
    const points=key==='echo'?[a,d]:[b,c], line=wallFace(points[0].slice(0,2),points[1].slice(0,2));
    const count=level===1?7:level===2?15:24;
    for(let i=0;i<count;i++) {
      const t=(i+.5)/count, [x,,z]=line.P(line.length*t,0,key==='echo'?1.2:-1.7);
      const y=mix(points[0][2],points[1][2],t)+.18;
      doric(out,[x,z],y,.23+(i%6)*.19,.36,level===3?1:level);
    }
  }
}

function build(out,level){
  const mesh=withFootprintCaps(out),{primary}=site;
  partialTemple(out,mesh,primary.hera,level);
  palaestra(out,mesh,primary.palaestra,level);
  rotunda(out,mesh,primary.philippeion,level);
  nymphaeum(out,mesh,primary.nymphaeum,level);
  halls(out,mesh,primary,level);
  for(const ruin of site.simple) {
    if(level===0||level===1&&!districtRuins.has(ruin.id))gradeCap(mesh,'paving',ruin.edge,tints[ruin.id%7],.48);
    else foundation(out,mesh,ruin,level===1?0:level,{height:.47+(ruin.id%5)*.19,width:.56+(ruin.id%4)*.17});
  }
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;
