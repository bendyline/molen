import {
  facade, fan, fbox, lathe, quad4, tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../shrine-plan.json' with { type: 'json' };

export const surfaces = {
  stone: { slot:'foundation', graph:'stone_ashlar', roughness:.97 },
  carving: { slot:'trim', graph:'stone_sandstone_raw', roughness:.96 },
  brick: { slot:'wall', graph:'brick_longformat', roughness:.98 },
  statue: { slot:'trim', graph:'stone_granite', roughness:.94 },
  plaster: { slot:'wall', graph:'plaster_lime', roughness:.97 },
  earth: { slot:'foundation', graph:'earth_rammed', roughness:1 },
};

const gray=[.45,.406,.339], pale=[.59,.521,.408], dark=[.255,.231,.189], stone=[.48,.447,.383];
const clay=[.448,.263,.178], ruin=[.327,.238,.178], spall=[.651,.611,.521], soil=[.442,.373,.263];
const { radius,upperRadius,lowerRise,upperRise,stupaRadius,floor,footingRadius,footingGrade,approachGrade }=plan;
const lower=floor+lowerRise, upper=lower+upperRise;
const tau=2*Math.PI, north=plan.approachBearing*Math.PI/180;
const distance=(a,b,t)=>a+(b-a)*t;
const tint=(color,value)=>color.map(channel=>channel*value);
const factor=i=>((i*29+73*(i%17)+137)%131)/130;
const pt=(a,r,y)=>[r*Math.sin(a),y,-r*Math.cos(a)];
const radial=(a)=>facade([0,0],[-Math.cos(a),-Math.sin(a)]);
const center=(a,r)=>{const [x,,z]=pt(a,r,0);return [x,z];};
const polar=(out,slot,layers,n,color,capTop=true)=>lathe(out,slot,[0,0],layers.map(([y,r])=>[y,r,r]),n,color,{capTop});
const box=(out,slot,F,u,v,y,h,d,e,color)=>fbox(out,slot,F,u,v,y,h,d,e,color,{bottom:false});

function terrace(out,detail) {
  const n=[12,24,36,72][detail];
  for(let i=0;i<n;i++){
    const j=(i+1)%n, k=i*footingGrade.length/n, l=j*footingGrade.length/n;
    const a=i*tau/n,b=(i+1)*tau/n;
    const p=pt(a,footingRadius,Math.min(floor-.12,footingGrade[k]-.20));
    const q=pt(b,footingRadius,Math.min(floor-.12,footingGrade[l]-.20));
    quad4(out,'earth',q,p,pt(a,radius-.06,floor+.014),pt(b,radius-.06,floor+.014),tint(soil,.87+.20*factor(i)));
  }
  const lowerRings=detail===0 ? [[floor,radius],[lower-.13,radius],[lower,radius-.16]] : detail===1 ? [
    [floor,radius-.1],[floor+.20,radius-.21],[lower-.29,radius-.21],[lower-.13,radius],[lower,radius-.10],
  ] : [
    [floor,radius-.08],[floor+.18,radius-.03],[floor+.20,radius-.19],[floor+.34,radius-.19],
    [floor+.37,radius-.31],[lower-.32,radius-.31],[lower-.29,radius-.13],
    [lower-.15,radius-.13],[lower-.14,radius],[lower,radius-.095],
  ];
  polar(out,'stone',lowerRings,n,gray);
  const stairRings=detail===0 ? [[lower,upperRadius],[upper,upperRadius]] : detail===1 ? [
    [lower,upperRadius+.17],[lower+.21,upperRadius+.02],[lower+.66,upperRadius+.09],
    [upper-.28,upperRadius-.08],[upper,upperRadius-.03],
  ] : [
    [lower,upperRadius+.17],[lower+.18,upperRadius+.17],[lower+.21,upperRadius-.09],
    [lower+.50,upperRadius-.09],[lower+.52,upperRadius+.11],[lower+.65,upperRadius+.11],
    [lower+.70,upperRadius-.04],[upper-.28,upperRadius-.04],[upper-.24,upperRadius+.075],
    [upper-.10,upperRadius+.075],[upper,upperRadius-.03],
  ];
  polar(out,'carving',stairRings,n,pale);
  if(detail<2)return;

  // Paving bands carry real separate flagstone faces on both accessible rings.
  for(const [y,inside,outside,rows] of [[lower,upperRadius+.20,radius-.16,4],[upper,stupaRadius+.17,upperRadius-.14,6]]){
    for(let row=0;row<rows;row++){
      const r0=distance(inside,outside,row/rows)+.019,r1=distance(inside,outside,(row+1)/rows)-.019;
      const pieces=Math.ceil(tau*r0/(detail===3?1.18:2.55));
      for(let i=0;i<pieces;i++){
        const a=tau*(i+row*.416)/pieces+.0012,b=tau*(i+1+row*.416)/pieces-.0012;
        quad4(out,'stone',pt(a,r0,y+.019),pt(b,r0,y+.019),pt(b,r1,y+.019),pt(a,r1,y+.019),tint(gray,.89+.22*factor(i+row*19)));
      }
    }
  }
}

const scarHeights=[
  [1.11,4.16,4.49,4.51,4.54,4.49,4.45,4.27,3.94,1.48],
  [1.13,4.47,4.68,4.69,4.71,4.69,4.64,4.65,4.38,1.27],
  [1.01,2.88,3.61,4.43,4.63,4.57,4.56,4.26,2.41,1.02],
  [1.21,2.66,3.25,2.21,1.57,2.64,3.25,3.25,2.6,1.34],
];

const limeTraces=[
  {start:.21,end:.53,level:.72,depth:.48}, {start:.56,end:.79,level:1.92,depth:.77},
  {start:.14,end:.29,level:2.74,depth:.31}, {start:.37,end:.63,level:.49,depth:.29},
];

function brokenWall(out,detail) {
  const r=upperRadius-.62, inner=r-1.01;
  const n=[5,9,16,29][detail];
  for(let quadrant=0;quadrant<4;quadrant++){
    const a0=north+quadrant*tau/4+.139,a1=a0+tau/4-.286;
    const h=scarHeights[quadrant];
    const slices=Array.from({length:n+1},(_,i)=>{
      const t=i*(h.length-1)/n,p=Math.min(Math.floor(t),h.length-2);
      return [distance(a0,a1,i/n),upper+distance(h[p],h[p+1],t-p)+(detail>1?(factor(i+quadrant*11)-.5)*.143:0)];
    });
    for(let i=0;i<n;i++){
      const [a,h1]=slices[i],[b,h2]=slices[i+1];
      const patina=tint(clay,.94+.061*factor(i+quadrant*31));
      quad4(out,'brick',pt(b,r,upper),pt(a,r,upper),pt(a,r,h1),pt(b,r,h2),patina);
      quad4(out,'brick',pt(a,inner,upper),pt(b,inner,upper),pt(b,inner,h2),pt(a,inner,h1),tint(patina,.89));
      tri(out,'brick',pt(a,r,h1),pt(a,inner,h1),pt(b,inner,h2),ruin);
      tri(out,'brick',pt(a,r,h1),pt(b,inner,h2),pt(b,r,h2),ruin);
      if(detail>0){
        const top=Math.min(h1,h2), bandBase=top-.28;
        if(top>upper+3){
          quad4(out,'brick',pt(b,r+.075,bandBase),pt(a,r+.075,bandBase),pt(a,r+.075,top-.09),pt(b,r+.075,top-.09),tint(ruin,.91));
          quad4(out,'brick',pt(a,r+.075,top-.09),pt(a,r,top-.09),pt(b,r,top-.09),pt(b,r+.075,top-.09),ruin);
        }
        if(detail<2)continue;
        for(const [k,trace] of limeTraces.entries()){
          const shift=(factor(k+quadrant*11)-.5)*.21;
          const t0=(i+.01)/n+shift,t1=(i+1-.01)/n+shift;
          if(t0<trace.start||t1>trace.end)continue;
          const data=(t,id)=>{
            const edge=(t-trace.start)/(trace.end-trace.start);
            const crest=trace.depth*Math.sin(edge*Math.PI);
            const start=upper+trace.level+(factor(id+k*19)-.5)*.17;
            return [start,Math.min(top-.09,start+crest)];
          };
          const [y0,z0]=data(t0,i),[y1,z1]=data(t1,i+1);
          if(z0<y0+.055||z1<y1+.055)continue;
          const tone=tint(spall,.69+.083*factor(i+quadrant));
          quad4(out,'plaster',pt(a+.0004,inner-.012,y0),pt(b-.0004,inner-.012,y1),pt(b-.0004,inner-.012,z1),pt(a+.0004,inner-.012,z0),tone);
          if(k===0&&quadrant%2===1)
            quad4(out,'plaster',pt(b-.0004,r+.011,y1),pt(a+.0004,r+.011,y0),pt(a+.0004,r+.011,z0),pt(b-.0004,r+.011,z1),tone);
        }
      }
    }
    for(const [end,reverse] of [[slices[0],false],[slices.at(-1),true]]){
      const [a,y]=end;
      const ring=[pt(a,inner,upper),pt(a,r,upper),pt(a,r,y),pt(a,inner,y)];
      quad4(out,'brick',...(reverse?ring.toReversed():ring),tint(ruin,.82));
    }
  }
}

function rail(out,detail) {
  if(detail===0)return;
  const n=[0,4,8,13][detail], r=upperRadius-.30;
  for(let i=0;i<4;i++){
    const begin=north+i*tau/4+.142, end=begin+tau/4-.285;
    for(let j=0;j<n;j++){
      const a=distance(begin,end,j/n), b=distance(begin,end,(j+1)/n), m=(a+b)/2;
      const F=radial(m), half=r*Math.sin((b-a)/2)*.96, d=r*Math.cos((b-a)/2);
      box(out,'carving',F,-half,half,upper+.01,upper+(detail>1?.72:.83),d-.12,d,tint(pale,.84+.18*factor(i*n+j)));
      if(detail>1)box(out,'carving',F,-half-.04,half+.04,upper+.72,upper+.83,d-.15,d+.11,pale);
      if(detail>1){
        const start=-half+.17, end=half-.17, count=Math.round((end-start)/.25);
        for(let k=0;k<count;k++){
          for(let row=0;row<3;row++){
            const u=distance(start,end,(k+.4+(row%2)*.16)/count), y=upper+.17+row*.165;
            const v=.055+(k%4)*.006;
            quad4(out,'carving',F.P(u-v,y,d+.01),F.P(u,y-.062,d+.023),F.P(u+v,y,d+.011),F.P(u,y+.062,d+.022),tint(pale,.81+.12*factor(k+j)));
          }
        }
      }
      if(detail===3){
        for(let k=0;k<3;k++){
          const u=half*(-.63+.63*k), R=upperRadius+.035;
          box(out,'statue',F,u-.073,u+.073,lower+.33,lower+.47,R,R+.04,tint(dark,1.22));
          box(out,'carving',F,u-.119,u+.119,lower+.44,lower+.69,R-.008,R+.11,tint(pale,.9));
          box(out,'carving',F,u-.062,u+.062,lower+.57,lower+.75,R-.01,R+.13,pale);
        }
      }
    }
  }
}

function post(out,a,r,base,h,detail) {
  const F=radial(a), n=detail>1?8:4, loc=center(a,r);
  box(out,'statue',F,-.30,.30,base,base+.16,r-.28,r+.3,gray);
  const profile=detail===1?[[base+.14,.21,.21],[base+h-.25,.155,.155],[base+h,.23,.23]]:
    [[base+.14,.227,.227],[base+.37,.182,.182],[base+h-.38,.143,.143],
      [base+h-.25,.229,.229],[base+h-.08,.261,.261],[base+h,.23,.23]];
  lathe(out,'statue',loc,profile,n,dark);
  if(detail===3){
    lathe(out,'carving',loc,[[base+h-.35,.154,.154],[base+h-.30,.179,.179]],n,pale,{capTop:false});
    lathe(out,'carving',loc,[[base+.52,.185,.185],[base+.575,.187,.187]],n,gray,{capTop:false});
  }
}

function columns(out,detail) {
  if(detail===0)return;
  for(let i=0;i<4;i++){
    const a=north+i*tau/4;
    post(out,a-.18,upperRadius-.94,upper,2.92,detail);
    post(out,a+.18,upperRadius-.94,upper,2.77,detail);
    const amount=detail>1?5:2;
    for(let j=0;j<amount;j++){
      const b=a+.265+j*1.19/amount;
      const h=(j+i)%4===0?2.26:1.32+factor(j+i*6)*.46;
      post(out,b,upperRadius-.56,upper,h,detail);
      if(detail>=2){
        const F=radial(b),r=7.75-(j%3)*.51;
        box(out,'statue',F,-.24,.24,upper-.009,upper+.16+.32*factor(i*4+j),r-.18,r+.17,tint(gray,.83+factor(j)*.31));
      }
    }
  }
  for(let j=0;j<(detail===3?45:11);j++){
    const a=north+.24+j*tau/(detail===3?45:11);
    const F=radial(a), r=radius-.65-factor(j)*.24,y=lower+.021;
    box(out,'carving',F,-.32,.32,y,y+.15+.20*factor(j*7),r-.18,r+.24,tint(stone,.85+.24*factor(j)));
  }
}

function stair(out,detail,a,front,back,base,top,half,entrance) {
  const F=radial(a), steps=detail===0?3:entrance?6:8;
  for(let i=0;i<steps;i++){
    const [d0,d1]=[distance(back,front,i/steps),distance(back,front,(i+1)/steps)];
    const y=distance(top,base,i/steps);
    box(out,'stone',F,-half,half,base-.18,y,d0,d1,tint(gray,.96+factor(i)*.1));
    if(detail>1)box(out,'carving',F,-half,half,y-.059,y-.01,d1-.025,d1+.047,tint(pale,.81+factor(i)*.1));
  }
  if(entrance){
    for(const side of [-1,1]){
      const [u0,u1]=side>0?[half,half+1.16]:[-half-1.16,-half];
      box(out,'stone',F,u0,u1,approachGrade-.12,top,back,front-.92,gray);
      if(detail>0){
        const [x,,z]=F.P((u0+u1)*.5,top,front-1.23),r=Math.hypot(x,z),b=Math.atan2(x,-z);
        post(out,b,r,top,1.71,detail);
        if(detail>=2){
          const [e,,n]=F.P((u0+u1)*.5,top,back+.32);
          post(out,Math.atan2(e,-n),Math.hypot(e,n),top,1.93,detail);
        }
      }
    }
  }
  if(detail<1)return;
  for(const side of [-1,1]){
    const x=side*(half+.25), width=.38, a=x-width/2, b=x+width/2;
    for(let i=0;i<4;i++){
      const start=distance(back,front,i/4), end=distance(back,front,(i+1)/4);
      const crest=distance(top+.48,base+.65,(i+.28)/4);
      box(out,'carving',F,a,b,base-.032,crest,start,end,pale);
    }
    const faceY=base+1.18;
    box(out,'carving',F,x-.30,x+.3,base-.04,faceY-.31,front-.22,front+.03,gray);
    const perimeter=Array.from({length:10},(_,i)=>{
      const theta=i*Math.PI/9;
      return F.P(x+.30*Math.cos(theta),faceY-.31+.28*Math.sin(theta),front+.035);
    });
    fan(out,'statue',perimeter,stone);
    if(detail>1){
      box(out,'carving',F,x-.105,x+.12,base+.18,faceY-.40,front+.021,front+.081,pale);
      box(out,'carving',F,x-.081,x+.087,faceY-.41,faceY-.23,front+.021,front+.099,pale);
      if(detail===3){
        box(out,'carving',F,x-.151,x+.15,faceY-.64,faceY-.52,front+.033,front+.074,pale);
        box(out,'carving',F,x-.12,x+.12,base+.12,base+.18,front+.037,front+.08,pale);
      }
    }
  }
  const d=front+.128, r=half*.79;
  for(let i=0;i<(detail===3?4:2);i++){
    const n=detail===3?15:8, r0=r*(i/(detail===3?4:2)),r1=r*((i+1)/(detail===3?4:2));
    const points=(radius,k)=>F.P(-radius*Math.cos(Math.PI*k/n),base+.024,d+radius*.55*Math.sin(Math.PI*k/n));
    for(let j=0;j<n;j++){
      const tintStone=tint(pale,.87+factor(i*13+j)*.25);
      if(r0===0)tri(out,'statue',points(0,j),points(r1,j),points(r1,j+1),tintStone);
      else quad4(out,'statue',points(r0,j),points(r1,j),points(r1,j+1),points(r0,j+1),tintStone);
    }
  }
}

function stupa(out,detail) {
  const n=[12,18,34,64][detail], steps=[3,5,12,26][detail];
  polar(out,'brick',[[upper,stupaRadius+.18],[upper+.17,stupaRadius+.18],[upper+.18,stupaRadius],
    [upper+.37,stupaRadius],[upper+.39,stupaRadius-.17],[upper+.65,stupaRadius-.17],
    [upper+.68,stupaRadius-.31],[upper+.88,stupaRadius-.31]],n,ruin);
  for(let i=0;i<steps;i++){
    const t=i/steps,v=(i+1)/steps;
    const r=3.815*Math.sqrt(1-t*t),s=3.815*Math.sqrt(1-v*v);
    const y=upper+.88+2.02*t, rise=2.02/steps;
    polar(out,'brick',[[y,r],[y+rise*.81,r-.004],[y+rise,s]],n,tint(ruin,.94+.13*factor(i)),i===steps-1);
  }
}

function ellipsoid(out,F,slot,u,r,y,rx,rz,ry,n,c) {
  const [x,,z]=F.P(u,y,r);
  const layers=[[-1,0],[-.72,.692],[-.29,.957],[.29,.957],[.71,.704],[1,0]];
  lathe(out,slot,[x,z],layers.map(([y0,width])=>[y+y0*ry,width*rx,width*rz]),n,c,{rotation:Math.atan2(F.along[1],F.along[0])});
}

function buddhas(out,detail) {
  if(detail===0)return;
  const n=detail===3?16:detail===2?10:6;
  for(let i=0;i<4;i++){
    const a=north+i*tau/4,F=radial(a), r=5.19,y=upper+.38;
    box(out,'stone',F,-1.07,1.07,upper,upper+.18,r-.64,r+.69,gray);
    box(out,'carving',F,-.92,.92,upper+.18,y,r-.53,r+.56,tint(pale,.92));
    ellipsoid(out,F,'statue',0,r+.013,y+.115,.828,.434,.163,n,gray);
    ellipsoid(out,F,'statue',0,r-.123,y+.583,.391,.235,.471,n,stone);
    ellipsoid(out,F,'statue',0,r-.074,y+1.099,.266,.228,.311,n,tint(stone,1.04));
    if(detail>1){
      const robe=tint(stone,.84+.06*factor(i));
      ellipsoid(out,F,'statue',0,r-.100,y+1.32,.205,.181,.115,n,robe);
      ellipsoid(out,F,'statue',0,r-.105,y+1.46,.072,.078,.064,n,robe);
      for(const k of [-1,1]){
        ellipsoid(out,F,'statue',k*.344,r-.113,y+.551,.124,.147,.278,n,stone);
        ellipsoid(out,F,'statue',k*.216,r+.168,y+.292,.209,.168,.079,n,stone);
        ellipsoid(out,F,'statue',k*.227,r-.021,y+1.048,.050,.093,.096,n,stone);
      }
      if(detail===3){
        ellipsoid(out,F,'statue',0,r+.137,y+1.076,.044,.047,.071,10,stone);
        ellipsoid(out,F,'statue',-.06,r+.218,y+.321,.154,.064,.045,10,tint(stone,.92));
        ellipsoid(out,F,'statue',.18,r+.234,y+.209,.389,.188,.058,12,robe);
        ellipsoid(out,F,'statue',-.14,r+.242,y+.169,.419,.158,.044,12,tint(robe,1.07));
      }
    }
  }
}

function make(out,detail) {
  terrace(out,detail);
  brokenWall(out,detail);
  rail(out,detail);
  columns(out,detail);
  const northThreshold=plan.approachExtent-.15;
  stair(out,detail,north,northThreshold,radius-.14,approachGrade+.015,lower,1.47,true);
  for(let i=0;i<4;i++)stair(out,detail,north+i*tau/4,upperRadius+2.11,upperRadius-.19,lower+.028,upper,1.49,false);
  stupa(out,detail);
  buddhas(out,detail);
}

export const buildSkyline=out=>make(out,0);
export const buildDistrict=out=>make(out,1);
export const buildStreet=out=>make(out,2);
export const buildCloseup=out=>make(out,3);
export const buildMaster=buildCloseup;
