import { createRequire } from 'node:module';
import { facade, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../rajabai-plan.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: .95 },
  plinth: { slot: 'foundation', graph: 'stone_ashlar', roughness: .93 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: .92 },
  carving: { slot: 'trim', graph: 'stone_limestone_raw', roughness: .96 },
  roof: { slot: 'roof', graph: 'stone_basalt_raw', roughness: .88 },
  louvers: { slot: 'window', graph: 'wood_plain', roughness: .91 },
  dial: { slot: 'window', localRef: 'rajabai-opal-dial-and-tracery', roughness: .50 },
};
const require=createRequire(new URL('../../../../../../../../packages/worldgen/package.json',import.meta.url));
const earcut=require('earcut').default??require('earcut');
const sandstone=rgb('a6785c'), umber=rgb('8d604b'), pale=rgb('c7b69e'), chalk=rgb('e0d4bd');
const ash=rgb('918575'), basalt=rgb('746a59'), carv=rgb('b7a68c'), amber=rgb('8c604d');
const clear=rgb('d2e3e6'), glass=rgb('494e4a'), black=rgb('212528');
const {frame:{origin,along,across},rimGrade}=plan;
const u0=5.19,z0=-5.34, carport=9.5, first=20.7264, second=56.6928, top=85.344;
const mix=(a,b,t)=>a+(b-a)*t;
const tint=(c,k)=>c.map(v=>v*k);
const shade=(u,v=0)=>((71*u+97*v+(v%15)*31+37)%161)/161;
const G=(u,z)=>origin.map((v,i)=>v+along[i]*u+across[i]*z);
const P=(u,z,y)=>{const[x,w]=G(u,z);return[x,y,w];};
const line=(u,z,dx,dz)=>facade(G(u,z),along.map((v,i)=>v*dx+across[i]*dz));
const plane=line(0,0,1,0);
const box=(out,slot,a,b,c,d,y,h,color,bottom=false)=>fbox(out,slot,plane,a,b,y,h,c,d,color,{bottom});

function ring(w,d,corner=0){
  const x=u0,z=z0;
  if(!corner)return [[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]];
  return [[x-w+corner,z-d],[x+w-corner,z-d],[x+w,z-d+corner],[x+w,z+d-corner],
    [x+w-corner,z+d],[x-w+corner,z+d],[x-w,z+d-corner],[x-w,z-d+corner]];
}
function courses(out,slot,levels,color,cap=false){
  const rings=levels.map(([y,w,d,c=0])=>ring(w,d,c).map(p=>P(...p,y)));
  for(let j=0;j+1<rings.length;j++)for(let i=0;i<rings[j].length;i++){
    const k=(i+1)%rings[j].length;
    quad4(out,slot,rings[j][i],rings[j+1][i],rings[j+1][k],rings[j][k],tint(color,.90+.17*shade(i,j)));
  }
  if(cap){
    const A=rings.at(-1);
    for(let i=1;i+1<A.length;i++)tri(out,slot,A[0],A[i+1],A[i],color);
  }
}
function rot(out,slot,u,z,layers,sides,color,bottom=false){
  const A=layers.map(([y,r])=>Array.from({length:sides},(_,i)=>{
    const t=(i+.5)*Math.PI*2/sides;
    return P(u+r*Math.cos(t),z+r*Math.sin(t),y);
  }));
  for(let j=1;j<A.length;j++)for(let i=0;i<sides;i++){
    const k=(i+1)%sides;
    if(layers[j][1]===0)tri(out,slot,A[j-1][i],A[j][i],A[j-1][k],color);
    else quad4(out,slot,A[j-1][i],A[j][i],A[j][k],A[j-1][k],tint(color,.91+.13*shade(i,j)));
  }
  if(bottom)for(let j=1;j<sides-1;j++)tri(out,slot,A[0][0],A[0][j],A[0][j+1],color);
}
function polygon(out,slot,F,points,depth,color){
  const ears=earcut(points.flat());
  for(let i=0;i<ears.length;i+=3){
    const [a,b,c]=ears.slice(i,i+3).map(j=>F.P(...points[j],depth));
    tri(out,slot,a,b,c,color);
  }
}
function bar(out,slot,F,a,b,w,depth,color){
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  if(len<1e-7)return;
  const du=-dy/len*w*.5,dv=dx/len*w*.5;
  const X=F.P(a[0]+du,a[1]+dv,depth),Y=F.P(a[0]-du,a[1]-dv,depth);
  const Z=F.P(b[0]-du,b[1]-dv,depth),W=F.P(b[0]+du,b[1]+dv,depth);
  quad4(out,slot,X,Y,Z,W,color);
}
function follow(out,slot,F,path,width,depth,color){
  for(let i=1;i<path.length;i++)bar(out,slot,F,path[i-1],path[i],width,depth,color);
}
function archPoints(x,y,w,h,segments){
  const profile=[];
  const r=(h*h+w*w)/(2*w);
  const a=Math.atan2(h,r-w);
  for(let i=0;i<=segments;i++){
    const t=mix(Math.PI,Math.PI-a,i/segments);
    profile.push([x+r-w+r*Math.cos(t),y+r*Math.sin(t)]);
  }
  for(let i=segments-1;i>=0;i--)profile.push([2*x-profile[i][0],profile[i][1]]);
  return profile;
}
function aperture(out,F,mid,lo,spring,rise,half,depth,detail,fill=glass){
  const n=detail===3?11:detail===2?6:4;
  const arc=archPoints(mid,spring,half,rise,n);
  if(fill)polygon(out,'dial',F,[[mid-half,lo],[mid+half,lo],...arc.slice().reverse()],depth-.048,fill);
  follow(out,'trim',F,[[mid-half,lo],...arc,[mid+half,lo]],detail===3?.18:.21,depth+.027,pale);
  if(detail>1){
    const frame=archPoints(mid,spring-.012,half+.126,rise+.20,n);
    follow(out,'carving',F,[[mid-half-.126,lo-.09],...frame,[mid+half+.126,lo-.09]],.073,depth+.072,chalk);
  }
  return arc;
}

function faces(w,d,corner=0){
  const list=ring(w,d,corner);
  // Traversing counter-clockwise in plan matches the facade helper’s outward normal.
  return list.map((p,i)=>{
    const q=list[(i+1)%list.length];
    const a=q.map((v,j)=>(v+p[j])*.5);
    const dir=p.map((v,j)=>v-q[j]);
    return {F:line(...a,...dir),width:Math.hypot(...dir),center:a};
  });
}

function entry(out,detail){
  courses(out,'plinth',[[Math.min(...rimGrade)-.14,4.22,4.40],[.21,4.22,4.40],[.34,4.17,4.33],[.51,4.06,4.23]],ash,true);
  for(const x of [-1,1])for(const z of [-1,1]){
    const u=u0+x*3.13,v=z0+z*3.31;
    box(out,'stone',u-.97,u+.97,v-.98,v+.98,.48,carport+.11,sandstone);
    if(detail>0){
      box(out,'trim',u-1.02,u+1.02,v-1.04,v+1.04,.63,1.04,pale);
      box(out,'trim',u-1.04,u+1.04,v-1.04,v+1.04,5.26,5.59,carv);
    }
  }
  for(const [i,{F,width}] of faces(4.16,4.35).entries()){
    const half=width*.303,n=detail>1?9:4,spring=5.30,rise=2.97;
    const opening=archPoints(0,spring,half,rise,n);
    const left=opening[0][0],right=opening.at(-1)[0];
    const y=carport+.09;
    polygon(out,'stone',F,[[-width/2,spring],[left,spring],...opening.slice(1),[width/2,spring],[width/2,y],[-width/2,y]],.012,sandstone);
    if(detail===0)continue;
    aperture(out,F,0,.55,spring,rise,half,.038,detail,null);
    for(let j=1;j<opening.length;j++){
      const [a,b]=opening.slice(j-1,j+1);
      quad4(out,'trim',F.P(...a,.018),F.P(...b,.018),F.P(...b,-.67),F.P(...a,-.67),tint(ash,.9+.18*shade(j,i)));
    }
    if(detail>1){
      const frame=archPoints(0,spring-.03,half+.24,rise+.38,n);
      follow(out,'carving',F,frame,.11,.073,chalk);
      fbox(out,'trim',F,-half-.36,-half+.02,spring-.17,spring+.06,.012,.20,pale);
      fbox(out,'trim',F,half-.02,half+.36,spring-.17,spring+.06,.012,.20,pale);
    }
  }
  courses(out,'plinth',[[carport,4.18,4.37],[carport+.33,4.18,4.37],[carport+.45,4.03,4.27]],carv);
  courses(out,'stone',[[carport+.35,4.01,4.25],[first-.62,4.02,4.25]],sandstone);
  for(const [i,{F,width}] of faces(4.02,4.25).entries()){
    if(detail===0){
      const w=width*.24;
      polygon(out,'dial',F,[[-w,10.9],[w,10.9],[w,15.9],[0,18.73],[-w,15.9]],.014,glass);
      continue;
    }
    const half=width*.12;
    for(const u of [-width*.17,width*.17]){
      aperture(out,F,u,10.51,15.14,3.23,half,.066,detail,tint(glass,.90+.13*shade(i)));
      if(detail>1)bar(out,'carving',F,[u,10.5],[u,16.1],.09,.132,pale);
    }
    if(detail===3){
      for(const s of [-1,1])for(let j=0;j<9;j++){
        const u=s*(1.22+.15*shade(i,j)),y=10.61+.89*j;
        fbox(out,'trim',F,u-.046,u+.046,y,y+.57,.01,.094,tint(carv,.90+.16*shade(i,j+14)));
      }
    }
  }
}

function collar(out,detail,y,w,d,c){
  const b=detail===0?[[y-.46,w-.12,d-.12,c],[y+.15,w,d,c],[y+.49,w-.17,d-.17,c]]:
    [[y-.60,w-.24,d-.24,c],[y-.38,w-.16,d-.16,c],[y-.28,w-.16,d-.16,c],[y-.035,w+.03,d+.03,c],
      [y+.18,w+.03,d+.03,c],[y+.28,w-.05,d-.05,c],[y+.43,w-.15,d-.15,c]];
  courses(out,'trim',b,pale,true);
  if(detail<2)return;
  for(const [j,{F,width}] of faces(w,d,c).entries()){
    const n=Math.floor(width/(detail===3?.49:.75));
    for(let i=0;i<n;i++){
      const u=(i+.5)*width/n-width*.5, k=detail===3?.101:.13;
      fbox(out,'carving',F,u-k,u+k,y-.57,y-.12,-.21,.022,tint(chalk,.86+.22*shade(i,j)));
    }
  }
}

function disk(out,F,slot,u,y,R,depth,color,n,r=0){
  const pt=(r,i)=>F.P(u+r*Math.cos(i/n*Math.PI*2),y+r*Math.sin(i/n*Math.PI*2),depth);
  for(let i=0;i<n;i++){
    if(r===0)tri(out,slot,F.P(u,y,depth),pt(R,i),pt(R,i+1),color);
    else quad4(out,slot,pt(r,i),pt(R,i),pt(R,i+1),pt(r,i+1),tint(color,.94+.13*shade(i)));
  }
}
function quartz(out,F,u,y,w,h,depth,detail,color){
  const points=[];
  const n=detail===3?32:detail===2?20:12;
  for(let i=0;i<=n;i++){
    const t=i/n*Math.PI*2;
    const r=.69+.23*Math.cos(4*t);
    points.push([u+w*r*Math.cos(t),y+h*r*Math.sin(t)]);
  }
  follow(out,'carving',F,points,.057,depth,color);
}

function roman(out,F,value,x,y,angle,w,h,depth){
  const forms={I:[[[0,-.5],[0,.5]]],V:[[[-.45,.5],[0,-.5],[.45,.5]]],X:[[[-.45,-.5],[.45,.5]],[[-.45,.5],[.45,-.5]]]};
  for(let j=0;j<value.length;j++){
    const u=(j-(value.length-1)*.5)*w*.67;
    const tr=([a,b])=>[x+(a*w+u)*Math.sin(angle)+b*h*Math.cos(angle),y-(a*w+u)*Math.cos(angle)+b*h*Math.sin(angle)];
    for(const stroke of forms[value[j]])follow(out,'dial',F,stroke.map(tr),.047,depth,black);
  }
}
function clock(out, F,y,detail){
  const n=detail===0?10:detail===1?16:detail===2?24:40;
  if(detail>0){
    const pediment=[[-2.04,y-.56],[-2.02,y+1.35],[0,y+5.22],[2.02,y+1.35],[2.04,y-.56]];
    polygon(out,'stone',F,pediment,.083,umber);
    follow(out,'carving',F,pediment.slice(0,5),.143,.147,pale);
    if(detail>1){
      follow(out,'trim',F,[[-2.16,y+.61],[-2.16,y+1.31],[0,y+5.38],[2.16,y+1.31],[2.16,y+.61]],.073,.185,chalk);
      disk(out,F,'trim',0,y+3.22,.59,.165,pale,n,.488);
      disk(out,F,'dial',0,y+3.22,.488,.151,tint(glass,.90),n);
      quartz(out,F,0,y+3.22,.46,.44,.200,detail,chalk);
      for(const sign of [-1,1]){
        disk(out,F,'trim',sign*.61,y+2.22,.145,.18,pale,12,.096);
      }
    }
  }
  disk(out,F,'carving',0,y,1.80,.192,pale,n,1.53);
  if(detail===3){
    disk(out,F,'trim',0,y,1.84,.239,carv,n,1.742);
    for(let i=0;i<12;i++){
      const t=(i+.5)*Math.PI/6;
      quartz(out,F,Math.cos(t)*1.714,y+Math.sin(t)*1.714,.097,.097,.245,1,chalk);
    }
  }
  disk(out,F,'dial',0,y,1.57,.206,clear,n);
  if(detail>0)disk(out,F,'dial',0,y,1.44,.213,black,n,1.402);
  if(detail>1)disk(out,F,'dial',0,y,1.06,.214,black,n,1.028);
  const hours=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  for(let i=0;i<12;i++){
    if(detail===0&&i%3)continue;
    const a=Math.PI/2-(i/12)*Math.PI*2,x=Math.cos(a),p=Math.sin(a);
    bar(out,'dial',F,[x*1.40,y+p*1.40],[x*1.51,y+p*1.51],.055,.218,black);
    if(detail>1)roman(out,F,hours[i],x*1.211,y+p*1.211,a,.132,.241,.219);
    if(detail===3){
      for(let j=1;j<5;j++){
        const q=a-j*Math.PI/30,xx=Math.cos(q),yy=Math.sin(q);
        bar(out,'dial',F,[xx*1.44,y+yy*1.44],[xx*1.50,y+yy*1.50],.025,.220,black);
      }
    }
  }
  if(detail>0){
    fbox(out,'trim',F,-2.14,2.14,y-2.65,y-2.43,.036,.45,carv);
    if(detail>1){for(let i=0;i<13;i++){
      const u=(i-6)*.294;
      fbox(out,'trim',F,u-.054,u+.054,y-3.04,y-2.53,.046,.38,tint(pale,.90+.14*shade(i)));
    }}
  }
  const hand=(a,r,s)=>bar(out,'dial',F,[.12*Math.cos(a-Math.PI),y+.12*Math.sin(a-Math.PI)],
    [r*Math.cos(a),y+r*Math.sin(a)],s,.225,black);
  hand(Math.PI*5/6,.91,.091);
  hand(Math.PI/6,1.28,.058);
  disk(out,F,'dial',0,y,.11,.232,black,10);
}

function statue(out,u,z,y,size,detail,index){
  const s=size,C=tint(carv,.88+.22*shade(index));
  box(out,'trim',u-.24*s,u+.24*s,z-.22*s,z+.22*s,y-.13,y+.04,pale);
  rot(out,'carving',u,z,[[y+.015,.168*s],[y+.34*s,.207*s],[y+.83*s,.153*s],[y+1.13*s,.227*s],
    [y+1.30*s,.085*s]],detail===3?12:7,C);
  rot(out,'carving',u,z,[[y+1.26*s,.093*s],[y+1.45*s,.106*s],[y+1.58*s,.098*s],
    [y+1.68*s,0]],detail===3?9:6,tint(C,1.08));
  if(detail===3){
    for(const v of [-1,1]){
      rot(out,'trim',u+v*.17*s,z+.04*s,[[y+.79*s,.047*s],[y+.94*s,.067*s],[y+1.23*s,.075*s],
        [y+1.31*s,0]],6,tint(C,.99));
    }
  }
}

function shaft(out,detail){
  const w=3.95,d=4.22,c=1.05;
  collar(out,detail,first,4.22,4.45,.50);
  courses(out,'stone',[[first+.16,4.08,4.32,.48],[first+2.03,w,d,c],[second-.36,w,d,c]],sandstone);
  const outs=faces(w,d,c);
  for(const [i,{F,width,center}] of outs.entries()){
    const major=i%2===0;
    if(major){
      for(const y of [28.5,38.22]){
        const double=detail>0;
        for(const a of double?[-width*.23,width*.23]:[0]){
          const half=double?width*.173:width*.31;
          if(detail===0){
            polygon(out,'dial',F,[[a-half,y-4.6],[a+half,y-4.6],[a+half,y+.54],[a,y+3.01],[a-half,y+.54]],.014,glass);
          }else aperture(out,F,a,y-4.6,y+.54,2.47,half,.059,detail);
          if(detail>1){
            aperture(out,F,a-half*.39,y-4.53,y-1.55,1.34,half*.35,.101,detail,tint(glass,.93));
            aperture(out,F,a+half*.39,y-4.53,y-1.55,1.34,half*.35,.103,detail,tint(glass,1.07));
            quartz(out,F,a,y+.89,half*.54,half*.60,.125,detail,pale);
          }
          if(detail===3){
            fbox(out,'carving',F,a-half-.16,a+half+.16,y-4.79,y-4.57,-.049,.219,pale);
          }
        }
      }
      clock(out,F,49.10,detail);
    }else if(detail>0){
      fbox(out,'trim',F,-.09,.09,first+.54,second-.59,.010,.122,tint(carv,.92));
      if(detail>1){
        for(const y of [26.40,41.40]){
          const q=center.map((v,j)=>mix(v,[u0,z0][j],.010));
          statue(out,...q,y,1.35,detail,i);
          aperture(out,F,0,y-.04,y+1.76,.62,width*.36,.029,detail,tint(umber,.75));
        }
      }
    }
  }
  collar(out,detail,43.05,4.06,4.31,1.03);
  collar(out,detail,second,4.23,4.48,.98);
  if(detail===3){
    for(const s of [-1,1])for(const t of [-1,1]){
      const u=u0+s*3.40,z=z0+t*3.67;
      rot(out,'stone',u,z,[[first+.44,.71],[first+2.08,.76],[30.46,.69],[33.30,.74],
        [41.92,.71],[43.05,.77],[44.51,.69],[55.98,.77],[56.032,.77]],12,tint(sandstone,1.045));
      for(const h of [first+1.52,30.58,41.97,55.92]){
        rot(out,'trim',u,z,[[h-.10,.76],[h-.035,.82],[h+.18,.82],[h+.27,.76]],12,
          tint(pale,.93+.045*shade(Math.round(h*10))));
      }
    }
  }
}

function lantern(out,detail){
  const bw=3.22,bd=3.29,cut=1.89,y=second+.33,end=70.44;
  courses(out,'roof',[[y,bw,bd,cut],[end,bw,bd,cut]],tint(basalt,.76));
  const walls=faces(bw,bd,cut);
  for(const [i,{F,width}] of walls.entries()){
    const h=66.87,half=width*.38;
    const color=tint(amber,.86+.21*shade(i));
    if(detail===0)polygon(out,'dial',F,[[-half,y+.52],[half,y+.52],[half,h],[0,h+2.2],[-half,h]],.026,tint(black,.75));
    else aperture(out,F,0,y+.52,h,2.20,half,.060,detail,tint(black,.75));
    if(detail>0){
      const rows=detail===1?7:detail===2?11:16;
      for(let j=0;j<rows;j++){
        const y=second+1.26+j*(h-second-1.68)/rows;
        fbox(out,'louvers',F,-half+.023,half-.023,y,y+.12,.065,.184,tint(color,.90+.19*shade(i,j)));
      }
      bar(out,'carving',F,[0,second+1.13],[0,h+.032],.144,.195,pale);
      if(detail>1){
        quartz(out,F,0,h+.86,half*.36,half*.55,.126,detail,pale);
        const f=[[-half-.16,h-.03],[0,end+.73],[half+.16,h-.03]];
        follow(out,'trim',F,f,.121,.148,pale);
        if(detail===3){
          for(const x of [-half-.11,half+.11]){
            fbox(out,'carving',F,x-.10,x+.10,h-1.3,h+.38,.021,.19,carv);
          }
        }
      }
    }
  }
  for(const [i,p] of ring(bw,bd,cut).entries()){
    if(detail===0&&i%2)continue;
    const q=p.map((v,j)=>mix(v,[u0,z0][j],.034));
    rot(out,'trim',...q,[[second+.24,.21],[end-.54,.173],[end+.10,.34],[end+.36,.18]],
      detail===3?10:detail===2?8:5,carv);
    if(detail>0){
      const h=detail>1?2.23:1.42;
      rot(out,'carving',...q,[[end+.18,.32],[end+.56,.267],[end+.81,.212],[end+h,.03]],
        detail===3?12:detail===2?7:5,pale);
      if(detail>1)statue(out,...q,end+1.2,.74,detail,i);
    }
  }
  const profile=[[end-.23,2.96,2.99,1.71],[end+.90,2.62,2.68,1.57],[77.35,1.53,1.57,.91],
    [82.16,.51,.52,.28],[84.28,.177,.186,.101]];
  courses(out,'roof',profile,basalt);
  if(detail>0){
    const count=detail===3?21:detail===2?9:6;
    for(let j=0;j<count;j++){
      const t=(j+.36)/count;
      const Y=mix(end+.64,83.96,t);
      const k=profile.findIndex(row=>row[0]>Y);
      const [a,b]=profile.slice(k-1,k+1);
      const v=(Y-a[0])/(b[0]-a[0]);
      const radii=a.slice(1).map((p,l)=>mix(p,b[l+1],v));
      for(const [i,[u,z]] of ring(...radii).entries()){
        if(detail===1&&i%2)continue;
        const h=.55*(1-t)+.18,r=.24*(1-t)+.065;
        rot(out,'carving',u,z,detail===1?[[Y,r],[Y+h,0]]:
          [[Y,r*.72],[Y+h*.42,r],[Y+h*.70,r*.81],[Y+h,0]],detail===3?8:5,tint(carv,.91+.16*shade(i,j)));
      }
    }
  }
  rot(out,'trim',u0,z0,[[84.04,.21],[84.21,.29],[84.46,.20],[84.68,.27],[84.83,.21],[top-.13,.049],[top,0]],
    detail===3?12:detail===2?8:5,pale);
}

function build(out,detail){
  entry(out,detail);
  shaft(out,detail);
  lantern(out,detail);
}
export function buildSkyline(out){build(out,0);}
export function buildDistrict(out){build(out,1);}
export function buildStreet(out){build(out,2);}
export function buildCloseup(out){build(out,3);}
export function buildMaster(out){buildCloseup(out);}
