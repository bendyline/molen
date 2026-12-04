import {abox,extrude,facade,fbox,lathe,opening,outwardRing,quad4,ribbon,rgb,tower,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {loft} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces={
  base:{slot:'foundation',graph:'stone_granite',roughness:0.88},
  wall:{slot:'wall',graph:'stone_limestone',roughness:0.86},
  trim:{slot:'trim',graph:'concrete_panel',roughness:0.82},
  roof:{slot:'roof',graph:'metal_standing_seam',roughness:0.79},
  glass:{slot:'window',localRef:'palette:#ffffff',roughness:0.26},
};
const ash=rgb('b0ab9a');
const ivory=rgb('d0c7b2');
const relief=rgb('cbc4b2');
const cream=rgb('dbd2be');
const grey=rgb('a2a395');
const lead=rgb('777c78');
const pane=['475659','54605c','586563','4b5756'].map(rgb);
const front=[[-13.18,28.3],[15.18,28.3],[15.18,34.44],[-13.18,34.44]];
const cap=[[-9.26,34.28],[11.25,34.28],[11.25,42.19],[-9.26,42.19]];
const capFace=facade([-9.26,42.19],[1,0]);
const doorFace=facade([-11.9,34.46],[1,0]);

function porticoColumn(out,x,z,detail){
  abox(out,'base',[x-1.05,1.48,z-1.05],[x+1.05,1.83,z+1.05],grey);
  lathe(out,'trim',[x,z],[[1.82,.88,.88],[2.00,.76,.76],[2.22,.73,.73]],detail===2?16:10,cream);
  lathe(out,'wall',[x,z],[[2.17,.67,.67],[6.2,.65,.65],[8.72,.56,.56]],detail===2?16:10,ivory);
  lathe(out,'trim',[x,z],[[8.66,.59,.59],[8.82,.68,.68],[9.16,.80,.80],[9.44,.96,.96]],detail===2?16:10,cream);
  abox(out,'trim',[x-.98,9.41,z-.98],[x+.98,9.64,z+.98],relief);
  if(detail===2){
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4;
      const px=x+Math.cos(angle)*.65,pz=z+Math.sin(angle)*.65;
      lathe(out,'trim',[px,pz],[[8.88,.13,.13],[9.37,.19,.19]],6,cream);
    }
  }
}

function approach(out,detail){
  const stair=[[-10.69,34.22],[12.59,34.22],[12.59,42.42],[-10.69,42.42]];
  extrude(out,'base',stair,-2.8,1.48,ash,{bottom:true});
  const treads=[
    [42.42,43.04,1.273,.0078],[43.04,43.65,1.046,.0104],
    [43.65,44.25,.827,.0125],[44.25,44.85,.599,.0146],
  ];
  for(const [rear,nose,height,crossfall] of treads){
    const left=-10.63,right=12.53;
    const ring=elevation=>[[left,elevation(left),nose],[right,elevation(right),nose],
      [right,elevation(right),rear],[left,elevation(left),rear]];
    loft(out,'base',[ring(()=>-2.8),ring(x=>height+x*crossfall)],ivory);
  }
  extrude(out,'wall',front,-.9,11.94,ivory);
  extrude(out,'trim',cap,9.58,10.52,cream,{bottom:true});
  extrude(out,'wall',cap,10.49,11.85,relief,{topSlot:'roof',topColor:lead});
  fbox(out,'trim',capFace,0,20.51,10.38,10.6,-0.08,.24,cream);
  fbox(out,'trim',capFace,-.21,20.72,11.55,12.04,-0.09,.31,cream);
  fbox(out,'trim',capFace,-.21,20.72,9.73,10.03,-.09,.31,relief);
  for(let i=0;i<6;i++)porticoColumn(out,-8.4+3.75*i,40.73,detail);
  for(const x of [4.2,12.8,21.4]){
    opening(out,doorFace,x,1.49,2.98,4.25,{head:'round',glass:pane[0],frame:relief,
        glassSlot:'glass',frameSlot:'trim',frameWidth:detail===0?0:.20,mullions:detail===2?1:0,sill:false,d:.07});
  }
  const returns=[
    wallFace(front[1],front[2]),
    wallFace(front[3],front[0]),
  ];
  for(const F of returns)opening(out,F,F.length*.55,1.18,2.42,5.95,{head:'round',glass:pane[1],
    frame:relief,frameWidth:detail===0?0:.18,mullions:detail===2?1:0,sill:false});
  if(detail>0){
    for(let x=.45;x<20.3;x+=.68)fbox(out,'trim',capFace,x-.13,x+.13,11.27,11.56,.04,.25,cream);
    for(let i=0;i<5;i++){
      const x=4.74+3.74*i;
      opening(out,doorFace,x,6.5,1.4,1.79,{glass:pane[i%pane.length],frame:cream,
        frameWidth:detail===2?.115:0,mullions:detail===2?1:0,d:.073});
    }
  }
}

function circleWalls(out,body,detail){
 const circle=outwardRing(body);
 for(let i=0;i<circle.length;i++){
   const F=wallFace(circle[i],circle[(i+1)%circle.length]);
   const centre=F.P(F.length/2,0);
   if(centre[2]>26.5&&Math.abs(centre[0]-1)<13.6)continue;
   const u=F.length/2;
   const shade=pane[i%pane.length];
   const base={glass:shade,frame:cream,frameWidth:detail===2?.13:0,
     mullions:detail===2?1:0,transoms:detail===2?1:0};
   opening(out,F,u,3.0,Math.min(2.45,F.length*.59),5.12,{...base,head:'round'});
   opening(out,F,u,10.1,Math.min(2.78,F.length*.65),4.76,base);
   opening(out,F,u,16.15,Math.min(2.0,F.length*.49),2.45,{...base,mullions:0});
   if(detail>0)opening(out,F,u,20.0,Math.min(1.68,F.length*.41),1.35,{...base,mullions:0,transoms:0});
 }
}

function build(sink,detail){
  const out=withFootprintCaps(sink);
  const sides=detail===0?22:detail===1?32:44;
  tower(out,'base',[0,0],31.62,sides,-2.8,2.25,ash);
  const body=tower(out,'wall',[0,0],31.44,sides,2.23,22.56,ivory,{topSlot:'roof',topColor:lead});
  for(const [y0,y1,r,color] of [[1.76,2.23,31.84,relief],[8.62,8.94,31.69,cream],
      [14.91,15.19,31.72,relief],[19.20,19.43,31.63,cream],[22.5,23.08,31.8,cream]]){
    tower(out,'trim',[0,0],r,sides,y0,y1,color);
  }
  tower(out,'roof',[0,0],28.5,sides,22.87,23.44,lead);
  lathe(out,'roof',[0,0],[[23.39,28.45,28.45],[24.48,24.97,24.97],
    [25.62,19.0,19.0],[26.76,12.8,12.8],[27.35,6.93,6.93]],sides,lead);
  tower(out,'trim',[0,0],6.63,detail===0?12:22,27.32,28.28,grey);
  tower(out,'roof',[0,0],6.84,detail===0?12:22,28.23,29.0,lead);
  for(const x of [-19.2,19.2])for(const z of [-3.8,3.55]){
    abox(out,'wall',[x-1.46,24.05,z-1.36],[x+1.46,25.49,z+1.36],ivory);
  }
  const sideF=[wallFace([-31.65,2.91],[-31.65,-2.28]),wallFace([31.65,-3.42],[31.65,1.98])];
  for(const F of sideF){
    fbox(out,'wall',F,0,F.length,-1.48,5.9,-.48,1.26,ivory);
    opening(out,F,F.length*.5,.42,2.24,3.43,{glass:pane[1],frame:cream,frameWidth:.14,d:1.28,head:'round'});
  }
  if(detail>0)ribbon(out,'trim',body,2.17,2.36,cream);
  circleWalls(out,body,detail);
  approach(out,detail);
}
export function buildSkyline(sink){
  const out=withFootprintCaps(sink);
  tower(out,'base',[0,0],31.58,20,-2.8,2.25,ash);
  tower(out,'wall',[0,0],31.5,20,2.22,23.1,ivory);
  lathe(out,'roof',[0,0],[[23.08,28.4,28.4],[25.14,20.1,20.1],[27.34,6.86,6.86]],20,lead);
  tower(out,'roof',[0,0],6.84,12,27.32,29,lead);
  extrude(out,'wall',front,-.8,11.94,ivory);
  extrude(out,'trim',cap,9.6,11.97,relief,{bottom:true});
  for(let i=0;i<6;i++){
    tower(out,'wall',[-8.4+3.75*i,40.73],.69,8,1.48,9.64,ivory);
  }
  abox(out,'base',[-10.69,-2.8,34.22],[12.59,1.48,44.60],ash);
}
export const buildDistrict=out=>build(out,1);
export const buildMaster=out=>build(out,2);
