/** Neocolonial former La Sabana terminal, now the Museo de Arte Costarricense. */
import {abox,facade,fbox,opening,quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {entry,foundations,level,outline,roofPanels,shell} from './terminal-plan.mjs';

export const surfaces={
  base:{slot:'foundation',graph:'concrete_plain',roughness:.91},
  whitewash:{slot:'wall',graph:'plaster_lime',roughness:.92},
  creamTrim:{slot:'trim',graph:'plaster_lime',roughness:.89},
  tile:{slot:'roof',graph:'tile_ceramic',roughness:.84},
  iron:{slot:'trim',graph:'metal_painted',roughness:.65,metallic:.13},
  carvedOak:{slot:'trim',graph:'wood_plain',roughness:.84},
  casement:{slot:'window',localRef:'palette:#ffffff',roughness:.53},
};
const paint=rgb('e1dfd5'), trim=rgb('f0e7d5'), shade=rgb('c9c3b7'), plaster=rgb('d7d4c9');
const stone=rgb('aa9f91'), tile=[rgb('ad6146'),rgb('b4674d'),rgb('a96048')];
const steel=rgb('4d5351'), wood=rgb('735243'), deepOak=rgb('5f5046');
const glass=[rgb('667c79'),rgb('637674'),rgb('728482')];
const roofEave=6.78;
const lerp=(a,b,f)=>a+(b-a)*f;
const P=([x,z],y)=>[x,y,z];

function tintPanel(out,F,slot,a,b,y,h,offset,color){
  quad4(out,slot,F.P(a,y,offset),F.P(b,y,offset),F.P(b,h,offset),F.P(a,h,offset),color);
}
function terminalWalls(out,tier){
  const levels=tier===0?foundations.filter((p,i)=>i%3===0):foundations;
  for(const [i,[x,y,z]] of levels.entries()){
    const [a,b,c]=levels[(i+1)%levels.length];
    quad4(out,'base',[x,y-.54,z],[a,b-.54,c],[a,b+.27,c],[x,y+.27,z],stone);
    quad4(out,'whitewash',[x,y+.27,z],[a,b+.27,c],[a,roofEave,c],[x,roofEave,z],paint);
  }
  for(const [i,[a,y0,b,y1]] of shell.entries()){
    const F=wallFace(a,b),L=F.length;
    tintPanel(out,F,'creamTrim',0,L,6.44,6.70,.070,trim);
    if(L<2.09)continue;
    if(tier>0)tintPanel(out,F,'creamTrim',0,L,3.28,3.49,.047,shade);
    const isPublicEdge=Math.abs(a[1]-16.57)<.02&&Math.abs(b[1]-16.57)<.02;
    const columns=Math.max(1,Math.round(L/(tier===1?4.95:3.42)));
    if(tier===0||isPublicEdge)continue;
    for(let j=0;j<columns;j++){
      const u=L*(j+.5)/columns,w=Math.min(1.75,L/columns*.56);
      const grade=lerp(y0,y1,u/L);
      const H=Math.max(1.37,Math.min(2.08,2.89-(grade+.47)));
      const bottom=Math.max(-1.08,grade+.49);
      const arch=tier>=2&&(Math.abs(F.normal[1])>.63||i<4);
      const panel={glassSlot:'casement',frameSlot:'creamTrim',glass:glass[(j+i)%glass.length],
        frame:trim,frameDepth:.087,frameWidth:tier===1?.12:.16,d:.041,sill:tier>=2,
        mullions:tier>=2?1:0,transoms:tier>=3?1:0};
      opening(out,F,u,bottom,w,H,{...panel,head:arch?'round':'flat'});
      opening(out,F,u,4.23,w*.90,1.68,{...panel,head:arch?'round':'flat'});
      if(tier>=2&&j%2===0){
        const guardY=4.22;
        fbox(out,'iron',F,u-w*.42,u+w*.42,guardY,guardY+.063,.217,.285,steel);
        fbox(out,'base',F,u-w*.48,u+w*.48,guardY-.17,guardY-.047,.035,.330,shade);
        if(tier===3)for(let k=-3;k<=3;k++){
          const s=u+k*w*.104;
          fbox(out,'iron',F,s-.023,s+.023,guardY-.025,guardY+.39,.246,.285,steel);
        }
      }
    }
  }
}
function roofHeight([x,z]){
  let nearest=Infinity;
  for(const [i,[u,v]] of outline.entries()){
    const [a,b]=outline[(i+1)%outline.length],dx=a-u,dz=b-v;
    const f=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
    nearest=Math.min(nearest,Math.hypot(x-u-f*dx,z-v-f*dz));
  }
  return roofEave+Math.min(1.31,nearest*.239);
}
function terminalRoof(out,tier){
  for(const [i,face] of roofPanels[tier].entries()){
    const points=face.map(p=>P(p,roofHeight(p)));
    tri(out,'tile',...points,tile[Math.floor(i/(tier+5))%tile.length]);
  }
}
function controlTower(out,tier){
  const cx=7.25,cz=1.65,lower=[cx-3.18,6.76,cz-2.77],upper=[cx+3.18,13.55,cz+2.77];
  abox(out,'whitewash',lower,upper,plaster);
  abox(out,'creamTrim',[lower[0]-.09,10.76,lower[2]-.09],[upper[0]+.09,10.96,upper[2]+.09],trim);
  abox(out,'creamTrim',[lower[0]-.33,13.11,lower[2]-.31],[upper[0]+.33,13.42,upper[2]+.31],trim);
  const roofY=16.46,lanternLo=[cx-2.8,13.41,cz-2.4],lanternHi=[cx+2.8,roofY,cz+2.4];
  abox(out,'whitewash',lanternLo,lanternHi,paint);
  const sides=[[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]].toReversed();
  for(const [i,[b,a]] of sides.entries()){
    const locate=([x,z])=>[cx+2.8*x,cz+2.4*z];
    const F=wallFace(locate(a),locate(b)),L=F.length;
    for(let j=0;j<3;j++){
      const u=L*(j+.5)/3,w=Math.min(1.31,L*.265);
      opening(out,F,u,14.01,w,1.87,{head:tier===0?'flat':'round',glassSlot:'casement',
        frameSlot:'creamTrim',glass:glass[(i+j)%glass.length],frame:trim,frameDepth:.108,
        frameWidth:tier===0?.05:.166,d:.06,sill:tier>=2,mullions:tier>=2?1:0});
    }
    if(tier>0&&i%2===0){
      const u=L*.5;
      fbox(out,'iron',F,u-.97,u+.97,13.77,13.84,.183,.224,steel);
      if(tier>=2)for(let k=-4;k<=4;k++){
        const p=u+k*.195;
        fbox(out,'iron',F,p-.019,p+.019,13.68,14.03,.181,.218,steel);
      }
    }
  }
  const eaves=[[cx-3.07,cz+2.66],[cx+3.07,cz+2.66],[cx+3.07,cz-2.66],[cx-3.07,cz-2.66]];
  const ridge=[[cx-1.42,cz+.043],[cx+1.42,cz+.043],[cx+1.42,cz-.043],[cx-1.42,cz-.043]];
  for(const [i,a] of eaves.entries()){
    const j=(i+1)%4;
    const b=eaves[j];
    quad4(out,'tile',P(a,roofY+.07),P(b,roofY+.07),P(ridge[j],level),P(ridge[i],level),tile[i%tile.length]);
  }
  quad4(out,'tile',P(ridge[0],level),P(ridge[1],level),P(ridge[2],level),P(ridge[3],level),tile[0]);
}
function terracePortico(out,tier){
  const F=facade(entry.center,entry.offset),y=entry.threshold;
  const glassRoof=3.32,W=entry.width*.5;
  fbox(out,'creamTrim',F,-3.63,3.63,3.28,3.55,.018,.262,trim);
  fbox(out,'whitewash',F,-3.43,3.43,3.55,3.82,.018,.228,plaster);
  for(const u of [-2.395,0,2.395]){
    opening(out,F,u,y,tier===0?1.28:1.72,2.94,{head:'round',
      glassSlot:'carvedOak',frameSlot:'creamTrim',glass:u===0?deepOak:wood,frame:trim,frameWidth:tier===0?.10:.164,
      frameDepth:.17,d:.064,sill:false,mullions:tier>=2?1:0,transoms:tier===3?1:0});
    if(tier>=2){
      const low=y+2.12;
      tintPanel(out,F,'casement',u-.46,u+.46,low,low+.34,.086,glass[0]);
    }
  }
  if(tier>0){
    for(const x of [-3.49,-1.18,1.18,3.49]){
      fbox(out,'whitewash',F,x-.109,x+.109,y,3.32,.034,.269,paint);
      fbox(out,'creamTrim',F,x-.17,x+.17,3.17,3.38,.039,.304,trim);
    }
    opening(out,F,0,4.07,1.97,2.07,{head:'round',glassSlot:'casement',frameSlot:'creamTrim',glass:glass[1],frame:trim,frameWidth:.172,frameDepth:.14,d:.051,mullions:tier>=2?1:0});
  }
  const lip=y+.004;
  const toePoints=entry.samples.map(([x,h,z])=>[x,h+.045,z]);
  const pad=entry.samples.map(([x,h,z])=>[x,Math.min(lip,h+.332),z-.71]);
  const inside=[F.P(-W,lip,.073),F.P(0,lip,.073),F.P(W,lip,.073)];
  for(const [lo,hi] of [[toePoints,pad],[pad,inside]]){
    for(let i=0;i<2;i++){
      const j=i+1;
      tri(out,'base',lo[i],lo[j],hi[j],stone);
      tri(out,'base',lo[i],hi[j],hi[i],stone);
    }
  }
  for(const i of [0,2]){
    const edge=[toePoints[i],pad[i],inside[i]];
    for(const [j,a] of edge.slice(0,-1).entries()){
      const b=edge[j+1],lowA=[a[0],a[1]-.33,a[2]],lowB=[b[0],b[1]-.33,b[2]];
      const face=[lowA,lowB,b,a];
      if(i===0)face.reverse();
      quad4(out,'base',...face,stone);
    }
  }
  if(tier>=2){
    fbox(out,'base',F,-W-.08,W+.08,lip-.085,lip,.017,.29,shade);
    for(const u of [-1.64,1.64])fbox(out,'iron',F,u-.028,u+.028,glassRoof-.71,glassRoof-.21,.136,.206,steel);
  }
}
function build(out,tier){terminalWalls(out,tier);terminalRoof(out,tier);controlTower(out,tier);terracePortico(out,tier);}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
