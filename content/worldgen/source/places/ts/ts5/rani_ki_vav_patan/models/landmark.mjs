import { createRequire } from 'node:module';
import { facade, fbox, lathe, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../stepwell-plan.json' with { type: 'json' };

const require=createRequire(new URL('../../../../../../../../packages/worldgen/package.json',import.meta.url));
const earcut=require('earcut').default??require('earcut');
export const surfaces={
  masonry:{slot:'wall',graph:'stone_sandstone_raw',roughness:.92},
  ashlar:{slot:'foundation',graph:'stone_ashlar',roughness:.9},
  relief:{slot:'trim',graph:'stone_limestone_weathered',roughness:.935},
  brick:{slot:'wall',graph:'brick',roughness:.93},
  floor:{slot:'foundation',graph:'stone_sandstone',roughness:.9},
  rail:{slot:'trim',graph:'wood_plain',roughness:.9},
  turf:{slot:'foundation',localRef:'local:patan-grass-terraces',name:'Grass around the upper rim',roughness:.98},
};
const sandstone=[.581,.449,.294], relief=[.626,.544,.394], stone=[.402,.333,.242];
const soot=[.263,.220,.174], brick=[.519,.268,.135], turf=[.240,.306,.137], wood=[.424,.232,.103];
const {frame:{origin,along,across},rim,westGrade}=site;
const turn=Math.PI*2;
const tone=(color,value)=>color.map(c=>c*value);
const fraction=(n)=>((n*61+11*(n%19)+31)%157)/157;
const blend=(a,b,t)=>a+(b-a)*t;
const xz=(u,z)=>origin.map((p,i)=>p+u*along[i]+z*across[i]);
const P=(u,z,y)=>{const [x,v]=xz(u,z);return [x,y,v];};
const F=facade(xz(0,0),along);
const box=(o,m,a,b,c,d,e,f,color,bottom=false)=>fbox(o,m,F,a,b,e,f,c,d,color,{bottom});

function face(o,m,points,color,reverse=false){
  const [a,b,c,d]=points;
  if(d){
    tri(o,m,a,reverse?c:b,reverse?b:c,color);
    tri(o,m,a,reverse?d:c,reverse?c:d,color);
  }else tri(o,m,a,reverse?c:b,reverse?b:c,color);
}

function floor(o,m,ring,color,holes=[]){
  const points=[...ring,...holes.flat()], rings=[];
  let n=ring.length;
  for(const hole of holes){rings.push(n);n+=hole.length;}
  const index=earcut(points.flatMap(([u,z])=>[u,z]),rings);
  for(let i=0;i<index.length;i+=3){
    const [a,b,c]=index.slice(i,i+3).map(k=>points[k]);
    const det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    if(Math.abs(det)>1e-7)face(o,m,[a,b,c].map(v=>P(...v)),color,det>0);
  }
}

const east=site.entrance;
const stages=[
  [east,68.56,0,-3.84,13,2.23,4.7],
  [65.07,57.36,-3.84,-7.74,13,4.92,5.29],
  [54.44,45.24,-7.74,-11.37,12,5.38,5.58],
  [42.11,35.21,-11.37,-15.35,12,5.60,5.60],
  [31.87,24.62,-15.35,-18.91,12,5.60,5.57],
  [21.31,17.04,-18.91,-22.23,11,5.28,4.67],
  [14.87,13.93,-22.23,-23,3,4.65,4.65],
];
const depth=-23, shaftFloor=westGrade-site.documentedShaftDepth;
const railGrade=.93;
const northEdge=[[2.26,-6.39,1.2],[7,-9.51,-2.84],[23,-9.16,-3],[40,-8.77,-3.35],
  [58,-8.72,-3.25],[67.45,-7.03,-2.58],[71.70,-6.02,-2.29],[75.53,-2.19,-.12]];
const southEdge=northEdge.map(([u,z,y])=>[u,-z,y]);
const spannedWidths=[[5.24,20.13,9.11,-23,-3.62],[20.13,40.61,8.82,-19.31,-3.62],
  [40.61,57.56,8.48,-12.1,-3.56],[57.56,67.94,7.23,-8.5,-3.35]];
const platformWidth=(u,r)=>spannedWidths.find(([start,end])=>u>=start&&u<=end)?.[2]??r;

function shaftArc(n,r,y){
  return Array.from({length:n+1},(_,i)=>{
    const a=Math.PI*(.5+i/n);
    return [r*Math.cos(a),r*Math.sin(a),typeof y==='number'?y:y(a)];
  });
}

function verge(o,detail){
  const arc=shaftArc([8,12,18,24][detail],5.055,a=>westGrade+.05+.34*Math.sin(a));
  const collar=[...northEdge,...southEdge.slice().reverse(),[1.47,5.19,westGrade-.09],
    ...arc,[1.49,-5.23,westGrade-.09]];
  floor(o,'turf',rim.map(([u,z,y])=>[u,z,y-.014]),turf,[collar]);
  for(const [side,rows] of [[-1,northEdge],[1,southEdge]]){
    for(let i=0;i+1<rows.length;i++){
      const [a,b,y]=rows[i],[c,d,v]=rows[i+1];
      const lowerAt=u=>stages.find(x=>u>=x[1]&&u<=x[0])?.[3]??-18.91;
      const bottom=u=>Math.min(lowerAt(u)-.24,-4.12);
      face(o,'masonry',[P(a,b,bottom(a)),P(c,d,bottom(c)),P(c,d,v),P(a,b,y)],
        tone(sandstone,.90+.13*fraction(i)),side>0);
      face(o,'ashlar',[P(a,b-side*.62,y),P(c,d-side*.62,v),P(c,d,v),P(a,b,y)],
        tone(stone,1.23),side<0);
      face(o,'masonry',[P(a,b-side*.62,y-.44),P(c,d-side*.62,v-.44),P(c,d-side*.62,v),P(a,b-side*.62,y)],
        sandstone,side>0);
    }
  }
  const capY=westGrade+.13;
  floor(o,'ashlar',[[1.49,-5.23,westGrade-.09],[1.47,5.19,westGrade-.09],
    ...shaftArc([8,12,18,24][detail],5.055,capY)],tone(stone,1.10),
    [shaftArc([8,12,18,24][detail],4.76,capY+.014)]);
}

function excavation(o){
  // The surrounding bank remains solid behind the freestanding lower masonry.
  const base=shaftFloor-.072;
  floor(o,'turf',rim.map(([u,z])=>[u,z,base]),tone(soot,.71));
  for(let i=0;i<rim.length;i++){
    const [u,z,y]=rim[i],[v,w,h]=rim[(i+1)%rim.length];
    face(o,'turf',[P(u,z,base),P(v,w,base),P(v,w,h-.021),P(u,z,y-.021)],
      tone(stone,.69+.11*fraction(i)));
  }
  for(const side of [-1,1]){
    const z=4.70*side, rim=9.11*side;
    const low=Math.min(z,rim),high=Math.max(z,rim);
    box(o,'ashlar',4.90,16.96,low,high,depth-.47,depth-.089,tone(stone,.83));
    box(o,'ashlar',16.96,20.08,low,high,depth-.34,depth-.086,tone(stone,.90));
  }
}

function stairs(o,detail){
  for(const [index,[start,end,high,low,n,a,b]] of stages.entries()){
    const count=detail===0?1:detail===1?Math.ceil(n/3):n;
    for(let i=0;i<count;i++){
      const t=i/count,s=(i+1)/count,x=blend(start,end,t),next=blend(start,end,s);
      const y=blend(high,low,t),down=blend(high,low,s);
      const w=blend(a,b,t),v=blend(a,b,s);
      const color=tone(stone,.96+.22*fraction(index*31+i+3));
      face(o,'floor',[P(x,-w,y),P(next,-v,y),P(next,v,y),P(x,w,y)],color);
      face(o,'masonry',[P(next,-v,down),P(next,-v,y),P(next,v,y),P(next,v,down)],
        tone(sandstone,.86+.13*fraction(i)),true);
      for(const side of [-1,1]){
        const outer=platformWidth(x,w), far=platformWidth(next,v);
        if(outer-w<.001&&far-v<.001)continue;
        const rimY=y+Math.min(.73,-y*.22);
        face(o,'ashlar',[P(x,side*w,rimY),P(next,side*v,rimY),P(next,side*far,rimY),P(x,side*outer,rimY)],
          tone(stone,1.22+.13*fraction(index*17+i)),side<0);
        if(detail<2)continue;
        face(o,'masonry',[P(x,side*w,y),P(next,side*v,y),P(next,side*v,rimY),P(x,side*w,rimY)],
          sandstone,side>0);
        face(o,'masonry',[P(next,side*v,down),P(next,side*far,down),P(next,side*far,rimY),P(next,side*v,rimY)],
          tone(sandstone,.98),side>0);
      }
      if(detail===3&&index>0&&index<6){
        // Small raised stair blocks interrupt the deeper broad stone treads.
        for(const u of [-2.63,0,2.63]){
          const taper=1-Math.min(1,i/(count+2))*.12;
          box(o,'relief',next+.038,next+.28,u-.27*taper,u+.27*taper,y+.005,y+.123,tone(relief,.87+.13*fraction(i)));
        }
      }
    }
    const next=stages[index+1];
    if(next){
      const stepMargin=detail>1?.11:0;
      const outer=platformWidth((next[0]+end)*.5,b);
      box(o,'floor',next[0],end,-outer,outer,low-.29,low,tone(stone,1.12));
      if(detail>0)for(const s of [-1,1]){
        const left=u=>s===-1?-u:u-.44,right=u=>s===-1?-u+.44:u;
        box(o,'ashlar',next[0]-.02,end+.09,left(b),right(b),low,low+.33+stepMargin,relief);
      }
    }
  }
  box(o,'floor',4.43,13.93,-4.7,4.7,depth-.34,depth,tone(soot,1.01));
}

const pavilions=[
  {start:65.54,end:67.75,y:-3.84,storeys:0,half:4.65,rows:2},
  {start:51.07,end:55.37,y:-7.74,storeys:1,half:5.70,rows:2},
  {start:19.43,end:24.42,y:-19.13,storeys:3,half:5.89,rows:3},
  {start:8.55,end:14.14,y:-23,storeys:5,half:4.97,rows:2},
];

function column(o,u,z,y,h,detail){
  const color=tone(sandstone,.929+.151*fraction(Math.round(u*3+z*11)));
  const size=.30;
  if(detail===0){
    box(o,'masonry',u-size,u+size,z-size,z+size,y,y+h,color);
    return;
  }
  const b=(r,a,v,material,color)=>box(o,material,u-r,u+r,z-r,z+r,y+a,y+v,color,true);
  if(detail===1){
    b(.313,0,h-.285,'masonry',color);
    b(.431,h-.285,h,'relief',tone(relief,1.04));
    return;
  }
  b(.406,0,.225,'ashlar',tone(color,.85));
  b(.308,.225,h-.34,'masonry',color);
  b(.425,h-.34,h,'relief',tone(relief,1.04));
  if(detail>1){
    b(.352,.28,.417,'relief',relief);
    b(.365,h-.48,h-.37,'relief',relief);
    if(detail===3){
      b(.394,h-.69,h-.55,'relief',tone(relief,.91));
      for(const s of [-1,1])for(const n of [-1,1]){
        const x=u+s*.365,v=z+n*.355;
        const [px,pz]=xz(x,v);
        lathe(o,'relief',[px,pz],[[y+h-.48,.12,.12],[y+h-.33,.155,.155],[y+h-.18,.096,.096]],4,tone(relief,.88));
      }
      for(const d of [-1,1]){
        const pl=P(u+d*.313,z,y+h*.54);
        const profile=facade([pl[0],pl[2]],across.map(v=>v*d));
        quad4(o,'relief',profile.P(-.202,y+h*.48),profile.P(.202,y+h*.48),profile.P(.132,y+h*.59),profile.P(-.132,y+h*.59),
          tone(relief,.88));
      }
    }
  }
}

function coverage(o,detail){
  for(const {start,end,y,storeys,half,rows} of pavilions){
    if(storeys===0){
      for(const u of [start+.18,end-.18]) for(let j=0;j<(detail===0?3:6);j++){
        const z=blend(-half+.43,half-.43,(j+.5)/(detail===0?3:6));
        box(o,'ashlar',u-.36,u+.36,z-.37,z+.37,y-.08,y+.42,tone(relief,.93));
      }
      continue;
    }
    const h=storeys===5?3.57:storeys===3?3.87:3.56;
    for(let i=0;i<storeys;i++){
      const floor=y+i*h,y1=floor+h;
      const colCount=detail===0?2:detail===1?5:6, rowCount=detail<2?1:detail===2?2:rows;
      for(let r=0;r<rowCount;r++){
        const u=blend(start+.35,end-.35,rowCount===1?.5:r/(rowCount-1));
        for(let j=0;j<colCount;j++){
          const z=blend(-half+.5,half-.5,j/(colCount-1));
          const braced=storeys===5&&i<2;
          if(braced&&r===0&&j>=1&&j<colCount-1){
            box(o,'masonry',u-.41,u+.41,z-.51,z+.51,floor,floor+2.14,tone(sandstone,.88));
          }
          column(o,u,z,floor,h-.39,detail);
        }
      }
      box(o,'floor',start-.2,end+.23,-half-.12,half+.12,y1-.36,y1,tone(stone,1.17),true);
      if(detail>0){
        for(const u of [start-.193,end+.225]){
          box(o,'relief',u-.112,u+.112,-half-.13,half+.13,y1-.51,y1-.295,relief,true);
          if(detail>1){
            box(o,'relief',u-.135,u+.135,-half-.14,half+.14,y1-.088,y1+.06,tone(relief,.92),true);
            if(detail===3)for(let d=-half+.125;d<half-.11;d+=.289){
              face(o,'relief',[P(u+Math.sign(u-(start+end)*.5)*.124,d-.058,y1-.22),
                P(u+Math.sign(u-(start+end)*.5)*.124,d+.058,y1-.22),
                P(u+Math.sign(u-(start+end)*.5)*.165,d,y1-.09)],tone(relief,.82+.18*fraction(Math.round(d*31)+157)),u>end);
            }
          }
        }
      }
      if(i===storeys-1&&detail>0){
        for(let j=0;j<6;j++){
          const z=blend(-half+.50,half-.50,j/5);
          const r=j%3===1?.43:.31,k=j%4===2?.79:j%3===0?.61:.35;
          box(o,'ashlar',end-.69,end-.69+r*2,z-r,z+r,y1,y1+k,tone(relief,.82+.14*fraction(j)));
        }
      }
    }
  }
}

function nicheCaps(o,F,u,y,w,h,style,detail){
  const pale=tone(relief,.86+.175*fraction(style+33));
  const sill=y+.132, top=y+h*.88;
  quad4(o,'ashlar',F.P(u-w*.376,sill,.009),F.P(u+w*.376,sill,.009),F.P(u+w*.382,top,.009),F.P(u-w*.382,top,.009),
    tone(soot,.87));
  if(detail===2){
    for(const [a,b,c,e] of [[u-w*.46,u+w*.46,y,y+.14],[u-w*.46,u+w*.46,top+.026,top+.15],
      [u-w*.46,u-w*.38,sill,top],[u+w*.38,u+w*.46,sill,top]]){
      quad4(o,'relief',F.P(a,c,.061),F.P(b,c,.061),F.P(b,e,.061),F.P(a,e,.061),pale);
    }
    return;
  }
  fbox(o,'relief',F,u-w*.47,u+w*.47,y,y+.154,0,.153,pale);
  fbox(o,'relief',F,u-w*.47,u+w*.47,top+.034,top+.181,0,.158,pale);
  for(const s of [-1,1]){
    const a=u+s*w*.433;
    fbox(o,'relief',F,a-.046,a+.046,sill,top+.04,.011,.142,pale);
    if(detail===3){
      fbox(o,'relief',F,a-.059,a+.059,sill+.095,sill+.176,.013,.177,pale);
      fbox(o,'relief',F,a-.058,a+.058,top-.12,top-.044,.015,.167,pale);
    }
  }
  if(detail===3&&style%5!==0){
    const q=Math.min(w*.23,.29), x=u+(fraction(style+8)-.5)*.085, f=y+h*.20, s=y+h*.555;
    const crown=y+h*.722, chin=s+h*.064;
    const p=(u,y,d=.131)=>F.P(u,y,d);
    const outline=[[x-q*.76,f],[x+q*.77,f+.015],[x+q*.62,s],[x+q*.30,s+.091],[x-q*.31,s+.10],[x-q*.57,s-.022]];
    for(let i=0;i<outline.length;i++){
      face(o,'relief',[p(...outline[i],.112),p(...outline[(i+1)%outline.length],.112),p(x,f+(s-f)*.55,.218)],
        tone(pale,.83+.071*i));
    }
    const head=[p(x-q*.26,chin),p(x+q*.26,chin),p(x+q*.37,chin+h*.065),p(x+q*.20,crown),p(x-q*.20,crown),p(x-q*.36,chin+h*.065)];
    for(let i=0;i<head.length;i++)face(o,'relief',[head[i],head[(i+1)%head.length],p(x,(chin+crown)*.5,.201)],pale);
    for(const s of [-1,1]){
      const a=x+s*q*.48,b=x+s*q*(style%3===0?1.04:.93);
      face(o,'relief',[p(a,y+h*.58,.161),p(b,y+h*.47,.184),p(a,y+h*.374,.194)],tone(pale,1.05),s<0);
    }
  }
}

function corridors(o,detail){
  for(const side of [-1,1])for(const [k,[a,b,w,base,top]] of spannedWidths.entries()){
    const F=facade(xz(side===-1?a:b,side*w),along.map(v=>v*-side));
    const len=b-a, strata=detail===0?1:Math.max(1,Math.round((top-base)/(detail===1?4.24:2.33))), h=(top-base)/strata;
    for(let i=0;i<strata;i++){
      const y=base+i*h,d=-.063, front=i%2===0?.121:.208;
      const c=tone(sandstone,.82+.22*fraction(k+41+i));
      fbox(o,'masonry',F,0,len,y,y+h,d,front,c);
      if(detail===0)continue;
      fbox(o,'ashlar',F,.008,len-.008,y+.095,y+.29,.086,.38,tone(stone,.87));
      fbox(o,'relief',F,.008,len-.008,y+.25,y+.375,.095,.439,relief);
      if(detail>1){
        const count=Math.max(1,Math.round(len/(detail===3?1.91:2.97)));
        for(let m=0;m<count;m++){
          const u=len*(m+.50)/count, frontOffset=front+.04;
          const f={...F,P:(u,y,d=0)=>F.P(u,y,d+frontOffset)};
          nicheCaps(o,f,u,y+.34,len/count-.098,h-.46,m+i*19+k*13,detail);
        }
      }
    }
    if(detail>1){
      const piers=Math.max(1,Math.floor((b-a)/3.14));
      for(let j=0;j<piers;j++){
        const u=(b-a)*(j+.5)/piers;
        const y=top-.21, v=y+(detail===3?.96:.61);
        fbox(o,'ashlar',F,u-.61,u+.61,y,v,-.46,.45,tone(sandstone,1.01));
        fbox(o,'relief',F,u-.64,u+.64,v,v+.15,-.52,.52,relief);
      }
    }
  }
}

function well(o,detail){
  const count=[12,20,36,48][detail];
  const r=site.documentedShaftRadius;
  const radius=(y)=>r*(.99-.038*Math.max(0,(westGrade-y)/30));
  const bands=detail===0?3:detail===1?5:7;
  for(let level=0;level<bands;level++){
    const y=blend(westGrade+.24,shaftFloor,level/bands), base=blend(westGrade+.24,shaftFloor,(level+1)/bands);
    const highR=radius(y),lowR=radius(base);
    for(let i=0;i<count;i++){
      const a=i*turn/count,b=(i+1)*turn/count;
      const upper=y-.24*(Math.cos(a)+1),next=y-.24*(Math.cos(b)+1);
      const p=(r,a,h)=>P(r*Math.cos(a),r*Math.sin(a),h);
      const skipDeck=level===0&&Math.cos((a+b)*.5)>.61;
      const q=skipDeck?upper-3.38:upper,s=skipDeck?next-3.38:next;
      const brickFace=level===0&&i%8<5;
      const color=tone(brickFace?brick:sandstone,.79+.23*fraction(i+level*11));
      face(o,brickFace?'brick':'masonry',[p(lowR,a,base),p(lowR,b,base),p(highR,b,s),p(highR,a,q)],color);
      if(detail>0){
        const y=base+.131;
        face(o,'relief',[p(lowR,a,y),p(lowR,b,y),p(lowR-.225,b,y+.068),p(lowR-.225,a,y+.068)],tone(relief,.79));
        if(detail>1)face(o,'ashlar',[p(lowR-.225,a,y-.092),p(lowR-.225,b,y-.092),p(lowR-.225,b,y+.068),p(lowR-.225,a,y+.068)],tone(stone,.89));
      }
    }
  }
  floor(o,'ashlar',Array.from({length:count},(_,i)=>{
    const a=i*turn/count,q=radius(shaftFloor);
    return [q*Math.cos(a),q*Math.sin(a),shaftFloor+.009];
  }),tone(soot,.54));
  if(detail>0){
    const f=facade(xz(4.31,0),across);
    for(const s of [-1,1]){
      const a=s===-1?-4.72:2.54,b=s===-1?-2.54:4.72;
      fbox(o,'ashlar',f,a,b,depth,-6.13,-.93,.74,tone(sandstone,.97));
      for(const y of [-18.53,-13.87,-9.35]){
        fbox(o,'relief',f,a-.07,b+.07,y,y+.30,.62,1.01,relief);
      }
    }
  }
}

function rails(o,detail){
  if(detail<2)return;
  const west=shaftArc(detail===3?16:9,5.14,a=>westGrade+.06+.34*Math.sin(a));
  const ring=[...rim.slice(0,2),[75.7,-18.23,.04],[75.46,-3.2,.24],
    [75.51,3.2,.37],[75.52,19.33,.60],rim[4],rim[5],...west,rim[13],rim[14],rim[0]];
  for(let i=0;i<ring.length-1;i++){
    if(i===3)continue;
    const [a,b]=[ring[i],ring[i+1]], d=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(d<.18)continue;
    const segments=Math.ceil(d/(detail===3?2.63:4.76));
    const height=railGrade;
    for(let j=0;j<segments;j++){
      const t=j/segments,u=blend(a[0],b[0],t),v=blend(a[1],b[1],t),y=blend(a[2],b[2],t);
      box(o,'rail',u-.052,u+.052,v-.051,v+.051,y-.05,y+height+.063,wood);
    }
    const f=facade(xz(a[0],a[1]),[...xz(b[0],b[1]).map((x,k)=>x-xz(a[0],a[1])[k])]);
    for(const h of detail===2?[.82]:[.37,.66,.94]){
      const [a0,b0]=[a[2]+h,b[2]+h],c=tone(wood,h===.94?.96:.87);
      quad4(o,'rail',f.P(0,a0-.035,.051),f.P(d,b0-.035,.051),f.P(d,b0+.04,.051),f.P(0,a0+.04,.051),c);
      quad4(o,'rail',f.P(d,b0-.035,-.051),f.P(0,a0-.035,-.051),f.P(0,a0+.04,-.051),f.P(d,b0+.04,-.051),c);
      quad4(o,'rail',f.P(0,a0+.04,.051),f.P(d,b0+.04,.051),f.P(d,b0+.04,-.051),f.P(0,a0+.04,-.051),c);
    }
  }
}

function build(out,detail){
  excavation(out);
  verge(out,detail);
  stairs(out,detail);
  corridors(out,detail);
  coverage(out,detail);
  well(out,detail);
  rails(out,detail);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;
