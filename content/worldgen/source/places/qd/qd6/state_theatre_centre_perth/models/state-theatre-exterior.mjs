/** Stage housings and the gold-screened Roe and William corner of the State Theatre Centre. */
import {fbox,quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {entry,fly,foyer,height,heritage,outer,roofs,stage,walls} from './retained-plan.mjs';

export const surfaces={
  concrete:{slot:'foundation',graph:'concrete_plain',roughness:.91},
  painted:{slot:'wall',graph:'plaster_lime',roughness:.86},
  dark:{slot:'wall',graph:'metal_standing_seam',roughness:.69,metallic:.19},
  fin:{slot:'trim',graph:'metal_bronze_cast',roughness:.54,metallic:.34},
  trim:{slot:'trim',graph:'metal_painted',roughness:.60,metallic:.20},
  roof:{slot:'roof',graph:'membrane',roughness:.86},
  window:{slot:'window',localRef:'palette:#ffffff',roughness:.33,metallic:.23},
};
const pale=rgb('e1e0d6'), soft=rgb('d2d3ce'), plaster=rgb('d7d3c8'), stone=rgb('a3a098');
const dark=rgb('595d5c'), charcoal=rgb('4d5152'), roofDark=rgb('61645f'), brown=rgb('686057');
const frames=rgb('545650'), sheet=['e3e3d9','dedfd9','d9dad2','e7e8df'].map(rgb);
const glass=['596367','596a6c','646f72','5a635f','6c7473'].map(rgb);
const metal=['9b7443','a68146','9a7246','ad8a58','987041'].map(rgb);
/** Foundation level: about 0.7 m below the lowest open terrain along the walls. */
const foot=-1.48484;
const P=([x,z],y)=>[x,y,z];
function plane(out,F,s,a,b,lo,hi,d,c){
  if(b-a<=.008||hi-lo<=.008)return;
  quad4(out,s,F.P(a,lo,d),F.P(b,lo,d),F.P(b,hi,d),F.P(a,hi,d),c);
}
function position(F,a,b){
  const [x,,z]=F.P((a+b)*.5,0,0);
  const publicFace=z>8.9&&x<-9.15&&(F.normal[1]>.6||F.normal[0]<-.75);
  const heritageFace=x< -29.1&&z< -3.45;
  return {x,z,publicFace,heritageFace};
}
function lower(out,tier){
  for(const {i,segments,portals} of walls){
    const F=wallFace(outer[i],outer[(i+1)%outer.length]);
    const marks=new Set(segments.filter((s,j)=>tier>0||j===0||j===segments.length-1||j%3===0
      ||portals.some(p=>Math.abs(Math.abs(p.u-s.u)-1.04)<.001)).map(s=>s.u));
    const A=outer[i],B=outer[(i+1)%outer.length];
    for(const [axis,cut] of [[0,-9.2],[1,8.94],[1,-3.6]]){
      const t=(cut-A[axis])/(B[axis]-A[axis]);
      if(t>.008&&t<.992)marks.add(t*F.length);
    }
    const sampled=u=>{
      const next=segments.findIndex(p=>p.u>=u);
      if(next<1)return segments[next===0?0:segments.length-1].grade;
      const a=segments[next-1],b=segments[next];
      return a.grade+(b.grade-a.grade)*(u-a.u)/(b.u-a.u);
    };
    const positions=[...marks].sort((a,b)=>a-b);
    for(let j=0;j<positions.length-1;j++){
      const a=positions[j],b=positions[j+1];
      if(b-a<=.008)continue;
      const m=(a+b)*.5,lo=sampled(a),hi=sampled(b);
      const {publicFace,heritageFace}=position(F,a,b);
      const mouth=portals.find(p=>Math.abs(m-p.u)<1.039);
      const s=publicFace?'window':heritageFace?'painted':'dark';
      const c=publicFace?glass[(i+j)%glass.length]:heritageFace?plaster:i%2?dark:charcoal;
      if(mouth) {
        plane(out,F,'dark',a,b,mouth.head,height.base,0,charcoal);
        continue;
      }
      const d=publicFace?-.19:0;
      quad4(out,'concrete',F.P(a,foot,d),F.P(b,foot,d),F.P(b,hi+.11,d),F.P(a,lo+.11,d),stone);
      quad4(out,s,F.P(a,lo+.11,d),F.P(b,hi+.11,d),F.P(b,height.base,d),F.P(a,height.base,d),c);
      if(publicFace){
        quad4(out,'dark',F.P(b,height.base,0),F.P(a,height.base,0),
          F.P(a,height.base,d),F.P(b,height.base,d),charcoal);
        if(j===0||!position(F,positions[j-1],a).publicFace)
          quad4(out,'trim',F.P(a,foot,0),F.P(a,foot,d),F.P(a,height.base,d),F.P(a,height.base,0),frames);
        if(j===positions.length-2||!position(F,b,positions[j+2]).publicFace)
          quad4(out,'trim',F.P(b,foot,d),F.P(b,foot,0),F.P(b,height.base,0),F.P(b,height.base,d),frames);
      }
      if(publicFace){
        // The post on the corner of the two glass walls has its outer sides too.
        const joins=(k,end)=>{
          const G=wallFace(outer[k],outer[(k+1)%outer.length]);
          return position(G,end?G.length-1:0,end?G.length:1).publicFace;
        };
        if(a<.001&&joins((i+outer.length-1)%outer.length,true))plane(out,F,'trim',a,a-d,foot,height.base,0,frames);
        if(b>F.length-.001&&joins((i+1)%outer.length,false))plane(out,F,'trim',b+d,b,foot,height.base,0,frames);
      }
      if(publicFace&&tier>0){
        const divisions=Math.max(1,Math.ceil((b-a)/(tier===1?2.8:1.5)));
        for(let k=0;k<divisions;k++){
          const u=a+k*(b-a)/divisions;
          plane(out,F,'trim',u-.032,u+.032,lo+.13,height.base,d+.015,frames);
        }
        plane(out,F,'trim',a,b,3.39,3.46,d+.025,frames);
        plane(out,F,'trim',a,b,5.84,5.92,d+.024,frames);
      }
      if(heritageFace&&tier>0&&b-a>1.48){
        const w=Math.min(.66,(b-a)*.26);
        plane(out,F,'window',m-w,m+w,3.95,6.13,.019,glass[1]);
        plane(out,F,'painted',m-w-.14,m+w+.14,3.79,3.93,.032,pale);
        if(tier>=2)plane(out,F,'trim',m-.035,m+.035,3.95,6.13,.043,frames);
      }
      if(!publicFace&&!heritageFace&&tier>=2&&b-a>2.6&&i%2===1){
        plane(out,F,'window',m-.92,m+.92,4.86,6.38,.022,glass[0]);
        plane(out,F,'trim',m-.04,m+.04,4.86,6.38,.034,frames);
      }
    }
    for(const p of portals){
      const u=p.u-1.04,v=p.u+1.04,depth=-.73,start=foot;
      quad4(out,'concrete',F.P(u,start,0),F.P(u,start,depth),F.P(u,p.head,depth),F.P(u,p.head,0),stone);
      quad4(out,'concrete',F.P(v,start,depth),F.P(v,start,0),F.P(v,p.head,0),F.P(v,p.head,depth),stone);
      quad4(out,'concrete',F.P(v,p.head,0),F.P(u,p.head,0),F.P(u,p.head,depth),F.P(v,p.head,depth),brown);
      plane(out,F,'trim',u,v,p.head,p.head+.13,.014,frames);
      // The passage behind is not drawn: it ends in the dark at the back of the reveal.
      plane(out,F,'dark',u,v,foot,p.head,depth,charcoal);
    }
  }
}
function panels(out,points,s,lo,hi,tint) {
  for(const [i,a] of points.entries()){
    const F=wallFace(a,points[(i+1)%points.length]);
    plane(out,F,s,0,F.length,lo,hi,0,tint);
  }
}
function mainVolumes(out,tier){
  panels(out,stage,'dark',height.base,height.stage,charcoal);
  panels(out,foyer,'dark',height.base,height.foyer,dark);
  panels(out,heritage,'painted',height.base,8.65,plaster);
  for(const [i,a] of stage.entries()){
    const F=wallFace(a,stage[(i+1)%stage.length]);
    if(tier<1||F.length<2.3)continue;
    plane(out,F,'trim',0,F.length,height.stage-.27,height.stage-.065,.024,frames);
    const N=Math.max(1,Math.ceil(F.length/(tier===1?4.5:2.98)));
    for(let j=1;j<N;j++){
      const u=F.length*j/N;
      plane(out,F,'trim',u-.032,u+.032,8.2,13.72,.013,roofDark);
    }
    if(tier>=2&&F.normal[1]>.75){
      for(let j=0;j<N;j+=2) {
        const u=F.length*(j+.5)/N;
        plane(out,F,'window',u-.78,u+.78,10.21,11.48,.015,glass[1]);
      }
    }
  }
  for(const [i,a] of fly.entries()){
    const F=wallFace(a,fly[(i+1)%fly.length]);
    const N=Math.max(1,Math.round(F.length/[4.3,2.82,1.62,.94][tier]));
    for(let j=0;j<N;j++){
      const x=F.length*j/N,X=F.length*(j+1)/N;
      plane(out,F,'painted',x,X,height.stage,height.fly,0,sheet[(i+j)%sheet.length]);
      if(tier>=2&&j>0)plane(out,F,'trim',x-.019,x+.019,height.stage+.13,height.fly-.17,.006,soft);
    }
    if(tier>0)plane(out,F,'painted',0,F.length,height.fly-.315,height.fly,.009,pale);
  }
}
function entrance(out,tier){
  for(const [i,a] of foyer.entries()){
    const b=foyer[(i+1)%foyer.length],F=wallFace(a,b);
    if(F.normal[1]<.65&&F.normal[0]>-.7)continue;
    const N=Math.ceil(F.length/[1.92,1.1,.71,.49][tier]);
    const gap=F.length/N;
    for(let j=0;j<N;j++){
      const x=(j+.5)*gap,w=Math.min(.18,gap*.28);
      const low=3.42+(j%4)*.036;
      const high=10.15-(i===0?.87*j/N:.24*j/N);
      if(tier===0)plane(out,F,'fin',x-w,x+w,low,high,.03,metal[j%metal.length]);
      else fbox(out,'fin',F,x-w*.5,x+w*.5,low,high,-.078,.042,metal[j%metal.length]);
    }
    plane(out,F,'trim',0,F.length,3.32,3.46,.024,brown);
    plane(out,F,'fin',0,F.length,9.15,9.26,.018,metal[1]);
  }
  const F=wallFace(outer[0],outer[1]);
  const u=entry.center[0]-outer[0][0],g=entry.grade;
  paneDoors(out,F,u,g,tier);
}
function paneDoors(out,F,u,g,tier){
  plane(out,F,'window',u-1.92,u+1.92,g+.115,3.04,-.159,glass[0]);
  plane(out,F,'trim',u-1.95,u-1.88,g+.08,3.11,-.14,frames);
  plane(out,F,'trim',u+1.88,u+1.95,g+.08,3.11,-.14,frames);
  plane(out,F,'trim',u-1.96,u+1.96,3.018,3.113,-.139,brown);
  plane(out,F,'trim',u-.042,u+.042,g+.12,3.035,-.132,frames);
  if(tier>1){
    plane(out,F,'trim',u-.46,u-.18,g+1.19,g+1.245,-.089,metal[2]);
    plane(out,F,'trim',u+.18,u+.46,g+1.19,g+1.245,-.089,metal[2]);
  }
  quad4(out,'concrete',F.P(u-1.95,g-.045,.02),F.P(u+1.95,g+.022,.02),
    F.P(u+1.95,g+.128,-.19),F.P(u-1.95,g+.117,-.19),stone);
}
function tops(out,tier){
  const levels={outer:height.base,stage:height.stage,fly:height.fly,foyer:height.foyer,heritage:8.65};
  for(const [name,triangles] of Object.entries(roofs[tier])){
    const color=name==='fly'?soft:name==='heritage'?stone:roofDark;
    for(const t of triangles)tri(out,'roof',...t.map(p=>P(p,levels[name])),color);
  }
}
function build(out,tier){
  lower(out,tier);
  mainVolumes(out,tier);
  entrance(out,tier);
  tops(out,tier);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
