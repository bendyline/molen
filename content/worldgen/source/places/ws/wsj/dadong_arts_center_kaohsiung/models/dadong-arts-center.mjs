/** Dadong Arts Center exterior, with its tensile roof suspended above public passages. */
import {
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {buildings,cups,paving,supports} from './site-outline.mjs';

export const surfaces={
  concrete:{slot:'wall',graph:'concrete_boardformed',roughness:.89},
  foundation:{slot:'foundation',graph:'stone_granite',roughness:.9},
  sheet:{slot:'roof',graph:'metal_standing_seam',metallic:.11,roughness:.82},
  steel:{slot:'trim',graph:'metal_painted',metallic:.33,roughness:.65},
  planks:{slot:'trim',graph:'wood_plain',roughness:.89},
  glass:{slot:'window',localRef:'palette:#ffffff',metallic:.19,roughness:.39},
  fabric:{slot:'roof',localRef:'palette:#ffffff',roughness:.90},
};
const light=rgb('bab8aa');
const shadow=rgb('93978d');
const concrete=rgb('a6a89e');
const cool=rgb('7d8381');
const greenGlass=rgb('5d7770');
const greyGlass=rgb('667b7e');
const blueGlass=rgb('617982');
const metal=rgb('a4acae');
const charcoal=rgb('575d59');
const wood=rgb('92806c');
const ivory=rgb('e6e1cf');
const underside=rgb('d4ccba');
const seam=rgb('b7b8ad');
const ringTint=rgb('858a85');
const rowTones=[greenGlass,greyGlass,blueGlass];
const plazaTones=[rgb('a09b92'),rgb('a39f95'),rgb('a49d94')];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const pos=([x,z],y)=>[x,y,z];
const rr=(y,r)=>[y,r,r];
const cross=([x,z],[X,Z])=>x*Z-z*X;
const sub=([x,z],[X,Z])=>[x-X,z-Z];
const supportsDeck=12.3;

function cap(out,shape,y,slot,color){
  for(let i=0;i<shape.triangles.length;i+=3){
    const [a,b,c]=shape.triangles.slice(i,i+3).map(j=>pos(shape.points[j],y));
    tri(out,slot,a,c,b,color);
  }
}
function wall(out,loop,bottom,top,slot,color){
  for(const [i,a] of loop.entries()){
    const b=loop[(i+1)%loop.length];
    quad4(out,slot,pos(a,bottom),pos(a,top),pos(b,top),pos(b,bottom),color);
  }
}
function facePanel(out,slot,F,x0,x1,y0,y1,d,color){
  quad4(out,slot,F.P(x0,y0,d),F.P(x1,y0,d),F.P(x1,y1,d),F.P(x0,y1,d),color);
}
function cladding(out,b,tier){
  const bodyY=b.key==='theatre'?2.72:b.key==='exhibition'?1.10:b.key==='education'?2.22:.54;
  const groundLoop=tier<=1?b.points.map(point=>{
    const [x,z]=point;
    return b.base.find(p=>Math.hypot(p[0]-x,p[2]-z)<.002)??[x,bodyY-2.55,z];
  }):b.base;
  for(const [i,a] of groundLoop.entries()){
    const q=groundLoop[(i+1)%groundLoop.length];
    const baseA=[a[0],Math.min(a[1],bodyY-.075),a[2]],baseB=[q[0],Math.min(q[1],bodyY-.075),q[2]];
    quad4(out,'foundation',baseA,[a[0],bodyY,a[2]],[q[0],bodyY,q[2]],baseB,cool);
  }
  const joinX=17;
  for(const [i,a] of b.points.entries()){
    const q=b.points[(i+1)%b.points.length];
    const F=wallFace(q,a);
    if(Math.abs(a[0]-joinX)<.001&&Math.abs(q[0]-joinX)<.001){
      if(b.key==='library')facePanel(out,'concrete',F,0,F.length,12.6,b.wall,.005,shadow);
      continue;
    }
    const points=b.key==='theatre'?[33.1,17.7]:b.door;
    const midpoint=mix(a,q,.5);
    const visible=Math.hypot(midpoint[0]-points[0],midpoint[1]-points[1])<48||b.key==='exhibition';
    const glassBase=visible&&F.length>=9?rowTones[i%3]:shadow;
    const surface=visible&&F.length>=9?'glass':'concrete';
    const fillOffset=surface==='glass'?-.27:-.12;
    facePanel(out,tier===0?'concrete':surface,F,0,F.length,bodyY,b.wall,fillOffset,tier===0?concrete:glassBase);
    if(tier===0)continue;
    const bayTarget=b.key==='education'?8.2:11.5;
    const slots=F.length<8?1:Math.max(1,Math.round(F.length/bayTarget));
    const pitch=F.length/slots;
    const rows=tier>=2&&b.key!=='theatre'?2:1;
    for(let m=0;m<rows;m++){
      const y0=bodyY+(b.wall-bodyY)*m/rows;
      const y1=bodyY+(b.wall-bodyY)*(m+1)/rows;
      for(let j=0;j<slots;j++){
        const u0=pitch*j,u1=u0+pitch;
        const depth=.035;
        if(tier===1){
          const t=.42;
          const rib=(u,v)=>[
            F.P(u-.25,y0,depth),F.P(u+.25,y0,depth),F.P(v+.25,y1,depth),F.P(v-.25,y1,depth),
          ];
          quad4(out,'concrete',...rib(u0+t,u1-t),light);
          quad4(out,'concrete',...rib(u1-t,u0+t),concrete);
        }else{
          const trim=.12;
          const thick=b.key==='theatre'?.78:.62;
          beam(out,'concrete',F.P(u0+trim,y0+.10,depth-.07),F.P(u1-trim,y1-.12,depth-.07),thick,.37,light);
          beam(out,'concrete',F.P(u1-trim,y0+.10,depth-.11),F.P(u0+trim,y1-.12,depth-.11),thick,.38,concrete);
          if(surface==='glass'){
            const mid=(u0+u1)/2;
            facePanel(out,'steel',F,mid-.044,mid+.044,y0+.23,y1-.19,-.215,charcoal);
            for(const t of tier>=3?[.25,.51,.76]:[.54]){
              const y=y0+(y1-y0)*t;
              facePanel(out,'steel',F,u0+.16,u1-.16,y-.045,y+.045,-.22,charcoal);
            }
          }
        }
      }
      if(tier>=2)fbox(out,'concrete',F,0,F.length,y0-.19,y0+.15,-.26,.045,shadow);
    }
    if(tier>=2&&i===b.doorControl.edge){
      const center=b.doorControl.station;
      const y=b.doorControl.grade+.11;
      fbox(out,'foundation',F,center-2.25,center+2.25,y-.18,y,-.32,.32,light);
      for(const u of [center-2.05,center+.04]){
        facePanel(out,'glass',F,u,u+1.99,y,y+3.78,.095,blueGlass);
        facePanel(out,'steel',F,u+.06,u+.116,y,y+3.86,.12,charcoal);
        facePanel(out,'steel',F,u+1.77,u+1.93,y+1.16,y+1.25,.16,metal);
      }
    }
  }
  wall(out,b.points,b.wall-.13,b.roof,'concrete',light);
  cap(out,b,b.roof,'concrete',shadow);
  if(b.key==='theatre'){
    const x=76.0,z=21.0;
    const sides=[10,18,32,40][tier];
    const layers=[[16.1,15.55,14.37],[22.66,15.42,14.35],[23.18,15.50,14.43],[23.47,14.81,13.66]];
    lathe(out,'sheet',[x,z],layers,sides,metal);
    if(tier>=2){
      for(let k=0;k<(tier===3?18:12);k++){
        const a=k*Math.PI*2/(tier===3?18:12);
        const p=[x+15.53*Math.cos(a),z+14.43*Math.sin(a)];
        beam(out,'steel',pos(p,17.0),pos(p,22.93),.08,.10,ringTint);
      }
    }
  }
}
function inRing([x,z],r){
  return r.reduce((v,[u,w],i)=>{
    const [a,b]=r[(i+1)%r.length];
    return (w>z)!==(b>z)&&x<(a-u)*(z-w)/(b-w)+u?!v:v;
  },false);
}
const rimY=([x,z])=>supportsDeck+.40*Math.cos(x*.052)+.72*Math.sin(z*.052)+.41*Math.sin((x-z)*.042);
function drapeY(cup,edge,fraction){
  const flex=fraction*fraction*(2.6-1.6*fraction);
  return cup.depth+(rimY(edge)-cup.depth)*flex;
}
function cupPoint(cup,edge,t,undersideOffset=0){
  const delta=sub(edge,cup.center),length=Math.hypot(...delta);
  const start=Math.min(cup.radius*.75,length*.64);
  const fraction=(start+(length-start)*t)/length;
  return pos(mix(cup.center,edge,fraction),drapeY(cup,edge,t)-undersideOffset);
}
function membrane(out,cup,panel,tier){
  const outer=[];
  const size=[80,13.2,7.2,5.35][tier];
  for(const [i,a] of panel.points.entries()){
    const b=panel.points[(i+1)%panel.points.length];
    const count=Math.max(1,Math.ceil(Math.hypot(...sub(a,b))/size));
    for(let s=0;s<count;s++)outer.push(mix(a,b,s/count));
  }
  const level=[1,2,3,5][tier];
  const bands=Array.from({length:level+1},(_,k)=>k/level);
  for(const [i,a] of outer.entries()){
    const b=outer[(i+1)%outer.length];
    for(let j=1;j<bands.length;j++){
      const [lo,hi]=bands.slice(j-1,j+1);
      const A=cupPoint(cup,a,lo),B=cupPoint(cup,b,lo),C=cupPoint(cup,b,hi),D=cupPoint(cup,a,hi);
      tri(out,'fabric',A,B,C,ivory);tri(out,'fabric',A,C,D,ivory);
      if(tier>=1){
        const h=.075,lower=p=>[p[0],p[1]-h,p[2]];
        tri(out,'fabric',lower(A),lower(C),lower(B),underside);
        tri(out,'fabric',lower(A),lower(D),lower(C),underside);
      }
    }
  }
  if(tier>=2){
    for(const [i,a] of outer.entries()){
      const b=outer[(i+1)%outer.length];
      const A=cupPoint(cup,a,0),B=cupPoint(cup,b,0);
      if(Math.hypot(...sub([A[0],A[2]],[B[0],B[2]]))>.0008)
        beam(out,'steel',A,B,.095,.115,ringTint);
    }
    if(tier===3){
      for(const a of panel.points){
        const points=bands.map(t=>cupPoint(cup,a,t,.095));
        for(let i=1;i<points.length;i++){
          const A=points[i-1],B=points[i];
          const vector=[B[0]-A[0],B[2]-A[2]],span=Math.hypot(...vector);
          if(span<1e-6)continue;
          const n=[-vector[1]*.021/span,0,vector[0]*.021/span];
          const offset=(p,d)=>p.map((v,k)=>v+d*n[k]);
          quad4(out,'steel',offset(A,-1),offset(B,-1),offset(B,1),offset(A,1),seam);
        }
      }
    }
  }
}
function membraneHeight(p){
  for(const cup of cups){
    for(const panel of cup.outlines){
      if(!inRing(p,panel.points))continue;
      const d=sub(p,cup.center);
      const t=Math.min(...panel.points.flatMap((a,i)=>{
        const b=panel.points[(i+1)%panel.points.length],v=sub(b,a);
        const denominator=cross(d,v);
        if(Math.abs(denominator)<1e-10)return [];
        const c=sub(a,cup.center),f=cross(c,v)/denominator,g=cross(c,d)/denominator;
        return f>=.9999&&g>=0&&g<=1?[f]:[];
      }));
      if(!Number.isFinite(t))continue;
      const edge=mix(cup.center,p,t),length=Math.hypot(...sub(edge,cup.center));
      const radius=Math.min(cup.radius*.75,length*.64);
      const fraction=Math.max(0,(Math.hypot(...d)-radius)/(length-radius));
      return drapeY(cup,edge,fraction);
    }
  }
  return supportsDeck-.11;
}
function siteColumns(out,tier){
  for(const [x,y,z] of supports){
    const top=membraneHeight([x,z])-.065;
    const tones=tier===0?5:tier===1?6:8;
    lathe(out,'steel',[x,z],[rr(y,.25),rr(top-.40,.27),rr(top,.53)],tones,charcoal);
    if(tier>=2)lathe(out,'foundation',[x,z],[rr(y,.43),rr(y+.94,.43)],8,cool);
  }
}
function porchFurniture(out,tier){
  if(tier<2)return;
  // Stone and timber seat edge inside the west-side court. Public circulation remains open.
  const y=-.10;
  lathe(out,'foundation',[-42.0,16.4],[rr(-1.68,2.46),rr(y,2.46)],tier===3?16:12,cool);
  lathe(out,'planks',[-42.0,16.4],[rr(y,2.54),rr(y+.13,2.54)],tier===3?16:12,wood);
}
function courtyardPaving(out,tier){
  if(tier===0)return;
  for(const patch of paving){
    for(let i=0;i<patch.triangles.length;i+=3){
      const [a,b,c]=patch.triangles.slice(i,i+3).map(k=>patch.vertices[k]);
      const turn=cross([b[0]-a[0],b[2]-a[2]],[c[0]-a[0],c[2]-a[2]]);
      if(Math.abs(turn)<1e-7)continue;
      tri(out,'foundation',a,turn>0?c:b,turn>0?b:c,plazaTones[patch.shade]);
    }
  }
}
function build(out,tier){
  for(const building of buildings)cladding(out,building,tier);
  for(const cup of cups)
    for(const panel of cup.outlines)membrane(out,cup,panel,tier);
  siteColumns(out,tier);
  porchFurniture(out,tier);
  courtyardPaving(out,tier);
}
export function buildSkyline(out){build(out,0);}
export function buildDistrict(out){build(out,1);}
export function buildStreet(out){build(out,2);}
export function buildMaster(out){build(out,3);}
