import {createRequire} from 'node:module';
import {facade, fan, fbox, lathe, opening, pointedArch, quad4, tri, wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../terminus-plan.json' with {type:'json'};

const require=createRequire(new URL('../../../../../../../../packages/worldgen/package.json',import.meta.url));
const earcut=require('earcut').default??require('earcut');
export const surfaces={
  wall:{slot:'wall',graph:'stone_sandstone_raw',roughness:.94},
  trim:{slot:'trim',graph:'stone_limestone_weathered',roughness:.94},
  base:{slot:'foundation',graph:'stone_ashlar',roughness:.95},
  roof:{slot:'roof',graph:'tile_flat',roughness:.94},
  slate:{slot:'roof',graph:'stone_basalt_raw',roughness:.91},
  glass:{slot:'window',localRef:'local:shaded-terminus-openings',name:'Shaded terminus openings',roughness:.72,metallic:.025},
};

const ochre=[.656,.413,.213], lime=[.813,.722,.544], shadow=[.243,.205,.148];
const stone=[.412,.346,.251], tile=[.474,.210,.122], slate=[.334,.305,.248];
const windowDark=[.103,.132,.130], glassBlue=[.314,.426,.432], clockWhite=[.949,.927,.821];
const {outline,nativeFrame:r,frame:{origin,along,into},grades,dome}=site;
const eave=18.53,tau=Math.PI*2;
const X=(u,d)=>origin.map((v,i)=>v+u*along[i]+d*into[i]);
const P=(u,d,y)=>{const [x,z]=X(u,d);return [x,y,z];};
const tone=(c,s)=>c.map(x=>x*s);
const mix=(a,b,t)=>a+(b-a)*t;
const shade=i=>((i*53+31*(i%13)+37)%151)/150;
const front=(u,d)=>facade(X(u,d),along);
const box=(out,slot,u,v,d,e,y,z,c)=>fbox(out,slot,front(0,0),u,v,y,z,-e,-d,c);

function skin(out,slot,a,b,c,d,color,reverse=false){
  if(reverse){tri(out,slot,a,c,b,color);tri(out,slot,a,d,c,color);}
  else{tri(out,slot,a,b,c,color);tri(out,slot,a,c,d,color);}
}

function cap(out,slot,points,color){
  const ids=earcut(points.flatMap(([x,,z])=>[x,z]));
  for(let i=0;i<ids.length;i+=3){
    let [a,b,c]=ids.slice(i,i+3).map(j=>points[j]);
    if((b[2]-a[2])*(c[0]-a[0]) < (b[0]-a[0])*(c[2]-a[2]))[b,c]=[c,b];
    tri(out,slot,a,b,c,color);
  }
}

function niche(u,y,w,h,segments){
  const half=w*.5, rise=Math.min(h*.49,half*1.36), at=y+h-rise;
  return [[u-half,y],[u+half,y],...pointedArch(half,rise,segments).reverse().map(([x,q])=>[u+x,at+q])];
}

function planarFace(out,slot,F,ring,holes,d,tint){
  const points=[...ring,...holes.flat()], indices=[];
  let offset=ring.length;
  for(const h of holes){indices.push(offset);offset+=h.length;}
  const values=earcut(points.flat(),indices);
  for(let i=0;i<values.length;i+=3){
    const [a,b,c]=values.slice(i,i+3).map(j=>points[j]);
    if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<1e-6)continue;
    const p=[a,b,c].map(p=>F.P(...p,d));
    tri(out,slot,...p,tint);
  }
}

function archWindow(out,F,item,detail){
  const {u,y,w,h,loop,style,ornate,hood}=item, reveal=style==='entry'?.73:style==='gallery'?.49:.30;
  const around=detail===3?.109:.075, top=y+h, spans=loop.length;
  const pane=style==='entry'||style==='gallery'?windowDark:tone(glassBlue,style==='upper'?.83:.68);
  planarFace(out,'glass',F,loop,[],-reveal,pane);
  for(let i=0;i<spans;i++){
    const a=loop[i],b=loop[(i+1)%spans];
    if(detail===3||(detail===2&&ornate)){
      quad4(out,'wall',F.P(...b,0),F.P(...a,0),F.P(...a,-reveal),F.P(...b,-reveal),tone(ochre,.76+.16*shade(i)));
    }
    if(detail<2||i===0||(detail===2&&!ornate))continue;
    const s=a.map((x,k)=>x+(k===0?(x-u)/(w*.5):Math.sign(x-y-h*.46))*around);
    const t=b.map((x,k)=>x+(k===0?(x-u)/(w*.5):Math.sign(x-y-h*.46))*around);
    const lintel=i===1||i===spans-1?lime:tone(lime,.79+.22*(i%3===0));
    skin(out,'trim',F.P(...a,.041),F.P(...b,.041),F.P(...t,.065),F.P(...s,.065),lintel,true);
  }
  if(detail===3){
    const c=style==='entry'?lime:tone(lime,.96);
    fbox(out,'trim',F,u-w*.53,u+w*.53,y-.10,y+.025,-.035,.154,c);
    if(style!=='entry'&&style!=='gallery'){
      const d=-reveal+.049;
      quad4(out,'trim',F.P(u-.035,y+.05,d),F.P(u+.035,y+.05,d),F.P(u+.035,top-h*.28,d),F.P(u-.035,top-h*.28,d),c);
      quad4(out,'trim',F.P(u-w*.487,y+h*.397,d),F.P(u+w*.487,y+h*.397,d),F.P(u+w*.487,y+h*.434,d),F.P(u-w*.487,y+h*.434,d),c);
    }
  }
  if(detail===3&&ornate&&style==='upper'){
    for(const s of [-1,1]){
      const a=u+s*w*.515;
      fbox(out,'trim',F,a-.026,a+.026,y+.08,y+h*.62,-.014,.101,tone(lime,.9));
      fbox(out,'trim',F,a-.062,a+.062,y+h*.58,y+h*.63,.014,.111,lime);
    }
  }
  if(detail>1&&hood){
    const topPart=loop.slice(2);
    for(let i=0;i<topPart.length-1;i++){
      const a=topPart[i],b=topPart[i+1];
      const extend=([x,y])=>[u+(x-u)*1.235,top+.16+(y-top)*1.20];
      skin(out,'base',F.P(...a,.105),F.P(...b,.105),F.P(...extend(b),.146),F.P(...extend(a),.146),
        tone(i%2===0?stone:lime,detail===2?.96:.865),true);
    }
  }
}

const courtyard=new Set([5,6,7,8,10,11,12,13]);
const grandEnds=new Set([3,4,14]);
const traceBands=[1.37,4.36,8.83,13.59,17.51,18.41];

function wallWindows(out,F,edge,detail){
  const length=F.length,isCourt=courtyard.has(edge),front=grandEnds.has(edge),central=edge===9;
  const b=u=>mix(grades[(edge+1)%outline.length],grades[edge],u/length);
  const lower=u=>Math.min(-.42,b(u))-.405;
  const outer=[[0,lower(0)],[length,lower(length)],[length,eave],[0,eave]];
  const items=[];
  if(length>=4.3 && (detail>0||edge>3)){
    const spacing=front?6.15:detail===2?6.18:isCourt?3.96:5.1;
    const count=Math.max(1,Math.round((length-.8)/spacing));
    const classList=detail===0?[{y:9.1,h:2.92,w:1.73,style:'upper'}]:detail===1?
      [{y:1.84,h:3.34,w:2.13,style:'entry'},{y:10.03,h:3.45,w:1.75,style:'upper'}]:
      [{y:0.55,h:3.54,w:2.29,style:'entry'},{y:5.22,h:3.16,w:1.98,style:'lower'},
        {y:9.56,h:3.59,w:2.04,style:'upper'},{y:14.10,h:3.10,w:1.69,style:'gallery'}];
    const rows=classList.filter(({style})=>{
      if(detail===1&&edge<=3)return style==='upper';
      if(detail===2&&(edge<=3||edge===5||edge===13))return style==='lower'||style==='upper';
      if(detail===2)return style!=='gallery';
      return true;
    });
    for(let k=0;k<count;k++){
      const u=length*(k+.5)/count;
      for(const {y,h,w,style} of rows){
        const entryY=style==='entry'?Math.min(y,b(u)+.19):y;
        const entryH=style==='entry'?h+Math.min(1.43,Math.max(0,y-entryY)):h;
        const wide=Math.min(length/count*.66,w*(front?1.38:central?1.076:1));
        const a=wide*.5,z=entryY+entryH;
        const loop=detail===0?[[u-a,entryY],[u+a,entryY],[u+a,z],[u-a,z]]:
          detail<3?[[u-a,entryY],[u+a,entryY],[u+a,z-.62],[u,z],[u-a,z-.62]]:
            niche(u,entryY,wide,entryH,5);
        const ornate=detail===2?front||central||edge===6||edge===12:edge!==3&&edge>=4;
        items.push({u,y:entryY,w:wide,h:entryH,loop,style,ornate,hood:front||central||edge===6||edge===12});
      }
    }
  }
  planarFace(out,'wall',F,outer,items.map(p=>p.loop),0,tone(ochre,.925+.09*shade(edge+7)));
  for(const item of items)archWindow(out,F,item,detail);
  if(detail===0)return;
  for(const y of detail===1?[8.86,18.43]:traceBands){
    fbox(out,y<1.5?'base':'trim',F,.01,length-.01,y-.081,y+.062,-.055,y===18.41?.258:.14,tone(lime,y===8.83?.90:.98));
  }
  if(detail>1&&length>5.5&&(detail===3||edge>=4)){
    const columns=Math.round(length/(front?5.86:detail===2?8.24:4.43));
    for(let i=1;i<columns;i++){
      const u=length*i/columns;
      const y0=Math.max(b(u)+.68,4.67), y1=isCourt?16.92:17.52;
      for(const [a,h,width,depth] of [[y0,.26,.38,.246],[y0+.26,y1-y0-.26,.19,.161],[y1,.33,.43,.232]]){
        fbox(out,'trim',F,u-width*.5,u+width*.5,a,a+h,-.026,depth,tone(lime,.95));
      }
      if(detail===3){
        fbox(out,'base',F,u-.198,u+.198,8.56,8.84,-.018,.237,shade(i)>.65?stone:lime);
        for(const height of [8.91,13.75,17.55])fbox(out,'trim',F,u-.128,u+.128,height,height+.16,.029,.275,lime);
      }
    }
  }
  if(detail>1&&(front||central||edge===6||edge===12)){
    for(const y of [4.62,9.125,13.88,17.88]){
      fbox(out,'base',F,.02,length-.02,y-.08,y+.084,.012,.182,tone(stone,.87));
      if(detail===3)for(let u=.31;u<length-.3;u+=.68){
        const color=tone(lime,.925+.085*shade(Math.round(u*10)));
        skin(out,'trim',F.P(u-.1,y-.104,.213),F.P(u+.1,y-.104,.213),
          F.P(u+.1,y+.016,.257),F.P(u-.1,y+.016,.257),color);
        skin(out,'trim',F.P(u-.1,y+.016,.257),F.P(u+.1,y+.016,.257),
          F.P(u+.1,y+.033,.140),F.P(u-.1,y+.033,.140),tone(color,.91));
      }
    }
  }
}

function shells(out,detail){
  for(let edge=0;edge<outline.length;edge++){
    const a=outline[(edge+1)%outline.length],b=outline[edge],F=wallFace(a,b);
    wallWindows(out,F,edge,detail);
  }
  cap(out,'base',r.map(([u,d])=>P(u,d,eave)),stone);
}

function gables(out,detail){
  const northLength=r[14][0],southStart=r[5][0],east=r[1][1],low=eave-.03;
  function wing(a,b,d0,d1,rise){
    const c=(a+b)*.5,y=low+rise;
    skin(out,'roof',P(a,d0,low),P(a,d1,low),P(c,d1,y),P(c,d0,y),tile,true);
    skin(out,'roof',P(c,d0,y),P(c,d1,y),P(b,d1,low),P(b,d0,low),tone(tile,.97),true);
    tri(out,'wall',P(a,d0,low),P(c,d0,y),P(b,d0,low),ochre);
    tri(out,'wall',P(b,d1,low),P(c,d1,y),P(a,d1,low),ochre);
  }
  wing(.013,northLength-.016,.13,east-.12,5.97);
  wing(southStart+.021,r[4][0]-.031,.12,east-.11,5.92);
  const a=northLength-.1,b=southStart+.07,near=33.4,far=east-.09,spine=(near+far)*.5,y=low+5.12;
  skin(out,'roof',P(a,near,low),P(b,near,low),P(b,spine,y),P(a,spine,y),tile);
  skin(out,'roof',P(a,spine,y),P(b,spine,y),P(b,far,low),P(a,far,low),tone(tile,.95));
  if(detail>1){
    // Roof ridge caps keep the broad silhouette visible over the narrow façade bays.
    box(out,'roof',northLength/2-.17,northLength/2+.17,.27,east-.22,low+5.84,low+6.05,tile);
    box(out,'roof',(southStart+r[4][0])/2-.17,(southStart+r[4][0])/2+.17,.23,east-.22,low+5.8,low+6.03,tile);
    box(out,'roof',a,b,spine-.16,spine+.16,y-.05,y+.135,tile);
  }
}

function rosette(out,F,u,y,radius,detail,clock=false){
  const n=detail>2?24:detail===2?16:10;
  const point=(t,rad,d=.067)=>F.P(u+rad*Math.cos(t),y+rad*Math.sin(t),d);
  const ring=Array.from({length:n},(_,i)=>point(i*tau/n,radius));
  fan(out,clock?'trim':'glass',ring,clock?clockWhite:tone(windowDark,1.17));
  for(let i=0;i<n;i++){
    const a=i*tau/n,b=(i+1)*tau/n;
    skin(out,'trim',point(a,radius*.91,.115),point(a,radius*1.056,.176),point(b,radius*1.055,.176),point(b,radius*.909,.115),lime);
  }
  if(clock){
    const ink=tone(windowDark,.39),dot=F.P(u,y,.265);
    for(const a of [Math.PI*.45,Math.PI*1.30]){
      const length=radius*(a>2?.60:.74), c=Math.cos(a),s=Math.sin(a),h=radius*.079;
      const start=dot, end=point(a,length,.265);
      const offset=([x,y,z],k)=>[x-k*h*s*F.along[0],y+k*h*c,z-k*h*s*F.along[1]];
      skin(out,'slate',offset(start,1),offset(start,-1),offset(end,-.30),offset(end,.30),ink);
    }
    if(detail>1)for(let i=0;i<12;i++){
      const a=i*tau/12;
      skin(out,'slate',point(a+.044,radius*.72,.23),point(a-.044,radius*.72,.23),point(a-.043,radius*.86,.23),point(a+.043,radius*.86,.23),ink);
    }
  }else if(detail>1){
    for(let i=0;i<8;i++){
      const a=i*tau/8,b=a+.158;
      tri(out,'trim',point(a,radius*.25,.138),point(a+.039,radius*.87,.142),point(b,radius*.79,.139),lime);
    }
    fan(out,'trim',Array.from({length:8},(_,i)=>point(i*tau/8,radius*.25,.17)),lime);
  }
}

function thinnedGable(out,u,d,width,y0,y1,detail,hasClock=false){
  const F=front(u,d);
  const s=width*.5;
  const row=[[-s,y0],[s,y0],[s,y0+.51],[0,y1],[-s,y0+.51]];
  planarFace(out,'wall',F,row,[],0,ochre);
  const roofOffset=hasClock?6.3:1.6;
  skin(out,'roof',F.P(-s,y0+.51,0),F.P(0,y1,0),F.P(0,y1-.08,-roofOffset),F.P(-s,y0+.45,-roofOffset),tile);
  skin(out,'roof',F.P(s,y0+.51,0),F.P(s,y0+.45,-roofOffset),F.P(0,y1-.08,-roofOffset),F.P(0,y1,0),tile);
  if(detail===0)return;
  const mid=y0+(y1-y0)*.375;
  rosette(out,F,0,mid,hasClock?1.01:1.49,detail,hasClock);
  for(const a of [-1,1]){
    const side=[F.P(a*s,y0+.38,.075),F.P(0,y1,.103),F.P(0,y1+.23,.099),F.P(a*s,y0+.67,.075)];
    skin(out,'trim',...side,lime,a===1);
    if(detail>1)for(let j=1;j<(detail===3?10:5);j++){
      const rate=j/(detail===3?10:5),x=a*s*rate,y=mix(y1,y0+.65,rate);
      fbox(out,'trim',F,x-.097,x+.097,y+.063,y+.31,.031,.21,lime);
    }
  }
  if(detail>1&&!hasClock){
    fbox(out,'base',F,-.64,.64,y1-.15,y1+.34,.032,.317,stone);
    fbox(out,'trim',F,-.45,.45,y1+.34,y1+.62,.054,.281,lime);
    const [x,z]=X(u,d+.26);
    lathe(out,'trim',[x,z],[[y1+.62,.33,.24],[y1+.91,.29,.22],[y1+1.33,.24,.23],
      [y1+1.58,.36,.25],[y1+1.96,.11,.095],[y1+2.09,0,0]],detail===3?7:5,lime);
  }
}

function ornamentedStorey(out,F,u,y,w,h,detail){
  if(detail===1){
    const q=w*.5;
    planarFace(out,'glass',F,[[u-q,y],[u+q,y],[u+q,y+h-.64],[u,y+h],[u-q,y+h-.64]],[],.045,glassBlue);
    return;
  }
  if(detail===2){
    const q=w*.5,z=y+h;
    const loop=[[u-q,y],[u+q,y],[u+q,z-q],[u,z],[u-q,z-q]];
    planarFace(out,'glass',F,loop,[],.075,glassBlue);
    for(let i=1;i<loop.length;i++){
      const a=loop[i],b=loop[(i+1)%loop.length];
      const offset=([s,t])=>[s+Math.sign(s-u)*.111,t+Math.sign(t-y)*.111];
      skin(out,'trim',F.P(...a,.082),F.P(...b,.082),F.P(...offset(b),.102),F.P(...offset(a),.102),lime,true);
    }
    return;
  }
  opening(out,F,u,y,w,h,{head:'pointed',rise:w*.84,glassSlot:'glass',frameSlot:'trim',glass:glassBlue,
    frame:lime,frameWidth:detail>1?.102:.075,frameDepth:.12,mullions:detail>1?2:1,sill:detail>1,d:.04});
  if(detail>1)for(const s of [-1,1]){
    const side=u+s*(w*.5+.18);
    fbox(out,'trim',F,side-.055,side+.055,y+.07,y+h*.69,.012,.168,tone(lime,.95));
    fbox(out,'trim',F,side-.122,side+.122,y+h*.65,y+h*.78,.014,.173,lime);
  }
}

function turret(out,u,d,base,radius,top,detail,major){
  const [x,z]=X(u,d),n=detail===3?12:detail===2?8:detail===0?5:6;
  const r=radius;
  const shape=detail===0?[[base,r,r],[top-7.0,r,r],[top,0,0]]:detail===1?
    [[base,r*.94,r*.94],[top-9.2,r,r],[top-7.4,r*1.04,r*1.04]]:
    [[base,r*.93,r*.93],[top-10.75,r,r],[top-10.64,r*1.12,r*1.12],[top-10.41,r*1.12,r*1.12],
      [top-9.9,r*.98,r*.98],[top-7.82,r*.98,r*.98],[top-7.71,r*1.09,r*1.09],[top-7.41,r*1.10,r*1.1],
      [top-7.21,r*.91,r*.91]];
  lathe(out,'wall',[x,z],shape,n,ochre);
  if(detail===0)return;
  const profile=detail===1?[[top-7.34,r*1.015],[top-4.9,r*.65],[top-1.5,r*.16],[top,0]]:major?
    [[top-7.34,r*1.015],[top-6.07,r*.842],[top-4.62,r*.622],[top-2.88,r*.399],[top-1.54,r*.235],[top-.60,r*.094],[top,0]]:
    [[top-7.32,r*.96],[top-5.70,r*.67],[top-3.71,r*.46],[top-1.65,r*.183],[top,0]];
  lathe(out,'slate',[x,z],profile.map(([y,b])=>[y,b,b]),n,tone(slate,major?1.18:1.02));
  if(detail>1){
    const rims=detail===2?2:major?5:3;
    for(let i=0;i<rims;i++){
      const at=mix(top-6.99,top-2.76,i/rims),rad=r*mix(.969,.445,i/rims);
      lathe(out,'trim',[x,z],[[at-.097,rad,rad],[at+.038,rad,rad]],n,tone(lime,.84),{capTop:false});
    }
  }
}

function wingTowers(out,detail){
  const u=[2.38,r[14][0]-2.60,r[5][0]+2.51,r[4][0]-2.61];
  for(const [i,x] of u.entries()){
    const base=Math.min(-2.8,(grades[i<2?14:4]+grades[i<2?0:5])*.5-.16);
    const y=detail===0?25.1:24.04;
    box(out,'wall',x-2.25,x+2.25,.22,5.25,base,y,ochre);
    turret(out,x,2.56,20.68,1.88,33.52,detail,true);
    if(detail>0){
      const F=front(x,.244);
      for(const [y,w,h] of [[5.8,1.96,2.98],[10.2,2.02,3.25],[15.05,2.88,4.95]])ornamentedStorey(out,F,0,y,w,h,detail);
      fbox(out,'trim',F,-2.21,2.21,19.9,20.12,.028,.210,lime);
      if(detail>1){
        for(const [y,t,w] of [[4.26,.17,2.26],[8.73,.24,2.32],[13.65,.23,2.31],[20.28,.25,2.38],[23.62,.25,2.31]]){
          box(out,'base',x-w,x+w,.047,5.51,y,y+t,tone(stone,.94));
          box(out,'trim',x-w-.036,x+w+.036,.014,5.55,y+t,y+t+.084,lime);
        }
        for(const q of [-1,1]){
          const u=x+q*1.72;
          turret(out,u,1.29,17.62,.55,28.58,detail,false);
          const [tx,tz]=X(x+q*2.02,.50);
          for(const [g,v] of [[4.54,8.68],[9.01,13.61],[13.95,18.84]]){
            lathe(out,'trim',[tx,tz],[[g,.31,.31],[g+.16,.25,.25],[v-.19,.16,.16],
              [v,.32,.32]],detail===3?8:5,tone(lime,.93));
          }
        }
      }
    }
  }
  for(const m of [r[14][0]/2,(r[5][0]+r[4][0])*.5])thinnedGable(out,m,.075,17.33,16.89,26.28,detail);
}

function rotundas(out,detail){
  for(const u of [22.98,81.20]){
    const d=27.92,[x,z]=X(u,d),n=[8,8,12,24][detail];
    lathe(out,'wall',[x,z],[[9.18,2.44,2.44],[19.18,2.43,2.43],[19.29,2.63,2.63],[19.63,2.63,2.63]],n,ochre);
    lathe(out,'slate',[x,z],[[19.57,2.61,2.61],[20.31,2.52,2.52],[21.02,2.22,2.22],[21.72,1.70,1.70],
      [22.13,.94,.94],[22.33,.33,.33],[22.76,.13,.13],[23.12,0,0]],n,slate);
    if(detail>1){
      for(let i=0;i<8;i++){
        const a=(i+.5)*tau/8,
          F=facade([x+Math.cos(a)*2.32,z+Math.sin(a)*2.32],[Math.sin(a),-Math.cos(a)]);
        ornamentedStorey(out,F,0,15.27,1.10,2.93,detail);
      }
    }
  }
}

function forecourtRooflets(out,detail){
  for(const u of [30.8,37.5,64.1,71.5]){
    const y=eave-.06,d=33.78,F=front(u,d);
    const gable=[[-1.09,y],[1.09,y],[1.09,y+1.32],[0,y+2.53],[-1.09,y+1.32]];
    planarFace(out,'wall',F,gable,[],0,ochre);
    skin(out,'roof',F.P(-1.13,y+1.30,0),F.P(0,y+2.60,0),F.P(0,y+2.44,-4.13),F.P(-1.13,y+1.43,-3.42),tile);
    skin(out,'roof',F.P(1.13,y+1.30,0),F.P(1.13,y+1.43,-3.42),F.P(0,y+2.44,-4.13),F.P(0,y+2.60,0),tile);
    ornamentedStorey(out,F,0,y+.16,.67,1.05,Math.min(detail,2));
    if(detail===3)fbox(out,'base',F,-.16,.16,y+2.41,y+2.92,.02,.19,stone);
  }
}

const domeLayers=[[33.65,5.51],[34.34,5.49],[35.21,5.24],[36.10,4.81],[36.98,4.32],
  [37.76,3.64],[38.42,2.89],[39.06,2.02],[39.51,1.18],[39.76,.59]];

function progressFigure(out,u,d,detail){
  const [x,z]=X(u,d),base=40.02;
  lathe(out,'trim',[x,z],[[39.65,.57,.57],[39.91,.56,.56],[base,.40,.40]],8,tone(lime,.94));
  const body=detail<2?[[base,.29],[40.86,.26],[41.96,.28],[42.35,0]]:
    [[base,.32],[40.24,.32],[40.56,.286],[40.94,.265],[41.18,.23],[41.58,.293],[41.86,.293],[42.05,.17],
      [42.18,.146],[42.27,.165],[42.45,.154],[42.56,.076],[42.60,0]];
  lathe(out,'trim',[x,z],body.map(([y,b])=>[y,b,b*.69]),detail<2?6:16,tone(lime,1.03));
  const [ax,az]=X(u-.347,d-.04);
  lathe(out,'trim',[ax,az],[[41.35,.115,.115],[41.83,.142,.142],[42.29,.075,.075],[42.79,.076,.076]],8,lime);
  lathe(out,'slate',[ax,az],[[42.68,.035,.035],[43.30,.034,.034],[43.46,.11,.11],[43.59,0,0]],8,tone(stone,.86));
  if(detail>1){
    const F=front(u,d-.285);
    const wheel=(n,r,depth)=>Array.from({length:n},(_,i)=>F.P(-.39+r*Math.cos(i*tau/n),40.83+r*Math.sin(i*tau/n),depth));
    fan(out,'slate',wheel(10,.364,0),shade(10)>.6?stone:shadow);
    for(const i of [0,2,4,6,8]){
      const a=i*tau/10;
      tri(out,'trim',F.P(-.39,40.83,.022),F.P(-.39+.32*Math.cos(a),40.83+.32*Math.sin(a),.024),F.P(-.39+.25*Math.cos(a+.13),40.83+.25*Math.sin(a+.13),.024),lime);
    }
    const folds=detail===3?9:4;
    for(let j=0;j<folds;j++){
      const x=mix(-.258,.258,(j+.4)/folds),a=40.16+shade(j)*.45,y=41.66+shade(j+4)*.23;
      tri(out,'trim',F.P(x,a,.020),F.P(x+.022,y,-.006),F.P(x-.022,a+.75,.019),tone(lime,.86+shade(j)*.14));
    }
  }
}

function towerDome(out,detail){
  const [u,d]=dome,[x,z]=X(u,d),n=8,turn=Math.PI/8;
  thinnedGable(out,u,r[9][1]-.035,12.63,17.12,26.26,detail,true);
  const base=detail===0?[[18.25,5.69],[33.64,5.52]]:
    [[18.32,5.74],[23.12,5.74],[23.21,5.95],[23.46,5.95],[23.58,5.59],[31.16,5.59],[31.30,5.84],[31.61,5.84],[31.73,5.58],[33.70,5.53]];
  lathe(out,'wall',[x,z],base.map(([y,r])=>[y,r,r]),n,ochre,{rotation:turn});
  const rings=detail===0?domeLayers.filter((_,i)=>i%3===0||i===domeLayers.length-1):domeLayers;
  lathe(out,'slate',[x,z],rings.map(([y,r])=>[y,r,r]),n,tone(slate,1.07),{rotation:turn});
  if(detail>0){
    for(let i=0;i<n;i++){
      const a=turn+(i+.5)*tau/n;
      const r=5.19, F=facade([x+Math.cos(a)*r,z+Math.sin(a)*r],[Math.sin(a),-Math.cos(a)]);
      ornamentedStorey(out,F,0,24.31,2.41,7.02,detail);
      if(detail>1)rosette(out,F,0,30.00,.50,detail);
    }
  }
  if(detail>1){
    for(let i=0;i<n;i++){
      const a=turn+i*tau/n,s=Math.sin(a),c=Math.cos(a);
      const point=(u,y,r)=>[x+r*c+u*s,y,z+r*s-u*c];
      for(let k=0;k<domeLayers.length-1;k++){
        const [y,r]=domeLayers[k],[h,t]=domeLayers[k+1];
        skin(out,'trim',point(-.113,y,r+.072),point(.113,y,r+.072),point(.085,h,t+.081),point(-.085,h,t+.081),tone(lime,.79));
        if(detail===3){
          const f=mix(r,t,.37), v=mix(y,h,.46);
          const apex=point(0,v+.32,f+.255);
          tri(out,'slate',point(-.115,v-.18,f+.086),point(.114,v-.18,f+.095),apex,tone(slate,.97));
          tri(out,'trim',point(.111,v-.18,f+.087),point(.053,v+.14,f+.163),apex,lime);
        }
      }
      lathe(out,'slate',[x+c*5.55,z+s*5.55],[[28.83,.35,.35],[33.95,.35,.35],[34.16,.43,.43],
        [34.58,.26,.26],[35.44,0,0]],detail===3?8:5,slate);
    }
  }
  progressFigure(out,u,d,detail);
  if(detail>1){
    turret(out,r[10][0]+.79,r[9][1]+1.29,9.55,.59,25.45,detail,false);
    turret(out,r[9][0]-.69,r[9][1]+1.22,9.67,.55,25.58,detail,false);
  }
}

function build(out,detail){
  shells(out,detail);
  gables(out,detail);
  wingTowers(out,detail);
  towerDome(out,detail);
  if(detail>0)rotundas(out,detail);
  if(detail>1)forecourtRooflets(out,detail);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;
