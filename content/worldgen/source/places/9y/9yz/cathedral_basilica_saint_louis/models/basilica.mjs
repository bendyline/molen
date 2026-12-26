/** The 1914 Cathedral Basilica of Saint Louis in its retained geographic frame. */
import {
  facade, fan, fbox, lathe, opening, quad4, rgb, roundArch, tri, wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  shell, nave, octagon, drum, dome, crown, towerWest, towerEast, façade,
  base, entrance,
} from './site-outline.mjs';

export const surfaces={
  stone:{slot:'wall',graph:'stone_ashlar',roughness:.92},
  plinth:{slot:'foundation',graph:'stone_granite',roughness:.94},
  dressed:{slot:'trim',graph:'stone_limestone',roughness:.89},
  tile:{slot:'roof',graph:'tile_ceramic',roughness:.74},
  cross:{slot:'trim',graph:'metal_painted',metallic:.08,roughness:.72},
  glass:{slot:'window',localRef:'palette:#ffffff',roughness:.57,metallic:.1},
};
const masonry=rgb('b9b7af');
const limestone=rgb('c7c2b5');
const pale=rgb('d2cdbf');
const shade=rgb('a9a69f');
const gray=rgb('9b9991');
const plinth=rgb('a3a39a');
const louvre=rgb('3a3f3d');
const blackGlass=rgb('424d50');
const bronze=rgb('947b4a');
const roofs=['466c60','4b7065','4e756b','427064','517a6b'].map(rgb);
const stained=['515e64','516576','766252','374f64','697d77','624b52'].map(rgb);
const P=([x,z],y)=>[x,y,z];
const point=({x,z},y)=>[x,y,z];
const blockTop=22.35;
const cornice=21.68;
const center=2.357;
const naveSideX=2.33;
const Ffront=facade([center,entrance.z],[1,0]);

function cap(out,piece,y,slot,color,down=false){
  for(let i=0;i<piece.triangles.length;i+=3){
    const [a,b,c]=piece.triangles.slice(i,i+3).map(j=>P(piece.outline[j],y));
    tri(out,slot,a,down?b:c,down?c:b,color);
  }
}
function vertical(out,loop,low,high,slot,color){
  for(const [i,a] of loop.entries()){
    const b=loop[(i+1)%loop.length];
    quad4(out,slot,P(a,low),P(a,high),P(b,high),P(b,low),color);
  }
}
function solid(out,piece,low,high,slot,color){
  vertical(out,piece.outline,low,high,slot,color);
  cap(out,piece,high,slot,color);
}
function flatPanel(out,F,u0,u1,y0,y1,d,slot,tone){
  quad4(out,slot,F.P(u0,y0,d),F.P(u1,y0,d),F.P(u1,y1,d),F.P(u0,y1,d),tone);
}
function band(out,F,y0,y1,width=F.length,tone=limestone){
  flatPanel(out,F,0,width,y0,y1,.075,'dressed',tone);
}
function corniceBand(out,F,width=F.length){
  band(out,F,cornice,cornice+.32,width);
  band(out,F,cornice-.49,cornice-.32,width,shade);
}
function foundation(out,tier){
  const ring=tier<2?base.filter(p=>p.edge):base;
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    const topA=a.y+.75,topB=b.y+.75;
    const lowerA=point(a,topA),lowerB=point(b,topB);
    quad4(out,'plinth',point(a,a.y-.63),lowerA,lowerB,point(b,b.y-.63),plinth);
    quad4(out,'stone',lowerA,point(a,blockTop),point(b,blockTop),lowerB,masonry);
  }
}
function sideWindows(out,F,width,tier,split){
  const n=Math.max(1,Math.min(tier===1?3:4,Math.round(width/6.9)));
  for(let j=0;j<n;j++){
    if(tier===1&&width<2.95)continue;
    const u=(j+.5)*width/n;
    const slotWidth=Math.min(2.42,width/n*.54);
    opening(out,F,u,6.80,slotWidth,8.9,{head:'round',frame:limestone,glass:blackGlass,
      frameSlot:'dressed',frameWidth:tier===1?0:.20,frameDepth:.10,
      mullions:tier>=2?2:0,transoms:tier===3?3:0,sill:tier>=2});
    if(tier>=2)flatPanel(out,F,u-.27,u+.27,12,14.28,.082,'glass',stained[(j+(split?2:0))%stained.length]);
  }
}

function naveShell(out,tier){
  foundation(out,tier);
  cap(out,shell,blockTop,'tile',roofs[0]);
  solid(out,nave,blockTop-.07,29.66,'stone',masonry);
  if(tier===0)return;
  for(const [i,a] of shell.outline.entries()){
    const b=shell.outline[(i+1)%shell.outline.length],F=wallFace(b,a);
    if(F.length<1.28)continue;
    corniceBand(out,F);
    const onSouth=F.normal[1]>.95&&Math.max(a[1],b[1])>44.5;
    if(onSouth)continue;
    if(tier>=2){
      band(out,F,3.05,3.32,F.length,limestone);
      band(out,F,18.1,18.44,F.length,pale);
    }
    if(F.length>(tier===3?3.05:3.60))sideWindows(out,F,F.length,tier,F.normal[0]>0);
    if(tier>=2&&F.length>6.8){
      const pillars=Math.min(5,Math.floor(F.length/6));
      for(let j=1;j<=pillars;j++){
        const u=(j-.96)*F.length/pillars+.29;
        fbox(out,'dressed',F,u-.37,u+.37,1.08,20.94,-.09,.23,limestone);
      }
    }
  }
  for(const [i,a] of nave.outline.entries()){
    const b=nave.outline[(i+1)%nave.outline.length],F=wallFace(b,a);
    if(F.length<3.3)continue;
    band(out,F,28.76,29.20,F.length,pale);
    if(tier===1)continue;
    const count=Math.max(1,Math.min(5,Math.floor(F.length/3.1)));
    for(let j=0;j<count;j++){
      const u=(j+.5)*F.length/count;
      opening(out,F,u,24.66,Math.min(1.16,F.length*.25),2.72,{head:'round',frameSlot:'dressed',
        frame:limestone,glass:stained[j%stained.length],frameWidth:tier===3?.09:0,frameDepth:.10,sill:false,mullions:tier===3?2:0});
    }
  }
}
function sideRoofs(out,tier){
  for(const region of [
    {focus:[21.4,-1.05],accept:([x,z])=>x>20.8&&z>-14.01&&z<12.0,k:0},
    {focus:[-17.05,-1.05],accept:([x,z])=>x<-16.68&&z>-14.50&&z<12.0,k:2},
    {focus:[2.24,-46.8],accept:([x,z])=>x>-6&&x<9&&z<-46.80,k:4},
  ]){
    const edge=shell.outline.filter(region.accept);
    for(const [i,a] of edge.entries()){
      const b=edge[(i+1)%edge.length];
      if(Math.hypot(b[0]-a[0],b[1]-a[1])>19.8)continue;
      const mid=p=>p.map((v,k)=>.55*v+.45*region.focus[k]);
      const h=region.k===4?27.51:30.40;
      quad4(out,'tile',P(a,blockTop),P(mid(a),h-2.25),P(mid(b),h-2.25),P(b,blockTop),roofs[(i+region.k)%5]);
      tri(out,'tile',P(mid(a),h-2.25),P(region.focus,h),P(mid(b),h-2.25),roofs[(i+region.k+1)%5]);
    }
  }
  for(const [nearEnd,farEnd,high] of [[11.94,38.51,34.84],[-39.01,-14.40,34.68]]){
    const lowX=-9.56,highX=14.39;
    const ridgeX=2.39;
    const edgeY=29.59;
    quad4(out,'tile',[lowX,edgeY,farEnd],[ridgeX,high,farEnd],[ridgeX,high,nearEnd],[lowX,edgeY,nearEnd],roofs[1]);
    quad4(out,'tile',[ridgeX,high,farEnd],[highX,edgeY,farEnd],[highX,edgeY,nearEnd],[ridgeX,high,nearEnd],roofs[3]);
    for(const z of [nearEnd,farEnd]){
      const a=[lowX,edgeY,z],b=[ridgeX,high,z],c=[highX,edgeY,z];
      if(z===farEnd)tri(out,'stone',a,c,b,masonry);
      else tri(out,'stone',a,b,c,masonry);
    }
  }
  if(tier===0)return;
  const sides=[10,14,20,24][tier];
  for(const [z,top] of [[22.75,40.8],[-25.72,40.26]]){
    const drumRadius=6.82;
    const profile=[[33.7,drumRadius,drumRadius],[35.5,drumRadius,drumRadius]];
    lathe(out,'stone',[naveSideX,z],profile,sides,limestone);
    greenDome(out,[naveSideX,z],drumRadius-.16,35.48,top,sides,tier);
  }
}
function greenDome(out,position,radius,bottom,top,sides,tier){
  const profile=tier===0?[[0,1],[.33,.94],[.69,.72],[.95,.37],[1,.09]]:
    [[0,1],[.12,.993],[.25,.96],[.39,.901],[.53,.82],[.66,.70],[.78,.57],[.88,.42],[.96,.27],[1,.095]];
  const vertex=(row,i)=>{
    const a=(i/sides)*Math.PI*2;
    return [position[0]+radius*row[1]*Math.cos(a),bottom+(top-bottom)*row[0],position[1]+radius*row[1]*Math.sin(a)];
  };
  for(let j=1;j<profile.length;j++){
    for(let i=0;i<sides;i++){
      const a=vertex(profile[j-1],i),b=vertex(profile[j-1],i+1);
      const c=vertex(profile[j],i+1),d=vertex(profile[j],i);
      quad4(out,'tile',a,d,c,b,roofs[(i*7+j*3)%roofs.length]);
    }
  }
}
function domeAssembly(out,tier){
  solid(out,octagon,29.35,38.56,'stone',masonry);
  solid(out,drum,38.43,46.92,'stone',limestone);
  const faces=tier===0?12:drum.outline.length;
  const radius=drum.radius-.04;
  const sizes=[[46.59,radius+.24,radius+.24],[47.28,radius+.24,radius+.24]];
  lathe(out,'dressed',drum.centroid,sizes,faces,pale);
  if(tier>=1){
    for(const [i,a] of drum.outline.entries()){
      const b=drum.outline[(i+1)%drum.outline.length],F=wallFace(b,a);
      if(F.length<1.6)continue;
      const u=F.length/2;
      opening(out,F,u,40.28,Math.min(1.72,F.length*.42),5.15,{
        head:'round',frameSlot:'dressed',frame:limestone,glass:stained[i%stained.length],
        frameWidth:tier===1?0:.13,frameDepth:.11,sill:tier>=2,mullions:tier>=2?2:0,
      });
      if(tier>=2){
        const c=F.P(.13,0,.17).filter((_,k)=>k!==1);
        lathe(out,'dressed',c,[[39.29,.55,.55],[39.69,.47,.47],[45.76,.36,.36],[46.25,.58,.58]],tier===3?9:6,limestone);
      }
    }
  }
  const sides=[16,20,30,40][tier];
  greenDome(out,dome.centroid,dome.radius+.29,46.95,63.9,sides,tier);
  const lantern=crown.centroid;
  lathe(out,'dressed',lantern,[[63.76,1.48,1.48],[64.24,1.53,1.53],[66.20,1.24,1.24],[66.65,1.52,1.52]],tier<2?8:12,limestone);
  lathe(out,'tile',lantern,[[66.55,1.55,1.55],[67.09,1.23,1.23],[67.59,.59,.59],[67.83,.10,.10]],tier<2?8:12,roofs[2]);
  const [x,z]=lantern;
  beam(out,'cross',[x,67.75,z],[x,69,z],.15,.11,bronze);
  beam(out,'cross',[x-.46,68.50,z],[x+.46,68.50,z],.095,.11,bronze);
}
const belfryEave = 38.75;
function hips(out,piece,tier){
  const [cx,cz]=piece.centroid;
  const eave=belfryEave-.03;
  const profile=piece.outline.map(p=>p.map((v,k)=>piece.centroid[k]+(v-piece.centroid[k])*1.02));
  for(const [i,a] of profile.entries()){
    const b=profile[(i+1)%profile.length];
    const midpoint=p=>p.map((v,k)=>piece.centroid[k]+(v-piece.centroid[k])*.39);
    quad4(out,'tile',P(a,eave),P(midpoint(a),44.12),P(midpoint(b),44.12),P(b,eave),roofs[i%5]);
    tri(out,'tile',P(midpoint(a),44.12),[cx,47,cz],P(midpoint(b),44.12),roofs[(i+2)%5]);
  }
  if(tier>=2)beam(out,'cross',[cx,46.82,cz],[cx,47.41,cz],.125,.10,bronze);
}
function belltowers(out,tier){
  for(const tower of [towerWest,towerEast]){
    solid(out,tower,21.7,belfryEave,'stone',masonry);
    for(const [i,a] of tower.outline.entries()){
      const b=tower.outline[(i+1)%tower.outline.length],F=wallFace(b,a);
      band(out,F,30.32,30.68,F.length,limestone);
      band(out,F,38.18,38.55,F.length,pale);
      if(tier===0)continue;
      for(const f of (tier===1?[.5]:[.32,.68])){
        const u=F.length*f;
        opening(out,F,u,30.96,tier===1?2.24:1.48,5.68,{
          head:'round',glass:louvre,frameSlot:'dressed',frame:limestone,
          frameWidth:tier===1?0:.21,frameDepth:.16,sill:tier>=2,
        });
        if(tier>=2)
          for(let j=0;j<(tier===3?9:6);j++)
            flatPanel(out,F,u-.66,u+.66,31.29+j*.41,31.42+j*.41,.074,'dressed',gray);
      }
      const half=F.length*.46, u=F.length*.5;
      const left=F.P(u-half,38.40,.105), right=F.P(u+half,38.40,.105);
      const peak=F.P(u,40.65,.105), back=F.P(u,38.82,-.74);
      tri(out,'stone',left,right,peak,masonry);
      tri(out,'dressed',left,peak,back,limestone);
      tri(out,'dressed',peak,right,back,limestone);
    }
    hips(out,tower,tier);
  }
}
function rose(out,tier){
  const y=21.94, r=3.48,depth=.36;
  const n=tier===1?14:tier===2?25:32;
  const circle=(i,radius,d=depth)=>{
    const a=i/n*Math.PI*2;
    return Ffront.P(radius*Math.cos(a),y+radius*Math.sin(a),d);
  };
  for(let i=0;i<n;i++){
    tri(out,'glass',Ffront.P(0,y,depth),circle(i,r-.12),circle(i+1,r-.12),stained[i%stained.length]);
    quad4(out,'dressed',circle(i,r-.22,.44),circle(i,r+.38,.45),circle(i+1,r+.38,.45),circle(i+1,r-.22,.44),pale);
  }
  if(tier<2)return;
  for(let i=0;i<16;i++){
    const c=(i+.5)*n/16;
    beam(out,'dressed',circle(c,.71,.48),circle(c,3.26,.48),.13,.14,limestone);
    if(tier===3)beam(out,'dressed',circle(c,n===32?2.62:2.54,.492),circle(c+.8*n/16,3.21,.485),.096,.11,pale);
  }
  const points=Array.from({length:12},(_,i)=>circle(i*n/12,.69,.49));
  fan(out,'dressed',points,pale);
}
function stair(out,tier){
  const width=entrance.width*.5;
  const platform=entrance.platform;
  const cut=-1.36;
  const treads=[[-.48,.63,platform],[.63,1.23,.545],[1.23,1.80,.419],
    [1.80,2.33,.294],[2.33,2.89,.169],[2.89,3.46,.044],[3.46,3.91,-.081]];
  for(const [i,[z0,z1,y]] of treads.entries()){
    if(tier===0&&i>4)break;
    const tone=i%2?plinth:gray;
    const section=[[cut,z0],[cut,z1],[y-.082,z1],[y,z1-.11],[y,z0]];
    const edge=(u, index)=>Ffront.P(u,...section[index]);
    for(const [a,b] of [[1,0],[2,1],[3,2],[4,3],[0,4]])
      quad4(out,'plinth',edge(-width,b),edge(width,b),edge(width,a),edge(-width,a),tone);
    for(let j=1;j<section.length-1;j++){
      tri(out,'plinth',edge(-width,0),edge(-width,j),edge(-width,j+1),tone);
      tri(out,'plinth',edge(width,0),edge(width,j+1),edge(width,j),tone);
    }
  }
}
function roseArchivolt(out,tier) {
  const front=Ffront, spring=21.45, sill=15.42, segments=tier===1?9:16;
  const layers=[
    [5.10,.47,6.36,.66,'dressed',gray],
    [6.36,.66,6.65,.75,'dressed',limestone],
    [6.65,.75,6.78,.31,'stone',masonry],
  ];
  for(const [inner,rim,outer,edge,slot,tone] of layers){
    const inside=roundArch(inner,segments), outside=roundArch(outer,segments);
    for(let i=0;i<segments;i++) {
      const p=([x,y],d)=>front.P(x,spring+y,d);
      quad4(out,slot,p(inside[i],rim),p(inside[i+1],rim),p(outside[i+1],edge),p(outside[i],edge),tone);
    }
    quad4(out,slot,front.P(-outer,sill,edge),front.P(-inner,sill,rim),front.P(-inner,spring,rim),front.P(-outer,spring,edge),tone);
    quad4(out,slot,front.P(inner,sill,rim),front.P(outer,sill,edge),front.P(outer,spring,edge),front.P(inner,spring,rim),tone);
  }
}
function facadeGable(out,tier){
  solid(out,façade,21.25,29.28,'stone',masonry);
  const x0=-9.97,x1=10.09,lo=29.24,peak=35.08;
  const front=Ffront;
  tri(out,'stone',front.P(x0,lo,.112),front.P(x1,lo,.112),front.P(0,peak,.112),masonry);
  tri(out,'stone',front.P(x1,lo,-8.26),front.P(x0,lo,-8.26),front.P(0,peak,-8.26),masonry);
  quad4(out,'tile',front.P(x0,lo,.12),front.P(0,peak,.12),front.P(0,peak,-8.26),front.P(x0,lo,-8.26),roofs[1]);
  quad4(out,'tile',front.P(0,peak,.12),front.P(x1,lo,.12),front.P(x1,lo,-8.26),front.P(0,peak,-8.26),roofs[3]);
  beam(out,'dressed',front.P(x0,lo,.27),front.P(0,peak,.27),.31,.30,pale);
  beam(out,'dressed',front.P(0,peak,.27),front.P(x1,lo,.27),.31,.30,pale);
  if(tier===0)return;
  rose(out,tier);
  roseArchivolt(out,tier);
  flatPanel(out,front,-10.4,10.4,14.34,14.87,.132,'dressed',gray);
  for(const u of [-6.72,0,6.70]){
    const y=entrance.platform;
    fbox(out,'stone',front,u-2.60,u+2.60,y,y+8.55,-.07,.18,shade);
    const left=front.P(u-2.7,y+6.85,.26), right=front.P(u+2.7,y+6.85,.26), peak=front.P(u,y+10.37,.36);
    beam(out,'dressed',left,peak,.20,.17,limestone);
    beam(out,'dressed',peak,right,.20,.17,limestone);
    if(tier===1){
      opening(out,front,u,y,3.99,6.75,{head:'round',frameSlot:'dressed',frameWidth:0,glass:louvre,d:.20});
    }else{
      opening(out,front,u,y,4.19,6.82,{head:'round',frameSlot:'dressed',
        frameWidth:.40,frameDepth:.64,glass:blackGlass,frame:pale,d:.20,sill:false});
      opening(out,front,u,y+.15,3.49,5.78,{head:'round',frameSlot:'dressed',
        frameWidth:.16,frameDepth:.42,glass:rgb('555047'),frame:limestone,d:.24,sill:false});
      for(const du of [-1.79,1.79]){
        const lead=front.P(u+du,0,.50).filter((_,i)=>i!==1);
        lathe(out,'dressed',lead,[[y,.21,.21],[y+.42,.23,.23],[y+4.29,.15,.15],[y+4.56,.27,.27]],tier===3?9:6,limestone);
      }
      flatPanel(out,front,u-.047,u+.047,y+.06,y+4.12,.267,'dressed',gray);
      if(tier===3){
        const bend=roundArch(2.37,10);
        for(const [j,[a,b]] of bend.entries()){
          if(j===0||j===bend.length-1)continue;
          const at=front.P(u+a,y+4.85+b,.49);
          beam(out,'dressed',at,front.P(u+a*1.13,y+4.85+b*1.13,.51),.075,.12,shade);
        }
      }
    }
  }
  if(tier>=2){
    for(const [i,x] of [-8.8,-5.85,-2.95,0,2.95,5.85,8.8].entries())
      opening(out,front,x,11.27,1.14,2.80,{
        head:'round',frameSlot:'dressed',frameWidth:.11,frameDepth:.15,glass:stained[i%stained.length],frame:limestone,sill:false,
      });
  }
}
function build(out,tier){
  naveShell(out,tier);
  sideRoofs(out,tier);
  belltowers(out,tier);
  domeAssembly(out,tier);
  facadeGable(out,tier);
  stair(out,tier);
}
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
export function buildSkyline(out){
  naveShell(out,0);
  solid(out,octagon,29.31,38.67,'stone',masonry);
  lathe(out,'dressed',drum.centroid,[[38.46,14.21,14.21],[46.99,14.21,14.21]],12,limestone);
  greenDome(out,dome.centroid,13.03,46.99,63.91,12,0);
  lathe(out,'dressed',crown.centroid,[[63.7,1.5,1.5],[66.59,1.32,1.32],[67.9,.1,.1],[69,0,0]],6,pale);
  for(const tower of [towerEast,towerWest]){
    solid(out,tower,22.1,belfryEave,'stone',masonry);
    hips(out,tower,0);
  }
  facadeGable(out,0);
}
