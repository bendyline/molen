import {createRequire} from 'node:module';
import {facade, fbox, lathe, quad4, rgb, tri} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../temple-plan.json' with {type:'json'};

const require=createRequire(new URL('../../../../../../../../packages/worldgen/package.json',import.meta.url));
const earcut=require('earcut').default??require('earcut');
export const surfaces={
  wall:{slot:'wall',graph:'stone_sandstone',roughness:.96},
  shaft:{slot:'roof',graph:'stone_sandstone_raw',roughness:.95},
  relief:{slot:'trim',graph:'stone_limestone_weathered',roughness:.96},
  cap:{slot:'trim',graph:'stone_limestone_raw',roughness:.96},
  floor:{slot:'foundation',graph:'stone_ashlar',roughness:.95},
  bronze:{slot:'trim',graph:'metal_bronze_cast',roughness:.76,metallic:.24},
};
const tan=rgb('b2926e'), ochre=rgb('b79a77'), pale=rgb('d5b890'), baseStone=rgb('9a7860');
const shadow=rgb('755a43'), deep=rgb('574735'), metal=rgb('917257');
const tau=Math.PI*2, tone=(c,v)=>c.map(p=>p*v);
const shade=i=>((i*61+15*(i%13)+31)%153)/153;
const mix=(a,b,t)=>a+(b-a)*t;
const {frame:{origin,along,across},rim,rimGrade,mainAxisZ:mid,platformTop:base,stairFoot,roofHeight}=site;
const horizontal=(u,z)=>origin.map((x,i)=>x+u*along[i]+z*across[i]);
const P=(u,z,y)=>{const [x,w]=horizontal(u,z);return [x,y,w];};
const plane=(x,z,dx,dz)=>facade(horizontal(x,z),along.map((v,i)=>v*dx+across[i]*dz));
const F=plane(0,0,1,0);
const box=(out,slot,u,x,z,w,y,h,c,bottom=false)=>fbox(out,slot,F,u,x,y,h,z,w,c,{bottom});

function face(out,slot,a,b,c,d,color,reverse=false){
  tri(out,slot,a,reverse?c:b,reverse?b:c,color);
  tri(out,slot,a,reverse?d:c,reverse?c:d,color);
}

function cap(out,slot,outline,y,color,underside=false){
  const ids=earcut(outline.flat());
  for(let i=0;i<ids.length;i+=3){
    const [a,b,c]=ids.slice(i,i+3).map(j=>outline[j]);
    if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))>1e-7)
      tri(out,slot,P(...a,y),P(...(underside?b:c),y),P(...(underside?c:b),y),color);
  }
}

function stair(out,u,v,z,half,low,high,n,detail){
  const count=detail===0?3:detail===1?Math.ceil(n*.62):n;
  for(let i=0;i<count;i++){
    const a=mix(u,v,i/count),b=mix(u,v,(i+1)/count);
    const x=mix(low,high,i/count),y=mix(low,high,(i+1)/count);
    const behind=detail===3?x-.01:low-.27;
    box(out,'floor',b,a,z-half,z+half,behind,y,tone(baseStone,1.03+.18*shade(i+21)));
    if(detail===3&&i%3===0){
      const grain=z+half*(shade(i+40)*1.46-.68);
      const [p,q]=[P(a-.091,grain-.012,y+.003),P(b+.019,grain-.012,y+.003)];
      face(out,'relief',p,q,P(b+.019,grain+.015,y+.003),P(a-.091,grain+.015,y+.003),tone(shadow,.91));
    }
  }
}

function terrace(out,detail){
  cap(out,'floor',rim,base,tone(baseStone,1.10));
  const slabEdge=rim[0][0]-.039;
  stair(out,stairFoot,slabEdge-.10,mid,3.60,0,base,16,detail);
  for(const s of [-1,1]){
    const a=mid+s*3.66;
    box(out,'floor',slabEdge-.071,stairFoot-1.04,a-.31,a+.31,-.22,base*.31,baseStone);
    if(detail>1)box(out,'floor',slabEdge-.09,stairFoot-2.06,a-.37,a+.37,base*.31,base*.54,tone(tan,.96));
  }
  const platformLayers=detail===0?[[.14,0],[base,-.027]]:
    [[.14,0],[.63,0],[.76,.054],[base-.36,.035],[base-.27,-.012],[base,-.027]];
  for(const [i,a] of rim.entries()){
    const b=rim[(i+1)%rim.length];
    if(i===3)continue;
    const segments=i===5?[[a,[mix(a[0],b[0],(mid-3.63-a[1])/(b[1]-a[1])),mid-3.63]],
      [[mix(a[0],b[0],(mid+3.63-a[1])/(b[1]-a[1])),mid+3.63],b]]:[[a,b]];
    for(const [m,n] of segments){
      const edge=plane(n[0],n[1],m[0]-n[0],m[1]-n[1]),length=Math.hypot(m[0]-n[0],m[1]-n[1]);
      face(out,'floor',edge.P(0,Math.min(-.17,rimGrade[(i+1)%rim.length]-.29),0),
        edge.P(length,Math.min(-.17,rimGrade[i]-.29),0),edge.P(length,.14,0),edge.P(0,.14,0),tone(baseStone,.89));
      for(let j=1;j<platformLayers.length;j++){
        const [y,d]=platformLayers[j-1],[h,e]=platformLayers[j];
        const bounded=i===2||i===4;
        const outside=bounded?Math.min(0,d):d, next=bounded?Math.min(0,e):e;
        face(out,j%3===2?'relief':'floor',edge.P(0,y,outside),edge.P(length,y,outside),edge.P(length,h,next),edge.P(0,h,next),
          tone(baseStone,.86+.18*shade(i*17+j)));
      }
      if(detail===3){
        for(let u=1.05;u<length-.96;u+=2.43){
          const b=base-1.79+.14*shade(Math.round(u*11));
          fbox(out,'relief',edge,u-.52,u+.52,b,b+.19,0,.086,tone(ochre,.93));
          fbox(out,'wall',edge,u-.44,u+.44,b+.19,b+.93,.003,.052,tone(baseStone,.82));
          for(const x of [-.3,-.08,.16,.34])
            fbox(out,'relief',edge,u+x-.032,u+x+.032,b+.22,b+.87,.026,.110,tone(tan,.87));
        }
      }
      if(detail>1&&i!==5){
        const posts=Math.ceil(length/(detail===3?2.6:5.15));
        for(let j=0;j<posts;j++){
          const u=(j+.43)*length/posts;
          fbox(out,'bronze',edge,u-.041,u+.041,base,base+.92,-.28,-.187,metal);
        }
        for(const h of detail===3?[.35,.65,.91]:[.82])
          fbox(out,'bronze',edge,0,length,base+h-.025,base+h+.036,-.268,-.183,metal);
      }
    }
  }
}

const profile=[
  [-.47,-1],[.47,-1],[.47,-.88],[.82,-.88],[.82,-.52],[1,-.52],[1,.52],[.82,.52],
  [.82,.88],[.47,.88],[.47,1],[-.47,1],[-.47,.88],[-.82,.88],[-.82,.52],[-1,.52],[-1,-.52],[-.82,-.52],
  [-.82,-.88],[-.47,-.88],
];
const square=[[-1,-1],[1,-1],[1,1],[-1,1]];
const octagon=[[-.78,-1],[.78,-1],[1,-.78],[1,.78],[.78,1],[-.78,1],[-1,.78],[-1,-.78]];
function slice(u,z,r,space,loop){
  return loop.map(([x,w])=>[u+x*r,z+w*space]);
}

function shapedLoft(out,slot,u,z,w,d,levels,loop,colors,roof=false){
  for(let j=1;j<levels.length;j++){
    const [a,ra]=levels[j-1],[b,rb]=levels[j];
    const old=slice(u,z,ra*w,ra*d,loop),now=slice(u,z,rb*w,rb*d,loop);
    for(const [i,p] of old.entries()){
      const k=(i+1)%loop.length;
      const color=tone(colors,.90+.20*shade(i*11+j+43));
      face(out,slot,P(...p,a),P(...old[k],a),P(...now[k],b),P(...now[i],b),color,true);
    }
  }
  const [y,r]=levels.at(-1);
  if(roof&&r>.006)cap(out,slot,slice(u,z,r*w,r*d,loop),y,colors);
}

function raisedRibs(out,u,z,w,d,levels,loop,main){
  for(let j=1;j<levels.length;j++){
    const [low,ra]=levels[j-1],[high,rb]=levels[j];
    const lower=slice(u,z,ra*w,ra*d,loop), upper=slice(u,z,rb*w,rb*d,loop);
    for(const [i,a] of lower.entries()){
      const k=(i+1)%loop.length,b=lower[k], length=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if(length<.58)continue;
      const x=(b[1]-a[1])/length, z=-(b[0]-a[0])/length, e=main?.125:.097;
      const p=(ring,t,y,v)=>{
        const [a,b]=[ring[i],ring[k]];
        return P(mix(a[0],b[0],t)+x*v,mix(a[1],b[1],t)+z*v,y);
      };
      const parts=main&&length>1.45?[.26,.72]:[.51];
      for(const t of parts){
        const n=Math.min(.121/length,.16), color=tone(pale,.85+.145*shade(i+j));
        face(out,'relief',p(lower,t-n,low,0),p(upper,t-n,high,0),p(upper,t,high,e),p(lower,t,low,e),color);
        face(out,'relief',p(lower,t,low,e),p(upper,t,high,e),p(upper,t+n,high,0),p(lower,t+n,low,0),tone(color,.87));
      }
    }
  }
}

function shaft(out,u,z,y,h,w,d,detail,kind){
  const small=kind==='small', central=kind==='main';
  const loop=detail===0?square:small?detail===3?square:[]:detail===1||detail===2&&!central?octagon:profile;
  const levels=detail===0?[[0,1],[.81,.57],[.965,.41]]:
    small?[[0,1],[.38,.89],[.65,.73],[.877,.54],[.965,.47]]:
    central?[[0,1],[.10,.97],[.24,.90],[.39,.85],[.56,.80],[.70,.72],[.81,.621],[.914,.514],[.966,.448]]:
    [[0,1],[.124,.99],[.25,.935],[.35,.87],[.48,.772],[.62,.67],[.73,.56],[.86,.46],[.963,.367]];
  const crownHeight=central?Math.min(2.38,h*.111):small?h*.116:Math.min(1.20,h*.133);
  const shellHeight=h-crownHeight;
  const shellScale=levels.at(-1)[0];
  const actual=levels.map(([a,b])=>[y+a*shellHeight/shellScale,b]);
  if(loop.length>0)shapedLoft(out,'shaft',u,z,w,d,actual,loop,tan,true);
  else lathe(out,'shaft',horizontal(u,z),actual.map(([a,b])=>[a,b*w,b*d]),6,tan);
  const summit=y+shellHeight,r=w*(central?.529:small?.57:.472),zR=d*(central?.531:small?.612:.482);
  const crown=detail<2?[[0,.79],[.29,1.07],[.56,.83],[1,0]]:small?
    [[0,.79],[.22,1.04],[.48,.86],[.72,.53],[.86,.42],[1,0]]:
    [[0,.75],[.109,.925],[.182,1.065],[.268,1.10],[.365,.937],[.435,.76],[.523,.681],
      [.62,.49],[.691,.31],[.754,.245],[.815,.324],[.891,.309],[.965,.147],[1,0]];
  lathe(out,'cap',horizontal(u,z),crown.map(([a,b])=>[summit+a*crownHeight,b*r,b*zR]),
    detail===3?central?32:small?8:16:detail===2?central?20:8:6,pale);
  if(detail>1&&!small){
    const rings=central?[.142,.316,.487,.68,.855]:detail===3?[.108,.175,.26,.327,.434,.514,.613,.703,.782,.88]:[.175,.327,.514,.703,.88];
    for(const t of rings){
      const a=levels.findIndex(([u])=>u>t);
      const [lo,ra]=levels[a-1],[hi,rb]=levels[a];
      const radius=mix(ra,rb,(t-lo)/(hi-lo));
      const g=y+shellHeight*t/shellScale,k=Math.min(.16,h*.016);
      shapedLoft(out,'relief',u,z,w,d,[[g-k,radius+(central?.022:.054)],[g+k,radius+(central?.013:.024)]],
        detail===3?loop:loop.length>6?loop.filter((_,i)=>i%2===0):loop,tone(pale,.89));
    }
    if(detail===3&&h>7.4)raisedRibs(out,u,z,w,d,actual,loop,central);
    if(detail===3&&central){
      for(let i=0;i<24;i++){
        const a=tau*i/24,b=a+.032,c=a-.041;
        const p=(t,rate,delta)=>P(u+Math.cos(t)*(r*rate+delta),z+Math.sin(t)*(zR*rate+delta),
          summit+crownHeight*(rate>.99?.23:.31));
        tri(out,'relief',p(a,1.071,.045),p(b,.955,.047),p(c,.968,.048),tone(ochre,.84+.177*shade(i)));
      }
    }
  }
}

function explicitPillar(out,u,z,y,h,detail,r=.24){
  const c=tone(tan,.89+.21*shade(Math.round(u*71+z*67)+5000));
  if(detail<2){
    box(out,'wall',u-r,u+r,z-r,z+r,y,y+h,c);
    return;
  }
  const layers=[[0,1.28],[.113,1.28],[.163,.83],[.278,.99],[.683,.94],
    [.752,.79],[.825,1.17],[.89,1.32],[1,1.32]];
  shapedLoft(out,'wall',u,z,r,r,layers.map(([a,b])=>[y+a*h,b]),square,c,true);
  if(detail===3){
    for(const [a,b,k] of [[.218,.261,1.12],[.616,.656,1.08],[.842,.877,1.36]]){
      box(out,'relief',u-r*k,u+r*k,z-r*k,z+r*k,y+a*h,y+b*h,tone(pale,.91));
    }
  }
}

function veranda(out,u,z,w,d,y,detail,entry=false){
  const lower=y+.18,h=2.39,roof=y+h+.19;
  const architrave=[[-.16,1.003],[0,1.042],[.125,1.08],[.245,1.11],[.43,.964],[.55,.917]];
  box(out,'floor',u-w,u+w,z-d,z+d,y-.168,lower,tone(baseStone,1.08),true);
  if(entry){
    const back=plane(u-w,z,0,-1);
    const dark=deep;
    fbox(out,'wall',back,-d,d,lower,roof-.02,-.15,.16,tone(dark,1.06),true);
  }else{
    box(out,'wall',u-w*.68,u+w*.68,z-d*.60,z+d*.60,lower,roof-.065,shadow);
  }
  for(const side of [-1,1]){
    for(const side2 of [-1,1]){
      explicitPillar(out,u+side*w*.871,z+side2*d*.858,lower,h,detail,.283);
    }
    if(detail>1){
      if(!entry)explicitPillar(out,u,z+side*d*.859,lower,h,detail,.243);
      const edge=plane(u+w*side,z,0,-side);
      fbox(out,'relief',edge,-d*.96,d*.96,roof-.26,roof-.048,-.243,.08,pale,true);
      if(detail===3)for(const v of [-.78,0,.78]){
        const at=d*v;
        fbox(out,'relief',edge,at-.133,at+.133,roof-.537,roof-.256,-.48,.127,pale);
      }
    }
  }
  shapedLoft(out,'relief',u,z,w,d,architrave.map(([a,b])=>[roof+a,b]),square,ochre,true);
}

function niche(out,F,u,y,w,h,detail,index){
  const shell=[[u-w*.41,y],[u+w*.41,y],[u+w*.40,y+h*.68],[u,y+h],[u-w*.41,y+h*.68]];
  for(let j=1;j<shell.length-1;j++){
    tri(out,'wall',F.P(...shell[0],.013),F.P(...shell[j],.013),F.P(...shell[j+1],.013),tone(shadow,.94+.12*shade(index)));
  }
  for(let i=1;i<shell.length;i++){
    const a=shell[i],b=shell[(i+1)%shell.length];
    const offset=([x,p])=>[u+(x-u)*1.17,y+h+.092+(p-y-h)*1.02];
    face(out,'relief',F.P(...b,.052),F.P(...a,.052),F.P(...offset(a),.068),F.P(...offset(b),.068),tone(pale,.88+.13*shade(index+i)));
  }
  if(detail===3){
    const s=w*.187, spine=u+(shade(index+10)-.5)*s*.61,pin=y+h*.211;
    const shoulders=y+h*.61,crown=y+h*.803, boss=h*.084;
    const layer=[[spine-s*.74,pin],[spine+s*.78,pin+.01],[spine+s*.71,shoulders-.13*h],
      [spine+s*.50,shoulders],[spine-s*.50,shoulders],[spine-s*.73,shoulders-.113*h]];
    for(let i=0;i<layer.length;i++){
      const j=(i+1)%layer.length;
      tri(out,'relief',F.P(...layer[i],.056),F.P(...layer[j],.056),F.P(spine,shoulders-h*.121,.128),
        tone(pale,.81+shade(index+i)*.2));
    }
    for(let i=0;i<6;i++){
      const a=tau*i/6,b=tau*(i+1)/6;
      tri(out,'relief',F.P(spine+boss*Math.cos(a)*.72,crown+boss*Math.sin(a),.079),
        F.P(spine+boss*Math.cos(b)*.72,crown+boss*Math.sin(b),.079),F.P(spine,crown,.132),tone(pale,1.013));
    }
    const turn=index%2===0?1:-1;
    tri(out,'relief',F.P(spine,shoulders-.052,.093),F.P(spine+turn*s*1.35,shoulders-.267*h,.10),
      F.P(spine+turn*s*.81,pin+.112,.093),tone(pale,.91));
  }
}

const bodySections=[
  {u:10.28,z:mid,w:4.98,d:4.63,y:base,h:7.94},
  {u:16.54,z:mid,w:2.88,d:3.22,y:base,h:7.88},
  {u:22.08,z:mid,w:4.29,d:5.30,y:base,h:8.32},
  {u:29.28,z:mid,w:3.73,d:3.87,y:base,h:7.79},
];

function walls(out,detail){
  for(const [index,{u,z,w,d,y,h}] of bodySections.entries()){
    const plan=detail===0?square:profile;
    const tiers=detail===0?[[0,1],[.19,.94],[1,.89]]:
      detail===1?[[0,1],[.075,1.057],[.23,.94],[.32,.99],[.88,.94],[1,.92]]:
      detail===2?[[0,1.022],[.075,1.051],[.144,1.013],[.237,.956],[.261,1.016],[.356,.938],
        [.67,.938],[.705,.989],[.819,.993],[.965,.968],[1,.931]]:
      [[0,1.022],[.072,1.051],[.106,1.051],[.123,1.006],[.154,1.017],[.184,.965],
        [.237,.956],[.261,1.016],[.314,.982],[.356,.938],[.67,.938],[.705,.989],
        [.788,.956],[.819,.993],[.848,.969],[.925,.929],[.965,.968],[1,.931]];
    const layers=tiers.map(([a,b])=>[y+a*h,b]);
    shapedLoft(out,'wall',u,z,w,d,layers,plan,tan,true);
    if(detail===0)continue;
    for(const v of detail===1?[.339,.806]:detail===2?[.148,.353,.66,.917]:[.148,.238,.353,.499,.66,.802,.917]){
      const x=y+h*v;
      const idx=tiers.findIndex(([a])=>a>v);
      const [low,a]=tiers[idx-1],[high,b]=tiers[idx],r=mix(a,b,(v-low)/(high-low));
      shapedLoft(out,'relief',u,z,w,d,[[x-.08,r+.019],[x+.081,r+.014]],plan,pale);
    }
    if(detail>1){
      const contour=slice(u,z,.938*w,.938*d,profile);
      for(const [i,a] of contour.entries()){
        const b=contour[(i+1)%contour.length], length=Math.hypot(a[0]-b[0],a[1]-b[1]);
        if(length<(detail===3?.61:1.38))continue;
        const F=plane(b[0],b[1],a[0]-b[0],a[1]-b[1]);
        const count=Math.max(1,Math.round(length/(detail===3?.795:1.13)));
        for(const q of detail===3?[.375,.533]:[.45]){
          const top=y+q*h;
          for(let j=0;j<count;j++){
            niche(out,F,(j+.5)*length/count,top,length/count*.79,detail===3?1.03:.91,detail,123*index+j+i*5+Math.round(q*100));
          }
        }
      }
    }
  }
  const verandas=[[35.92,mid,2.12,2.72,true],[23.5,mid-5.49,1.63,1.51,false],[23.5,mid+5.49,1.63,1.51,false],
    [11.5,mid-4.33,1.74,1.38,false],[11.5,mid+4.33,1.74,1.38,false]];
  for(const [i,[u,z,w,d,entry]] of verandas.entries()){
    if(detail<2&&i>2)continue;
    const y=base+4.91;
    const lower=(entry?1.28:1)*w;
    if(entry){
      for(const s of [-1,1]){
        const center=z+s*d*.71;
        box(out,'wall',u-lower,u+lower,center-d*.23,center+d*.23,base,y-.075,tan);
      }
    }else shapedLoft(out,'wall',u,z,w,d,[[base,.937],[base+.81,1.008],[base+1.68,.92],
      [base+3.15,.95],[y,.96]],detail===0?square:profile,ochre,true);
    veranda(out,u,z,w,d,y,detail,entry);
  }
  stair(out,42.34,37.68,mid,1.62,base,base+5.09,14,detail);
  if(detail>0){
    for(const s of [-1,1]){
      const z=mid+s*1.823;
      box(out,'wall',38.19,40.87,z-.243,z+.243,base,base+2.36,baseStone);
      box(out,'relief',38.11,41.11,z-.261,z+.261,base+2.36,base+2.55,pale);
    }
  }
}

function roofs(out,detail){
  const main=[10.28,mid,base+7.72,roofHeight-(base+7.72),4.85,4.60];
  shaft(out,...main,detail,'main');
  for(const [u,y,top,w,d] of [[17.01,base+7.67,27.19,2.75,2.95],[22.0,base+7.73,23.36,4.31,4.90],
    [29.28,base+7.70,19.91,3.64,3.72],[35.91,base+7.77,16.61,2.49,2.73]]){
    shaft(out,u,mid,y,top-y,w,d,detail,'body');
  }
  if(detail===0){
    shaft(out,10.26,mid+3.7,base+7.45,13.2,2.02,2.06,0,'body');
    return;
  }
  for(const [u,y,h,w,d] of [[6.84,base+7.31,16.1,1.48,1.37],[11.33,base+7.45,18.22,1.86,1.49],
    [16.76,base+7.87,12.97,1.40,1.49],[22.02,base+7.58,8.76,2.13,2.05]]){
    for(const s of [-1,1]){
      const offset=u>20?4.63:u>14?3.08:4.06;
      shaft(out,u,mid+s*offset,y,h,w,d,detail===1?0:detail,'body');
      if(detail>1){
        const layers=detail===3?[[base,.92],[base+.58,.99],[base+.76,.92],[base+1.58,.90],[base+1.71,.96],
          [base+2.93,.88],[base+3.02,.92],[base+4.03,.91],[base+4.22,.96],[base+5.22,.93],[base+5.36,.974],[y,1]]:
          [[base,.92],[base+1.59,.90],[base+1.72,.94],[base+4.18,.91],[y,1]];
        shapedLoft(out,'wall',u,mid+s*offset,w*.98,d*.91,layers,detail===3?octagon:square,tan,true);
      }
    }
  }
  if(detail>1){
    const layers=[[base+7.52,3.48,4.31],[base+13.7,3.06,3.79],[base+19.24,2.65,3.18]];
    for(const [i,[y,h,r]] of layers.entries())for(const [j,direction] of [[0,[1,0]],[1,[0,1]],[2,[-1,0]],[3,[0,-1]]]){
      if(detail===2&&i===2)continue;
      const [a,b]=direction;
      const offsets=detail===3?[-.95,0,.95]:[0];
      for(const s of offsets){
        const w=i===0?.73:i===1?.59:.441,c=1-.131*Math.abs(s),jiggle=.08*shade(i*15+j);
        shaft(out,10.28+a*(r+jiggle)-b*s,mid+b*r+a*s,y,h*c,w,w*.84,detail,'small');
      }
    }
    for(const [u,y,w,d,h] of [[23.0,base+9.71,2.51,3.51,2.66],[28.83,base+8.91,2.25,2.84,2.32],
      [35.93,base+8.34,1.65,1.77,1.91]]){
      for(const s of [-1,1]){
        for(const t of detail===3?[-.96,.23,1.15]:[.25]){
          shaft(out,u+t*w*.65,mid+s*d,y,h*(1.09-.12*Math.abs(t)),.566,.619,detail,'small');
        }
      }
    }
  }
}

function build(out,detail){
  terrace(out,detail);
  walls(out,detail);
  roofs(out,detail);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;
