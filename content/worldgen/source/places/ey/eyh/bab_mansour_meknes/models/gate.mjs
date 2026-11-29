import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { extrude, facade, fan, fbox, lathe, opening, outwardRing, pointedArch, quad4, rgb, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import mapped from '../native-map.json' with { type: 'json' };

export const surfaces = {
  earth: { slot: 'wall', graph: 'earth_rammed', roughness: .96 },
  sandstone: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: .91 },
  ornament: { slot: 'wall', graph: 'tile_mosaic', roughness: .88 },
  glaze: { slot: 'trim', graph: 'tile_glazed', roughness: .87 },
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: .88 },
  doors: { slot: 'door', graph: 'wood_painted_lap', roughness: .87 },
};

const [sand, masonry, rim, grass, green, cream, nut, wood, marble, glazeField] = [
  'd0af87','bc9575','ddbb90','8e936e','60816b','e3ce9b','785d4e','845a39','e0d8c4','a7a17a',
].map(hex => rgb(hex));
const outline = outwardRing(mapped.entries[0].ring);
const points = mapped.entries[0].ring;
const front = wallFace(points[14],points[13]);
const span = front.length;
const at = (F,u,d) => F.P(u,0,d).filter((_,i)=>i!==1);
const behind = point => point.reduce((sum,value,i)=>sum+(value-front.origin[i])*front.normal[i],0);

function rearRange(out) {
  const line = -3.56;
  const interior = [];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i], b = outline[(i+1)%outline.length];
    const d = behind(a), end = behind(b);
    if (d <= line) interior.push(a);
    if ((d < line) !== (end < line)) interior.push(a.map((x,j)=>x+(b[j]-x)*(line-d)/(end-d)));
  }
  extrude(withFootprintCaps(out),'earth',interior,-4,11.95,masonry,{topSlot:'sandstone',topColor:sand});
  return interior;
}

function archProfile(center, half, spring, crest, lod) {
  return pointedArch(half,crest-spring,lod<2?4:8).map(([u,y])=>[center+u,spring+y]);
}

function archWall(out,F,{lo,hi,low=-1.6,top,center,half,spring,crest,back,face},lod) {
  const pts = archProfile(center,half,spring,crest,lod);
  fbox(out,'sandstone',F,lo,center-half,low,top,back,face,sand);
  fbox(out,'sandstone',F,center+half,hi,low,top,back,face,sand);
  for (let i=0;i+1<pts.length;i++) {
    const [a,ay]=pts[i], [b,by]=pts[i+1];
    quad4(out,'sandstone',F.P(a,ay,face),F.P(b,by,face),F.P(b,top,face),F.P(a,top,face),sand);
    quad4(out,'sandstone',F.P(b,by,back),F.P(a,ay,back),F.P(a,top,back),F.P(b,top,back),sand);
    quad4(out,'sandstone',F.P(a,ay,back),F.P(b,by,back),F.P(b,by,face),F.P(a,ay,face),rim);
  }
  quad4(out,'sandstone',F.P(center-half,top,face),F.P(center+half,top,face),
    F.P(center+half,top,back),F.P(center-half,top,back),sand);
}

function archivolt(out,F,u,spring,half,crest,depth,lod,thickness) {
  const inner=archProfile(u,half,spring,crest,lod);
  const outer=archProfile(u,half+thickness,spring,crest+thickness,lod);
  for(let i=0;i+1<inner.length;i++) {
    const [a,b]=[inner[i],inner[i+1]], [c,d]=[outer[i+1],outer[i]];
    const tint=lod>1&&i%2===0?cream:rim;
    quad4(out,'sandstone',...[a,b,c,d].map(([x,y])=>F.P(x,y,depth)),tint);
    if(lod>1) {
      const a2=a.map((v,j)=>v*.28+d[j]*.72), b2=b.map((v,j)=>v*.28+c[j]*.72);
      quad4(out,'glaze',...[a2,b2,c,d].map(([x,y])=>F.P(x,y,depth+.019)),i%2===0?green:cream);
    }
  }
  for(const side of [-1,1]) {
    const x=u+side*(half+thickness*.5);
    fbox(out,'sandstone',F,x-thickness*.5,x+thickness*.5,0,spring,depth-.12,depth,rim);
  }
}

function field(out,F,x0,x1,y0,y1,depth,lod) {
  if(x1-x0<.3||y1-y0<.3) return;
  fbox(out,'ornament',F,x0,x1,y0,y1,depth-.020,depth,lod===0?grass:glazeField);
  if(lod===0) return;
  const step=lod===1?1.13:lod===2?.79:.52;
  for(let row=0,y=y0+step*.6;y<y1-step*.5;y+=step,row++) {
    for(let x=x0+step*(row%2===0?.55:1.05);x<x1-step*.43;x+=step) {
      const w=step*.42,h=step*.54;
      quad4(out,'glaze',F.P(x-w,y,depth+.012),F.P(x,y-h,depth+.012),
        F.P(x+w,y,depth+.012),F.P(x,y+h,depth+.012),cream);
      if(lod>1) quad4(out,'glaze',F.P(x-w*.77,y,depth+.018),F.P(x,y-h*.74,depth+.018),
        F.P(x+w*.77,y,depth+.018),F.P(x,y+h*.74,depth+.018),green);
    }
  }
}

function cornice(out,F,lo,hi,y,d,lod) {
  fbox(out,'sandstone',F,lo-.07,hi+.07,y-.23,y+.08,d-.17,d+.17,rim);
  fbox(out,'sandstone',F,lo-.19,hi+.19,y+.08,y+.30,d-.39,d+.31,sand);
  const n=Math.max(2,Math.ceil((hi-lo)/(lod===0?1.37:.65)));
  const pitch=(hi-lo)/n;
  for(let i=0;i<n;i++) {
    const x=lo+i*pitch;
    fbox(out,'glaze',F,x,x+pitch*.57,y+.29,y+.76,d-.27,d+.165,i%3===0?green:grass);
  }
  if(lod>0) fbox(out,'ornament',F,lo,hi,y-.88,y-.38,d-.024,d+.022,nut);
}

function column(out,F,u,d,h,lod) {
  const center=at(F,u,d);
  const sides=lod<2?8:lod===2?12:16;
  lathe(out,'marble',center,[[.06,.52,.52],[.21,.52,.52],[.34,.40,.40],
    [h-.58,.36,.36],[h-.38,.43,.43],[h-.28,.57,.57],[h,.60,.60]],sides,marble);
  fbox(out,'sandstone',F,u-.51,u+.51,h-.012,h+.35,d-.54,d+.57,rim);
}

function portal(out,lod) {
  const middle=span*.5, half=2.96, spring=4.77, crest=7.94, top=13.8;
  archWall(out,front,{lo:0,hi:span,top,center:middle,half,spring,crest,back:-3.6,face:0},lod);
  const rearProfile=archProfile(middle,half,spring,crest,lod);
  const ring=[[middle-half,0],[middle+half,0],...rearProfile.slice().reverse()];
  fan(out,'doors',ring.map(([u,y])=>front.P(u,y,-.62)),wood);
  if(lod>0) {
    for (const dy of [1.12,2.74,4.42])
      fbox(out,'doors',front,middle-half+.05,middle+half-.05,dy,dy+.07,-.64,-.55,nut);
    fbox(out,'doors',front,middle-.046,middle+.046,0,crest-.06,-.62,-.53,nut);
    for (const u of [middle-.26,middle+.26])
      fbox(out,'glaze',front,u-.055,u+.055,1.35,1.64,-.59,-.47,nut);
  }
  archivolt(out,front,middle,spring,half,crest,.068,lod,.62);
  field(out,front,.35,middle-half-1.50,1.14,11.8,.03,lod);
  field(out,front,middle+half+1.50,span-.35,1.14,11.8,.03,lod);
  field(out,front,middle-half-1.49,middle+half+1.49,crest+.87,11.81,.03,lod);
  const frameWidth=half+1.14;
  if(lod>0) {
    for(const u of [middle-frameWidth,middle+frameWidth])
      fbox(out,'sandstone',front,u-.09,u+.09,.85,crest+1.29,-.02,.125,rim);
    fbox(out,'sandstone',front,middle-frameWidth,middle+frameWidth,crest+1.21,crest+1.37,-.08,.125,rim);
  }
  cornice(out,front,0,span,top,0,lod);
}

function pavilion(out,left,lod) {
  const lo=left?-7.89:span+.34, hi=left?-.02:22.71;
  const proj=left?4.68:4.65;
  const mid=(lo+hi)*.5, top=15.54;
  const towerFront=facade(at(front,lo,proj),front.along);
  const side=facade(at(front,left?hi:lo,left?proj:0),left?front.normal.map(x=>-x):front.normal);
  const width=hi-lo;
  fbox(out,'sandstone',front,lo,hi,7.09,top,-3.60,proj,sand);
  archWall(out,front,{lo,hi,top:7.09,center:mid,half:1.38,spring:3.50,crest:5.88,back:2.98,face:proj},lod);
  archivolt(out,front,mid,3.50,1.38,5.88,proj+.048,lod,.24);
  archWall(out,side,{lo:0,hi:proj,top:7.09,center:proj*.5,half:1.29,spring:3.49,crest:5.61,back:-1.05,face:.022},lod);
  archivolt(out,side,proj*.5,3.49,1.29,5.61,.070,lod,.19);
  fbox(out,'earth',front,lo,hi,-1.4,7.1,-3.6,-1.62,masonry);
  const corner=left?lo+.27:hi-.28;
  column(out,front,corner,proj+.30,5.76,lod);
  fbox(out,'sandstone',front,corner-.31,corner+.31,5.78,top,proj-.01,proj+.53,rim);
  field(out,towerFront,.52,width-.54,7.54,top-1.04,.038,lod);
  field(out,side,.43,proj-.49,7.4,top-1.04,.035,lod);
  if(lod>1) for (const [F,a,b,d] of [[towerFront,.46,width-.48,.054],[side,.37,proj-.43,.051]]) {
    for(const u of [a,b]) fbox(out,'sandstone',F,u-.043,u+.043,7.47,top-1.01,d-.06,d+.05,rim);
    for(const y of [7.47,top-1.03]) fbox(out,'sandstone',F,a,b,y-.041,y+.041,d-.057,d+.048,rim);
  }
  cornice(out,front,lo,hi,top,proj,lod);
  cornice(out,side,0,proj,top,.013,lod);
}

function build(out,lod) {
  const rear=rearRange(out);
  for (let i=0;i<rear.length;i++) {
    const F=wallFace(rear[i],rear[(i+1)%rear.length]);
    if (Math.abs(behind(F.origin)+3.56)<.01 && Math.abs(behind(rear[(i+1)%rear.length])+3.56)<.01) continue;
    cornice(out,F,0,F.length,11.95,0,lod);
    if (lod>0&&F.length>5.7) {
      const center=F.length*.51;
      opening(out,F,center,3.2,.92,2.01,{head:'tudor',glassSlot:'doors',frameSlot:'sandstone',glass:nut,frame:sand,frameWidth:.13,d:.036});
    }
  }
  portal(out,lod);
  pavilion(out,true,lod);
  pavilion(out,false,lod);
}

export function buildSkyline(out) {
  extrude(withFootprintCaps(out), 'earth', outline, -4, 11.95, masonry);
  for (const [lo,hi,top,d] of [[-7.89,-.02,15.54,4.68],[0,span,13.8,0],[span+.34,22.71,15.54,4.65]]) {
    fbox(out,'sandstone',front,lo,hi,11.92,top,-3.52,d,sand);
    field(out,front,lo+.42,hi-.42,7.92,top-.97,d+.023,0);
    opening(out,front,(lo+hi)*.5,.05,d===0?5.92:2.76,d===0?7.9:5.85,{
      d:d+.04,head:'pointed',glassSlot:'doors',frameSlot:'sandstone',glass:wood,frameWidth:0,sill:false,
    });
    cornice(out,front,lo,hi,top,d,0);
  }
}
export const buildDistrict = out => build(out,1);
export const buildStreet = out => build(out,2);
export const buildCloseup = out => build(out,3);
export const buildMaster = buildCloseup;
