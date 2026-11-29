import { facade, fbox, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../gate-plan.json' with { type: 'json' };
import inscription from '../painted-inscriptions.json' with { type: 'json' };

export const surfaces = {
  wash: { slot: 'wall', graph: 'plaster_lime', roughness: .95 },
  core: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: .98 },
  dress: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: .95 },
  tile: { slot: 'trim', graph: 'tile_mosaic', roughness: .52 },
};
const ivory = [.91,.873,.797], rear = [.781,.744,.655], soffit = [.547,.49,.411];
const mortar = [.431,.348,.263], lower = [.627,.538,.424];
const sand = [.796,.626,.346], cream = [.931,.813,.552], ochre = [.709,.445,.153];
const ink = [.073,.247,.145], glazeGreen = [.177,.484,.277], plaque = [.237,.187,.124];
const resize = (color, amt) => color.map(c => c*amt);
const random = seed => ((353*seed + 591*(seed%23) + 271) % 4093)/4092;

const F = facade(site.center,site.faceOut);
const front = site.depth*.50, back = -front, extent = site.width*.50;
const main = 4.36, radius = 2.32, spring = 1.72, rise = 2.27, crownLine = 6.92;
const peaks = [
  [-main,7.63],[-3.59,7.03],[-3.04,7.42],[-2.55,7.00],[-1.95,7.59],[-1.39,7.0],
  [-1.00,7.43],[-.68,7.00],[.00,7.71],[.69,7.00],[1.08,7.43],[1.49,7.00],
  [2.12,7.6],[2.68,7.01],[3.14,7.45],[3.55,7.03],[main,7.60],
];
function surface(out,slot,frame,x0,y0,x1,y1,depth,c,flip=false) {
  const a=frame.P(x0,y0,depth),b=frame.P(x1,y0,depth),d=frame.P(x0,y1,depth),e=frame.P(x1,y1,depth);
  if(flip) quad4(out,slot,b,a,d,e,c);
  else quad4(out,slot,a,b,e,d,c);
}
function archBody(out,stage){
  const n=[12,20,36,56][stage], y0=Math.min(...site.gateFooting)-.70;
  const a=F.P;
  fbox(out,'wash',F,-main,-radius,y0,crownLine,back,front,ivory);
  fbox(out,'wash',F,radius,main,y0,crownLine,back,front,ivory);
  const arch=Array.from({length:n+1},(_,i)=>{
    const theta=Math.PI*(1-i/n);
    return [-radius*Math.cos(Math.PI-theta),spring+rise*Math.sin(theta)];
  });
  for(let i=0;i<n;i++){
    const [x,y]=arch[i],[v,w]=arch[i+1];
    quad4(out,'wash',a(x,y,front),a(v,w,front),a(v,crownLine,front),a(x,crownLine,front),ivory);
    quad4(out,'wash',a(v,w,back),a(x,y,back),a(x,crownLine,back),a(v,crownLine,back),rear);
    quad4(out,'wash',a(v,w,front),a(x,y,front),a(x,y,back),a(v,w,back),resize(soffit,.97+.05*random(i*41)));
  }
  const profile = peaks;
  for(let i=0;i<profile.length-1;i++){
    const [x,y]=profile[i],[v,w]=profile[i+1];
    quad4(out,'wash',a(x,crownLine,front),a(v,crownLine,front),a(v,w,front),a(x,y,front),ivory);
    quad4(out,'wash',a(v,crownLine,back),a(x,crownLine,back),a(x,y,back),a(v,w,back),rear);
    quad4(out,'dress',a(x,y,front),a(v,w,front),a(v,w,back),a(x,y,back),resize(rear,.91+.10*random(i*41)));
  }

}
function tilePanel(out,x0,x1,y0,y1,stage,seed){
  const panelDepth=front+.022;
  surface(out,'tile',F,x0,y0,x1,y1,panelDepth,resize(sand,.93+.12*random(seed)));
  if(stage===0)return;
  const count=Math.ceil((x1-x0)/(stage===1?.43:stage===2?.29:.218));
  const rows=Math.ceil((y1-y0)/(stage===1?.29:stage===2?.21:.172));
  const dx=(x1-x0)/count, dy=(y1-y0)/rows;
  const polygon=(u,v,sx,sy,n,rotation,color,offset)=>{
    const pts=Array.from({length:n},(_,i)=>{
      const t=rotation+i*2*Math.PI/n;
      return F.P(u+sx*Math.cos(t),v+sy*Math.sin(t),panelDepth+offset);
    });
    const mid=F.P(u,v,panelDepth+offset);
    for(let i=0;i<n;i++)tri(out,'tile',mid,pts[i],pts[(i+1)%n],color);
  };
  for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
    const key=seed+i*137+j*93;
    if(stage>=2&&random(key+11)<.022) continue;
    const a=x0+dx*i,b=y0+dy*j;
    surface(out,'tile',F,a+.007,b+.006,a+dx-.007,b+dy-.006,panelDepth+.004,resize(cream,.84+.15*random(key)));
    const u=a+dx*.5,v=b+dy*.5;
    polygon(u,v,dx*.33,dy*.41,4,0,ochre,.008);
    polygon(u,v,dx*.22,dy*.28,stage===3?8:4,Math.PI*.25,random(key+47)<.33?glazeGreen:cream,.013);
    if(stage>=2){
      for(const h of [-1,1])for(const k of [-1,1])
        polygon(u+h*dx*.292,v+k*dy*.294,dx*.063,dy*.090,4,Math.PI*.25,glazeGreen,.008);
    }
  }
}
function paint(out,pattern,u0,u1,y0,y1,stage){
  if(stage===0)return;
  const {width,height,rows}=pattern, depth=front+.012;
  const rowStep=stage===1?3:stage===2?2:1;
  for(const [y,segments] of rows){
    if(y%rowStep!==0)continue;
    const high=y1-y/height*(y1-y0);
    const low=y1-Math.min(height,y+rowStep)/height*(y1-y0);
    for(const [a,b] of segments){
      surface(out,'wash',F,u0+a/width*(u1-u0),low,u0+b/width*(u1-u0),high,depth,ink);
    }
  }
}
function furnishings(out,stage) {
  const ybase=1.66;
  for(const [a,b] of [[-main,-radius],[radius,main]]){
    fbox(out,'dress',F,a-.033,b+.033,ybase-.13,ybase+.04,front-.03,front+.077,lower);
    fbox(out,'dress',F,a-.015,b+.015,ybase+.043,ybase+.115,front-.03,front+.116,resize(lower,1.06));
    fbox(out,'dress',F,a-.015,b+.015,.05,.145,front-.04,front+.059,lower);
    tilePanel(out,a+.009,b-.009,.16,ybase-.14,stage,a>0?1471:378);
  }
  tilePanel(out,-main+.018,main-.018,6.01,6.38,stage,67);
  tilePanel(out,-main+.018,main-.018,4.89,5.23,stage,83);
  tilePanel(out,-main+.018,-1.82,5.53,5.73,stage,91);
  tilePanel(out,1.88,main-.018,5.53,5.73,stage,73);
  paint(out,inscription['bab-al-nasr'],-1.06,1.04,5.270,5.99,stage);
  paint(out,inscription['side-calligraphy'],2.12,4.06,3.39,3.98,stage);
  fbox(out,'dress',F,-.425,.425,4.38,4.77,front-.01,front+.037,plaque);
  if(stage>=2){
    for(let row=0;row<2;row++){
      const y=4.47+row*.12;
      for(let i=0;i<15;i++){
        const u=-.358+.048*i,key=i*138+row*77;
        const w=.013+.022*random(key);
        surface(out,'dress',F,u,y,u+w,y+.019+.044*random(key+3),front+.039,resize(lower,.64+.21*random(key+29)));
      }
    }
    const scuffs=[[-4.26,5.76,-2.06,5.91],[-4.33,5.5,-3.57,5.58],[-3.46,2.07,-3.23,2.33]];
    for(const [a,y,b,z] of scuffs)surface(out,'dress',F,a,y,b,z,front+.017,resize(lower,.88));
  }
}
function wings(out) {
  const a=F.P;
  const greenishIvory=resize(ivory,.94);
  for(const [x,v,side] of [[-extent,-main,-1],[main,extent,1]]){
    const y0=side>0?-.92:-.16, deck=side>0?3.02:3.35;
    fbox(out,'wash',F,x,v,y0,deck,back,front-.03,greenishIvory);
    const height=side>0?.43:.52;
    const profile=[.66,0,.87,0,.70];
    for(let i=0;i<profile.length-1;i++){
      const p=x+(v-x)*i/(profile.length-1),q=x+(v-x)*(i+1)/(profile.length-1);
      const y=deck+.038+profile[i]*height, z=deck+.038+profile[i+1]*height;
      quad4(out,'wash',a(p,deck,front-.034),a(q,deck,front-.034),a(q,z,front-.034),a(p,y,front-.034),greenishIvory);
      quad4(out,'wash',a(q,deck,back),a(p,deck,back),a(p,y,back),a(q,z,back),rear);
      quad4(out,'dress',a(p,y,front-.034),a(q,z,front-.034),a(q,z,back),a(p,y,back),rear);
    }
  }
}
function coursedWall(out,section,stage) {
  const [a,b]=section.points, len=section.length;
  const axis=[(b[0]-a[0])/len,(b[1]-a[1])/len];
  const segment=facade(a,axis), depth=.63, grades=section.grades;
  const height=section.height, outer=section.plus ? 1 : -1;
  const yAt=u=>{
    const pos=Math.max(0,Math.min(6,u/len*6));
    const i=Math.min(5,Math.floor(pos));
    return grades[i]+(grades[i+1]-grades[i])*(pos-i);
  };
  const p=(x,y,d)=>segment.P(x,yAt(x)+y,d);
  const n=stage===0?3:6;
  const join=-.94;
  for(let i=0;i<n;i++){
    const a=i===0?join:i*len/n,b=(i+1)*len/n,hi=height,lo=-.74;
    quad4(out,'core',p(a,lo,depth),p(b,lo,depth),p(b,hi,depth),p(a,hi,depth),mortar);
    quad4(out,'core',p(b,lo,-depth),p(a,lo,-depth),p(a,hi,-depth),p(b,hi,-depth),resize(mortar,.93));
    quad4(out,'dress',p(a,hi,depth),p(b,hi,depth),p(b,hi,-depth),p(a,hi,-depth),resize(lower,.85));
  }
  quad4(out,'core',p(len,-.74,depth),p(len,-.74,-depth),p(len,height,-depth),p(len,height,depth),mortar);
  if(stage===0)return;
  const step=[0,.64,.45,.31][stage],rows=Math.floor((height+.12)/step);
  for(let j=0;j<rows;j++){
    const row=step*j-.14;
    for(let u=-step*.6*(j%2),i=0;u<len;i++){
      const key=i*177+j*83+(section.plus?141:733);
      const width=step*(1.18+.72*random(key));
      const start=Math.max(.025,u+.016), end=Math.min(len-.018,u+width-.014);
      if(end>start+.045){
        const c=resize(lower,.65+.44*random(key+7));
        const d=outer*(depth+.015+.039*random(key+19));
        const y0=row+.017,y1=Math.min(height-.018,row+step-.015);
        const pts=[p(start,y0+.046,d),p(start+.079*(end-start),y0,d),
          p(end-.124*(end-start),y0+.027,d),p(end,y0+.067,d),p(end-.035*(end-start),y1-.03,d),
          p(end-.159*(end-start),y1,d),p(start+.067*(end-start),y1-.011,d),p(start,y1-.083,d)];
        const ordered=outer>0?pts:pts.toReversed();
        const middle=p((start+end)*.5,(y0+y1)*.5,d+outer*.018);
        for(let k=0;k<ordered.length;k++)
          tri(out,'core',middle,ordered[k],ordered[(k+1)%ordered.length],resize(c,.92+.12*random(key+k*29)));
      }
      u+=width;
    }
  }
}
function build(out,stage){
  archBody(out,stage);
  wings(out);
  furnishings(out,stage);
  for(const section of site.sections) coursedWall(out,section,stage);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;
