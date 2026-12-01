import { facade, fan, fbox, lathe, opening, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../stupa-plan.json' with { type:'json' };

export const surfaces = {
  plaster:{slot:'wall',graph:'plaster_lime',roughness:.94},
  ashlar:{slot:'foundation',graph:'stone_ashlar',roughness:.95},
  carving:{slot:'trim',graph:'stone_sandstone_raw',roughness:.95},
  gold:{slot:'trim',graph:'metal_bronze_cast',roughness:.64,metallic:.34},
  banner:{slot:'trim',graph:'fabric_canvas',roughness:.96},
};

const white=[.972,.963,.928], trim=[.933,.918,.874], chalk=[.818,.81,.778], shade=[.663,.655,.62];
const stone=[.40,.337,.275], weather=[.492,.428,.345], gold=[.758,.502,.125], red=[.594,.084,.036], saffron=[.905,.511,.095];
const floor=plan.floor, radius=plan.radius, fullHeight=plan.height;
const direction=plan.eastBearing*Math.PI/180, tau=Math.PI*2;
const h=y=>floor+y;
const lerp=(a,b,t)=>a+(b-a)*t;
const shadeBy=(color,factor)=>color.map(v=>v*factor);
const profile=(height,radial)=>[h(height),radial,radial];
const point=(bearing,r,y)=>[Math.sin(bearing)*r,h(y),-Math.cos(bearing)*r];
const frame=(bearing,d=0)=>{
  const [x,,z]=point(bearing,d,0);
  return facade([x,z],[-Math.cos(bearing),-Math.sin(bearing)]);
};
const band=(out,material,rows,n,color,cap=true)=>lathe(out,material,[0,0],rows.map(([y,r])=>profile(y,r)),n,color,{capTop:cap});
const box=(out,material,F,u,v,y,z,d,e,c)=>fbox(out,material,F,u,v,h(y),h(z),d,e,c,{bottom:false});

function pedestal(out,detail) {
  const n=[12,18,36,72][detail];
  const footing=plan.footingGrade;
  for(let i=0;i<n;i++){
    const next=(i+1)%n,a=i*tau/n,b=(i+1)*tau/n;
    const p=point(a,radius-.03,Math.min(-.15,footing[i*72/n]-floor-.26));
    const q=point(b,radius-.03,Math.min(-.15,footing[next*72/n]-floor-.26));
    quad4(out,'ashlar',q,p,point(a,radius-.16,.27),point(b,radius-.16,.27),stone);
  }
  const v=detail===0?
    [[.22,radius-.16],[.6,radius-.04],[3.1,radius-.04],[7.52,radius-.92],[7.96,radius-.89]]:detail===1?
    [[.22,radius-.16],[.36,radius],[.72,radius],[2.43,radius-.16],[2.75,radius-.07],
      [3.55,radius-.69],[4.89,radius-.59],[5.38,radius-.95],[7.52,radius-.92],[7.96,radius-.89]]:
    [[.22,radius-.16],[.36,radius],[.72,radius],[.76,radius-.20],[2.26,radius-.20],[2.43,radius-.06],
      [2.75,radius-.06],[2.79,radius-.39],[3.26,radius-.39],[3.55,radius-.72],[4.65,radius-.72],
      [4.68,radius-.59],[4.89,radius-.59],[5.38,radius-.95],[6.75,radius-.95],[7.52,radius-.92],[7.96,radius-.89]];
  band(out,'ashlar',v,n,weather,false);
  const clothRadius=radius-.85;
  band(out,'banner',[[7.83,clothRadius],[8.50,clothRadius-.055]],n,red,false);
  if(detail>0){
    const bands=[[7.95,8.00,saffron],[8.08,8.13,saffron],[8.29,8.48,saffron],[8.51,8.82,red]];
    for(const [a,b,color] of bands)band(out,'banner',[[a,clothRadius+.028],[b,clothRadius-.016]],n,color,false);
  }
  if(detail===3){
    const count=230;
    for(let i=0;i<count;i++){
      const a=i*tau/count,r=clothRadius+.039;
      tri(out,'banner',point(a-.006,r,8.6),point(a+.005,r,8.6),point(a,r,8.76),saffron);
    }
  }
}

const domeFoot=8.72,domeTop=60.4;
function domeRadius(y) {
  const t=(y-domeFoot)/(domeTop-domeFoot);
  return (radius-1.04)*Math.sqrt(1-(t*.929)*(t*.929));
}

function dome(out,detail) {
  const n=[18,24,52,108][detail];
  const steps=[6,12,27,46][detail];
  const points=[...Array.from({length:steps+1},(_,i)=>lerp(domeFoot,domeTop,i/steps))];
  band(out,'plaster',[[8.36,radius-1.03],...points.map(y=>[y,domeRadius(y)])],n,white);
  if(detail<2)return;
  // Surface anchors form the visible narrow maintenance tracks on the dome.
  for(const offset of [-1,1]){
    const a=direction+offset*.036, F=frame(a);
    const count=detail===2?7:20;
    for(let i=0;i<count;i++){
      const y=lerp(14,59,(i+.4)/count),r=domeRadius(y)+.036;
      box(out,'carving',F,-.13,.13,y,y+.205,r-.05,r+.075,shadeBy(shade,.8));
    }
  }
}

function squareCourses(out,material,rows,tint) {
  for(let side=0;side<4;side++){
    const F=frame(direction+side*tau/4);
    for(let i=0;i<rows.length-1;i++){
      const [y,r]=rows[i],[z,s]=rows[i+1];
      quad4(out,material,F.P(-r,h(y),r),F.P(r,h(y),r),F.P(s,h(z),s),F.P(-s,h(z),s),tint);
    }
  }
}

function medallion(out,F,y,d,detail) {
  const n=detail>2?24:12,r=1.18;
  const ring=Array.from({length:n},(_,i)=>F.P(r*Math.cos(i*tau/n),h(y+r*Math.sin(i*tau/n)),d));
  fan(out,'carving',ring,chalk);
  const depth=detail>2?.115:.045;
  for(let i=0;i<n;i++){
    const a=i*tau/n,b=(i+1)*tau/n;
    const pos=(c,s)=>F.P(s*Math.cos(c),h(y+s*Math.sin(c)),d+depth);
    quad4(out,'gold',pos(a,r*.84),pos(a,r*.55),pos(b,r*.55),pos(b,r*.84),shadeBy(gold,.76));
  }
  if(detail===3){
    for(let i=0;i<8;i++){
      const angle=i*tau/8;
      tri(out,'plaster',F.P(0,h(y),d+.131),F.P(.71*Math.cos(angle-.12),h(y+.71*Math.sin(angle-.12)),d+.133),
        F.P(.72*Math.cos(angle+.12),h(y+.72*Math.sin(angle+.12)),d+.133),trim);
    }
  }
}

function harmika(out,detail) {
  const n=detail<2?12:28;
  squareCourses(out,'plaster',[[59.65,12.32],[60.14,12.32],[60.47,11.75],[61.18,11.75],[61.55,11.32],
    [72.86,11.32],[73.29,11.63],[73.91,12.08],[74.55,12.08]],trim);
  const corners=Array.from({length:4},(_,i)=>frame(direction+i*tau/4).P(12.08,h(74.55),12.08));
  fan(out,'plaster',corners.toReversed(),white);
  if(detail>0){
    const bays=7;
    for(let side=0;side<4;side++){
      const F=frame(direction+side*tau/4,11.322);
      for(let j=0;j<=bays;j++){
        const u=lerp(-10.89,10.89,j/bays),w=j===0||j===bays?.32:.174;
        box(out,'plaster',F,u-w,u+w,61.6,73.05,0,.26,white);
        if(j===bays||detail===1)continue;
        for(let i=0;i<(detail===2?5:11);i++){
          const y=62.17+i*(detail===2?2.11:.91);
          box(out,'plaster',F,u+.18,u+2.93,y,y+.095,0,.103,shadeBy(trim,.94));
        }
      }
      if(detail===1)for(const y of [62.1,65.85,69.6])box(out,'plaster',F,-10.8,10.8,y,y+.095,0,.083,trim);
      if(detail>1)medallion(out,F,67.4,.039,detail);
    }
  }
  band(out,'plaster',[[74.45,7.73],[74.74,7.73],[75.12,7.38],[78.81,7.38],[79.10,7.67],[79.52,7.67]],n,trim,false);
  if(detail>1){
    const count=detail===2?6:14;
    for(let i=0;i<count;i++){
      const F=frame(direction+i*tau/count,7.39);
      opening(out,F,0,h(75.63),1.0,2.58,{head:'round',glassSlot:'carving',frameSlot:'plaster',
        glass:shade,frame:white,frameWidth:.14,frameDepth:.072,sill:false,d:.025});
      box(out,'gold',F,-.137,.13,75.91,77.35,.028,.11,shadeBy(gold,.91));
      box(out,'gold',F,-.105,.11,77.38,77.65,.03,.12,gold);
    }
  }
}

const taper=(t)=>lerp(7.34,2.48,t)-.28*Math.sin(t*Math.PI);
function spire(out,detail) {
  const n=[10,12,24,64][detail];
  const rows=[3,6,16,57][detail],y0=79.34,y1=98.11;
  const sections=[[79.18,7.51]];
  for(let i=0;i<rows;i++){
    const t=i/rows,v=(i+1)/rows,r=taper(t);
    const a=lerp(y0,y1,t),b=lerp(y0,y1,v);
    if(detail>0)sections.push([a,r+.055],[a+.084,r+.053]);
    sections.push([b,taper(v)]);
  }
  band(out,'plaster',sections,n,white,false);
  const collar=[[98.08,2.44],[98.23,2.77],[98.46,2.77],[98.62,1.71],[98.71,1.67]];
  band(out,'plaster',collar,n,trim);
  const crown=[[98.67,1.02],[98.82,1.28],[99.02,1.28],[99.19,.92],[99.44,.70],[99.64,1.04],
    [99.94,1.06],[100.34,.84],[100.59,.55],[100.80,.67],[101.05,.63],[101.26,.38],[101.55,.37],
    [101.83,.27],[102.11,.26],[102.45,.16],[102.68,.25],[fullHeight,0]];
  band(out,'gold',detail<2?[[98.67,1.04],[99.51,.76],[100.2,1.03],[101.3,.36],[fullHeight,0]]:crown,n,gold);
}

function miniature(out,F,u,d,y,r,n,c) {
  const [x,,z]=F.P(u,0,d);
  lathe(out,'plaster',[x,z],[[y,r],[y+.20,r],[y+.48,r*.71],[y+.73,r*.51],[y+1.02,r*.25],[y+1.32,0]].map(([a,b])=>profile(a,b)),n,c);
}

function vahalkada(out,detail,bearing,index) {
  const east=index===0;
  const d=east?plan.eastDepth[1]-.15:radius+.57;
  const F=frame(bearing,d);
  const middle=east?(plan.eastWidth[0]+plan.eastWidth[1])*.5:0;
  const half=east?(plan.eastWidth[1]-plan.eastWidth[0])*.5:6.35;
  const B=(slot,u,v,y,z,a,b,color)=>box(out,slot,F,middle+u,middle+v,y,z,a,b,color);
  B('ashlar',-half,half,plan.frontages[index].bottom,4.94,-4.02,0,weather);
  if(detail===0){
    B('plaster',-half+.22,half-.23,4.94,10.68,-3.31,-.16,trim);
    B('plaster',-3.12,3.12,4.91,14.62,-2.95,.025,white);
    B('plaster',-2.18,2.18,14.62,15.84,-2.9,.06,trim);
    return;
  }
  if(detail===1){
    B('plaster',-half+.22,half-.23,4.94,10.34,-3.31,-.16,trim);
    B('plaster',-3.12,3.12,4.91,14.62,-2.95,.025,white);
    B('plaster',-3.41,3.41,12.5,12.8,-2.95,.044,trim);
    B('plaster',-2.18,2.18,14.6,15.84,-2.9,.06,trim);
    B('ashlar',-half,half,2.44,2.65,-3.96,.072,stone);
    B('ashlar',-half,half,4.55,4.76,-3.96,.072,stone);
    B('carving',-1.14,1.14,7.07,10.53,.026,.06,shade);
    for(const u of [-4.7,4.7]){
      B('plaster',u-1.65,u+1.65,10.29,10.63,-2.49,.06,white);
      B('plaster',u-1.02,u+1.03,10.63,11.0,-2.36,.058,trim);
      B('carving',u-.54,u+.54,6.19,8.32,-.159,-.132,shade);
    }
    return;
  }
  const rustBands=[.43,1.33,2.24,3.16,4.04,4.94];
  for(const y of rustBands)B('ashlar',-half-.13,half+.13,y,y+.226,-4.18,.078,shadeBy(stone,.96));
  B('plaster',-half+.22,half-.23,4.94,10.1,-3.31,-.16,trim);
  B('plaster',-3.12,3.12,4.91,14.62,-2.95,.025,white);
  const peaks=[{u:-4.71,y:9.67,span:1.6},{u:0,y:14.6,span:3.46},{u:4.7,y:9.67,span:1.6}];
  for(const {u,y,span} of peaks){
    B('plaster',u-span*.49,u+span*.49,y-.15,y+1.31,-2.34,.08,white);
    const layers=[[-.24,.05,span],[.08,.32,span*.93],[.35,.61,span*.83],[.68,.95,span*.75],[.98,1.28,span*.62]];
    for(const [a,b,w] of layers)B('plaster',u-w,u+w,y+a,y+b,-2.4,.13,trim);
    if(detail>0)miniature(out,F,middle+u,-1.27,y+1.28,span*.27,detail>1?10:5,white);
  }
  for(const u of [-4.73,0,4.72]){
    const isCenter=u===0,y=isCenter?7.07:6.2,depth=isCenter?.058:.069;
    const S=frame(bearing,d+depth);
    opening(out,S,middle+u,h(y),isCenter?2.41:1.10,isCenter?3.75:2.53,{
      head:'round',glassSlot:'carving',frameSlot:'plaster',glass:shadeBy(shade,.75),frame:white,
      frameWidth:isCenter?.24:.16,frameDepth:.18,sill:true,d:.052,
    });
    const columns=isCenter?[-2.06,2.06]:[-.82,.82];
    for(const offset of columns){
      const x=u+offset;
      B('plaster',x-.248,x+.248,y-.34,y+(isCenter?3.78:2.7),.039,.134,white);
      B('plaster',x-.341,x+.341,y-.46,y-.22,.038,.223,trim);
      B('plaster',x-.34,x+.34,y+(isCenter?3.68:2.54),y+(isCenter?3.91:2.72),.04,.21,trim);
    }
    if(detail>1){
      B('plaster',u-.22,u+.22,y+.15,y+(isCenter?1.78:1.03),.12,.19,white);
      miniature(out,F,middle+u,.121,y+(isCenter?1.71:.98),.151,8,white);
    }
  }
  if(detail===3){
    for(const u of [-6,-3.32,3.29,6])miniature(out,F,middle+u,-.85,10.04,.36,10,trim);
    for(let j=0;j<15;j++){
      const u=lerp(-half+.36,half-.36,(j+.4)/15);
      B('carving',u-.064,u+.064,.18,4.59,.05,.077,shadeBy(stone,.88));
    }
  }
}

function build(out,detail) {
  pedestal(out,detail);
  dome(out,detail);
  harmika(out,detail);
  spire(out,detail);
  for(let i=0;i<4;i++)vahalkada(out,detail,direction+i*tau/4,i);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;
