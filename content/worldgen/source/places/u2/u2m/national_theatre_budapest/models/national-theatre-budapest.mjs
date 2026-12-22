import {abox,extrude,facade,fbox,gableRoof,lathe,opening,outwardRing,quad4,ribbon,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {loft, sphere} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {mappedPlan} from './site-geometry.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces={
 base:{slot:'foundation',graph:'stone_granite',roughness:.88},
 pale:{slot:'wall',graph:'stone_limestone',roughness:.85},
 plaster:{slot:'wall',graph:'concrete_panel',roughness:.83},
 metal:{slot:'trim',graph:'metal_painted',roughness:.67},
 roof:{slot:'roof',graph:'metal_standing_seam',roughness:.77},
 glass:{slot:'window',localRef:'palette:#ffffff',roughness:.27},
 bronze:{slot:'trim',localRef:'palette:#ede0aa',name:'medallion patina',roughness:.56,metallic:.32},
};
const stone=rgb('a9a595');
const limestone=rgb('d9cfb7');
const warm=rgb('c3b39a');
const pale=rgb('e5d9ba');
const copperRoof=rgb('798781');
const shale=rgb('59696a');
const grey=rgb('a49c87');
const tan=rgb('ab9372');
const bronze=rgb('ac915a');
const glass=['5e7677','4c6b70','78908b','607a80','80908b','667e81'].map(rgb);
const bot=-2.95;
const core=[mappedPlan[1],mappedPlan[2],mappedPlan[3],mappedPlan[4]];
const bow=mappedPlan.slice(6);
const arc=mappedPlan.slice(12,29).reverse();
const landing=[[-2.65,46.65],[10.92,46.31],[10.78,52.03],[-2.52,52.03]];

function landmarks(out,detail){
 if(detail===0)return;
 for(let i=0;i<arc.length;i+=2){
  const p=arc[i];
  const {normal}=wallFace(arc[Math.max(0,i-1)],arc[Math.min(arc.length-1,i+1)]);
  const x=p[0]+normal[0]*.435,z=p[1]+normal[1]*.435;
  const r=.31+(i%3)*.025;
  abox(out,'pale',[x-.48,14.28,z-.47],[x+.48,14.74,z+.47],pale);
  lathe(out,'bronze',[x,z],[[14.73,r,r],[15.03,r*.87,r*.87],[15.47,r*.59,r*.59],[15.87,r*.84,r*.61],
    [16.18,r*.40,r*.40]],detail===2?9:6,bronze);
  sphere(out,'bronze',[x+.04,16.38,z],[.172,.198,.171],pale,detail===2?8:5,detail===2?5:3);
 }
 for(const [x,z] of [[-10.33,38.67],[20.88,38.0]]){
  abox(out,'pale',[x-.79,1.18,z-.78],[x+.78,2.19,z+.75],pale);
  lathe(out,'pale',[x,z],[[2.02,.62,.62],[2.36,.52,.52],[19.68,.43,.43],[20.2,.62,.61]],detail===2?16:10,limestone);
  abox(out,'pale',[x-.72,20.15,z-.70],[x+.72,20.58,z+.71],pale);
  lathe(out,'bronze',[x,z],[[20.58,.27,.27],[21.71,.25,.26],[22.40,.18,.18]],8,bronze);
  sphere(out,'bronze',[x,22.60,z],[.211,.222,.206],bronze,10,5);
  for(const dx of [-1,1]){
   const a=[x+dx*.07,21.31,z+.031], b=[x+dx*1.07,22.88,z-.09], c=[x+dx*.22,22.14,z-.22];
   tri(out,'bronze',a,b,c,bronze);
   tri(out,'bronze',c,b,a,bronze);
  }
 }
}

function arcLevel(out,detail){
 const margin=.095;
 for(let i=0;i<arc.length-1;i++){
  const F=wallFace(arc[i],arc[i+1]);
  const width=F.length;
  const band=(y0,y1,surface,tint,depth=.042)=>{
   quad4(out,surface,F.P(margin,y0,depth),F.P(width-margin,y0,depth),
    F.P(width-margin,y1,depth),F.P(margin,y1,depth),tint);
  };
  band(3.91,7.92,'glass',glass[(i+1)%glass.length]);
  band(8.41,12.59,'glass',glass[(i+3)%glass.length]);
  band(13.12,14.62,'glass',glass[i%glass.length]);
  band(15.35,18.4,'glass',glass[(i+4)%glass.length],.038);
  fbox(out,'pale',F,-.096,.21,1.43,14.67,.008,.201,limestone);
  fbox(out,'metal',F,.08,width-.085,7.88,8.37,.038,.171,tan);
  fbox(out,'metal',F,.08,width-.085,12.55,13.09,.042,.171,grey);
  if(detail>0){
   const middle=width*.5;
   fbox(out,'metal',F,middle-.035,middle+.035,3.86,14.61,.037,.14,grey);
   if(i>=3&&i<=12){
    opening(out,F,middle,1.64,Math.min(2.48,width-.28),2.44,{head:'round',glass:glass[2],frame:limestone,
      frameSlot:'pale',frameWidth:detail===2?.135:0,frameDepth:.126,sill:false,mullions:detail===2?1:0,d:.089});
   }
  }
 }
}

function foyerRoof(out){
 const deck=outwardRing(bow.map(([x,z])=>[x*.997,18+(z-18)*.991]));
 const level=([x,z])=>20.07+1.35*Math.max(0,1-Math.abs(x-4)/25)+.51*Math.sin((z+15)/16);
 const low=p=>level(p)-.48;
 for(let i=0;i<deck.length;i++){
  const a=deck[i],b=deck[(i+1)%deck.length];
  const point=([x,z],h)=>[x,h([x,z]),z];
  quad4(out,'pale',point(a,low),point(b,low),point(b,level),point(a,level),pale);
  quad4(out,'plaster',point(a,()=>19.39),point(b,()=>19.39),point(b,low),point(a,low),limestone);
 }
 if(!out.addCap('roof','palette:#ffffff',deck,[],level,[0,1,0],p=>p,copperRoof)){
  throw new Error('Curved foyer roof cannot be triangulated');
 }
 const apex=[5.85,29.4];
 lathe(out,'metal',apex,[[21.1,6.25,7.7],[21.70,6.17,7.62],[22.95,4.49,5.26],[23.70,2.83,3.45]],20,copperRoof);
 lathe(out,'roof',apex,[[23.63,2.85,3.47],[24.25,.76,.88]],20,shale);
}

function walls(out,detail){
 const faces=outwardRing(core);
 for(let side=0;side<faces.length;side++){
  const F=wallFace(faces[side],faces[(side+1)%faces.length]);
  const bays=detail===2?9:6;
  for(let b=0;b<bays;b++){
   const u=(b+.55)*F.length/bays;
   const w=Math.min(F.length/bays-.72,2.54);
   opening(out,F,u,2.25,w,3.8,{head:'round',glass:glass[(b+side)%glass.length],frame:limestone,
    frameSlot:'pale',frameWidth:detail===2?.15:0,mullions:detail===2?1:0});
   opening(out,F,u,7.1,w,4.0,{glass:glass[(b+side+3)%glass.length],frame:limestone,
    frameSlot:'pale',frameWidth:detail===2?.12:0,mullions:detail===2?1:0});
   if(b%3===0){
    const x=u-w/2;
    fbox(out,'pale',F,x-.35,x-.19,1.74,12.75,.02,.29,pale);
   }
  }
 }
}

function arrival(out,detail){
 extrude(out,'base',landing,-2.33,1.62,stone);
 const treads=[[52.03,52.57,1.31,.008],[52.57,53.16,1.025,.015],[53.16,53.76,.698,.022]];
 for(const [rear,nose,y,slope] of treads){
  const left=-2.36,right=10.28;
  const ring=h=>[[left,h(left),nose],[right,h(right),nose],[right,h(right),rear],[left,h(left),rear]];
  loft(out,'base',[ring(()=>-2.33),ring(x=>y+x*slope)],limestone);
 }
 if(detail>0){
  for(const x of [-2.54,10.49]){
   abox(out,'pale',[x-.27,-2.33,51.04],[x+.27,1.45,53.64],warm);
  }
 }
}

function build(sink,detail){
 const out=withFootprintCaps(sink);
 extrude(out,'base',mappedPlan,bot,1.57,stone,{bottom:true});
 extrude(out,'plaster',mappedPlan,1.53,11.4,limestone,{topSlot:'roof',topColor:shale});
 ribbon(out,'pale',mappedPlan,1.43,1.86,pale,{inset:.042,offset:.05,minLength:.33});
 extrude(out,'pale',bow,10.81,19.45,limestone);
 ribbon(out,'metal',bow,14.65,15.23,bronze,{offset:.12,inset:.04,minLength:.25});
 ribbon(out,'pale',bow,18.62,19.34,pale,{offset:.12,inset:.04,minLength:.25});
 if(detail>0)arcLevel(out,detail);
 foyerRoof(out);
 extrude(out,'plaster',core,10.81,14.21,warm);
 gableRoof(out,'roof',[-13.3,-14.0],[13.4,-14.0],45.20,14.11,18.21,copperRoof,{overhang:.24,endSlot:'pale',endColor:warm});
 const rear=[[-12.2,-17.17],[12.1,-17.17],[12.1,.73],[-12.2,.73]];
 extrude(out,'plaster',rear,15.67,27.16,warm);
 extrude(out,'pale',rear,24.74,25.12,pale);
 extrude(out,'roof',rear,27.07,28,shale);
 if(detail>0)for(const sign of [-1,1]){
  const F=facade([-11.5*sign,sign===1?.76:-17.21],[sign,0]);
  for(let i=0;i<6;i++){
   const u=1.52+i*3.985;
   fbox(out,'glass',F,u,u+1.86,21.07,23.15,0,.066,glass[3]);
   if(detail===2)fbox(out,'metal',F,u+.89,u+.97,21.13,23.11,.06,.106,tan);
  }
 }
 if(detail>0)walls(out,detail);
 arrival(out,detail);
 landmarks(out,detail);
}

export const buildSkyline=layered(out=>build(out,0));
export const buildDistrict=layered(out=>build(out,1));
export const buildMaster=layered(out=>build(out,2));
