import {
  extrude, fbox, opening, outwardRing, quad4, ribbon, rgb, wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { mappedPlan } from './site-geometry.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: .88 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: .85 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: .80 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: .64 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: .77 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: .20, roughness: .28 },
};

const granite = rgb('7d7770');
const clay = rgb('985648');
const red = rgb('9d594b');
const warm = rgb('af6854');
const stone = rgb('d2ba9a');
const wood = rgb('5f493b');
const trim = rgb('434a4a');
const zinc = rgb('4e5555');
const roofPanes = ['43575e','495e65','4d5d62','576770','4c6169','445c64'].map(rgb);
const shopPanes = ['56696a','6a7470','52616a','738074'].map(rgb);
const foundationDepth = -2.8;
const arcadeFloor = .17;
const upperWall = 4.29;
const mansardBase = 7.54;
const mansardRidge = 14.74;

const front = wallFace(mappedPlan[0],mappedPlan[7]);
const river = wallFace(mappedPlan[1],mappedPlan[0]);
const streetArches = [[3.05,1.74],[8.91,1.84]];
const riverArches = [[3.27,1.72],[9.09,1.86],[14.89,1.91],[20.65,1.88],[26.63,1.94]];
const outward = [0,7,6,5,4,3,2,1];

const baseGlazing = [
  [-7.46,2.10],[-7.40,-28.34],[3.95,-28.20],[4.06,-14.56],
  [-3.05,-14.66],[-3.07,-5.30],[4.38,-5.52],[4.39,2.08],
];
const upperGlazing = [
  [-5.63,.36],[-5.57,-26.46],[2.17,-26.34],[2.22,-16.27],
  [-4.57,-16.45],[-4.60,-3.78],[2.61,-3.91],[2.62,.34],
];

const frontGrade = u=>.400-.012*u;
const riverGradeControls = [
  [0,2.42],[2.27,2.38],[9.40,2.15],[16.69,1.77],[22.16,1.21],[27.51,.68],[31.051,.40],
];
function riverGrade(u) {
  const index=riverGradeControls.findIndex(([distance])=>distance>=u);
  if(index<=0)return riverGradeControls[index===0?0:riverGradeControls.length-1][1];
  const [left,y0]=riverGradeControls[index-1];
  const [right,y1]=riverGradeControls[index];
  return y0+(y1-y0)*(u-left)/(right-left);
}

function sill(out,F,left,right,grade) {
  const y0=grade(left),y1=grade(right);
  quad4(out,'base',F.P(left,arcadeFloor,.009),F.P(right,arcadeFloor,.009),
    F.P(right,y1,.009),F.P(left,y0,.009),granite);
  quad4(out,'base',F.P(left,y0,.009),F.P(right,y1,.009),
    F.P(right,y1,-.64),F.P(left,y0,-.64),granite);
}

function arcades(out,F,bays,grade,detail) {
  let rightEdge = 0;
  const profileCount = detail===2 ? 12 : 8;
  for (let index=0; index<bays.length; index++) {
    const [u,r] = bays[index];
    const left = u-r;
    const right = u+r;
    fbox(out,'brick',F,rightEdge,left,arcadeFloor,upperWall,-.67,.004,red);
    const pierGrade=grade((rightEdge+left)*.5);
    fbox(out,'base',F,rightEdge,left,pierGrade-.19,pierGrade+.115,-.24,.08,granite);
    fbox(out,'stone',F,rightEdge+.16,left-.12,2.33,2.47,.002,.105,stone);
    sill(out,F,left,right,grade);
    const floor=grade(u);
    const spring=Math.min(3.57,Math.max(2.48,floor+1.37));
    const rise=Math.min(r*.76,upperWall-spring-.17);
    let lastU=left;
    let lastY=spring;
    for(let i=1;i<=profileCount;i++){
      const a=Math.PI*(1-i/profileCount);
      const nextU=u+r*Math.cos(a);
      const nextY=spring+rise*Math.sin(a);
      quad4(out,'brick',F.P(lastU,lastY,.003),F.P(nextU,nextY,.003),
        F.P(nextU,upperWall,.003),F.P(lastU,upperWall,.003),red);
      quad4(out,'brick',F.P(lastU,lastY,-.61),F.P(nextU,nextY,-.61),
        F.P(nextU,nextY,.006),F.P(lastU,lastY,.006),clay);
      const edge=.138;
      const oldTheta=Math.PI*(1-(i-1)/profileCount);
      const rim=theta=>F.P(u+(r+edge)*Math.cos(theta),spring+(rise+edge)*Math.sin(theta),.025);
      quad4(out,'stone',F.P(lastU,lastY,.026),F.P(nextU,nextY,.026),rim(a),rim(oldTheta),
        i%3===0 ? stone : warm);
      lastU=nextU;
      lastY=nextY;
    }
    const doorBase=Math.min(grade(left),grade(right))+.025;
    opening(out,F,u,doorBase,right-left+.23,spring+rise-doorBase+.04,{
      glass:shopPanes[index%shopPanes.length],frame:wood,frameSlot:'metal',d:-.645,
      frameWidth:detail===2?.115:0,frameDepth:.08,mullions:detail===2?2:1,transoms:detail===2?1:0,sill:false,
    });
    for(const x of [left,right]){
      fbox(out,'stone',F,x-.095,x+.093,grade(x)+.126,spring,.047,.092,stone);
    }
    rightEdge=right;
  }
  fbox(out,'brick',F,rightEdge,F.length,arcadeFloor,upperWall,-.67,.004,red);
  const pierGrade=grade((rightEdge+F.length)*.5);
  fbox(out,'base',F,rightEdge,F.length,pierGrade-.19,pierGrade+.12,-.24,.08,granite);
}

function highBrick(out,F,count,detail) {
  if(detail===0)return;
  for(let i=0;i<count;i++){
    const u=(i+.52)*F.length/count;
    const w=Math.min(F.length/count-.45,1.38);
    opening(out,F,u,4.95,w,1.87,{
      glass:shopPanes[(i+1)%shopPanes.length],frame:stone,frameSlot:'stone',
      frameWidth:detail===2?.10:0, d:.025,mullions:detail===2?1:0,
    });
    if(detail===2){
      fbox(out,'stone',F,u-w*.62,u+w*.62,6.86,6.96,.011,.091,stone);
      fbox(out,'stone',F,u-w*.61,u+w*.61,4.86,4.96,-.034,.123,stone);
    }
  }
}

function historicShell(out,detail) {
  extrude(out,'base',mappedPlan,foundationDepth,arcadeFloor,granite,{bottom:true});
  extrude(out,'brick',mappedPlan,upperWall,7.36,clay);
  for(const [lower,upper,d] of [[4.25,4.51,.10],[7.07,7.28,.14],[7.30,7.51,.092]]){
    ribbon(out,'stone',mappedPlan,lower,upper,stone,{offset:d,inset:.034,minLength:.5});
  }
  if(detail===0){
    extrude(out,'brick',mappedPlan,arcadeFloor,upperWall,red);
    return;
  }
  arcades(out,front,streetArches,frontGrade,detail);
  arcades(out,river,riverArches,riverGrade,detail);
  highBrick(out,front,4,detail);
  highBrick(out,river,9,detail);
  for(let i=1;i<7;i++){
    const F=wallFace(mappedPlan[i+1],mappedPlan[i]);
    fbox(out,'brick',F,0,F.length,arcadeFloor,upperWall,-.14,.003,clay);
    fbox(out,'base',F,0,F.length,arcadeFloor,.59,-.14,.045,granite);
    const count=Math.max(1,Math.floor(F.length/3.4));
    for(let j=0;j<count;j++){
      const u=(j+.5)*F.length/count;
      opening(out,F,u,1.04,Math.min(1.28,F.length-.32),1.96,{
        glass:shopPanes[j%shopPanes.length],frame:wood,frameSlot:'metal',d:.035,
        frameWidth:detail===2?.11:0,mullions:detail===2?1:0,
      });
    }
  }
  fbox(out,'metal',front,4.39,8.01,4.61,4.84,.104,.165,wood);
}

function glassRoof(out,detail) {
  const point=(i,j,u,v,offset=0)=>{
    const a=baseGlazing[i],b=baseGlazing[j],c=upperGlazing[i],d=upperGlazing[j];
    const x=a[0]+(b[0]-a[0])*u;
    const z=a[1]+(b[1]-a[1])*u;
    const F=wallFace(a,b);
    return [x+(c[0]+(d[0]-c[0])*u-x)*v+F.normal[0]*offset,mansardBase+(mansardRidge-mansardBase)*v,
      z+(c[1]+(d[1]-c[1])*u-z)*v+F.normal[1]*offset];
  };
  for(let edge=0;edge<outward.length;edge++){
    const i=outward[edge],j=outward[(edge+1)%outward.length];
    const P=(u,v,d)=>point(i,j,u,v,d);
    const count=detail===2?Math.max(2,Math.round(wallFace(baseGlazing[i],baseGlazing[j]).length/2.47)):
      detail===1?Math.max(2,Math.round(wallFace(baseGlazing[i],baseGlazing[j]).length/4.35)):1;
    const rows=detail===2?4:detail===1?3:1;
    const line=(u0,v0,u1,v1,width)=>{
      const du=u1-u0,dv=v1-v0;
      const norm=Math.hypot(du*count,dv*rows);
      const x=-dv*rows*width/norm/count,y=du*count*width/norm/rows;
      quad4(out,'metal',P(u0+x,v0+y,.047),P(u0-x,v0-y,.047),P(u1-x,v1-y,.047),P(u1+x,v1+y,.047),trim);
    };
    for(let column=0;column<count;column++)for(let row=0;row<rows;row++){
      const u=column/count,v=row/rows,un=(column+1)/count,vn=(row+1)/rows;
      const shade=(column*3+row+edge*2)%roofPanes.length;
      quad4(out,'glass',P(u,v,0),P(un,v,0),P(un,vn,0),P(u,vn,0),roofPanes[shade]);
      if(detail>0){
        line(u,v,un,vn,.015);
        line(un,v,u,vn,.015);
        if(row===0)line(u,.006,un,.006,.025);
        if(row===rows-1)line(u,.994,un,.994,.029);
        if(detail===2)line(u,v,u,vn,.012);
      }
    }
  }
  extrude(out,'roof',upperGlazing,mansardRidge,mansardRidge+.15,zinc);
  ribbon(out,'metal',baseGlazing,mansardBase-.11,mansardBase+.06,trim,{offset:.04,inset:.025});
  ribbon(out,'metal',upperGlazing,mansardRidge+.082,mansardRidge+.225,trim,{offset:.043,inset:.022});
  const service=[[-5.02,-14.44],[-5.00,-11.50],[-4.78,-11.5],[-4.80,-14.44]];
  extrude(out,'roof',service,mansardRidge+.12,15.30,zinc);
}

function build(sink,detail) {
  const out=withFootprintCaps(sink);
  historicShell(out,detail);
  glassRoof(out,detail);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildMaster=out=>build(out,2);
