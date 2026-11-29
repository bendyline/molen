import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {extrude,fbox,rgb,wallFace}
  from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with {type:'json'};

export const surfaces={
  masonry:{slot:'wall',graph:'stone_drywall',roughness:.98},
  slab:{slot:'foundation',graph:'stone_sandstone_raw',roughness:.98},
  block:{slot:'wall',graph:'stone_ashlar',roughness:.96},
  edging:{slot:'trim',graph:'stone_limestone_raw',roughness:.96},
};
const stone=['b6a183','bda989','c0af91','b4a486','ad987b','c6b394'].map(rgb);
const F=wallFace(...site.frame),Y=y=>site.grade+y;
const XZ=([x,,z])=>[x,z];
const p=([x,z])=>XZ(F.P(x,0,z));
const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]].map(p);

function brokenWall(out,[a,b,width,base,crest,missing],detail,i){
  const S=wallFace(p(a),p(b));
  const count=Math.max(1,Math.ceil(S.length/(detail===0?4.8:2.35)));
  for(let j=0;j<count;j++){
    const t=(j+.5)/count;
    if(missing&&t>=missing[0]&&t<=missing[1])continue;
    const start=S.length*j/count,end=S.length*(j+1)/count;
    const low=Math.min(Y(base),site.foundation),breaks=((i*73+j*41)%13)*.052;
    const h=Y(crest-breaks), k=(i+3*j)%stone.length;
    fbox(out,'masonry',S,start,end,low,h,-width*.47,width*.50,stone[k]);
    if(detail>=1){
      const inset=.11+j%3*.076;
      if(h-low>.65)fbox(out,'block',S,start+inset,end-.09,h-.28,h+.081,-width*.40,width*.42,stone[(k+2)%6]);
    }
    if(detail>=2&&((i+j)%3===1))
      fbox(out,'block',S,start-.04,start+.46,low,low+.24,-width*.55,width*.55,stone[(k+1)%6]);
  }
}

const walls=[
  [[3.2,24.10],[3.2,35.08],1.01,-.66,.77],
  [[3.17,24.08],[14.72,23.87],1.13,-.61,1.09,[.45,.63]],
  [[14.91,24.09],[14.91,35.21],.93,-.66,1.30,[.69,.88]],
  [[14.90,25.31],[27.16,25.29],.89,-.83,.89],
  [[27.22,25.35],[27.22,35.26],.95,-.82,1.42,[.36,.56]],
  [[27.15,25.30],[35.13,25.45],.87,-.40,.75],
  [[35.10,25.4],[35.06,36.19],1.15,-.40,1.67,[.44,.71]],
  [[3.30,35.2],[35.34,35.2],.84,-.69,1.28,[.44,.59]],
  [[4.97,35.21],[4.90,47.12],1.03,-.19,1.37,[.57,.82]],
  [[16.37,35.21],[16.28,46.4],.71,-.17,.95,[.49,.77]],
  [[5.30,46.38],[16.30,46.38],.88,-.17,1.24],
  [[16.39,49.90],[26.47,49.80],.88,.08,1.86,[.35,.49]],
  [[26.52,36.33],[26.49,49.91],1.05,.06,1.52],
  [[4.62,50.0],[4.61,60.79],.84,.56,1.89,[.42,.64]],
  [[4.63,60.77],[12.66,60.82],1.08,.54,2.52],
  [[12.66,50.0],[12.65,60.77],.96,.52,2.07,[.49,.69]],
  [[4.65,50.00],[12.66,49.99],.80,.53,1.47,[.28,.55]],
  [[1.09,13.43],[9.5,13.16],1.33,-.25,1.28],
  [[10.11,12.92],[15.9,15.03],1.13,-.29,1.23],
  [[20.22,13.86],[21.7,19.98],.89,-.34,1.15],
];
function basinSteps(out){
  const u=15.43,d=30.89;
  for(let i=0;i<5;i++)
    fbox(out,'edging',F,u,u+2.21+i*.28,Y(-.83),Y(-.60+i*.20),d,d+2.44,stone[(i+2)%6]);
}
function draw(out,detail){
  const mesh=withFootprintCaps(out);
  for(const [i,{u,d,floor}] of site.areas.entries())
    extrude(mesh,'slab',rect(...u,...d),Y(floor-.31),Y(floor),stone[(i+2)%6]);
  for(const [i,w] of walls.entries())brokenWall(out,w,detail,i);
  basinSteps(out);
  if(detail>=1){
    for(const [i,[u,d,y,h]] of [[11.9,22.65,-.30,.50],[6.25,34.72,-.39,.61],[19.93,39.65,.21,.45],
      [33.21,33.31,-.18,.35],[22.69,44.82,.23,.49],[9.51,56.31,.8,.39],[10.85,57.42,.81,.55]].entries()){
      fbox(out,'masonry',F,u,u+1.2+(i%3)*.25,Y(y),Y(y+h),d,d+.64,stone[(i+2)%6]);
    }
  }
  if(detail>=2){
    for(const [j,{u,d,floor}] of site.areas.entries()){
      const m=Math.floor((u[1]-u[0]-1.3)/2),n=Math.floor((d[1]-d[0]-1.3)/2.1);
      for(let a=0;a<m;a++)for(let b=0;b<n;b++){
        if((a*11+b*7+j*3)%8===0)continue;
        const x=u[0]+.56+2*a,z=d[0]+.53+2.1*b;
        fbox(out,'slab',F,x,x+1.965,Y(floor-.021),Y(floor+.019),z,z+2.058,stone[(a+3*b+j)%6]);
      }
    }
  }
}
export const buildSkyline=out=>draw(out,0);
export const buildDistrict=out=>draw(out,1);
export const buildStreet=out=>draw(out,2);
export const buildCloseup=out=>draw(out,3);
export const buildMaster=buildCloseup;
