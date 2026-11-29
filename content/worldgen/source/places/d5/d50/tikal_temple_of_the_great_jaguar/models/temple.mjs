import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {extrude,facade,fbox,outwardRing,quad4,rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../native-map.json' with {type:'json'};

export const surfaces={
  masonry:{slot:'wall',graph:'stone_limestone_weathered',roughness:.97},
  ashlar:{slot:'trim',graph:'stone_ashlar',roughness:.96},
  tread:{slot:'foundation',graph:'stone_limestone_weathered',roughness:.97},
  interior:{slot:'window',localRef:'palette:#ffffff',roughness:1},
};

const {across,front}=plan.axis;
const blend=(a,b,t)=>a+(b-a)*t;
const aligned=(u,v)=>[u*across[0]+v*front[0],u*across[1]+v*front[1]];
const pt=(u,h,v)=>{const [x,z]=aligned(u,v);return [x,h,z];};
const pale=rgb('b9b1a0'), stone=rgb('9e9788'), tread=rgb('9e9686');
const dark=rgb('7e776c'), sill=rgb('b1aa97'), shade=rgb('332e26');
const color=(a,b,t)=>a.map((v,i)=>blend(v,b[i],t));
const chamberFace=facade(aligned(0,4.70),across);
const crownFace=facade(aligned(0,3.64),across);
const stairFoot=1.08,stairTop=29.65,stairToe=18.98,stairHead=5.52;
const stairFaceAt=y=>blend(stairToe,stairHead,(y-stairFoot)/(stairTop-stairFoot));
const salt=(x,y,z)=>((x*181+y*239+z*17+x*y*9+z*y*13)%239)/239;

function rectangle(half,back,lip,center=0){
  return outwardRing([
    aligned(center-half,back),aligned(center+half,back),
    aligned(center+half,lip),aligned(center-half,lip),
  ]);
}

function batteredCourse(out,lower,upper,y0,y1,tone,slot='masonry'){
  for(let i=0;i<lower.length;i++){
    const j=(i+1)%lower.length;
    const a=lower[i],b=lower[j],c=upper[j],d=upper[i];
    quad4(out,slot,[a[0],y0,a[1]],[b[0],y0,b[1]],[c[0],y1,c[1]],[d[0],y1,d[1]],tone);
  }
}

function exposedStoneCourses(out,lower,upper,y0,y1,tone,seed,scale,lod,skipSide=-1){
  const step=lod===2?.81:.39;
  const rows=Math.max(1,Math.round((y1-y0)/step));
  for(let side=0;side<lower.length;side++){
    if(side===skipSide)continue;
    const j=(side+1)%lower.length;
    const [a,b,c,d]=[lower[side],lower[j],upper[j],upper[side]];
    const span=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const exterior=[(a[1]-b[1])/span,(b[0]-a[0])/span];
    const P=(u,v,outset)=>[
      blend(blend(a[0],b[0],u),blend(d[0],c[0],u),v)+exterior[0]*outset,
      blend(y0,y1,v),
      blend(blend(a[1],b[1],u),blend(d[1],c[1],u),v)+exterior[1]*outset,
    ];
    for(let r=0;r<rows;r++){
      const cells=Math.max(3,Math.round(span/scale));
      const cornerOffset=r%2*.43;
      for(let k=0;k<=cells;k++){
        const key=seed*4+side,rnd=salt(k,r,key);
        const isEdge=k<cells*.14 || k>cells*.86;
        if((lod===2 && !isEdge && rnd<.78) || (lod===3 && !isEdge && rnd<.31))continue;
        const jitter=j=>.21*(salt(j+2,r,key+7)-.5);
        const u0=Math.max(0,(k-1+cornerOffset+jitter(k)+.018)/cells);
        const u1=Math.min(1,(k+cornerOffset+jitter(k+1)-.018)/cells);
        if(u1-u0<.002)continue;
        const v0=(r+.095+rnd*.08)/rows,v1=(r+.94)/rows;
        const rise=.019+(isEdge?.078:.044)*rnd;
        const patch=color(tone,rnd<.49?dark:pale,.03+Math.abs(rnd-.49)*.41);
        const a0=P(u0,v0,rise),b0=P(u1,v0,rise),b1=P(u1,v1,rise),a1=P(u0,v1,rise);
        quad4(out,'masonry',a0,b0,b1,a1,patch);
        if(lod===3 && rnd>.77){
          quad4(out,'masonry',P(u0,v0,-.006),P(u1,v0,-.006),b0,a0,color(patch,dark,.17));
          quad4(out,'masonry',a1,b1,P(u1,v1,-.006),P(u0,v1,-.006),color(patch,pale,.19));
        }
      }
    }
  }
}

function shoulder(out,y0,y1,base,back,west,thickness,tone){
  const outer=rectangle(base,back,west);
  const inner=rectangle(base-thickness,back+thickness,west-thickness);
  extrude(out,'ashlar',outer,y0,y1,tone,{holes:[inner]});
}

function terraceWalls(out,lod){
  const shell=withFootprintCaps(out);
  extrude(shell,'tread',rectangle(19.9,-20.1,19.05),-1.57,.43,dark);
  const levels=[
    [0.43,4.92,19.84,-20.05,18.74,1.02],
    [4.92,8.93,17.68,-18.58,17.22,.84],
    [8.93,12.68,15.64,-17.0,15.54,.78],
    [12.68,16.30,13.83,-15.48,14.10,.72],
    [16.30,19.53,12.36,-14.00,12.63,.64],
    [19.53,22.48,10.89,-12.40,11.34,.56],
    [22.48,25.08,9.62,-11.13,10.02,.51],
    [25.08,27.34,8.47,-9.84,8.87,.47],
    [27.34,29.65,7.34,-8.54,7.55,.42],
  ];
  for(const [i,[y0,y1,half,back,west,batter]] of levels.entries()){
    const tone=color(stone,pale,i%3/6);
    const lowWest=Math.min(west,stairFaceAt(y0)-.60);
    const topWest=Math.min(west-batter,stairFaceAt(y1)-1.31);
    const topHalf=half-batter,topBack=back+batter;
    const skirt=rectangle(half,back,lowWest), topRing=rectangle(topHalf,topBack,topWest);
    batteredCourse(out,skirt,topRing,y0-.012,y1-.11,tone);
    if(lod>=1){
      shoulder(shell,y1-.18,y1,topHalf+.11,topBack-.11,topWest+.11,.27,sill);
      if(lod>=2){
        exposedStoneCourses(out,skirt,topRing,y0,y1-.11,tone,i,1.15,lod);
        const bandCount=lod===2?2:4;
        for(let k=0;k<bandCount;k++){
          const t=(k+1)/(bandCount+1);
          const y=blend(y0,y1,t);
          for(const side of [-1,1]){
            const x=side*blend(half,topHalf,t)+side*.022;
            const z0=blend(back,topBack,t)+.34;
            const z1=blend(lowWest,topWest,t)-.49;
            quad4(out,'masonry',pt(x,y,side===1?z1:z0),pt(x,y,side===1?z0:z1),
              pt(x-side*.033,y+.08,side===1?z0:z1),pt(x-side*.033,y+.08,side===1?z1:z0),
              color(tone,dark,k%2?.38:.25));
          }
        }
      }
    }
    // The walkable portion of the stone landing remains exposed where it projects.
    extrude(shell,'tread',topRing,y1-.095,y1,color(tone,sill,.28));
  }
}

function stairs(out,lod){
  const shell=withFootprintCaps(out);
  const mainSteps=[13,31,82,82][lod];
  const yTop=stairTop,yFoot=stairFoot,top=stairHead,toe=stairToe;
  const frontWall=facade(aligned(0,0),across);
  // The low apron extends past the tall flight, right up to the Great Plaza.
  const lowerSteps=[2,4,5,5][lod];
  for(let i=0;i<lowerSteps;i++){
    const f=(i+1)/lowerSteps;
    const y=yFoot*f;
    fbox(out,'tread',frontWall,-3.78,3.78,y-yFoot/lowerSteps,y,18.97,blend(20.11,19.19,i/lowerSteps),
      color(tread,sill,i%2?.22:.11));
  }
  for(let i=0;i<mainSteps;i++){
    const t=i/mainSteps,n=(i+1)/mainSteps;
    const h=blend(yFoot,yTop,n), v0=blend(toe,top,t), v1=blend(toe,top,n);
    const half=blend(3.57,2.94,t);
    const y0=blend(yFoot,yTop,t);
    const tone=color(tread,pale,(i%7)*.038);
    fbox(out,'tread',frontWall,-half,half,y0-.012,h,v1-1.53,v0,tone);
    if(lod>=2 && i%3!==1){
      const x=blend(-half+.63,half-.63,(i%13)/12);
      const depth=Math.min(.064,(v0-v1)*.39);
      quad4(out,'masonry',pt(x-.018,h+.003,v0-.012),pt(x-.018,h+.003,v1+depth),
        pt(x+.025,h+.003,v1+depth),pt(x+.025,h+.003,v0-.012),dark);
    }
  }
  for(const s of [-1,1]){
    const rail=(u0,u1,v0,v1)=>rectangle((u1-u0)/2,Math.min(v0,v1),Math.max(v0,v1),(u0+u1)*s/2);
    for(let i=0;i<9;i++){
      const a=i/9,b=(i+1)/9;
      const y0=blend(yFoot,yTop,a),y1=blend(yFoot,yTop,b);
      const v0=blend(toe,top,a),v1=blend(toe,top,b);
      const half0=blend(3.55,2.91,a),half1=blend(3.55,2.91,b);
      const cap0=half0+blend(1.54,.68,a),cap1=half1+blend(1.54,.68,b);
      const lower=rail(half0,cap0,v0+.11,v0-1.95);
      const upper=rail(half1,cap1,v1+.11,v1-1.88);
      batteredCourse(out,lower,upper,y0+.17,y1+.22,color(dark,stone,.43));
      const cap=[pt(half0*s,y0+.18,v0+.13),pt(cap0*s,y0+.18,v0+.13),
        pt(cap1*s,y1+.23,v1+.13),pt(half1*s,y1+.23,v1+.13)];
      quad4(out,'ashlar',...(s<0?cap.reverse():cap),sill);
    }
  }
  extrude(shell,'ashlar',rectangle(5.78,4.4,5.76),29.25,29.65,tread);
}

function sanctuary(out,lod){
  const shell=withFootprintCaps(out);
  const width=5.80, y0=29.65, y1=36.95;
  const sideWall=5.12, door=lod===0?1.08:1.22;
  // Three stone walls and an actual open western doorway with inward reveals.
  const wall=outwardRing([[-width,-7.51],[width,-7.51],[width,4.70],[sideWall-.025,4.70],
    [sideWall,-6.80],[-sideWall,-6.80],[-sideWall+.025,4.70],[-width,4.70]].map(q=>aligned(...q)));
  extrude(shell,'masonry',wall,y0,y1,pale);
  fbox(out,'ashlar',chamberFace,-sideWall,-door,y0,y1,-.79,.01,pale);
  fbox(out,'ashlar',chamberFace,door,sideWall,y0,y1,-.79,.01,pale);
  fbox(out,'ashlar',chamberFace,-door,door,34.11,y1,-.79,.01,sill);
  fbox(out,'interior',chamberFace,-5.04,5.04,y0,34.2,-4.05,-4.02,shade);
  if(lod>0){
    fbox(out,'ashlar',chamberFace,-1.51,1.51,34.04,34.43,-.08,.29,sill);
    fbox(out,'tread',chamberFace,-1.42,1.42,y0-.08,y0+.21,-.91,.77,tread);
    fbox(out,'masonry',chamberFace,-5.64,5.64,35.08,35.48,-.045,.25,stone);
  }
  if(lod>=2){
    const dressed=rectangle(width,-7.51,4.70);
    // Solid north, south and east walls. The western panels leave the actual doorway open.
    exposedStoneCourses(out,dressed,dressed,y0,y1,pale,17,.94,lod,0);
    for(const side of [-1,1]){
      const start=side<0?-sideWall:door;
      const end=side<0?-door:sideWall;
      for(let y=y0+.19,row=0;y<35.01;y+=lod===2?.81:.43,row++){
        for(let i=0;i<5;i++){
          const t=salt(i,row,side+4),u0=blend(start,end,(i+.14+t*.11)/5),u1=blend(start,end,(i+.89)/5);
          const h=y+.36+(t-.5)*.09,d=.04+t*.042;
          quad4(out,'ashlar',chamberFace.P(u0,y,d),chamberFace.P(u1,y+.018,d),
            chamberFace.P(u1,h,d),chamberFace.P(u0,h-.019,d),color(pale,stone,.07+t*.29));
        }
      }
    }
  }
  extrude(shell,'ashlar',rectangle(6.05,-7.74,4.93),36.57,36.98,tread);
}

function roofComb(out,lod){
  const shell=withFootprintCaps(out);
  const layers=[
    [36.88,38.92,5.83,-6.08,3.67,5.58,-5.95,3.32],
    [38.92,41.34,5.53,-5.83,3.23,4.93,-5.58,2.92],
    [41.34,43.93,4.88,-5.43,2.88,4.44,-5.17,2.53],
    [43.93,46.02,4.40,-4.96,2.42,4.08,-4.74,2.14],
  ];
  for(const [i,[a,b,w0,z0,v0,w1,z1,v1]] of layers.entries()){
    const lo=rectangle(w0,z0,v0), hi=rectangle(w1,z1,v1);
    batteredCourse(out,lo,hi,a-.018,b,color(stone,dark,.30+i*.04));
    extrude(shell,'masonry',hi,b-.12,b+.015,color(stone,dark,.24));
    if(lod<2)continue;
    exposedStoneCourses(out,lo,hi,a,b,color(stone,dark,.31+i*.03),31+i,.83,lod);
    const columns=[-2.96,-1.28,.10,1.44,2.87];
    for(const [j,x] of columns.entries()){
      const hw=j===2?.36:.21;
      const shift=v0-3.64;
      const end=(j*13+i*7)%10*.053;
      quad4(out,'ashlar',crownFace.P(x-hw,a+.13,shift+.162),crownFace.P(x+hw,a+.18,shift+.14),
        crownFace.P(x+hw*.86,b-.14-end,v1-3.64+.15),crownFace.P(x-hw,b-.23,v1-3.64+.145),
        color(dark,pale,.20+(i+j)%4*.05));
    }
    if(lod===3)for(let j=0;j<11;j++){
      const u=(j-5)*w1*.169;
      const f=.30+((j*7+i*13)%31)*.013;
      const y=blend(a,b,f);
      const v=blend(v0,v1,f)-3.64+.024;
      fbox(out,'masonry',crownFace,u-.13,u+.16,y,y+.105,v-.025,v+.11,color(stone,sill,j%4*.105));
    }
  }
  const crest=[[-4.10,-4.61],[4.06,-4.61],[4.09,1.58],[3.63,2.13],[2.62,2.27],[1.40,2.18],
    [.29,2.44],[-1.22,2.28],[-2.31,2.24],[-3.14,2.01],[-3.95,1.83]].map(q=>aligned(...q));
  extrude(shell,'masonry',crest,45.89,46.22,dark);
}

function build(out,lod){
  terraceWalls(out,lod);
  stairs(out,lod);
  sanctuary(out,lod);
  roofComb(out,lod);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;
