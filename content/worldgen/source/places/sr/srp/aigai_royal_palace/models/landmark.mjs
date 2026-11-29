import {facade,fbox,lathe,quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../palace-plan.json' with {type:'json'};

export const surfaces={
  rubble:{slot:'wall',graph:'stone_drywall',roughness:1},
  cut:{slot:'trim',graph:'stone_limestone_weathered',roughness:.96},
  marble:{slot:'foundation',graph:'stone_marble',roughness:.91},
  pavement:{slot:'foundation',graph:'gravel',roughness:1},
  mosaic:{slot:'foundation',graph:'tile_mosaic',roughness:.95},
};
const cream=rgb('d6cbb4'), ivory=rgb('e2d9c8'), oldStone=rgb('b4a181'), darkStone=rgb('938768');
const path=rgb('d0c6b0'), coral=rgb('aa6152'), paleClay=rgb('c08a75'), slate=rgb('646873'), tan=rgb('bcb092');
const grid=plan.grade.values,step=plan.grade.step,[xmin,zmin]=plan.grade.origin;
const mix=(a,b,t)=>a+(b-a)*t;
const vary=(c,i,v=.12)=>c.map(x=>x*(1+v*(((Math.imul(i+37,0x3c6ef35f)>>>13)&32767)/16383-1)));
const point=(x,z,dy=.0)=>[x,grade(x,z)+dy,z];

function grade(x,z){
  const u=(x-xmin)/step,v=(z-zmin)/step;
  const i=Math.min(grid[0].length-2,Math.max(0,Math.floor(u)));
  const j=Math.min(grid.length-2,Math.max(0,Math.floor(v)));
  return mix(mix(grid[j][i],grid[j][i+1],u-i),mix(grid[j+1][i],grid[j+1][i+1],u-i),v-j);
}

function surface(out,s,x0,z0,x1,z1,height,color,stage,detail=1){
  const step=[15,10,6,4][stage]*detail;
  const nx=Math.ceil((x1-x0)/step),nz=Math.ceil((z1-z0)/step);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const a=mix(x0,x1,i/nx),b=mix(x0,x1,(i+1)/nx),c=mix(z0,z1,j/nz),d=mix(z0,z1,(j+1)/nz);
    const A=point(a,c,height),B=point(a,d,height),C=point(b,d,height),D=point(b,c,height);
    tri(out,s,A,B,C,color);
    tri(out,s,A,C,D,color);
  }
}

function lowWall(out,a,b,height,width,stage,key,slot='rubble'){
  const F=wallFace(a,b),step=[18,10,3.8,1.8][stage],n=Math.max(1,Math.ceil(F.length/step));
  for(let i=0;i<n;i++){
    const U=i*F.length/n,V=(i+1)*F.length/n;
    const Y=grade(...F.P(U,0).filter((_,i)=>i!==1)),H=grade(...F.P(V,0).filter((_,i)=>i!==1));
    const top=height*(stage===0?1:1+.21*Math.sin(key+i*2.93));
    const c=vary(slot==='cut'?cream:oldStone,key+i*71,.16);
    const P=(u,y,w)=>F.P(u,y,w*width*.5);
    const a=P(U,Y-.10,1),b=P(V,H-.10,1),c0=P(V,H+top,1),d=P(U,Y+top,1);
    const e=P(U,Y-.10,-1),f=P(V,H-.10,-1),g=P(V,H+top,-1),h=P(U,Y+top,-1);
    quad4(out,slot,a,b,c0,d,c);quad4(out,slot,f,e,h,g,c);
    quad4(out,slot,d,c0,g,h,vary(c,key+57,.06));
    if(stage>1){
      quad4(out,slot,e,a,d,h,c);quad4(out,slot,b,f,g,c0,c);
    }
  }
}

function siteRooms(out,stage){
  const rows=[
    [[-71,25.62],[70.6,25.62],.82,.70], [[-70.6,-25.27],[-70.6,25.62],.67,.65],
    [[-70.6,-25.27],[-28.91,-25.27],.42,.56], [[-28.91,-25.27],[-28.91,-62.35],.77,.63],
    [[-28.91,-62.35],[69.7,-62.35],.58,.70], [[69.7,-62.35],[69.7,-21.91],.53,.73],
    [[69.7,-16.26],[70.6,25.62],.78,.76], [[-4.32,-42.78],[-4.32,-61.98],.66,.53],
    [[7.57,-42.78],[7.57,-61.98],.83,.61], [[21.21,-42.78],[21.21,-61.98],.68,.59],
    [[35.29,-42.78],[35.29,-61.98],.67,.60], [[47.25,-42.78],[47.25,-61.98],.73,.63],
    [[-26.73,-42.69],[-4.61,-42.69],.54,.65], [[-26.73,-22.84],[-5.90,-22.84],.61,.65],
    [[-26.73,-5.30],[-5.90,-5.30],.58,.65], [[-27.40,-42.69],[-27.40,7.40],.63,.64],
    [[-4.49,6.78],[39.82,6.78],.68,.67], [[-4.49,23.60],[39.82,23.60],.78,.61],
    [[-4.49,7.19],[-4.49,23.60],.78,.60], [[8.60,7.19],[8.60,23.60],.55,.59],
    [[23.34,7.19],[23.34,23.60],.56,.63], [[38.54,7.19],[38.54,23.60],.68,.66],
    [[42.59,-40.09],[67.53,-40.09],.58,.57], [[44.84,-25.07],[67.53,-25.07],.67,.62],
    [[43.60,-15.56],[64.35,-15.56],.56,.71], [[52.65,-2.62],[68.42,-2.62],.56,.57],
    [[43.58,6.21],[70.15,6.21],.59,.68], [[43.58,6.21],[43.58,23.87],.61,.65],
    [[56.36,6.21],[56.36,24.74],.76,.67], [[-57.17,-7.32],[-30.91,-7.32],.50,.57],
    [[-57.17,16.58],[-30.91,16.58],.53,.58], [[-57.17,-7.32],[-57.17,16.58],.66,.54],
    [[-30.91,5.83],[-30.91,16.58],.62,.54], [[-50.49,17.14],[-50.49,25.46],.50,.56],
  ];
  rows.forEach(([a,b,h,w],i)=>{
    if(stage===0&&i>6&&i%2===1)return;
    lowWall(out,a,b,h,w,stage,661+i*81,i%3===0?'rubble':'cut');
  });
}

function floorPanel(out,b,stage,key){
  const [a,c,d,e,palette]=b;
  const color=[coral,slate,tan][palette];
  surface(out,'mosaic',a,c,d,e,.167,color,stage,1.15);
  surface(out,'mosaic',a+.51,c+.51,d-.51,e-.51,.182,vary(paleClay,key,.18),stage,1.17);
  const D=(c+e)/2,A=(a+d)/2,span=Math.min(d-a,e-c);
  if(stage>1&&palette!==0){
    const n=stage===2?12:21;
    for(let i=0;i<n;i++){
      const f=i*Math.PI*2/n,g=(i+1)*Math.PI*2/n,r=span*.214;
      const at=(t,s)=>point(A+Math.cos(t)*s,D+Math.sin(t)*s,.207);
      const tint=color.map((x,j)=>mix(x,cream[j],i%3===1?.31:.18));
      tri(out,'mosaic',point(A,D,.207),at(g,r),at(f,r),vary(tint,key+i*281,.077));
      if(stage===3){
        tri(out,'mosaic',at(f,r),at(g,r*.74),at(g,r),vary(tint,key+i));
      }
    }
  }
}

function paving(out,stage){
  const paths=[[-7.10,-45.58,41.7,-41.48],[-7.1,2.6,41.7,7.17],[-7.1,-41.48,-2.87,2.6],
    [38.06,-41.48,42.00,2.6],[42,-22.20,69.3,-15.97],[43.20,-12.60,70.06,3.17],
    [-30.8,-43.1,-25.8,6.5],[-28.27,-63.9,69.8,-61.85],[-71.27,25.68,69.1,26.11]];
  for(const [a,b,c,d] of paths)surface(out,'pavement',a,b,c,d,.14,path,stage,1.16);
  const mosaics=[[-23.72,-39.91,-7.1,-25.25,0],[-23.72,-22.22,-7.1,-7.44,1],[-23.72,-4.15,-7.1,11.11,0],
    [25.22,9.04,36.47,20.61,1],[10.23,8.27,21.49,20.54,2],[-2.27,9.22,7.01,20.48,0],
    [45.2,8.4,54.53,20.94,0],[58.59,8.97,67.9,20.79,2],[48.2,-41.7,65.93,-28.12,0]];
  mosaics.forEach((r,i)=>floorPanel(out,r,stage,427+i*71));
}

function col(out,q,height,r,stage,key){
  const [x,z]=q,y=grade(x,z)+.101;
  const faces=stage===0?4:stage===1?6:stage===2?10:16;
  if(stage<2){
    lathe(out,'cut',q,[[y,r,r],[y+height,r*.82,r*.82]],faces,vary(cream,key));
    return;
  }
  lathe(out,'cut',q,[[y,r*1.18,r*1.18],[y+.095,r*1.18,r*1.18],[y+.151,r,r]],faces,vary(ivory,key));
  const n=Math.max(1,Math.round(height/(stage===2?1.34:.63)));
  for(let i=0;i<n;i++){
    const ca=mix(y+.147,y+height,i/n),cb=mix(y+.147,y+height,(i+1)/n);
    const w=r*(1-.15*i/n),w1=w*(1-.15/n);
    lathe(out,i%4===0&&height>1.7?'rubble':'cut',q,[[ca,w,w],[cb-.021,w1,w1]],faces,
      vary(i%4===0&&height>1.7?oldStone:ivory,key+i*581,.12));
  }
  if(height>4.3){
    lathe(out,'cut',q,[[y+height-.11,r*.82,r*.82],[y+height+.17,r*1.055,r*1.055]],faces,vary(cream,key+21));
  }
}

function crossbeam(out,a,b,height,stage,key){
  const F=wallFace(a,b),y=Math.min(grade(...a),grade(...b))+height;
  fbox(out,'cut',F,-.47,F.length+.47,y-.14,y+.46,-.46,.46,vary(cream,key));
  if(stage>1)fbox(out,'marble',F,-.51,F.length+.51,y+.455,y+.54,-.52,.52,ivory);
}

function peristyle(out,stage){
  const settings={
    east:[.42,.63,.38,.51,4.8,4.8,1.56,.44,.68,.39,.58,.74,4.64,4.64,.67,1.103],
    south:[1.21,3.17,4.71,4.71,4.71,2.44,.96,4.68,4.68,4.68,1.94,3.47,4.34,4.52,.74],
    west:[.31,.55,.53,.61,1.65,2.73,4.70,4.70,.84,.45,.79,3.65,4.28,.75,.67,.61],
  };
  for(const [side,heights] of Object.entries(settings)){
    const row=plan.columns.filter(c=>c.side===side);
    row.forEach((c,i)=>{
      const h=heights[i%heights.length];
      if(stage===0&&h<2.1&&i%4!==0)return;
      const r=Math.min(.62,.44+((i*7)%5)*.021);
      col(out,c.center,h,r,stage,c.id%100000);
    });
    const lints=side==='south'?[[2,4,4.75],[7,9,4.73]]:side==='east'?[[4,5,4.83],[12,13,4.67]]:[[6,7,4.73]];
    for(const [j,[i,k,h]] of lints.entries())
      if(row[i]&&row[k])crossbeam(out,row[i].center,row[k].center,h,stage,827+i*216+j);
  }
  for(const [i,c] of plan.columns.filter(c=>c.side==='north'||c.side==='western-rooms').entries()){
    if(stage===0&&i%4!==0)continue;
    const h=c.side==='north'?.21+(i%5)*.06:.21+(i%7)*.085;
    col(out,c.center,h,c.side==='north'?.48:.42,stage,i*493);
  }
  const entranceA=[68.29,-21.67],entranceB=[68.29,-16.73],gateY=5.23;
  col(out,entranceA,gateY,.68,stage,429);col(out,entranceB,gateY,.68,stage,935);
  crossbeam(out,entranceA,entranceB,gateY,stage,171);
  const gateN=[44.87,-21.72],gateS=[44.87,-16.52];
  col(out,gateN,4.64,.59,stage,264);col(out,gateS,4.64,.59,stage,284);
  crossbeam(out,gateN,gateS,4.64,stage,509);
}

function tholos(out,stage){
  const n=[12,22,37,56][stage],o=[52.01,-6.26],r=6.26;
  const at=(i,R)=>[o[0]+Math.cos(i*Math.PI*2/n)*R,o[1]+Math.sin(i*Math.PI*2/n)*R];
  for(let i=0;i<n;i++){
    if(i/n>.22&&i/n<.35)continue;
    const a=at(i,r),b=at(i+1,r),c=at(i+1,r-.79),d=at(i,r-.79);
    const top=vary(ivory,i*175+49,.083),h=.43;
    const v=[a,b,c,d].map(([x,z])=>point(x,z,h));
    tri(out,'marble',v[0],v[2],v[1],top);tri(out,'marble',v[0],v[3],v[2],top);
    if(stage>0){
      const A=point(...a,.065),B=point(...b,.065),C=point(...c,.065),D=point(...d,.065);
      quad4(out,'cut',B,A,v[0],v[1],top);quad4(out,'cut',D,C,v[2],v[3],top);
    }
  }
}

function build(out,stage){
  paving(out,stage);
  siteRooms(out,stage);
  peristyle(out,stage);
  tholos(out,stage);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;
