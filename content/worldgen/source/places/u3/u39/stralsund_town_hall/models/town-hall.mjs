import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  extrude, facade, fbox, gableRoof, lathe, pointedArch, quad4, rgb, roundArch, tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: .92 },
  darkBrick: { slot: 'trim', graph: 'brick_longformat', roughness: .82 },
  slate: { slot: 'roof', graph: 'tile_flat', roughness: .89 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: .7, metallic: .31 },
  wood: { slot: 'wall', graph: 'wood_painted_lap', roughness: .87 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: .93 },
  enamel: { slot: 'trim', graph: 'tile_glazed', roughness: .66 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: .45 },
};

const brick = rgb('a16852'), darkBrick = rgb('614c43'), moulding = rgb('b17758');
const slate = rgb('514d4e'), copper = rgb('709182'), stone = rgb('ad9e86');
const wood = rgb('646661'), black = rgb('474846'), window = rgb('66777d');
const enamel = rgb('e4d8ad'), green = rgb('648772'), gold = rgb('c39a55');
const axis = -1.559272589643416;
const south = [.040146180150827805, .9991938171442502], east = [south[1], -south[0]];
const at = (u, v) => [east[0] * u + south[0] * v, east[1] * u + south[1] * v];
const xyz = (u, y, v) => { const [x,z] = at(u,v); return [x,y,z]; };
const horizontal = (v) => facade(at(0,v),east);
const longitudinal = (u) => facade(at(u,0),south);
const block = (out, slot, u0, u1, v0, v1, y0, y1, tint) =>
  extrude(withFootprintCaps(out),slot,[at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)],y0,y1,tint);

const north = -38.54, end = 38.63, west = -14.12, eastWall = 14.76;
const bay = 4.62, centers = Array.from({length:6},(_,i)=>axis+(i-2)*bay);
const sill = 4.98, hallEave = 13.1;
const ends = [centers[0]-bay/2,centers[5]+bay/2];
const crossAt = u => -3.5598340828487025 - .047954*u - .712;
const crossHalf = 2.15;

function prism(out, f, slot, points, inner, outer, tint) {
  const edge=d=>points.map(([u,y])=>f.P(u,y,d));
  const A=edge(inner), B=edge(outer);
  for(let i=1;i<A.length-1;i++) {
    tri(out,slot,A[0],A[i+1],A[i],tint);
    tri(out,slot,B[0],B[i],B[i+1],tint);
  }
  for(let i=0;i<A.length;i++){
    const j=(i+1)%A.length;
    quad4(out,slot,A[i],A[j],B[j],B[i],tint);
  }
}

function aperture(out,f,mid,w,spring,rise,bottom,top,inner,outer,lod,archTrim=true){
  const rounds=[1,2,4,8][lod];
  const ring=rise>=w?pointedArch(w,rise,rounds):roundArch(w,2*rounds).map(([x,y])=>[x,y*rise/w]);
  for(let i=0;i<ring.length-1;i++){
    const [x,y]=ring[i],[u,v]=ring[i+1];
    const points=[[mid+x,spring+y],[mid+u,spring+v],[mid+u,top],[mid+x,top]];
    const A=points.map(([p,q])=>f.P(p,q,outer)), B=points.map(([p,q])=>f.P(p,q,inner));
    quad4(out,'brick',...A,brick);
    quad4(out,'brick',...B.reverse(),brick);
    quad4(out,'brick',f.P(mid+u,spring+v,outer),f.P(mid+x,spring+y,outer),f.P(mid+x,spring+y,inner),f.P(mid+u,spring+v,inner),brick);
    if(archTrim && lod>0){
      const lip=inner-.048,t=.105;
      quad4(out,i%4===0?'darkBrick':'brick',f.P(mid+u,spring+v,lip),f.P(mid+x,spring+y,lip),
        f.P(mid+x*(1+t),spring+y*(1+t)+.045,lip),f.P(mid+u*(1+t),spring+v*(1+t)+.045,lip),i%4===0?darkBrick:moulding);
    }
  }
  for(const side of [-1,1]){
    const p=mid+side*w;
    const panel=[f.P(p,bottom,inner),f.P(p,bottom,outer),f.P(p,spring,outer),f.P(p,spring,inner)];
    if(side<0)panel.reverse();
    quad4(out,'brick',...panel,brick);
  }
}

function lancet(out,f,mid,w,lo,hi,side,lod){
  const face=side*.028, frame=side*.071;
  const ring=pointedArch(w,(hi-lo)*.27,lod===0 ? 2 : 5).map(([u,y])=>[mid+u,lo+(hi-lo)*.73+y]);
  const contour=[[mid-w,lo],[mid+w,lo],...ring.toReversed()];
  for(let i=1;i<contour.length-1;i++){
    const order=side>0?[0,i,i+1]:[0,i+1,i];
    tri(out,'glazing',...order.map(j=>f.P(...contour[j],face)),window);
  }
  if(lod>0){
    for(const x of [mid-w,mid+w])fbox(out,'darkBrick',f,x-.04,x+.04,lo,lo+(hi-lo)*.73,Math.min(face,frame),Math.max(face,frame),darkBrick);
    fbox(out,'stone',f,mid-w-.065,mid+w+.065,lo-.065,lo+.005,Math.min(0,frame),Math.max(0,frame),stone);
  }
  if(lod>2){
    fbox(out,'wood',f,mid-.036,mid+.036,lo,hi-.14,Math.min(face,frame),Math.max(face,frame),black);
    for(const t of [.33,.59])fbox(out,'wood',f,mid-w,mid+w,lo+t*(hi-lo),lo+t*(hi-lo)+.03,Math.min(face,frame),Math.max(face,frame),black);
  }
}

function rosette(out,f,u,y,r,lod){
  const sides=[6,12,20,32][lod];
  const p=(a,r,d)=>f.P(u+Math.cos(a)*r,y+Math.sin(a)*r,d);
  if(lod===0){
    for(let i=0;i<sides;i++)tri(out,'enamel',f.P(u,y,-.08),p((i+1)*2*Math.PI/sides,r,-.08),p(i*2*Math.PI/sides,r,-.08),enamel);
    return;
  }
  const palette=lod>1?[[.04,.19,green],[.19,.26,gold],[.26,.9,enamel],[.9,1,green]]:[[.16,1,enamel]];
  for(let i=0;i<sides;i++){
    const a=i*2*Math.PI/sides,b=(i+1)*2*Math.PI/sides;
    for(const [lo,hi,tint] of palette)
      quad4(out,'enamel',p(b,hi*r,-.08),p(a,hi*r,-.08),p(a,lo*r,-.08),p(b,lo*r,-.08),tint);
    if(lod<2)tri(out,'enamel',f.P(u,y,-.08),p(b,.16*r,-.08),p(a,.16*r,-.08),green);
  }
  for(let i=0;i<8&&lod>1;i++){
    const a=i*Math.PI/4;
    const petal=(q,delta)=>p(a+delta,q*r,-.087);
    quad4(out,'enamel',petal(.88,0),petal(.72,-.09),petal(.61,0),petal(.72,.09),green);
    quad4(out,'enamel',petal(.53,0),petal(.41,-.17),petal(.28,0),petal(.41,.17),i%2?green:gold);
  }
}

function marketFront(out,lod){
  const f=horizontal(north), [start,finish]=ends;
  const w=1.15,r=1.34;
  const wallStart=west-.23,wallEnd=eastWall+.52;
  let left=wallStart;
  for(let i=0;i<6;i++){
    const u=centers[i];
    fbox(out,'brick',f,left,u-w,-.63,sill,0,.59,brick);
    aperture(out,f,u,w,3.15,r,-.63,sill,0,.59,lod);
    left=u+w;
  }
  fbox(out,'brick',f,left,wallEnd,-.63,sill,0,.59,brick);
  fbox(out,'brick',f,wallStart,wallEnd,sill,12.05,0,.66,brick);
  for(const y of lod===0?[11.93]:[4.9,5.28,11.58,11.93]){
    fbox(out,'darkBrick',f,start-.13,finish+.13,y,y+.105,-.26,.71,darkBrick);
  }
  for(let i=0;i<6;i++){
    const u=centers[i];
    if(lod>0)for(const d of lod===1?[-1,1]:[-1,0,1])lancet(out,f,u+.92*d,.38,6.00,10.46-.25*Math.abs(d),-1,Math.max(0,lod-1));
    const lo=u-bay/2,hi=u+bay/2;
    const bands=lod===0?[[12.02,21.16]]:lod===1?[[12.02,16.57],[16.57,21.16]]:[[12.02,15.07],[15.07,18.12],[18.12,21.16]];
    for(const [j,[bottom,top]] of bands.entries()){
      const holes=lod===0?[u]:lod<=2?[u-.68,u+.68]:[u-1.07,u-.42,u+.42,u+1.07];
      const width=lod===0?.68:lod<=2?.43:.247, foot=lod===0?3.81:lod===1?1.24:.38;
      let from=lo;
      fbox(out,'brick',f,lo,hi,bottom,bottom+foot,0,.26,brick);
      for(const [k,p] of holes.entries()){
        fbox(out,'brick',f,from,p-width,bottom+foot,top,0,.26,brick);
        const blind=lod>0&&(j===0||(lod>1&&j===1&&(i===0||i===5)&&(k===0||k===3)));
        if(blind){
          fbox(out,'darkBrick',f,p-width,p+width,bottom+foot,top,.14,.26,darkBrick);
          if(lod>1)lancet(out,horizontal(north+.143),p,width,bottom+foot+.06,top-.38,-1,0);
        }
        aperture(out,f,p,width,bottom+(lod===0?6.24:lod===1?2.63:1.82),.76,bottom+foot,top,0,.26,lod,false);
        from=p+width;
      }
      fbox(out,'brick',f,from,hi,bottom+foot,top,0,.26,brick);
    }
    const crown=25.75;
    prism(out,f,'brick',[[lo,21.16],[hi,21.16],[hi,22.54],[u,crown],[lo,22.54]],0,.30,brick);
    rosette(out,f,u,22.57,1.39,lod);
    if(lod>1){
      for(const direction of [-1,1])for(let step=1;step<=8;step++){
        const t=step/9,x=u+direction*t*bay/2,y=crown-t*3.21;
        fbox(out,'darkBrick',f,x-.075,x+.075,y-.10,y+.13,-.08,.36,darkBrick);
      }
      lathe(out,'stone',at(u,north+.16),[[25.73,.16,.16],[26.10,.19,.19],[26.43,.08,.08],[26.61,.12,.12]],8,stone);
    }
  }
  for(let j=0;j<7;j++){
    const u=start+j*bay,sides=[4,6,8,10][lod];
    fbox(out,'darkBrick',f,u-.28,u+.28,-.55,23.47,-.44,.4,darkBrick);
    if(lod>0)lathe(out,'brick',at(u,north-.25),[[11.89,.54,.54],[20.44,.46,.46],[23.10,.47,.47],[23.82,.41,.41]],sides,moulding);
    const spire=lod===0?[[23.48,.46,.46],[29.9,.026,.026]]:[[23.55,.59,.59],[24.08,.5,.5],[29.80,.035,.035]];
    lathe(out,j===1?'copper':'slate',at(u,north-.25),spire,sides,j===1?copper:slate);
    if(lod>0)lathe(out,'enamel',at(u,north-.25),[[29.78,.065,.065],[30.0,.19,.19],[30.08,.06,.06],[30.3,.025,.025]],8,gold);
  }
}

function side(out,u,isWest,lod){
  const f=longitudinal(u),sign=isWest?1:-1;
  const z=crossAt(u),lo=z-crossHalf,hi=z+crossHalf;
  const inner=isWest?-.73:0,outer=isWest?0:.73;
  fbox(out,'brick',f,north+.60,lo,-.65,hallEave,inner,outer,brick);
  fbox(out,'brick',f,hi,end,-.65,hallEave,inner,outer,brick);
  aperture(out,f,z,crossHalf,3.02,1.69,-.65,4.98,inner,outer,lod,isWest===false);
  fbox(out,'brick',f,lo,hi,4.97,hallEave,inner,outer,brick);
  fbox(out,'darkBrick',f,north+.57,end,5.17,5.30,inner-.11,outer+.11,darkBrick);
  fbox(out,'slate',f,north+.57,end,12.85,13.12,inner-.13,outer+.13,slate);
  const count=[0,7,12,16][lod];
  for(let i=0;i<count;i++){
    const p=north+2.16+i*(end-north-4.05)/(count-1),w=lod===0?.80:.56;
    lancet(out,f,p,w,6.61,11.87,sign,lod===3?2:0);
    if(Math.abs(p-z)>2.9&&lod>1)lancet(out,f,p,w+.12,.78,3.94,sign,lod===3?2:0);
    if(lod>1) for(const v of [-1.11,1.11])lancet(out,f,p+v,.38,7.09,10.56,sign,lod===3?2:0);
  }
}

function gallery(out,lod){
  const galleryHalf=3.57, innerWest=axis-galleryHalf, innerEast=axis+galleryHalf;
  for(const [u0,u1] of [[west+.25,innerWest],[innerEast,eastWall-.35]]){
    const center=(u0+u1)/2;
    gableRoof(out,'slate',at(center,north+1.12),at(center,end-.32),u1-u0,hallEave,20.05,slate,{overhang:.24,endSlot:'brick',endColor:brick});
    const face=longitudinal(u1===innerWest?innerWest:innerEast);
    const y=5.58;
    if(lod>0){
      fbox(out,'wood',face,north+1.2,end-.68,y-.23,y+.2,-.39,.39,wood);
      fbox(out,'wood',face,north+1.2,end-.68,y+1,y+1.26,-.33,.33,wood);
    }
    const sign=u1===innerWest?1:-1;
    const f=longitudinal((u1===innerWest?innerWest:innerEast)-.38*sign);
    const columns=[north+2.8,north+8.8,north+14.8,north+20.8,north+26.8,1.7,7.7,13.7,19.7,25.7,31.7,37.0];
    const selected=lod===0?[]:lod===1?columns.filter((_,i)=>i%3===0):columns;
    for(const v of selected){
      const center=at((u1===innerWest?innerWest:innerEast)-.38*sign,v);
      const profile=lod===1?[[.29,.21,.21],[5.42,.17,.17]]:[[.29,.25,.25],[.51,.24,.24],[.65,.155,.155],[5.14,.127,.127],[5.35,.19,.19],[5.48,.193,.193]];
      lathe(out,'wood',center,profile,lod===3?10:6,black);
      if(lod>1)fbox(out,'stone',f,v-.31,v+.31,-.28,.35,-.28,.28,stone);
    }
    const outer=u1===innerWest?innerWest-.67:innerEast+.67;
    const wall=longitudinal(outer);
    const tunnel=crossAt(outer);
    const left=tunnel-crossHalf-.08,right=tunnel+crossHalf+.08;
    fbox(out,'brick',wall,north+.59,left,-.63,hallEave,-.30,.30,brick);
    fbox(out,'brick',wall,right,end,-.63,hallEave,-.30,.30,brick);
    fbox(out,'brick',wall,left,right,5.25,hallEave,-.30,.30,brick);
    if(lod>1)for(let i=0;i<12;i++){
      const v=north+3.45+i*6.42;
      if(Math.abs(v-tunnel)>3.1)lancet(out,longitudinal(outer+.312*sign),v,1.21,.55,4.17,-sign,lod===3?2:0);
    }
  }
  const start=north+1.16, finish=end-.44;
  if(lod>0)block(out,'wood',axis-.08,axis+.08,start,finish,15.90,16.05,wood);
  for(let i=0;i<=14&&lod>0;i+=(lod===1?3:1)){
    const v=start+(finish-start)*i/14;
    for(const sign of [-1,1]){
      quad4(out,'wood',xyz(axis+sign*galleryHalf,13.08,v-.055),xyz(axis,15.94,v-.055),xyz(axis,15.94,v+.055),xyz(axis+sign*galleryHalf,13.08,v+.055),wood);
      if(lod>1)quad4(out,'wood',xyz(axis,15.91,v-.071),xyz(axis+sign*galleryHalf,13.07,v-.071),xyz(axis+sign*galleryHalf,13.07,v+.071),xyz(axis,15.91,v+.071),wood);
    }
  }
  const f=horizontal(end-.47); const low=axis-1.32, high=axis+1.32;
  fbox(out,'brick',f,west,low,-.57,hallEave,0,.51,brick);
  fbox(out,'brick',f,high,eastWall,-.57,hallEave,0,.51,brick);
  aperture(out,f,axis,1.32,3.15,1.44,-.57,5.0,0,.51,lod);
  fbox(out,'brick',f,low,high,5.0,hallEave,0,.51,brick);
  if(lod>0)for(const u of [west+2.1,west+5.9,west+9.0,axis,eastWall-2.0,eastWall-5.66,eastWall-9.24])
    lancet(out,horizontal(end+.049),u,.72,6.14,11.5,1,lod===3?2:0);
}

function build(out,lod){
  marketFront(out,lod);
  side(out,west,true,lod);
  side(out,eastWall,false,lod);
  gallery(out,lod);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;
