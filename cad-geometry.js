"use strict";
const drawingDimFields=Object.freeze({
 DIMTXT:[140,2.5,0.01,100000],DIMSCALE:[40,1,0.01,10000],DIMLFAC:[144,1,-10000,10000],
 DIMASZ:[41,2.5,0,100000],DIMEXO:[42,.625,0,100000],DIMDLI:[43,3.75,0,100000],DIMEXE:[44,1.25,0,100000],
 DIMFXL:[49,1,0,100000],DIMFXLON:[290,0,0,1,1],DIMSE1:[75,0,0,1,1],DIMSE2:[76,0,0,1,1],
 DIMGAP:[147,.625,0,100000],DIMTMOVE:[279,0,0,2,1],DIMDEC:[271,2,0,8,1],DIMADEC:[179,2,-1,8,1],
 DIMZIN:[78,8,0,15,1],DIMAZIN:[79,3,0,3,1],DIMCLRT:[178,0,0,256,1],DIMCLRD:[176,0,0,256,1],
 DIMCLRE:[177,0,0,256,1],DIMTAD:[77,1,0,4,1],DIMTIX:[174,0,0,1,1],DIMTIH:[73,0,0,1,1],
 DIMTOH:[74,0,0,1,1],DIMTOFL:[172,1,0,1,1],DIMATFIT:[289,3,0,3,1],DIMSOXD:[175,0,0,1,1],DIMLUNIT:[277,2,1,6,1],DIMDSEP:[278,44,0,127,1],DIMAUNIT:[275,0,0,4,1]
});
const fixedExtDimFields=new Set(['DIMFXL','DIMFXLON']);
const dimFieldSupported=(key,version)=>version>=1021||!fixedExtDimFields.has(key);
function drawingNeedsFixedExt(data,styles){
 const custom=s=>!!s&&(s.DIMFXLON===1||(s.DIMFXL!=null&&s.DIMFXL!==1));
 return custom(styles?.settings)||styles?.dim?.some(row=>custom(row.settings))===true||data.some(e=>custom(e.dimOverrides));
}
function blankDrawingStyles(){
 const settings={DIMTXSTY:'Standard',...Object.fromEntries(Object.entries(drawingDimFields).map(([k,v])=>[k,v[1]]))};
 return {active:'Standard',activeText:'Standard',defaultCurveArrow:true,settings,text:[{name:'Standard',font:'txt',big:'',height:0}],
  dim:[{name:'Standard',settings:{...settings}}]};
}
function findDrawingStyle(rows,name){
 return typeof name==='string'?rows.find(s=>s.name.toUpperCase()===name.toUpperCase()):undefined;
}
// A dimension gets its named style at creation. Only settings differing from the
// named style become entity overrides, so later edits to that style still apply.
function bindDimensionStyle(e,state){
 if(e.type!=='DIMENSION'||e.dimStyle||!state)return e;
 const row=findDrawingStyle(state.dim,state.active);
 if(!row)return e;
 const overrides=Object.fromEntries(Object.keys(row.settings)
  .filter(k=>state.settings[k]!==row.settings[k]).map(k=>[k,state.settings[k]]));
 // Annotate just the newly made curve dimensions; existing imports and old
 // LispCraft output keep their original arrow/dimension format on re-open.
 const closedCurveArrow=state.defaultCurveArrow&&!row.legacyArrow&&
  ['DIMRADIUS','DIMDIAMETER','DIMANGULAR','DIMARC'].includes(e.kind);
 return {...e,dimStyle:row.name,...(closedCurveArrow?{closedCurveArrow:true}:{}),
  ...(Object.keys(overrides).length?{dimOverrides:overrides}:{})};
}
function dimensionStyleSettings(e,state){
 const row=state&&findDrawingStyle(state.dim,e.dimStyle??'Standard');
 if(!row)return null;
 return {...row.settings,...e.dimOverrides,...(Number.isFinite(e.dimScale)?{DIMSCALE:e.dimScale}:{})};
}
function validDimOverride(key,value){
 if(key==='DIMTXSTY')return typeof value==='string'&&value.length<=64&&!/[\r\n]/.test(value);
 const field=Object.hasOwn(drawingDimFields,key)?drawingDimFields[key]:null;
 return !!field&&typeof value==='number'&&Number.isFinite(value)&&value>=field[2]&&value<=field[3]&&(!field[4]||Number.isInteger(value));
}
function validateDrawingStyleName(value){
 if(typeof value!=='string'||!/^[a-z0-9_-][a-z0-9_ .-]{0,63}$/i.test(value)||value.trim()!==value)throw Error('Invalid drawing style name');
 return value;
}
function drawingStyleTablePairs(state,next,version=1032){
 const textOwner=next(),dimOwner=next(),textHandles=new Map();
 const out=[[0,'TABLE'],[2,'STYLE'],[5,textOwner],[330,'0'],[100,'AcDbSymbolTable'],[70,state.text.length]];
 for(const row of state.text){
  const handle=next();textHandles.set(row.name,handle);
  out.push([0,'STYLE'],[5,handle],[330,textOwner],[100,'AcDbSymbolTableRecord'],[100,'AcDbTextStyleTableRecord'],
    [2,row.name],[70,0],[40,row.height],[41,1],[50,0],[71,0],[42,2.5],[3,row.font],[4,row.big]);
 }
 out.push([0,'ENDTAB'],[0,'TABLE'],[2,'DIMSTYLE'],[5,dimOwner],[330,'0'],[100,'AcDbSymbolTable'],
  [70,state.dim.length],[100,'AcDbDimStyleTable'],[71,state.dim.length]);
 for(const row of state.dim){
  const handle=textHandles.get(row.settings.DIMTXSTY);if(!handle)throw Error('Missing dimension text style');
  out.push([0,'DIMSTYLE'],[105,next()],[330,dimOwner],[100,'AcDbSymbolTableRecord'],[100,'AcDbDimStyleTableRecord'],
   [2,row.name],[70,0],...Object.entries(drawingDimFields).filter(([k])=>dimFieldSupported(k,version)).map(([k,v])=>[v[0],row.settings[k]]),[340,handle]);
 }
 out.push([0,'ENDTAB']);return out;
}
if(typeof module!=='undefined')module.exports={drawingDimFields,dimFieldSupported,drawingNeedsFixedExt,blankDrawingStyles,findDrawingStyle,validateDrawingStyleName,drawingStyleTablePairs,bindDimensionStyle,dimensionStyleSettings,validDimOverride};

"use strict";
const tau=Math.PI*2, ang=a=>((a%tau)+tau)%tau;
const point=(x,y)=>[x,y,0];
function validate(e){
 const p=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)&&Math.abs(v[2])<1e-8;
 if(e.type==='LWPOLYLINE'){
  const v=e.vertices;
  if(e.bulges&&(!Array.isArray(e.bulges)||e.bulges.length!==v?.length||!e.bulges.every(q=>Number.isFinite(q)&&(q===0||Math.abs(q)>=1e-9&&Math.abs(q)<=1e6))))throw Error('폴리라인 호의 벌지 값이 지원 범위를 벗어났습니다.');
  if(!Array.isArray(v)||v.length>4096||v.length<(e.closed&&!e.bulges?.some(Boolean)?3:2)||typeof e.closed!=='boolean'||!v.every(p)||
     v.some((q,i)=>i>0&&Math.hypot(q[0]-v[i-1][0],q[1]-v[i-1][1])<=1e-9)||
     e.closed&&Math.hypot(v[0][0]-v.at(-1)[0],v[0][1]-v.at(-1)[1])<=1e-9)
   throw Error('폴리라인에는 서로 다른 연속 꼭짓점이 필요합니다.');
  return e;
 }
 if(e.type==='DIMENSION'){
  if(!['DIMLINEAR','DIMALIGNED','DIMANGULAR','DIMRADIUS','DIMDIAMETER','DIMARC'].includes(e.kind)||
     ![e.a,e.b,e.p].every(p)||['DIMANGULAR','DIMARC'].includes(e.kind)&&!p(e.c)||
     e.kind==='DIMLINEAR'&&!Number.isFinite(e.axis)||e.textOverride!=null&&
     (typeof e.textOverride!=='string'||new TextEncoder().encode(e.textOverride).length>249))
   throw Error('유효한 2D 치수 점과 짧은 치수 문자가 필요합니다.');
  dimensionParts(e);return e;
 }
 if(e.type==='INSERT'){
  if(!p(e.a)||!p(e.blockBase)||typeof e.blockName!=='string'||!/^[A-Za-z0-9_$-]{1,64}$/.test(e.blockName)||
   !Array.isArray(e.blockParts)||e.blockParts.length<1||e.blockParts.length>256||
   !e.blockParts.every(x=>['LINE','ARC','CIRCLE'].includes(x.type)&&typeof x.layer==='string'&&x.layer.length&&validate(x)))
    throw Error('지원하지 않는 2D 블록 삽입입니다.');
  return e;
 }
 if(e.type==='POINT'&&p(e.a))return e;
 if(['RAY','XLINE'].includes(e.type)&&p(e.a)&&p(e.b)&&Math.hypot(e.b[0]-e.a[0],e.b[1]-e.a[1])>1e-9)return e;
 if(e.type==='SOLID'&&[3,4].includes(e.vertices?.length)&&e.vertices.every(p)){
  const vertices=e.vertices,n=vertices.length;
  const turns=vertices.map(([x,y],i)=>{
   const [a,b]=vertices[(i+1)%n],[c,d]=vertices[(i+2)%n];
   return (a-x)*(d-b)-(b-y)*(c-a);
  });
  if(turns.every(t=>t>1e-9)||turns.every(t=>t< -1e-9))return e;
  throw Error('겹치지 않는 볼록 삼각형 또는 사각형 꼭짓점을 둘레 순서로 지정하세요.');
 }
 if(e.type==='HATCH'&&Array.isArray(e.loops)&&e.loops.length>=1&&e.loops.length<=64){
  if(e.loops.reduce((sum,loop)=>sum+(loop.vertices?.length??0),0)>8192)throw Error('해치 경계 꼭짓점 한도');
  for(const loop of e.loops){
   if(loop.type!=='LWPOLYLINE'||!loop.closed)throw Error('폐합된 해치 경계가 필요합니다.');
   validate(loop);
  }
  return e;
 }
 if(e.type==='ELLIPSE'&&p(e.a)&&p(e.b)&&Math.hypot(e.b[0]-e.a[0],e.b[1]-e.a[1])>1e-9&&
    Number.isFinite(e.ratio)&&e.ratio>0&&e.ratio<=1)return e;
 if(!p(e.a)||(e.type==='TEXT'?!(typeof e.text==='string'&&e.text.length>0&&e.text.length<=4000&&Number.isFinite(e.h)&&e.h>0&&Number.isFinite(e.angle)):e.type==='LINE'?!(p(e.b)&&Math.hypot(e.b[0]-e.a[0],e.b[1]-e.a[1])>1e-9):
 !(new Set(['ARC','CIRCLE']).has(e.type)&&Number.isFinite(e.r)&&e.r>0&&(e.type==='CIRCLE'||[e.start,e.end].every(Number.isFinite)))))throw Error('지원하지 않는 형상: '+e.type+' (XY 평면만 지원)');
 return e;
}
const LINETYPES={CONTINUOUS:[],DASHED:[7.5,-3.75],HIDDEN:[4,-2],CENTER:[14,-2.5,2.5,-2.5],PHANTOM:[12,-2,2,-2,2,-2],DOT:[0,-3]};
const STYLE_COLOR={1:'#ff4444',2:'#ffe04c',3:'#56e35b',4:'#54eaff',5:'#557bff',6:'#ff56d8',7:'#eff4fa',8:'#777f89',9:'#bcc5cf',185:'#4f3f7f',254:'#cccccc'};
const TYPE_LABEL={BYLAYER:'ByLayer',BYBLOCK:'ByBlock',CONTINUOUS:'실선 · Continuous',DASHED:'파선 · Dashed',HIDDEN:'숨은선 · Hidden',CENTER:'중심선 · Center',PHANTOM:'가상선 · Phantom',DOT:'점선 · Dot'};
const styleType=e=>e.lineType||'BYLAYER',styleAci=e=>e.aci??256;
const styleColor=e=>e.rgb?'#'+e.rgb.toString(16).padStart(6,'0'):e.rgb===0?'#000000':STYLE_COLOR[styleAci(e)];
const styleColorValue=e=>e.rgb!=null?'#'+e.rgb.toString(16).padStart(6,'0'):String(styleAci(e));
function withColor(e,value){
 const o={...e};delete o.rgb;delete o.aci;
 if(/^#[0-9a-f]{6}$/i.test(value))o.rgb=parseInt(value.slice(1),16);
 else if(/^(?:0|[1-9][0-9]{0,2})$/.test(value)&&Number(value)<=256){if(Number(value)!==256)o.aci=Number(value);}
 else throw Error('유효한 CAD 색을 선택하세요.');
 return o;
}
function withLineType(e,value){
 if(!/^[^<>\/":;?*|=\r\n]{1,100}$/.test(value))throw Error('잘못된 선 종류입니다.');
 const o={...e};delete o.lineType;
 if(value.toUpperCase()!=='BYLAYER')o.lineType=value;
 return o;
}
function styleFromPairs(p,decodeName=s=>s){
 const find=k=>p.find(x=>x[0]===k)?.[1]?.trim?.(),e={};
 const a=find(62),rgb=find(420),t=find(6),weight=find(370);
 if(a!=null&&Number.isInteger(Number(a))&&Math.abs(Number(a))<=256&&Number(a)!==256)e.aci=Math.abs(Number(a));
 if(rgb!=null&&Number.isInteger(Number(rgb))&&Number(rgb)>=0&&Number(rgb)<=16777215)e.rgb=Number(rgb);
 if(t&&t.toUpperCase()!=='BYLAYER')e.lineType=decodeName(t);
 if(weight!=null&&Number.isInteger(Number(weight)))e.lineWeight=Number(weight);
 const scale=Number(find(48));if(Number.isFinite(scale)&&scale>0&&scale!==1)e.entityLineScale=scale;
 const transparent=find(440);if(transparent!=null&&Number.isSafeInteger(Number(transparent)))e.transparency=Number(transparent);
 return e;
}
function stylePairs(e){
 const r=[];
 if(e.lineType&&e.lineType.toUpperCase()!=='BYLAYER')r.push([6,e.lineType]);
 if(e.aci!=null&&e.aci!==256)r.push([62,e.aci]);
 if(e.rgb!=null)r.push([420,e.rgb]);
 if(e.lineWeight!=null)r.push([370,e.lineWeight]);
 if(e.entityLineScale!=null&&e.entityLineScale!==1)r.push([48,e.entityLineScale]);
 if(e.transparency!=null)r.push([440,e.transparency]);
 return r;
}
function styleOf(e,m){
 const layer=m?.layers?.[String(e.layer).toUpperCase()];
 const name=styleType(e).toUpperCase(),t=name==='BYLAYER'?(layer?.lineType??'CONTINUOUS').toUpperCase():name;
 const weight=e.lineWeight>=0?e.lineWeight:layer?.lineWeight;
 return {weight:weight>=0?Math.max(1,weight/25):1.15,color:styleColor(e)??(styleAci(e)===256?styleColor(layer??{}):null)??'#e1e7ef',dash:m?.ltPatterns?.[t]??LINETYPES[t]??[]};
}
function screenPattern(pattern,z){
 if(!pattern?.length)return [];const scale=Math.max(.5,Math.min(1.5,z*.45));
 return pattern.map(x=>Math.min(1e6,Math.max(x===0?1:1.5,Math.abs(x)*scale)));
}
function lineTypeRecord(name,handle,owner){
 const pattern=LINETYPES[name]??[];
 return [[0,'LTYPE'],[5,handle],[330,owner],[100,'AcDbSymbolTableRecord'],[100,'AcDbLinetypeTableRecord'],[2,name],[70,0],[3,TYPE_LABEL[name]?.split(' · ').at(-1)??name],[72,65],[73,pattern.length],[40,pattern.reduce((sum,x)=>sum+Math.abs(x),0)],...pattern.flatMap(x=>[[49,x],[74,0]])];
}
if(typeof module!=='undefined')module.exports={LINETYPES,TYPE_LABEL,styleType,styleAci,styleColor,styleColorValue,withColor,withLineType,styleFromPairs,stylePairs,styleOf,screenPattern,lineTypeRecord};

"use strict";
const fillShape=e=>e.type==='HATCH'||e.type==='SOLID';
const constructionLine=e=>e.type==='XLINE'||e.type==='RAY';
const fillCache=new WeakMap();
function fillOutlines(e){
 if(!fillCache.has(e))fillCache.set(e,e.type==='HATCH'?e.loops.map(polyOutline):[[...e.vertices,e.vertices[0]]]);
 return fillCache.get(e);
}

function solidCorners(r){
 const value=(k,d)=>Number(r.find(row=>row[0]===k)?.[1]??d);
 const points=[0,1,2,3].map(i=>[value(10+i,NaN),value(20+i,NaN),value(30+i,0)]);
 if(points[2].every((v,i)=>v===points[3][i]))return points.slice(0,3);
 return [points[0],points[1],points[3],points[2]];
}
function solidPairs(vertices){
 const indices=vertices.length===3?[0,1,2,2]:[0,1,3,2];
 return indices.flatMap((p,i)=>[[10+i,vertices[p][0]],[20+i,vertices[p][1]],[30+i,0]]);
}
// Preview-only compound curved loop. Validate continuity and sampled simplicity
// before passing the bounded tessellation to the existing even-odd renderer.
function hatchCompoundCurve(take,size){
 if(!Number.isInteger(size)||size<2||size>8)return null;
 const points=[],turn=2*Math.PI,eps=1e-7;
 let first=null,last=null;
 for(let j=0;j<size;j++){
  const type=take(72);
  if(type!==2&&type!==3)return null;
  const x=take(10),y=take(20);
  let ux,uy,ratio;
  if(type===2){ux=take(40);uy=0;ratio=1;if(!(ux>0))return null;}
  else{ux=take(11);uy=take(21);ratio=take(40);}
  const a=take(50),b=take(51),ccw=take(73),radius=Math.hypot(ux,uy);
  if(![x,y,radius,a,b,ratio].every(Number.isFinite)||radius<eps||ratio<=eps||ratio>1||
     ![0,1].includes(ccw)||Math.abs(b-a)>=360-eps)return null;
  const param=d=>Math.atan2(Math.sin(d*Math.PI/180)/ratio,Math.cos(d*Math.PI/180));
  const from=param(ccw?a:360-b),to=param(ccw?b:360-a);
  const span=((to-from)%turn+turn)%turn;
  if(span<=eps||span>=turn-eps)return null;
  const tolerance=Math.min(0.001,radius*0.00002);
  const n=Math.ceil(span/Math.sqrt(8*tolerance/radius));
  if(n<1||points.length+n>1024)return null;
  const point=t=>[x+ux*Math.cos(t)-uy*ratio*Math.sin(t),y+uy*Math.cos(t)+ux*ratio*Math.sin(t),0];
  const start=point(ccw?from:from+span),end=point(ccw?from+span:from);
  if(last&&Math.hypot(last[0]-start[0],last[1]-start[1])>eps)return null;
  first??=start;last=end;
  for(let k=0;k<n;k++)points.push(point(from+span*(ccw?k/n:1-k/n)));
 }
 if(points.length<3||Math.hypot(last[0]-first[0],last[1]-first[1])>eps)return null;
 let area=0;
 const edges=points.map((a,i)=>{
  const b=points[(i+1)%points.length];
  area+=(a[0]-first[0])*(b[1]-first[1])-(a[1]-first[1])*(b[0]-first[0]);
  return {a,b,i,x:Math.min(a[0],b[0]),xx:Math.max(a[0],b[0]),y:Math.min(a[1],b[1]),yy:Math.max(a[1],b[1])};
 }).sort((a,b)=>a.x-b.x);
 if(!Number.isFinite(area)||Math.abs(area)<=eps*eps)return null;
 const side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 let checks=0;
 for(let j=0;j<edges.length;j++)for(let k=j+1;k<edges.length&&edges[k].x<=edges[j].xx+eps;k++){
  if(++checks>50000)return null;
  const {a,b,i,y,yy}=edges[j],{a:c,b:d,i:l,y:z,yy:zz}=edges[k];
  if(Math.abs(i-l)===1||Math.abs(i-l)===edges.length-1||yy+eps<z||zz+eps<y)continue;
  if(side(a,b,c)*side(a,b,d)<=0&&side(c,d,a)*side(c,d,b)<=0)return null;
 }
 return points;
}
function hatchLoops(r,{preview=false}={}){
 const val=(k,d)=>r.find(row=>row[0]===k)?.[1]?.toString().trim()??d;
 if(val(2)!=='SOLID'||Number(val(70))!==1||(!preview&&Number(val(71,0))!==0)||
    Number(val(75,0))!==0||Number(val(30,0))!==0||Number(val(450,0))!==0)return null;
 let i=r.findIndex(row=>row[0]===91);
 if(i<0)return null;
 const count=Number(r[i++][1]),loops=[];
 let circularPair=false;
 if(!Number.isInteger(count)||count<1||count>64)return null;
 const take=k=>r[i]?.[0]===k?Number(r[i++][1]):NaN;
 for(let n=0;n<count;n++){
  const flags=take(92);let vertices=[];const bulges=[];
  if(!Number.isInteger(flags)||flags<0||flags>31)return null;
  if(preview&&circularPair&&n===1){
   if(![0,1,16,17].includes(flags)||take(93)!==1||take(72)!==2)return null;
   const x=take(10),y=take(20),radius=take(40),a=take(50),b=take(51),ccw=take(73);
   if(![x,y,radius,a,b].every(Number.isFinite)||radius<=1e-8||
      Math.abs(Math.abs(b-a)-360)>1e-7||![0,1].includes(ccw))return null;
   const outer=loops[0].vertices;
   let inside=0,nested=true;
   for(let j=0;j<outer.length;j++){
    const [u,v]=outer[j],[w,z]=outer[(j+1)%outer.length];
    const dx=w-u,dy=z-v,d=(dx*(y-v)-dy*(x-u))/Math.hypot(dx,dy);
    if(!Number.isFinite(d))return null;
    if(Math.abs(d)<=radius+1e-7||(inside&&Math.sign(d)!==inside))nested=false;
    inside=Math.sign(d);
   }
   // DXF loops need not arrive exterior-first. A convex polygon whose
   // vertices all fit inside the inscribed tessellation is a safe inner loop.
   if(!nested&&!outer.every(([u,v])=>Math.hypot(u-x,v-y)<radius*Math.cos(Math.PI/256)-1e-7))return null;
   // 256 sides bound the sagitta to 0.00753% of the original circle radius.
   // Display tessellation only: DXF roundtrips retain the complete ARC edge.
   for(let j=0;j<256;j++){
    const t=j*Math.PI/128;
    vertices.push([x+radius*Math.cos(t),y+radius*Math.sin(t),0]);
   }
  }else if(flags&2){
   const bulgeFlag=take(72),closed=take(73),size=take(93);
   if(![0,1].includes(bulgeFlag)||closed!==1||!Number.isInteger(size)||size<2||size>r.length)return null;
   for(let j=0;j<size;j++){
    vertices.push([take(10),take(20),0]);
    bulges.push(r[i]?.[0]===42?take(42):0);
   }
  }else{
   // Display a convex line-edge boundary, optionally paired with one nested full circle.
   // Keep original edge tags and associations; never make them editable here.
   if(!preview||n!==0||(count!==1&&count!==2)||![0,1,16,17].includes(flags))return null;
   circularPair=count===2;
   const size=take(93),ends=[];
   if(!circularPair&&[2,3].includes(Number(r[i]?.[1]))&&r[i]?.[0]===72){
    vertices=hatchCompoundCurve(take,size);
    if(!vertices)return null;
   }else{
   if(!Number.isInteger(size)||size<3||size>64)return null;
   for(let j=0;j<size;j++){
    if(take(72)!==1)return null;
    vertices.push([take(10),take(20),0]);ends.push([take(11),take(21)]);
   }
   if(ends.some(([x,y],j)=>{
    const k=vertices[(j+1)%size];
    return !Number.isFinite(x)||!Number.isFinite(y)||Math.hypot(x-k[0],y-k[1])>1e-7;
   }))return null;
   let side=0;
   for(let j=0;j<size;j++){
    const [x,y]=vertices[j],k=(j+1)%size,[nx,ny]=vertices[k],dx=nx-x,dy=ny-y;
    if(Math.hypot(dx,dy)<=1e-8)return null;
    for(let q=0;q<size;q++){
     if(q===j||q===k)continue;
     const [u,v]=vertices[q],cross=dx*(v-y)-dy*(u-x);
     if(!Number.isFinite(cross)||Math.abs(cross)<=1e-10||(side&&Math.sign(cross)!==side))return null;
     side=Math.sign(cross);
    }
   }
   }
  }
  if(vertices.some(p=>!p.every(Number.isFinite))||!bulges.every(Number.isFinite))return null;
  const refs=take(97);
  if(!Number.isInteger(refs)||refs<0||refs>r.length||(!preview&&refs))return null;
  for(let j=0;j<refs;j++){if(r[i++]?.[0]!==330)return null;}
  loops.push({type:'LWPOLYLINE',vertices,closed:true,hatchFlags:flags,...(bulges.some(Boolean)?{bulges}:{})});
 }
 return {loops,start:r.findIndex(row=>row[0]===91),end:i};
}
// A bounded, display-only subset: one continuous line family in planar line/elliptic edge loops.
function hatchParallelPreview(r){
 const get=k=>r.find(([c])=>c===k)?.[1]?.trim();
 if(get(70)!=='0'||Number(get(75)??0)!==0||Number(get(30)??0)!==0||
    Number(get(450)??0)!==0||Number(get(77)??0)!==0)return null;
 let i=r.findIndex(([k])=>k===91);
 const take=k=>r[i]?.[0]===k?Number(r[i++][1]):NaN;
 const pathCount=take(91),loops=[];
 if(!Number.isInteger(pathCount)||pathCount<1||pathCount>32)return null;
 let edgeCount=0;
 const delta=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 for(let p=0;p<pathCount;p++){
  const flags=take(92);
  if(!Number.isInteger(flags)||flags<0||flags>31)return null;
  const loop=[];
  if(flags&2){
   const bulge=take(72),closed=take(73),n=take(93);
   if(bulge!==0||closed!==1||!Number.isInteger(n)||n<3||(edgeCount+=n)>4096)return null;
   const vertices=[];
   for(let j=0;j<n;j++)vertices.push([take(10),take(20)]);
   for(let j=0;j<n;j++)loop.push({a:vertices[j],b:vertices[(j+1)%n]});
  }else{
   const n=take(93),turn=Math.PI*2;
   if(!Number.isInteger(n)||n<1||(edgeCount+=n)>4096)return null;
   const mod=t=>((t%turn)+turn)%turn;
   for(let j=0;j<n;j++){
    const type=take(72);
    if(type===1){
     loop.push({a:[take(10),take(20)],b:[take(11),take(21)]});
    }else if(type===3){
     const center=[take(10),take(20)],x=take(11),y=take(21),ratio=take(40);
     const raw0=take(50),raw1=take(51),ccw=take(73);
     if(![...center,x,y,ratio,raw0,raw1].every(Number.isFinite)||Math.hypot(x,y)<=1e-8||
        ratio<=1e-8||ratio>1||Math.abs(raw1-raw0)>360+1e-7||![0,1].includes(ccw))return null;
     const param=d=>Math.atan2(Math.sin(d*Math.PI/180)/ratio,Math.cos(d*Math.PI/180));
     // Clockwise DXF edge angles are complementary. Use the geometric CCW span,
     // reversing only its connectivity order. These polar angles are not parameters.
     const from=param(ccw?raw0:360-raw1),last=param(ccw?raw1:360-raw0);
     const span=Math.abs(Math.abs(raw1-raw0)-360)<1e-7?turn:mod(last-from);
     if(span<1e-9)return null;
     const to=from+span,point=t=>[center[0]+x*Math.cos(t)-y*ratio*Math.sin(t),center[1]+y*Math.cos(t)+x*ratio*Math.sin(t)];
     loop.push({a:point(ccw?from:to),b:point(ccw?to:from),ellipse:{center,x,y,ratio,from,to,forward:!!ccw}});
    }else return null;
   }
  }
  if(loop.some((edge,j)=>![...edge.a,...edge.b].every(Number.isFinite)||
     (!edge.ellipse&&delta(edge.a,edge.b)<=1e-8)||
     delta(edge.b,loop[(j+1)%loop.length].a)>1e-7))return null;
  const refs=take(97);
  if(!Number.isInteger(refs)||refs<0||refs>4096)return null;
  for(let j=0;j<refs;j++)if(r[i++]?.[0]!==330)return null;
  loops.push(loop);
 }
 const style=r.findIndex(([k],j)=>j>=i&&k===78);
 if(style<0)return null;
 i=style;
 if(take(78)!==1)return null;
 const angle=take(53)*Math.PI/180,bx=take(43),by=take(44),dx=take(45),dy=take(46),n=take(79);
 if(n!==0||![angle,bx,by,dx,dy].every(Number.isFinite))return null;
 const c=Math.cos(angle),s=Math.sin(angle);
 const toUV=([x,y])=>[(x-bx)*c+(y-by)*s,-(x-bx)*s+(y-by)*c];
 const toXY=(u,v)=>[bx+c*u-s*v,by+s*u+c*v];
 const pitch=Math.abs(-s*dx+c*dy);
 if(!Number.isFinite(pitch)||pitch<1e-8)return null;
 const pieces=[];
 for(const loop of loops)for(let j=0;j<loop.length;j++){
  const edge=loop[j],next=loop[(j+1)%loop.length];
  if(!edge.ellipse){
   const a=toUV(edge.a),b=toUV(next.a);
   pieces.push({a,b});
   continue;
  }
  const {center,x,y,ratio,from,to,forward}=edge.ellipse;
  const [u,v]=toUV(center),uc=x*c+y*s,us=ratio*(-y*c+x*s),
    vc=-x*s+y*c,vs=ratio*(y*s+x*c);
  const phase=Math.atan2(vs,vc),breaks=[from,to];
  for(let k=Math.ceil((from-phase)/Math.PI);phase+k*Math.PI<to;k++){
   const t=phase+k*Math.PI;
   if(t>from+1e-12&&t<to-1e-12)breaks.push(t);
  }
  breaks.sort((a,b)=>a-b);
  const value=t=>[u+uc*Math.cos(t)+us*Math.sin(t),v+vc*Math.cos(t)+vs*Math.sin(t)];
  // Choose common vertices for connected edges, avoiding parity glitches at round-off.
  for(let k=1;k<breaks.length;k++){
   const lo=breaks[k-1],hi=breaks[k];
   const a=k===1?toUV(forward?edge.a:next.a):value(lo);
   const b=k===breaks.length-1?toUV(forward?next.a:edge.a):value(hi);
   pieces.push({a,b,value,lo,hi});
  }
 }
 let min=Infinity,max=-Infinity;
 for(const {a,b} of pieces){min=Math.min(min,a[1],b[1]);max=Math.max(max,a[1],b[1]);}
 const start=Math.ceil(min/pitch),end=Math.floor(max/pitch);
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end-start>2400||(end-start+1)*pieces.length>300000)return null;
 const segments=[];
 for(let line=start;line<=end;line++){
  const level=line*pitch, hits=[];
  for(const {a:[u0,v0],b:[u1,v1],value,lo,hi} of pieces){
   if(!((v0<=level&&level<v1)||(v1<=level&&level<v0)))continue;
   if(!value){hits.push(u0+(u1-u0)*(level-v0)/(v1-v0));continue;}
   if(level===v0){hits.push(u0);continue;}
   if(level===v1){hits.push(u1);continue;}
   // The interval was split at vertical extrema, so bisection is monotone.
   let l=lo,h=hi;
   for(let k=0;k<40;k++){
    const mid=(l+h)/2;
    if((value(mid)[1]<level)===(v0<v1))l=mid;else h=mid;
   }
   hits.push(value((l+h)/2)[0]);
  }
  hits.sort((a,b)=>a-b);
  if(hits.length%2)return null;
  for(let j=0;j<hits.length;j+=2){
   if(hits[j+1]-hits[j]<=1e-8)continue;
   const section=[toXY(hits[j],level),toXY(hits[j+1],level)];
   if(section.some(q=>!q.every(Number.isFinite))||segments.length>=4096)return null;
   segments.push(section);
  }
 }
 return {segments};
}
function hatchBoundaryPairs(loops){
 const groups=[[91,loops.length]];
 loops.forEach((loop,i)=>{
  const bulges=curvedPoly(loop);
  groups.push([92,loop.hatchFlags??(i===0?3:2)],[72,bulges?1:0],[73,1],[93,loop.vertices.length]);
  loop.vertices.forEach(([x,y],j)=>{
   groups.push([10,x],[20,y]);
   if(bulges)groups.push([42,loop.bulges[j]]);
  });
  groups.push([97,0]);
 });
 return groups;
}
function infiniteProjection(p,e){
 const v=vv(e.a,e.b),t=dot2(vv(e.a,p),v)/dot2(v,v);
 return off(e.a,v,e.type==='RAY'?Math.max(0,t):t);
}
function infiniteCross(e,b){
 const u=vv(e.a,e.b),valid=t=>e.type==='XLINE'||t>=-1e-9;
 if(b.type==='LINE'||constructionLine(b)){
  const v=vv(b.a,b.b),w=vv(e.a,b.a),d=cross2(u,v);
  if(Math.abs(d)<=1e-12*norm2(u)*norm2(v))return [];
  const t=cross2(w,v)/d,s=cross2(w,u)/d;
  return valid(t)&&(b.type==='XLINE'||s>=-1e-9&&(b.type==='RAY'||s<=1+1e-9))?[off(e.a,u,t)]:[];
 }
 const delta=vv(e.a,b.a),norm=dot2(u,u),t=dot2(delta,u)/norm;
 const distance=norm2(vv(off(e.a,u,t),b.a));
 if(distance>b.r+1e-9)return [];
 const span=Math.sqrt(Math.max(0,b.r*b.r-distance*distance)/norm);
 return (span<1e-10?[t]:[t-span,t+span]).filter(valid).map(j=>off(e.a,u,j)).filter(p=>withinArc(b,theta(b.a,p)));
}
function insideFill(e,p){
 return fillOutlines(e).reduce((inside,loop)=>{
  for(let i=1;i<loop.length;i++){
   const a=loop[i-1],b=loop[i];
   if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<a[0]+(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1]))inside=!inside;
  }
  return inside;
 },false);
}

if(typeof module!=='undefined')module.exports={fillShape,constructionLine,fillOutlines,solidCorners,solidPairs,hatchLoops,hatchBoundaryPairs,infiniteProjection,infiniteCross,insideFill};
"use strict";
function dxfRead(src){
 if(src.length>4000000)throw Error("4MB 이하 ASCII DXF만 열 수 있습니다.");
 const ln=src.replace(/^\uFEFF/,'').replaceAll('\r','').trimEnd().split('\n');
 if(ln.length%2||ln[0].includes('Binary DXF'))throw Error("ASCII DXF가 아닙니다.");
 let rows=[];for(let i=0;i<ln.length;i+=2){const k=ln[i].trim();if(!/^\d{1,4}$/.test(k))throw Error('DXF 그룹 형식 오류');rows.push([Number(k),ln[i+1].trim()]);}
 let ix=rows.findIndex(([k,v],i)=>k===0&&v==='SECTION'&&rows[i+1]?.[0]===2&&rows[i+1]?.[1]==='ENTITIES');
 if(ix<0)throw Error("ENTITIES 섹션을 찾지 못했습니다.");
 let data=[],unsupported=new Set(),i=ix+2,closed=false;
 for(;i<rows.length;){
  const [code,type]=rows[i++];if(code!==0)throw Error('잘못된 객체 레코드');
  if(type==='ENDSEC'){closed=true;break}
  let r=[];while(i<rows.length&&rows[i][0]!==0)r.push(rows[i++]);
  if(!['LINE','ARC','CIRCLE','LWPOLYLINE','POINT'].includes(type)){unsupported.add(type);continue}
  const val=(k,d)=>r.find(x=>x[0]===k)?.[1]??d;
  const num=(k,d)=>{let s=val(k,d);if(s==null||s==='')throw Error('DXF 좌표/치수 누락: '+k);let v=Number(s);if(!Number.isFinite(v))throw Error('잘못된 DXF 숫자');return v};
  if(num(67,0)!==0||num(39,0)!==0||num(210,0)!==0||num(220,0)!==0||num(230,1)!==1)throw Error('모델 공간의 평면 DXF만 지원합니다.');
  if(type==='LWPOLYLINE'){
   const e=readPolyline(r);
   if(!e){unsupported.add(type);continue;}
   data.push({...e,id:data.length+1,layer:val(8,'0'),...styleFromPairs(r)});
   if(data.length>2000)throw Error('DXF 객체 2,000개 한도 초과');
   continue;
  }
  const e={id:data.length+1,type,layer:val(8,'0'),a:[num(10),num(20),num(30,0)],...styleFromPairs(r)};
  if(type==='LINE')e.b=[num(11),num(21),num(31,0)];else if(type!=='POINT'){e.r=num(40);if(type==='ARC'){e.start=ang(num(50)/180*Math.PI);e.end=ang(num(51)/180*Math.PI)}}
  data.push(validate(e));if(data.length>2000)throw Error("DXF 객체 2,000개 한도 초과");
 }
 if(!closed)throw Error('ENTITIES 섹션이 닫히지 않았습니다.');
 if(unsupported.size)throw Error('누락 방지를 위해 열지 않았습니다. 미지원 객체: '+[...unsupported].join(', '));
 const unitsAt=rows.findIndex(([k,v])=>k===9&&v==='$INSUNITS');
 const unit=unitsAt>=0?Number(rows[unitsAt+1]?.[1]):0;
 if(unit!==0&&unit!==4)throw Error('mm DXF만 지원합니다. INSUNITS='+unit);
 return data;
}
function dxfText(s,ascii=false){const text=String(s).replace(/[\\{}]/g,c=>'\\'+c).replace(/\r\n?|\n/g,'\\P');
 return ascii?text.replace(/[^\x20-\x7e]/g,c=>'\\U+'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0')):text;}
function readPolyline(r){
 const val=(has,fallback)=>r.find(([k])=>k===has)?.[1]??fallback;
 if(Number(val(38,0))!==0||Number(val(43,0))!==0||
    r.some(([k,v])=>[40,41].includes(k)&&Number(v)!==0))return null;
 const vertices=[],bulges=[];
 for(const [k,v] of r){
  if(k===10){vertices.push([String(v).trim()?Number(v):NaN,NaN,0]);bulges.push(0);}
  if(k===20&&vertices.length)vertices.at(-1)[1]=String(v).trim()?Number(v):NaN;
  if(k===42&&vertices.length)bulges[bulges.length-1]=Number(v);
 }
 if(vertices.length!==Number(val(90,vertices.length)))return null;
 try{return validate({type:'LWPOLYLINE',vertices,closed:Boolean(Number(val(70,0))&1),...(bulges.some(v=>v!==0)?{bulges}:{})})}catch{return null}
}
const curvedPoly=e=>Boolean(e.bulges?.some(b=>b!==0));
const segmentCache=new WeakMap();
function polySegments(e){
 if(segmentCache.has(e))return segmentCache.get(e);
 const segments=e.vertices.slice(0,e.closed?undefined:-1).map((a,i)=>{
  const b=e.vertices[(i+1)%e.vertices.length],bulge=e.bulges?.[i]??0;
  if(!bulge)return {type:'LINE',a,b};
  const dx=b[0]-a[0],dy=b[1]-a[1],offset=(1/bulge-bulge)/4;
  const center=point(a[0]+dx/2-dy*offset,a[1]+dy/2+dx*offset);
  const start=ang(Math.atan2(a[1]-center[1],a[0]-center[0]));
  const end=ang(Math.atan2(b[1]-center[1],b[0]-center[0]));
  return {type:'ARC',a:center,r:Math.hypot(a[0]-center[0],a[1]-center[1]),
   start:bulge>0?start:end,end:bulge>0?end:start};
 });
 segmentCache.set(e,segments);
 return segments;
}
function polyOutline(e){
 if(!curvedPoly(e))return e.closed?[...e.vertices,e.vertices[0]]:e.vertices;
 const outline=polySegments(e).flatMap((segment,i)=>{
  const points=curve(segment);
  if(e.bulges[i]<0)points.reverse();
  return points.slice(0,-1);
 });
 outline.push(e.closed?e.vertices[0]:e.vertices.at(-1));
 return outline;
}
function archivedInsertParts(e){
 const v=e.a.map((n,i)=>n-e.blockBase[i]);
 const p=a=>a.map((n,i)=>n+v[i]);
 return e.blockParts.map(child=>({...child,a:p(child.a),...(child.b?{b:p(child.b)}:{}),layer:child.layer==='0'?e.layer:child.layer}));
}
function archiveBlocks(data,next,existing=[]){
 const records=new Map(),used=new Set(existing.map(n=>n.toUpperCase()));
 for(const e of data.filter(e=>e.type==='INSERT')){
  validate(e);
  const key=e.blockName.toUpperCase(),def=JSON.stringify([e.blockBase,e.blockParts]);
  const old=records.get(key);
  if(old){if(old.def!==def)throw Error('서로 다른 블록 정의에 같은 이름이 있습니다.');continue;}
  if(used.has(key))throw Error('원본 DXF와 같은 블록 이름이 있습니다: '+e.blockName);
  records.set(key,{def,name:e.blockName,base:e.blockBase,parts:e.blockParts,handle:next()});
 }
 return [...records.values()];
}
function archiveBlockPairs(block,next,legacy,layerName){
 const {name,base,parts,handle}=block;
 return [[0,'BLOCK'],[5,next()],[330,handle],[100,'AcDbEntity'],[8,'0'],[100,'AcDbBlockBegin'],
  [2,name],[70,0],[10,base[0]],[20,base[1]],[30,0],[3,name],[1,''],
  ...parts.flatMap(e=>dxfEntityPairs(e,next(),handle,layerName(e.layer),legacy)),
  [0,'ENDBLK'],[5,next()],[330,handle],[100,'AcDbEntity'],[8,'0'],[100,'AcDbBlockEnd']];
}
function dxfEntityPairs(e,handle,owner,layer,legacyText=false){
 validate(e);
 const entity=[[0,e.type==='TEXT'?e.sourceTextType??'MTEXT':e.type],[5,handle],[330,owner],[100,'AcDbEntity'],[8,layer],...stylePairs(e)];
 if(e.type==='INSERT'){
  entity.push([100,'AcDbBlockReference'],[2,e.blockName],[10,e.a[0]],[20,e.a[1]],[30,0]);
  return entity;
 }
 if(e.type==='HATCH'){
  entity.push([100,'AcDbHatch'],[10,0],[20,0],[30,0],[210,0],[220,0],[230,1],[2,'SOLID'],[70,1],[71,0],
   ...hatchBoundaryPairs(e.loops),[75,0],[76,1],[98,0]);
  return entity;
 }
 if(e.type==='SOLID'){
  entity.push([100,'AcDbTrace'],...solidPairs(e.vertices));
  return entity;
 }
 if(constructionLine(e)){
  const a=e.a,dx=e.b[0]-a[0],dy=e.b[1]-a[1],len=Math.hypot(dx,dy);
  entity.push([100,e.type==='XLINE'?'AcDbXline':'AcDbRay'],[10,a[0]],[20,a[1]],[30,0],[11,dx/len],[21,dy/len],[31,0]);
  return entity;
 }
 if(e.type==='LWPOLYLINE'){
  entity.push([100,'AcDbPolyline'],[90,e.vertices.length],[70,e.closed?1:0]);
  for(const [[x,y],i] of e.vertices.map((p,i)=>[p,i])){
   entity.push([10,x],[20,y]);
   if(e.bulges?.[i])entity.push([42,e.bulges[i]]);
  }
  return entity;
 }
 entity.push([100,e.type==='LINE'?'AcDbLine':e.type==='POINT'?'AcDbPoint':e.type==='ELLIPSE'?'AcDbEllipse':e.type==='TEXT'?(e.sourceTextType==='TEXT'?'AcDbText':'AcDbMText'):'AcDbCircle'],[10,e.a[0]],[20,e.a[1]],[30,0]);
 if(e.type==='LINE')entity.push([11,e.b[0]],[21,e.b[1]],[31,0]);
 else if(e.type==='ELLIPSE')entity.push([11,e.b[0]-e.a[0]],[21,e.b[1]-e.a[1]],[31,0],[40,e.ratio],[41,0],[42,tau]);
 else if(e.type==='TEXT'){
  if(e.sourceTextType==='TEXT'){
   const h=e.hJust??0,v=e.vJust??0,text=legacyText?e.text.replace(/[^\x20-\x7e]/g,c=>'\\U+'+c.charCodeAt(0).toString(16).padStart(4,'0')):e.text;
   entity.push([40,e.h],[1,text],[50,e.angle*180/Math.PI],[7,e.textStyle??'Standard'],[72,h],
    [11,e.a[0]],[21,e.a[1]],[31,0],[100,'AcDbText'],[73,v]);return entity;
  }
  const text=dxfText(e.text,legacyText);
  entity.push([40,e.h],[71,e.mtextAttachment??(e.mtext?1:7)],[72,1]);if(e.textStyle)entity.push([7,e.textStyle]);
  let chunk='',bytes=0;
  for(const char of text){
   const code=char.codePointAt(0),size=code<0x80?1:code<0x800?2:code<0x10000?3:4;
   if(bytes+size>249){entity.push([3,chunk]);chunk='';bytes=0;}
   chunk+=char;bytes+=size;
  }
  entity.push([1,chunk]);
  entity.push([50,e.angle*180/Math.PI]);
 }
 else if(e.type!=='POINT'){
  entity.push([40,e.r]);
  if(e.type==='ARC')entity.push([100,'AcDbArc'],[50,ang(e.start)*180/Math.PI],[51,ang(e.end)*180/Math.PI]);
 }
 return entity;
}
const dxfSaveVersions=Object.freeze([1015,1018,1021,1024,1027,1032]);
function xdataPairs(e,legacyText){
 return (e.xdata??[]).flatMap(([app,strings])=>[[1001,app],...strings.map(s=>{
  if(typeof s==='number'){if(!Number.isFinite(s))throw Error('유효하지 않은 XData 실수');return [1040,s];}
  const value=legacyText?s.replace(/[^\x20-\x7e]/g,c=>'\\U+'+c.charCodeAt(0).toString(16).padStart(4,'0')):s;
  if(legacyText&&value.length>255)throw Error('이 XData 문자열은 2007 DXF 이상으로 저장하세요.');
  return [1000,value];
 })]);
}
function appIdPairs(name,handle,owner){
 return [[0,'APPID'],[5,handle],[330,owner],[100,'AcDbSymbolTableRecord'],[100,'AcDbRegAppTableRecord'],[2,name],[70,0]];
}
function drawingHasTrueColor(data,styles){
 return Object.values(styles?.layers??{}).some(layer=>layer.rgb!=null)||
   data.some(e=>e.rgb!=null||e.blockParts?.some(part=>part.rgb!=null));
}
function dxfWrite(data,lineTypeScale=1,version=1024,styles=null){
 if(!dxfSaveVersions.includes(version))throw Error('지원하지 않는 DXF 버전입니다.');
 if(version<1018&&drawingHasTrueColor(data,styles))throw Error('RGB 색은 2004 DXF 이상에서 저장할 수 있습니다.');
 if(version<1021&&drawingNeedsFixedExt(data,styles))throw Error('고정 길이 보조선 설정은 2007 DXF 이상으로 저장하세요.');
 const legacyText=version<1021;
 if(typeof module!=='undefined'&&data.some(e=>e.type==='DIMENSION'))Object.assign(globalThis,require('./cadextras'),require('./dimensions'));
 const out=[],add=(...pairs)=>out.push(...pairs.map(String));
 const layerNames=[...new Set(['0',...Object.keys(styles?.layers??{}),...data.flatMap(e=>[e.layer,...(e.blockParts??[]).map(p=>p.layer)])])];
 // Leave low handles available for the DWG writer's standard dictionaries and records.
 let serial=256;
 const next=()=> (serial++).toString(16).toUpperCase();
 const ltypes=Object.keys(LINETYPES),modelSpace=next(),paperSpace=next();
 const blocks=archiveBlocks(data,next);
 const dims=data.filter(e=>e.type==='DIMENSION'),pictures=dims.length?createDimensionBlocks(next):null;
 const dimNames=new Map(dims.map(e=>[e,pictures.add(e)]));
 const activeDim=styles&&findDrawingStyle(styles.dim,styles.active),dimHeader=[];
 if(activeDim){
  for(const [key,[,,,,integer]] of Object.entries(drawingDimFields)){
   if(dimFieldSupported(key,version)&&styles.settings[key]!==activeDim.settings[key])dimHeader.push(9,'$'+key,integer?70:40,styles.settings[key]);
  }
  if(styles.settings.DIMTXSTY!==activeDim.settings.DIMTXSTY)dimHeader.push(9,'$DIMTXSTY',7,styles.settings.DIMTXSTY);
 }
 add(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC'+version,9,'$INSUNITS',70,4,9,'$MEASUREMENT',70,1,9,'$LTSCALE',40,lineTypeScale,9,'$HANDSEED',5,'FFFF',...(styles?[9,'$DIMSTYLE',2,styles.active,9,'$TEXTSTYLE',7,styles.activeText,...dimHeader]:[]),0,'ENDSEC');
 add(0,'SECTION',2,'TABLES',0,'TABLE',2,'LTYPE',5,'3',330,'0',100,'AcDbSymbolTable',70,ltypes.length);
 ltypes.forEach(n=>add(...lineTypeRecord(n,next(),'3').flat()));
 add(0,'ENDTAB',0,'TABLE',2,'LAYER',5,'2',330,'0',100,'AcDbSymbolTable',70,layerNames.length);
 for(const layer of layerNames){
  if(!layer||/[\r\n]/.test(layer))throw Error('잘못된 레이어명');
  if(legacyText&&/[^\x20-\x7e]/.test(layer))throw Error('한글 등 비ASCII 레이어명은 2010 DXF로 저장하세요.');
  add(0,'LAYER',5,next(),330,'2',100,'AcDbSymbolTableRecord',100,'AcDbLayerTableRecord',2,layer,70,styles?.layers?.[layer]?.layerFlags??0,62,(styles?.layers?.[layer]?.aci??7)*(styles?.layers?.[layer]?.layerOn===false?-1:1),6,styles?.layers?.[layer]?.lineType??'CONTINUOUS');
  const rgb=styles?.layers?.[layer]?.rgb;
  if(rgb!=null)add(420,rgb);
 }
 add(0,'ENDTAB');if(styles)add(...drawingStyleTablePairs(styles,next,version).flat());
 const appids=['ACAD',...(styles?.appids??[])];
 if(appids.length>1||data.some(e=>e.xdata?.length)){
  const owner=next();
  add(0,'TABLE',2,'APPID',5,owner,330,'0',100,'AcDbSymbolTable',70,appids.length);
  for(const name of appids)add(...appIdPairs(name,next(),owner).flat());
  add(0,'ENDTAB');
 }
 add(0,'TABLE',2,'BLOCK_RECORD',5,'1',330,'0',100,'AcDbSymbolTable',70,2+dims.length+blocks.length);
 const spaces=[['*Model_Space',modelSpace],['*Paper_Space',paperSpace]];
 for(const [name,owner] of spaces)add(0,'BLOCK_RECORD',5,owner,330,'1',100,'AcDbSymbolTableRecord',100,'AcDbBlockTableRecord',2,name);
 for(const block of [...(pictures?.blocks??[]),...blocks])add(...dimensionBlockRecord(block,'1').flat());
 add(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'BLOCKS');
 for(const [name,owner] of spaces){
  add(0,'BLOCK',5,next(),330,owner,100,'AcDbEntity',8,'0',100,'AcDbBlockBegin',2,name,70,0,10,0,20,0,30,0,3,name,1,'');
  add(0,'ENDBLK',5,next(),330,owner,100,'AcDbEntity',8,'0',100,'AcDbBlockEnd');
 }
 for(const block of pictures?.blocks??[])add(...dimensionBlockPairs(block,next,legacyText,styles).flat());
 for(const block of blocks)add(...archiveBlockPairs(block,next,legacyText,n=>n).flat());
 add(0,'ENDSEC',0,'SECTION',2,'ENTITIES');
 for(const e of data){
  const record=e.type==='DIMENSION'?dimensionPairs(e,next(),modelSpace,e.layer,dimNames.get(e),legacyText,styles):dxfEntityPairs(e,next(),modelSpace,e.layer,legacyText);
  add(...record.flat(),...xdataPairs(e,legacyText).flat());
 }
 add(0,'ENDSEC',0,'EOF');
 out[out.indexOf('$HANDSEED')+2]=next();
 return out.join('\r\n')+'\r\n';
}
function ellipsePoint(e,t){
 const x=e.b[0]-e.a[0],y=e.b[1]-e.a[1],cos=Math.cos(t),sin=Math.sin(t)*e.ratio;
 return point(e.a[0]+x*cos-y*sin,e.a[1]+y*cos+x*sin);
}
function curve(e){
 if(e.type==='INSERT')return archivedInsertParts(e).flatMap(curve);
 if(e.type==='DIMENSION')return dimensionParts(e).flatMap(curve);
 if(fillShape(e))return fillOutlines(e).flat();
 if(constructionLine(e))return [e.a,e.b];
 if(e.type==='ELLIPSE')return Array.from({length:129},(_,i)=>ellipsePoint(e,tau*i/128));
 if(e.type==='LWPOLYLINE')return polyOutline(e);
 if(e.type==='TEXT'||e.type==='POINT')return [e.a];
 if(e.type==='LINE')return [e.a,e.b];
 const a=e.start??0,w=e.type==='CIRCLE'?tau:ang(e.end-a),n=Math.max(8,Math.ceil(w*15));
 return Array.from({length:n+1},(_,i)=>point(e.a[0]+e.r*Math.cos(a+w*i/n),e.a[1]+e.r*Math.sin(a+w*i/n)));
}
function demo(){
 const pts=[[0,0],[100,0],[100,60],[0,60],[0,0]],data=[];
 for(let i=0;i<4;i++)data.push({id:i+1,type:'LINE',a:point(...pts[i]),b:point(...pts[i+1]),layer:'0'});
 data.push({id:5,type:'CIRCLE',a:point(50,30),r:12,layer:'0'});
 data.push({id:6,type:'LINE',a:point(8,30),b:point(92,30),layer:'0',lineType:'CENTER',aci:4});
 return data;
}
if(typeof module!=='undefined'){Object.assign(globalThis,require('./runtime'),require('./style'),require('./planar'));module.exports={archiveBlocks,archiveBlockPairs,dxfRead,dxfWrite,drawingHasTrueColor,demo,curve,ellipsePoint,dxfText,dxfEntityPairs,readPolyline,polySegments,polyOutline,curvedPoly,xdataPairs,appIdPairs};}

"use strict";
// Preview only. Never add block children to the editable model or write them to DXF.
// Read-only orthographic top view. DXF LINE/ELLIPSE coordinates are WCS;
// circular curves use the Autodesk arbitrary-axis OCS basis.
function importedTopCurve(record,type){
 const value=(code,fallback)=>Number(record.find(([k])=>k===code)?.[1]??fallback);
 const pt=k=>[value(k,NaN),value(k+10,NaN),value(k+20,0)];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=v=>{
  const size=Math.hypot(...v);
  return Number.isFinite(size)&&size>1e-12?v.map(x=>x/size):null;
 };
 const center=pt(10);
 if(!center.every(Number.isFinite)||value(39,0)!==0)return null;
 if(type==='LINE'){
  const end=pt(11);
  return end.every(Number.isFinite)?[center,end]:null;
 }
 const normal=unit([value(210,0),value(220,0),value(230,1)]);
 if(!normal)return null;
 let origin,major,minor,start,end;
 if(type==='ELLIPSE'){
  const ratio=value(40,NaN);major=pt(11);const scale=Math.hypot(...major),u=unit(cross(normal,major));
  if(!u||!Number.isFinite(scale)||scale<=0||!(ratio>0&&ratio<=1)||
    Math.abs(normal.reduce((s,n,i)=>s+n*major[i],0))>1e-8*scale)return null;
  minor=u.map(x=>x*scale*ratio);origin=center;
  start=value(41,0);end=value(42,2*Math.PI);
 }else{
  const x=unit(cross(Math.abs(normal[0])<1/64&&Math.abs(normal[1])<1/64?[0,1,0]:[0,0,1],normal));
  const y=cross(normal,x),r=value(40,NaN);
  if(!(r>0)||!Number.isFinite(r))return null;
  origin=x.map((v,i)=>v*center[0]+y[i]*center[1]+normal[i]*center[2]);
  major=x.map(u=>u*r);minor=y.map(v=>v*r);
  start=type==='ARC'?value(50,NaN)*Math.PI/180:0;
  end=type==='ARC'?value(51,NaN)*Math.PI/180:2*Math.PI;
 }
 if(!Number.isFinite(start)||!Number.isFinite(end))return null;
 const tau=2*Math.PI,delta=end-start;
 const span=delta>0?Math.min(delta,tau):((delta%tau)+tau)%tau;
 if(!(span>1e-10))return null;
 // At most 129 points per curve. This is a screen preview, not fabrication geometry.
 const steps=Math.max(4,Math.ceil(span*64/Math.PI));
 return Array.from({length:steps+1},(_,i)=>{
  const ang=start+span*i/steps,c=Math.cos(ang),s=Math.sin(ang);
  return origin.map((v,k)=>v+major[k]*c+minor[k]*s);
 });
}
// Group on record boundaries, never joining stray vertices across a different entity.
function legacyPolylineSequences(records){
 const result=new Map();
 for(let i=0;i<records.length;i++){
  if(records[i][0][1].trim()!=='POLYLINE')continue;
  let j=i+1;
  while(j<records.length&&records[j][0][1].trim()==='VERTEX')j++;
  if(records[j]?.[0][1].trim()==='SEQEND')result.set(records[i],records.slice(i+1,j));
  i=j-1;
 }
 return result;
}
// Preview geometry only. It must not become a cut path or be written back as 2D.
function importedPolylinePreview(record,children){
 const val=(r,k,d)=>r.find(([code])=>code===k)?.[1]??d;
 const num=(r,k,d)=>{const v=val(r,k,d);return String(v).trim()?Number(v):NaN;};
 const flags=num(record,70,0),legacy=record[0][1].trim()==='POLYLINE';
 const spatial=legacy&&Boolean(flags&8);
 if(!Number.isInteger(flags)||flags<0||flags>255||(flags&~(legacy?137:129))||num(record,39,0)!==0)return null;
 const closed=Boolean(flags&1), z=num(record,legacy?30:38,0);
 if(!Number.isFinite(z))return null;
 const normal=[num(record,210,0),num(record,220,0),num(record,230,1)];
 const unit=v=>{const n=Math.hypot(...v);return n>1e-12&&Number.isFinite(n)?v.map(a=>a/n):null;};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const n=spatial?[0,0,1]:unit(normal);if(!n)return null;
 const u=unit(cross(Math.abs(n[0])<1/64&&Math.abs(n[1])<1/64?[0,1,0]:[0,0,1],n)),v=cross(n,u);
 const matrix=[u[0],u[1],v[0],v[1],z*n[0],z*n[1]];
 const ps=[];
 const w=num(record,43,0),w0=num(record,40,0),w1=num(record,41,0);
 if(legacy){
  if(!children||children.length>4096)return null;
  for(const r of children){
   const vf=num(r,70,0);
   if(vf!==(spatial?32:0))return null;
   const a=num(r,40,w0),b=num(r,41,w1),bulge=num(r,42,0),height=num(r,30,0);
   if(spatial&&(!Number.isFinite(height)||a!==0||b!==0||bulge!==0))return null;
   if(!spatial&&height!==0&&height!==z)return null;
   ps.push([num(r,10,NaN),num(r,20,NaN),bulge,a,b]);
  }
 }else{
  for(const [k,raw] of record){
   const value=String(raw).trim()?Number(raw):NaN;
   if(k===10){if(ps.length===4096)return null;ps.push([value,NaN,0,0,0]);}
   else if([20,42,40,41].includes(k)){
    if(!ps.length)return null;
    ps.at(-1)[k===20?1:k===42?2:k===40?3:4]=value;
   }
  }
  if(ps.length!==num(record,90,NaN))return null;
  if(!Number.isFinite(w)||w<0)return null;
  // Variable width takes precedence when present; actual zero is retained for tapering.
  if(!ps.some(p=>p[3]!==0||p[4]!==0))for(const p of ps)p[3]=p[4]=w;
 }
 if(ps.length<2||ps.some(p=>!p.every(Number.isFinite)||p[3]<0||p[4]<0))return null;
 const points=[],loops=[];let footprint=0;
 const count=ps.length-(closed?0:1);
 const width=count>0&&ps[0][3]>0&&ps.slice(0,count).every(p=>p[3]===ps[0][3]&&p[4]===ps[0][3])?ps[0][3]:0;
 for(let i=0;i<count;i++){
  const [ax,ay,q,sw,ew]=ps[i],[bx,by]=ps[(i+1)%ps.length],dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy);
  if(!Number.isFinite(len))return null;
  if(len===0){if(q)return null;points.push([ax,ay]);continue;}
  const curved=Math.abs(q)>1e-10, da=curved?4*Math.atan(q):0;
  const d=curved?len*(1/q-q)/4:0,cx=ax+dx/2-d*dy/len,cy=ay+dy/2+d*dx/len;
  const r=Math.hypot(ax-cx,ay-cy),from=Math.atan2(ay-cy,ax-cx);
  const steps=curved?Math.max(2,Math.ceil(Math.abs(da)*15)):1,left=[],right=[];
  for(let j=0;j<=steps;j++){
   const f=j/steps,at=from+da*f,c=Math.cos(at),s=Math.sin(at);
   const p=j===0?[ax,ay]:j===steps?[bx,by]:curved?[cx+r*c,cy+r*s]:[ax+dx*f,ay+dy*f];
   if(j<steps)points.push(p);
   if(!width&&(sw||ew)){
    const half=(sw*(1-f)+ew*f)/2;
    const ox=half*(curved?-Math.sign(q)*c:-dy/len),oy=half*(curved?-Math.sign(q)*s:dx/len);
    left.push([p[0]+ox,p[1]+oy]);right.push([p[0]-ox,p[1]-oy]);
   }
  }
  if(left.length){loops.push([...left,...right.reverse()]);footprint+=left.length+right.length;}
  if(points.length+footprint>100000)return null;
 }
 points.push(ps[closed?0:ps.length-1].slice(0,2));
 if([...points,...loops.flat()].some(p=>!p.every(Number.isFinite)))return null;
 return {points,loops,matrix,width,closed};
}

// Sample a finite planar B-spline for display only; the DXF spline data stays intact.
function importedSplinePath(r){
 const one=k=>Number(r.find(([c])=>c===k)?.[1]??NaN);
 const p=one(71), flags=one(70), count=one(73), declaredKnots=one(72);
 if(!Number.isInteger(p)||p<1||p>8||!Number.isInteger(count)||count<=p||count>512||
   !Number.isInteger(flags)||flags<0||(flags&3)||declaredKnots!==count+p+1)return null;
 const xs=[],ys=[],zs=[],knots=[],weights=[];
 for(const [c,v] of r){
  const a=c===10?xs:c===20?ys:c===30?zs:c===40?knots:c===41?weights:null;
  if(a){if(a.length>522)return null;a.push(Number(v));}
 }
 if(xs.length!==count||ys.length!==count||(zs.length&&zs.length!==count)||knots.length!==declaredKnots||
   (weights.length&&weights.length!==count)||[...xs,...ys,...zs,...knots,...weights].some(v=>!Number.isFinite(v))||
   zs.some(v=>Math.abs(v-zs[0])>1e-8)||weights.some(v=>v<=0)||knots.some((v,i)=>i&&v<knots[i-1])||
   knots[p]>=knots[count]||((flags&4)&&weights.length!==count))return null;
 const points=[];
 for(let s=p;s<count;s++){
  const a=knots[s],b=knots[s+1];
  if(a===b)continue;
  for(let j=(points.length?1:0);j<=16;j++){
   const t=a+(b-a)*j/16, work=[];
   for(let k=0;k<=p;k++){
    const n=s-p+k,w=weights[n]??1;work.push([xs[n]*w,ys[n]*w,w]);
   }
   for(let d=1;d<=p;d++)for(let k=p;k>=d;k--){
    const n=s-p+k, gap=knots[n+p+1-d]-knots[n];
    const mix=gap?(t-knots[n])/gap:0;
    work[k]=work[k].map((v,i)=>(1-mix)*work[k-1][i]+mix*v);
   }
   const [x,y,w]=work[p];if(!w||![x/w,y/w].every(Number.isFinite))return null;
   points.push([x/w,y/w]);
   if(points.length>4096)return null;
  }
 }
 return points.length>=2?points:null;
}
function importedBlockPreview(groups, entries, decode, viewAll=false){
 const solidHatchProfiles=new WeakMap();
 const blocks=new Map(), previews=[], missing=Object.create(null), shown=Object.create(null);
 const projected=Object.create(null),curveTypes=new Set(['LINE','CIRCLE','ARC','ELLIPSE']);
 const polys=new Set(['POLYLINE','LWPOLYLINE']);
 const extra=new Set(['INSERT','DIMENSION','ARC_DIMENSION','ATTRIB','LEADER','HATCH','SPLINE',...curveTypes,...polys]);
 if(!viewAll&&!entries.some(({r,original})=>!original&&extra.has(r[0][1].trim())))return {previews,shown,missing,projected};
 const get=(r,k)=>r.find(x=>x[0]===k)?.[1];
 const n=(r,k,f=0)=>get(r,k)==null?f:Number(get(r,k));
 const pt=(r,k)=>[n(r,k),n(r,k+10),n(r,k+20)];
 const key=s=>decode(s??'').trim().toUpperCase();
 const type=r=>r[0][1].trim();
 const xy=r=>n(r,210)===0&&n(r,220)===0&&n(r,230,1)===1;
 let start=groups.findIndex(([k,v],i)=>k===0&&v.trim()==='SECTION'&&groups[i+1]?.[0]===2&&groups[i+1][1].trim()==='BLOCKS');
 if(start>=0){
  let block=null;
  for(let i=start+2;i<groups.length;){
   const from=i++;while(i<groups.length&&groups[i][0]!==0)i++;
   const r=groups.slice(from,i),t=type(r);
   if(t==='ENDSEC')break;
   if(t==='BLOCK'){
    block={base:pt(r,10),records:[],owner:get(r,330)?.trim().toUpperCase(),external:Boolean(n(r,70)&(4|8|16))};
    blocks.set(key(get(r,2)),block);
   }else if(t==='ENDBLK')block=null;
   else if(block)block.records.push(r);
  }
 }
 // Group 341 of the named DIMSTYLE points to the leader's exact arrow block.
 const leaderStyles=new Map(),blockRecordNames=new Map();
 if(entries.some(x=>type(x.r)==='LEADER')||Array.from(blocks.values()).some(b=>b.records.some(r=>type(r)==='LEADER'))){
  let tables=false;
  for(let i=0;i<groups.length;){
   const from=i++;while(i<groups.length&&groups[i][0]!==0)i++;
   const r=groups.slice(from,i),t=type(r);
   if(t==='SECTION')tables=get(r,2)?.trim()==='TABLES';
   else if(t==='ENDSEC')tables=false;
   else if(tables&&t==='DIMSTYLE'){
    const name=key(get(r,2));leaderStyles.set(name,leaderStyles.has(name)?null:r);
   }else if(tables&&t==='BLOCK_RECORD'){
    const h=get(r,5)?.trim().toUpperCase();if(h)blockRecordNames.set(h,blockRecordNames.has(h)?null:key(get(r,2)));
   }
  }
 }
 function leaderArrow(r){
  const style=leaderStyles.get(key(get(r,3)));if(!style||n(style,70)&16)return null;
  const rawHandle=get(style,341)?.trim(),legacy=key(get(style,5));
  const defaultHead=(!rawHandle||rawHandle==='0')&&(!legacy||legacy==='.')&&
    n(r,73,3)===3&&n(r,75)===0&&(!get(r,340)?.trim()||get(r,340).trim()==='0');
  let scale=n(style,40,NaN),arrowSize=n(style,41,NaN);
  const xs=r.filter(([k])=>k>=1000).map(([k,v])=>[k,v.trim()]);
  if(xs.length){
   if(xs[0][0]!==1001||xs[0][1]!=='ACAD'||xs[1]?.[0]!==1000||xs[1][1]!=='DSTYLE'||
      xs[2]?.[0]!==1002||xs[2][1]!=='{'||xs.at(-1)[0]!==1002||xs.at(-1)[1]!=='}'||(xs.length-4)%2)return null;
   const seen=new Set();
   const defaultSafe=new Map([[40,1040],[41,1040],[42,1040],[44,1040],[77,1070],[140,1040],[147,1040],[179,1070],[271,1070],[272,1070],[275,1070]]);
   for(let j=3;j<xs.length-1;j+=2){
    const [c,raw]=xs[j],k=Number(raw),[t,val]=xs[j+1],v=Number(val);
    if(c!==1070||seen.has(k)||!val||!Number.isFinite(v)||
       !(defaultHead?defaultSafe.get(k)===t:k===147&&t===1040||k===77&&t===1070))return null;
    seen.add(k);
    if(k===40)scale=v;
    if(k===41)arrowSize=v;
   }
  }
  const size=arrowSize*scale,aci=n(style,176,256);
  if(![scale,size].every(Number.isFinite)||!(scale>0&&size>0)||size>100000||
     n(style,142)!==0||!Number.isInteger(aci)||aci<0||aci>256)return null;
  if(defaultHead)return {size,aci:aci===0?n(r,77,256):aci,closedFilled:true};
  const handle=get(style,341)?.trim().toUpperCase(),name=blockRecordNames.get(handle),block=blocks.get(name);
  if(!block||block.owner!==handle||block.external||!block.records.length||block.records.length>128||
   !block.records.every(r=>['LINE','ARC','CIRCLE','SOLID','TRACE','LWPOLYLINE'].includes(type(r)))||
   !block.base.every(Number.isFinite)||Math.abs(block.base[2])>1e-8)return null;
  return {block,size,aci:aci===0?n(r,77,256):aci};
 }
 const leaderTexts=new Map();
 for(const r of [...entries.map(x=>x.r),...Array.from(blocks.values()).flatMap(b=>b.records)]){
  if(type(r)!=='MTEXT')continue;
  const handle=key(get(r,5));
  if(handle)leaderTexts.set(handle,leaderTexts.has(handle)?null:r);
 }
 function explicitNoLeaderArrow(r){
  if(n(r,73,3)!==0||n(r,75,NaN)!==0)return false;
  const annotation=leaderTexts.get(key(get(r,340))),owner=key(get(r,330));
  if(!annotation||!owner||owner!==key(get(annotation,330))||n(annotation,60)!==0||
    !xy(annotation))return false;
  const xs=r.filter(([k])=>k>=1000).map(([k,v])=>[k,v.trim()]);
  if(xs[0]?.[0]!==1001||xs[0][1]!=='ACAD'||xs[1]?.[0]!==1000||xs[1][1]!=='DSTYLE'||
    xs[2]?.[0]!==1002||xs[2][1]!=='{'||xs.at(-1)?.[0]!==1002||xs.at(-1)[1]!=='}'||(xs.length-4)%2)return false;
  const ids=new Set();
  let pointer='';
  for(let j=3;j<xs.length-1;j+=2){
   const [c,k]=xs[j],[t,v]=xs[j+1];
   if(c!==1070||ids.has(k))return false;
   ids.add(k);
   if(k==='77'&&t===1070&&/^[0-4]$/.test(v))continue;
   if(k!=='341'||t!==1005||!/^[0-9A-F]+$/i.test(v))return false;
   pointer=v.toUpperCase();
  }
  const block=blocks.get('_NONE');
  return !!pointer&&blockRecordNames.get(pointer)==='_NONE'&&block?.owner===pointer&&!block.external;
 }
 const topSequences=legacyPolylineSequences(entries.map(e=>e.r));
 for(const b of blocks.values())b.sequences=legacyPolylineSequences(b.records);
 const I=[1,0,0,1,0,0];
 const transform=(m,[x,y])=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
 const compose=(a,b)=>[
  a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],...transform(a,b.slice(4))
 ];
 let work=0,vertices=0,limited=false;
 function visit(r,m,parent,stack,sink,dimension=false,projectNew=false,sequences=topSequences){
  if(++work>50000||vertices>400000){limited=true;return false;}
  const t=type(r),rawLayer=decode(get(r,8)??'0').trim(),layer=rawLayer==='0'&&parent?parent.layer:rawLayer;
  if(n(r,60)===1)return true;
  const e={layer,...styleFromPairs(r)};
  const layerChain=parent?.layerChain?.includes(layer)?parent.layerChain:[...(parent?.layerChain??[]),layer];
  e.layerChain=layerChain;
  if(e.aci===0&&e.rgb==null){
   delete e.aci;
   if(parent?.rgb!=null)e.rgb??=parent.rgb;
   else if(parent?.aci!=null)e.aci=parent.aci;
   else if(parent)e.colorLayer=parent.colorLayer??parent.layer;
  }
  if(e.lineType?.toUpperCase()==='BYBLOCK'){e.lineType=parent?.lineType??'BYLAYER';e.lineLayer=parent?.lineLayer??parent?.layer;}
  if(!xy(r)&&!curveTypes.has(t)&&!polys.has(t))return false;
  if(t==='INSERT'||t==='DIMENSION'||t==='ARC_DIMENSION'){
   const name=key(get(r,2)),b=blocks.get(name);
   if(!b||b.external||!b.records.length||stack.includes(name)||stack.length>=16)return false;
   const isInsert=t==='INSERT', a=isInsert?pt(r,10):pt(r,12), sx=isInsert?n(r,41,1):1,sy=isInsert?n(r,42,1):1;
   const angle=isInsert?n(r,50)*Math.PI/180:0,c=Math.cos(angle),s=Math.sin(angle);
   const cols=isInsert?n(r,70,1):1,rows=isInsert?n(r,71,1):1;
   if(!a.every(Number.isFinite)||!b.base.every(Number.isFinite)||!Number.isFinite(sx)||!Number.isFinite(sy)||!sx||!sy||
      !Number.isInteger(cols)||!Number.isInteger(rows)||cols<1||rows<1||cols*rows>1000)return false;
   const next=[...stack,name];let ok=true;
   for(let row=0;row<rows&&!limited;row++)for(let col=0;col<cols&&!limited;col++){
    const bx=b.base[0]*sx-col*n(r,44),by=b.base[1]*sy-row*n(r,45);
    const matrix=compose(m,[c*sx,s*sx,-s*sy,c*sy,a[0]-c*bx+s*by,a[1]-s*bx-c*by]);
    if(!matrix.every(Number.isFinite))return false;
    for(const child of b.records){if(limited)break;if(type(child)==='VERTEX')continue;
     if(!visit(child,matrix,e,next,sink,dimension||!isInsert,false,b.sequences))ok=false;}
   }
   return ok&&!limited;
  }
  if(t==='SEQEND'||(dimension&&t==='POINT'&&key(get(r,8))==='DEFPOINTS')||(t==='ATTDEF'&&(!(n(r,70)&2)||(n(r,70)&1))))return true;
  const a=pt(r,10);let points,closed=false,strokeWidth=0;
  if(curveTypes.has(t)&&(!xy(r)||projectNew)){
   points=importedTopCurve(r,t);if(!points)return false;
  }else if(t==='LINE')points=[a,pt(r,11)];
  else if(t==='CIRCLE'||t==='ARC'||t==='ELLIPSE'){
   const b=pt(r,11),minor=n(r,40),from=t==='ELLIPSE'?n(r,41):n(r,50)*Math.PI/180;
   const end=t==='ELLIPSE'?n(r,42,2*Math.PI):t==='CIRCLE'?2*Math.PI:n(r,51)*Math.PI/180;
   const span=end-from>0?Math.min(2*Math.PI,end-from):((end-from)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
   if(!(minor>0)||!Number.isFinite(span))return false;
   const steps=Math.max(4,Math.ceil(span/(Math.PI/64)));
   points=Array.from({length:steps+1},(_,i)=>{
    const at=from+span*i/steps,c=Math.cos(at),s=Math.sin(at);
    return t==='ELLIPSE'?[a[0]+b[0]*c-b[1]*minor*s,a[1]+b[1]*c+b[0]*minor*s]:[a[0]+minor*c,a[1]+minor*s];
   });
  }else if(polys.has(t)){
   const poly=importedPolylinePreview(r,sequences.get(r));if(!poly)return false;
   const matrix=compose(m,poly.matrix);
   const center=poly.points.map(p=>transform(matrix,p));
   const loops=poly.loops.map(loop=>loop.map(p=>transform(matrix,p)));
   const outline=[...center,...loops.flat()];
   if(outline.some(p=>!p.every(Number.isFinite)))return false;
   if((vertices+=outline.length)>400000){limited=true;return false;}
   sink.push({...e,points:outline,
    ...(poly.width?{kind:'wide',local:poly.points,m:matrix,strokeWidth:poly.width,closed:poly.closed}:
      loops.length?{kind:'poly-width',loops,center}:{kind:'path'})});
   return true;
  }else if(t==='SPLINE'){
   points=importedSplinePath(r);if(!points)return false;
  }else if(t==='HATCH'){
   if(n(r,70)===0){
    const hatch=hatchParallelPreview(r);if(!hatch)return false;
    const segments=hatch.segments.map(segment=>segment.map(p=>transform(m,p)));
    if(segments.some(a=>a.some(p=>!p.every(Number.isFinite)))||(vertices+=segments.length*2)>400000)return false;
    for(const points of segments)sink.push({...e,kind:'path',patternHatch:true,points});
    return true;
   }
   if(!solidHatchProfiles.has(r)){
    const hatch=hatchLoops(r,{preview:true});
    solidHatchProfiles.set(r,hatch?fillOutlines({type:'HATCH',loops:hatch.loops}):null);
   }
   const profile=solidHatchProfiles.get(r);if(!profile)return false;
   const loops=profile.map(loop=>loop.map(p=>transform(m,p)));
   vertices+=loops.reduce((n,l)=>n+l.length,0);
   if(vertices>400000||loops.some(l=>l.some(p=>!p.every(Number.isFinite))))return false;
   sink.push({...e,kind:'hatch',loops,points:loops.flat()});return true;
  }else if(t==='LEADER'){
   const ps=[];
   for(const [k,v] of r){
    if(k===10)ps.push([Number(v),NaN]);
    else if(k===20&&ps.length)ps.at(-1)[1]=Number(v);
   }
   if(n(r,72)!==0||ps.length<2||ps.length>4096||ps.some(p=>!p.every(Number.isFinite)))return false;
   const screen=ps.map(p=>transform(m,p));vertices+=screen.length;
   if(vertices>400000||screen.some(p=>!p.every(Number.isFinite)))return false;
   sink.push({...e,kind:'path',points:screen});
   if(n(r,71)===0)return n(r,75)===0;
   if(n(r,71)!==1||r.some(([k,v])=>k===30&&Math.abs(Number(v))>1e-8))return false;
   if(explicitNoLeaderArrow(r)){sink.at(-1).leaderNoArrow=true;return true;}
   const arrow=leaderArrow(r);if(!arrow)return false;
   const [first,second]=ps,dx=first[0]-second[0],dy=first[1]-second[1],length=Math.hypot(dx,dy);
   if(!Number.isFinite(length)||length<=1e-8)return false;
   const {block,size,aci,closedFilled}=arrow;
   const cs=dx*size/length,sn=dy*size/length;
   if(closedFilled){
    // Standard closed-filled DIMLDRBLK: unit length and half-width 1/sqrt(37).
    const half=1/Math.sqrt(37),[x,y]=first;
    const points=[[x,y],[x-cs+sn*half,y-sn-cs*half],[x-cs-sn*half,y-sn+cs*half]].map(p=>transform(m,p));
    if((vertices+=3)>400000||points.some(p=>!p.every(Number.isFinite)))return false;
    sink.push({...e,...(aci===256?{aci:undefined}:{aci,rgb:undefined}),kind:'fill',points,leaderArrow:true,leaderDefaultArrow:true});
    return true;
   }
   const [bx,by]=block.base;
   const matrix=compose(m,[cs,sn,-sn,cs,first[0]-cs*bx+sn*by,first[1]-sn*bx-cs*by]);
   const parts=[];
   const inherit=aci===256?{...e,aci:undefined}:{...e,aci,rgb:undefined};
   for(const child of block.records)if(!visit(child,matrix,inherit,stack,parts,false,false,block.sequences))return false;
   if(!parts.length)return false;
   sink.push(...parts.map(part=>({...part,leaderArrow:true})));
   // The hook geometry depends on annotation placement; still report that remaining limitation.
   return n(r,75)===0;
  }else if(t==='SOLID'||t==='TRACE'||t==='3DFACE'){
   points=t==='3DFACE'?[a,pt(r,11),pt(r,12),pt(r,13)]:[a,pt(r,11),pt(r,13),pt(r,12)];points.push(a);closed=t!=='3DFACE';
  }else if(t==='POINT')points=[a];
  else if(t==='TEXT'||t==='MTEXT'||t==='ATTDEF'||t==='ATTRIB'){
   const h=n(r,40),mt=t==='MTEXT',hJust=mt?0:n(r,72),vJust=mt?0:n(r,t==='TEXT'?73:74);
   if(t==='ATTRIB'&&(n(r,70)&1))return true;
   const anchor=!mt&&(hJust||vJust)&&get(r,11)!=null?pt(r,11):a;
   const direction=pt(r,11), angle=mt&&get(r,50)==null&&get(r,11)!=null?Math.atan2(direction[1],direction[0]):n(r,50)*Math.PI/180;
   const str=decode(r.filter(([k])=>k===1||(mt&&k===3)).map(x=>x[1]).join(''));
   const text=mt?visiblePreservedMtext(str):str;
   if(!text.trim())return true;
   if(!anchor.every(Number.isFinite)||!Number.isFinite(h)||h<=0||!Number.isFinite(angle))return false;
   const xform=compose(m,[Math.cos(angle),Math.sin(angle),-Math.sin(angle),Math.cos(angle),...anchor.slice(0,2)]);
   if(!xform.every(Number.isFinite))return false;
   sink.push({...e,kind:'text',textStyle:decode(get(r,7)??'Standard').trim(),text:text.slice(0,4000),a:xform.slice(4),h,m:xform,hJust,vJust,mtext:mt,mtextAttachment:n(r,71,1),preservedText:mt,sourceTextType:t});return true;
  }else return false;
  const local=points;points=points.map(p=>transform(m,p));
  if(points.some(p=>!p.every(Number.isFinite)))return false;
  if((vertices+=points.length)>400000){limited=true;return false;}
  sink.push({...e,kind:closed?'fill':points.length===1?'point':strokeWidth?'wide':'path',points,...(strokeWidth?{local,m,strokeWidth}:{})});return true;
 }
 for(const record of entries){
  const {r,original}=record,t=type(r);
  if((!viewAll&&(original||!extra.has(t)))||
    ['SEQEND','VERTEX'].includes(t)||
    r.some(([k,v])=>(k===67&&Number(v)!==0)||(k===410&&v.trim().toUpperCase()!=='MODEL')))continue;
  if(limited){missing[t]=(missing[t]??0)+1;continue;}
  const parts=[],complete=visit(r,I,null,[],parts,false,!viewAll&&curveTypes.has(t));
  if(parts.length){shown[t]=(shown[t]??0)+1;if((curveTypes.has(t)||polys.has(t))&&!record.original)projected[t]=(projected[t]??0)+1;previews.push({type:t,handle:get(r,5)?.trim().toUpperCase(),complete,parts});}
  if(!complete)missing[t]=(missing[t]??0)+1;
 }
 return {previews,shown,missing,projected};
}

if(typeof module!=='undefined')module.exports={importedBlockPreview,importedTopCurve,importedPolylinePreview,legacyPolylineSequences};

"use strict";
const drawingMiB=1024*1024;
const drawingFileLimits={dxf:64*drawingMiB,dwg:32*drawingMiB};
const drawingInterchangeMax=64*drawingMiB,importedEntityMax=30000;
const importedRecordMax=90000,importedGroupMax=1500000;
function checkDrawingInputSize(bytes,format){
 const limit=drawingFileLimits[format];
 if(bytes>limit)throw Error(format.toUpperCase()+' 파일 '+(bytes/drawingMiB).toFixed(1)+' MiB가 열기 한도 '+(limit/drawingMiB)+' MiB를 초과합니다. 도면의 필요한 부분을 별도 파일로 저장한 뒤 다시 열어 주세요.');
}
function parsedDrawingGroups(raw){
 const body=raw.replace(/^\uFEFF/,'').replaceAll('\r','');
 let end=body.length;while(end&&body[end-1]==='\n')end--;
 const groups=[];
 for(let start=0;start<end;){
  const separator=body.indexOf('\n',start);
  if(separator<0||separator>=end)throw Error('불완전한 DXF 그룹');
  const code=body.slice(start,separator);
  if(!/^\d{1,4}$/.test(code.trim()))throw Error('잘못된 DXF 그룹');
  if(groups.length===importedGroupMax)throw Error('DXF 데이터 그룹 1,500,000개 한도를 초과했습니다. 도면을 나눠서 열어 주세요.');
  const next=body.indexOf('\n',separator+1);
  const stop=next<0?end:Math.min(end,next);
  groups.push([Number(code),body.slice(separator+1,stop),code]);
  start=stop+1;
 }
 return groups;
}
const EDITABLE=new Set(['LINE','ARC','CIRCLE','LWPOLYLINE','POINT','ELLIPSE','XLINE','RAY','SOLID','HATCH']);
const plainTextCodes=new Set([0,1,3,5,6,7,8,10,20,30,40,48,50,62,71,72,100,330,370,420]);
const singleTextCodes=new Set([...plainTextCodes,11,21,31,41,51,73,210,220,230]);
const decodeParagraphs=s=>s.replace(/\\(?:P|[\\{}]|U\+[\da-f]{4})/gi,escape=>escape==='\\P'?'\n':escape.length===7?decEsc(escape):escape.slice(1));
const ANNOTATION=new Set(['TEXT','MTEXT','DIMENSION','ARC_DIMENSION']);
const decEsc=s=>String(s??'').replace(/\\U\+([0-9A-Fa-f]{4})/g,(_,n)=>String.fromCharCode(parseInt(n,16)));
const displayCadSymbols=s=>s.replace(/%%([dpc%])/gi,(_,key)=>({d:'°',p:'±',c:'⌀','%':'%'}[key.toLowerCase()]));
// A readable fallback, never a rewrite of imported MTEXT control codes.
function visiblePreservedMtext(text){
 return text.replace(/\\(?:[Uu]\+[\da-fA-F]{4}|[pAaCcFfHhQqTtWw][^;\\]{0,200};|S[^;\\]{0,200};|[P~LlOoKk\\{}])|[{}]|\u0000/g,value=>{
  if(value==='\\P')return '\n';
  if(value==='\\~')return '\u00a0';
  if(/^\\u\+/i.test(value))return decEsc(value);
  if(value.length===2&&'\\{}'.includes(value[1]))return value[1];
  if(/^\\S/i.test(value))return value.slice(2,-1).replace(/[\^#]/g,'/');
  return '';
 }).replace(/%%([dpc%])/gi,(_,key)=>({d:'°',p:'±',c:'⌀','%':'%'}[key.toLowerCase()]));
}
// Preserve the primary engine. Only its explicit entity-preservation guard may
// trigger the local, independently checked alternate reader (<= 8 MiB).
const alternateDwgMax=8*1024*1024;
const alternateDwgGuard='Parse error: 원본 DWG와 변환본 사이에 객체 종류 또는 수 차이가 있습니다.';
async function readDwg(input,{allowUnitPreview=false,allowInchEdit=false,signal}={}){
 const signature=new TextDecoder().decode(input.slice(0,6));
 if(!/^AC(?:1015|1018|1021|1024|1027|1032)$/.test(signature)||input.byteLength<64)throw Error('올바른 DWG 파일이 필요합니다. 지원 버전은 2000~2018 DWG입니다.');
 checkDrawingInputSize(input.byteLength,'dwg');
 const retry=input.byteLength<=alternateDwgMax?input.slice(0):null;
 let drawing;
 try{({drawing}=await convertDwg(input,false,{signal}));}
 catch(error){
  if(signal?.aborted||!retry||error.message!==alternateDwgGuard)throw error;
  try{({drawing}=await runDwgWorker(retry,false,new URL('./acadsharp/fallback-worker.js?v=fd1eeee4b1bc',document.baseURI),{signal,module:true}));}
  catch(e){if(signal?.aborted)throw e;throw error;}
 }
 return readEnvelope(drawing,{selectPreservedText:true,allowUnitPreview,allowInchEdit});
}
function convertDwg(input,write,{signal}={}){
 if(!write)checkDrawingInputSize(input.byteLength,'dwg');
 else if(input.byteLength>drawingInterchangeMax)throw Error('DWG 저장을 위한 중간 DXF가 64 MiB를 초과합니다. 도면을 나눠서 저장해 주세요.');
 return runDwgWorker(input,write,new URL('./dwg-worker.080893c3408c.js',document.baseURI),{signal});
}
function runDwgWorker(input,write,script,{signal,module=false}={}){
 return new Promise((resolve,reject)=>{
  let worker,timer,settled=false;
  function finish(){
   if(settled)return false;
   settled=true;
   if(timer)clearTimeout(timer);
   signal?.removeEventListener('abort',cancel);
   worker?.terminate();
   return true;
  }
  function cancel(){if(finish())reject(new DOMException('도면 열기가 취소되었습니다.','AbortError'));}
  if(signal?.aborted){cancel();return;}
  try{
   worker=module?new Worker(script,{type:'module'}):new Worker(script);
   signal?.addEventListener('abort',cancel,{once:true});
   timer=setTimeout(()=>{if(finish())reject(Error('DWG 변환이 120초 안에 끝나지 않았습니다.'));},120000);
   worker.onmessage=({data})=>{
    if(!finish())return;
    if(data?.error){reject(Error(data.error));return;}
    if(!(data?.drawing instanceof ArrayBuffer)){reject(Error('DWG 변환 결과가 올바르지 않습니다.'));return;}
    resolve(data);
   };
   worker.onerror=()=>{if(finish())reject(Error('브라우저에서 DWG 변환 엔진을 실행할 수 없습니다.'));};
   worker.postMessage({input,write},[input]);
  }catch(error){if(finish())reject(error);}
 });
}
// Compare explicit units against model-space linear dimension geometry.
function inchDimensionEvidence(entries,isModel){
 const mm=new Set(),inch=new Set();let metricScaled=false,conflict=false;
 const near=(a,b,tol)=>Math.abs(a-b)<=Math.min(tol,Math.abs(b)*.02)+1e-8;
 for(const {r} of entries){
  if(r[0][1].trim()!=='DIMENSION'||!isModel(r))continue;
  const get=k=>r.find(([c])=>c===k)?.[1].trim();
  const kind=Number(get(70))&7;
  if(get(70)==null||![0,1].includes(kind))continue;
  const a=[Number(get(13)),Number(get(23)),Number(get(33)??0)],b=[Number(get(14)),Number(get(24)),Number(get(34)??0)];
  const angle=Number(get(50)??0)*Math.PI/180;
  if(![...a,...b,angle].every(Number.isFinite)||Math.abs(a[2]-b[2])>1e-8||
    Number(get(210)??0)!==0||Number(get(220)??0)!==0||Number(get(230)??1)!==1)continue;
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const length=kind===0?Math.abs(dx*Math.cos(angle)+dy*Math.sin(angle)):Math.hypot(dx,dy);
  const token=/^([0-9]{1,9}(?:[.,][0-9]{1,8})?)\s*(mm|㎜|밀리미터|in|inch|inches|"|″)$/iu.exec(get(1)??'');
  if(!token||length<=1e-8)continue;
  const label=Number(token[1].replace(',','.'));
  if(!Number.isFinite(label)||label<=0)continue;
  const tol=.5*10**(-(token[1].split(/[.,]/)[1]?.length??0));
  const key=JSON.stringify([a,b].sort());
  if(/^(?:mm|㎜|밀리미터)$/iu.test(token[2])){
   if(near(length,label,tol))mm.add(key);
   else if(near(length*25.4,label,tol))metricScaled=true;
   else conflict=true;
  }else if(near(length,label,tol))inch.add(key);
  else conflict=true;
 }
 if(!conflict&&!mm.size&&(inch.size||metricScaled))return 'inch';
 if(!conflict&&!inch.size&&!metricScaled&&mm.size>=2)return 'mm';
 return 'unknown';
}
// Preserve the private anonymous drawing for an existing linear dimension.
function dimRefCandidates(head,entries,visible,isModel){
 const out=new Map(),blocks=new Map(),refs=new Map(),textTypes=new Set(['TEXT','MTEXT','ATTRIB','ATTDEF']);
 const type=r=>r[0][1].trim();
 const uniq=(r,k)=>{const rows=r.filter(([c])=>c===k);return rows.length===1?rows[0]:null;};
 const get=(r,k)=>uniq(r,k)?.[1]?.trim()??'';
 const addRef=r=>{
  if(!['INSERT','DIMENSION','ARC_DIMENSION'].includes(type(r)))return;
  for(const [k,v] of r)if(k===2){const name=v.trim().toUpperCase();refs.set(name,(refs.get(name)??0)+1);}
 };
 let inside=false,b=null;
 for(let i=0;i<head.length;){
  let j=i+1;while(j<head.length&&head[j][0]!==0)j++;
  const r=head.slice(i,j);i=j;
  const t=type(r);
  if(t==='SECTION')inside=get(r,2)==='BLOCKS';
  if(t==='ENDSEC'){inside=false;b=null;}
  if(!inside)continue;
  if(t==='BLOCK'){
   const key=get(r,2).toUpperCase();
   if(blocks.has(key)){blocks.set(key,null);b=null;continue;}
   const f=get(r,70);b=/^[01]$/.test(f)?{labels:[],closed:false}:null;
   blocks.set(key,b);
  }else if(t==='ENDBLK'){if(b)b.closed=true;b=null;}
  else if(b&&textTypes.has(t)&&b.labels.length<2)b.labels.push(r);
  addRef(r);
 }
 for(const {r} of entries)addRef(r);
 for(const {r,original} of entries){
  if(original||type(r)!=='DIMENSION'||!isModel(r))continue;
  const flag=get(r,70),handle=get(r,5).toUpperCase(),name=get(r,2).toUpperCase();
  const value=uniq(r,1),style=get(r,3),b=blocks.get(name);
  if(!/^[0-9A-F]+$/.test(handle)||!flag||!/^\d+$/.test(flag)||!['0','1'].includes(String(Number(flag)&7))||
   !(Number(flag)&32)||!/^\*D\d+$/.test(name)||refs.get(name)!==1||!b?.closed||b.labels.length!==1||!value||!style||
   !['<>','<> REF'].includes(value[1]))continue;
  const cache=b.labels[0],label=uniq(cache,1),mt=type(cache)==='MTEXT';
  if(!['TEXT','MTEXT'].includes(type(cache))||!label||mt&&cache.some(([k])=>k===3))continue;
  const parsed=/^(\\A[0-2];)?([+-]?\d+(?:[.,]\d+)?)( REF)?$/.exec(label[1]);
  if(!parsed||Boolean(parsed[3])!==(value[1]==='<> REF'))continue;
  out.set(handle,{handle,text:parsed[2],prefix:parsed[1]??'',hasNote:Boolean(parsed[3]),style:visible(style),value,label});
 }
 return out;
}
function readEnvelope(input,{selectPreservedText=false,allowUnitPreview=false,allowInchEdit=false}={}){
 const bytes=typeof input==='string'?new TextEncoder().encode(input):new Uint8Array(input);
 if(bytes.length>drawingInterchangeMax)throw Error('DXF 데이터가 처리 한도인 64 MiB를 초과합니다. 도면을 나눠서 열어 주세요.');
 const latin=input=>Array.from({length:Math.ceil(input.length/8192)},(_,i)=>String.fromCharCode(...input.subarray(i*8192,(i+1)*8192))).join('');
 const header=latin(bytes.subarray(0,256*1024));
 if(/^(?:AC\d{4}|AC1\.\d|MC0\.0)/.test(header))throw Error('DWG 파일입니다. 확장자가 .dwg인 원본을 선택하세요.');
 if(header.startsWith('AutoCAD Binary DXF'))throw Error('바이너리 DXF는 지원하지 않습니다.');
 let tryUTF;try{tryUTF=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)}catch{}
 const metadata=header.includes('$ACADVER')&&header.includes('$DWGCODEPAGE')?header:tryUTF??latin(bytes);
 const codepage=metadata.match(/\$DWGCODEPAGE\r?\n\s*3\r?\n([^\r\n]+)/)?.[1]?.trim();
 const asciiVer=metadata.match(/\$ACADVER\r?\n\s*1\r?\n\s*(AC\d+)/)?.[1];
 const modern=Number(asciiVer?.slice(2))>=1021,bom=bytes[0]===239&&bytes[1]===187&&bytes[2]===191;
 const legacy=!modern&&!bom&&Boolean(codepage&&codepage!=='UTF-8');
 if(!legacy&&tryUTF==null)throw Error('DXF 문자 인코딩을 확인할 수 없습니다.');
 const raw=legacy?latin(bytes):tryUTF;
 const decode=s=>legacy?new TextDecoder(/^(?:ANSI_949|KOREAN)$/i.test(codepage)?'euc-kr':'windows-1252').decode(Uint8Array.from(s,c=>c.charCodeAt(0))):s;
 const visible=s=>decEsc(decode(s));
 const p=parsedDrawingGroups(raw);
 const flag=(k)=>p.findIndex(([a,b])=>a===9&&b.trim()===k), headerAt=p.findIndex(([a,b],i)=>a===0&&b.trim()==='SECTION'&&p[i+1]?.[0]===2&&p[i+1]?.[1].trim()==='HEADER');
 const headerEnd=p.findIndex(([a,b],i)=>i>headerAt&&a===0&&b.trim()==='ENDSEC');
 const u=headerAt<0||headerEnd<0?-1:p.findIndex(([a,b],i)=>i>headerAt&&i<headerEnd&&a===9&&b.trim()==='$INSUNITS');
 const unit=u<0?0:p[u+1]?.[0]===70?Number(p[u+1][1]):NaN;
 const editableInch=allowInchEdit&&unit===1;
 const viewUnit=allowUnitPreview&&!editableInch?({1:'인치',2:'피트',5:'센티미터',6:'미터'})[unit]??null:null;
 if(![0,4].includes(unit)&&!viewUnit&&!editableInch)throw Error('mm DXF만 지원합니다. INSUNITS='+unit);
 const scaleAt=flag('$LTSCALE'),rawScale=scaleAt<0?1:Number(p[scaleAt+1]?.[1]);
 const lineTypeScale=Number.isFinite(rawScale)&&rawScale>0?rawScale:1;
 const ix=p.findIndex(([k,v],i)=>k===0&&v.trim()==='SECTION'&&p[i+1]?.[0]===2&&p[i+1]?.[1]?.trim()==='ENTITIES');
 if(ix<0)throw Error('ENTITIES 섹션이 없습니다.');
 const entries=[],data=[],overlay=[],opaque=new Set(),warn=new Set();
 const addEditable=e=>{
  if(data.length===importedEntityMax)throw Error('편집 가능한 객체 30,000개 한도를 초과했습니다. 도면을 나눠서 열어 주세요.');
  data.push(e);
 };
 let i=ix+2,id=1,firstOwner,attributeParent=null;
 const model=r=>!r.some(([k,v])=>k===67&&Number(v)!==0||k===410&&v.trim().toUpperCase()!=='MODEL');
 const field=(r,k)=>r.find(a=>a[0]===k)?.[1]; const value=(r,k,def=0)=>Number(field(r,k)??def);
 const usePoint=(r,a)=>[value(r,a,NaN),value(r,a+10,NaN),value(r,a+20,0)];
 const onXY=r=>value(r,210)===0&&value(r,220)===0&&value(r,230,1)===1;
 while(i<p.length&&!(p[i][0]===0&&p[i][1].trim()==='ENDSEC')){
  if(p[i][0]!==0)throw Error('잘못된 DXF 객체');
  const start=i++,type=p[start][1].trim();while(i<p.length&&p[i][0]!==0)i++;
  if(entries.length===importedRecordMax)throw Error('모델 및 배치 객체 레코드 90,000개 한도를 초과했습니다. 도면을 나눠서 열어 주세요.');
  const r=p.slice(start,i),entry={r};entries.push(entry);
  if(type==='INSERT'){
   attributeParent=null;
   const handle=field(r,5)?.trim().toUpperCase(),owner=field(r,330)?.trim().toUpperCase();
   if(handle&&owner&&value(r,66)===1&&model(r)){
    let from=i;
    while(p[from]?.[0]===0&&p[from][1].trim()==='ATTRIB'){
     from++;while(from<p.length&&p[from][0]!==0)from++;
    }
    if(from>i&&p[from]?.[1].trim()==='SEQEND'){
     let j=from+1;while(j<p.length&&p[j][0]!==0)j++;
     if(field(p.slice(from,j),330)?.trim().toUpperCase()===handle)attributeParent={handle,owner};
    }
   }
  }else if(type!=='ATTRIB')attributeParent=null;
  if(!model(r)){warn.add('배치 공간 '+type);continue;}
  if(type==='MULTILEADER'){
   const a=r.findIndex(([c,v])=>c===300&&v.trim()==='CONTEXT_DATA{');
   const b=a<0?-1:r.findIndex(([c,v],k)=>k>a&&c===301&&v.trim()==='}');
   const ctx=a>=0&&b>a?r.slice(a+1,b):[];
   const leader=ctx.findIndex(([c,v])=>c===302&&v.trim()==='LEADER{');
   const text=leader<0?[]:ctx.slice(0,leader).filter(([c])=>c===304);
   const lines=ctx.map(([c,v],k)=>c===304&&v.trim()==='LEADER_LINE{'?k:-1).filter(k=>k>=0);
   if(text.length===1&&lines.length===1){
    const pos=ctx.slice(lines[0]+1,lines[0]+4);
    if(pos.length===3&&pos.every(([c,v],k)=>c===10+10*k&&v.trim()&&Number.isFinite(Number(v)))){
     const at=pos.map(([,v])=>Number(v)), str=visible(text[0][1]);
     if(Math.abs(at[2])<1e-8&&str.trim()&&str.length<=4000)entry.afLeaderNote={at,str,layer:visible(field(r,8)??'0')};
    }
   }
  }
  if(type!=='VERTEX'&&type!=='SEQEND'&&!firstOwner){
   const marker=r.findIndex(([k])=>k===100),lead=marker<0?r:r.slice(0,marker);
   let depth=0;for(const [k,v] of lead){if(k===102){if(v.trim().startsWith('{'))depth++;else if(v.trim()==='}')depth=Math.max(0,depth-1)}
    if(k===330&&depth===0){firstOwner=v.trim();break}}
  }
  const poly=type==='LWPOLYLINE'?readPolyline(r):null;
  const fullEllipse=type==='ELLIPSE'&&Math.abs(value(r,42,tau)-value(r,41)-tau)<1e-8;
  const hatch=type==='HATCH'?hatchLoops(r):null;
  const dim=['DIMENSION','ARC_DIMENSION'].includes(type)?readDimensionRecord(r,visible):null;
  const textValue=()=>decode(r.filter(([k])=>k===1||k===3).map(v=>v[1]).join(''));
  if(type==='ATTRIB'&&attributeParent&&selectPreservedText&&onXY(r)&&!(value(r,70)&3)&&
    [attributeParent.handle,attributeParent.owner].includes(field(r,330)?.trim().toUpperCase())&&
    r.filter(([c])=>c===1).length===1&&
    !r.some(([c,v])=>c===100&&/AcDbMText|AcDbXrecord/i.test(v))){
   const tag=visible(field(r,2)??'').trim(),rawText=textValue(),text=decEsc(rawText),hJust=value(r,72),vJust=value(r,74);
   const a=usePoint(r,(hJust||vJust)&&field(r,11)!=null?11:10),h=value(r,40,NaN);
   if(tag&&text.trim()&&text.length<=249&&/^[^%\\\r\n]+$/.test(rawText)&&Math.abs(a[2])<1e-8&&[0,1,2].includes(hJust)&&[0,1,2,3].includes(vJust)){
    const e={id,nativeTextSource:id++,type:'TEXT',sourceTextType:'ATTRIB',blockAttributeTag:tag,preservedText:true,textContentOnly:true,
      a,h,text,hJust,vJust,angle:value(r,50)*Math.PI/180,layer:visible(field(r,8)?.trim()||'0'),
      ...(field(r,7)?{textStyle:visible(field(r,7))}:{}),...styleFromPairs(r,visible)};
    let valid=true;try{validate(e)}catch{valid=false;}
    if(valid){addEditable(e);entry.original=e;opaque.add('INSERT');continue;}
   }
  }
  const text=type==='MTEXT'&&value(r,71)===1&&value(r,72,1)===1&&r.every(([k])=>plainTextCodes.has(k))?textValue():null;
  let plain=text&&/^(?:\\(?:[P\\{}]|U\+[\da-f]{4})|[^\\{}])+$/i.test(text)?
   {a:usePoint(r,10),h:value(r,40,NaN),angle:value(r,50)*Math.PI/180,text:decodeParagraphs(text),mtext:true,...(field(r,7)?{textStyle:visible(field(r,7))}:{})}:null;
  if(type==='TEXT'&&r.every(([k])=>singleTextCodes.has(k))&&value(r,41,1)===1&&value(r,51)===0&&value(r,71)===0){
   const hJust=value(r,72),vJust=value(r,73),src=textValue();
   if([0,1,2].includes(hJust)&&[0,1,2,3].includes(vJust)&&src)
    plain={a:usePoint(r,hJust||vJust?11:10),h:value(r,40,NaN),angle:value(r,50)*Math.PI/180,text:decEsc(src),sourceTextType:'TEXT',hJust,vJust,...(field(r,7)?{textStyle:visible(field(r,7))}:{})};
  }
  if((EDITABLE.has(type)||dim||plain)&&(type!=='HATCH'||hatch)&&(type!=='ELLIPSE'||fullEllipse)&&onXY(r)&&value(r,39)===0&&(type!=='LWPOLYLINE'||poly)){
   const e={id:id++,type:plain?'TEXT':type,layer:visible(field(r,8)?.trim()||'0'),...(plain??dim??poly??(hatch?{loops:hatch.loops}:type==='SOLID'?{vertices:solidCorners(r)}:{a:usePoint(r,10)})),...styleFromPairs(r,visible)};
   if(type==='LINE')e.b=usePoint(r,11);
   else if(fullEllipse){const d=usePoint(r,11);e.b=e.a.map((v,i)=>v+d[i]);e.ratio=value(r,40,NaN);}
   else if(constructionLine(e)){const d=usePoint(r,11);e.b=e.a.map((v,i)=>v+d[i]);}
   else if(!plain&&!dim&&!poly&&!fillShape(e)&&type!=='POINT'){e.r=value(r,40,NaN);if(type==='ARC'){e.start=ang(value(r,50,NaN)*Math.PI/180);e.end=ang(value(r,51,NaN)*Math.PI/180);}}
   let valid=true;try{validate(e)}catch{valid=false;warn.add(type);opaque.add(type)}
   if(valid){addEditable(e);entry.original=e;if(type==='CIRCLE')opaque.add('CIRCLE');}
  }else{
   warn.add(type);if(!ANNOTATION.has(type))opaque.add(type);
   if(['TEXT','MTEXT'].includes(type)&&onXY(r)){
    const anchor=type==='TEXT'&&(value(r,72)||value(r,73))&&field(r,11)!=null?11:10;
    const a=usePoint(r,anchor),h=value(r,40,2.5),str=type==='MTEXT'?visiblePreservedMtext(textValue()):decEsc(textValue());
    const direction=usePoint(r,11);
    // In a simple MTEXT record, a complete planar direction vector after a rotation overrides it.
    // Do not interpret group 50 as column data here; column records keep the legacy handling.
    const lastRotation=r.findLastIndex(([k])=>k===50), vx=r.findIndex(([k])=>k===11),
      vy=r.findIndex(([k])=>k===21), vz=r.findIndex(([k])=>k===31);
    const laterVector=type==='MTEXT'&&lastRotation>=0&&vx>lastRotation&&vy>lastRotation&&vz>lastRotation&&
      r.filter(([k])=>[11,21,31,50].includes(k)).length===4&&!r.some(([k])=>[75,76,78,79].includes(k))&&
      direction.every(Number.isFinite)&&direction[2]===0&&Math.hypot(direction[0],direction[1])>1e-12;
    const angle=lastRotation>=0&&!laterVector?value(r,50)*Math.PI/180:
      type==='MTEXT'&&direction.slice(0,2).every(Number.isFinite)?Math.atan2(direction[1],direction[0]):0;
    if(a.every(Number.isFinite)&&Number.isFinite(h)&&h>0){
     if(selectPreservedText&&Math.abs(a[2])<1e-8&&str.length>0&&str.length<=4000){
      const rawText=textValue(),literal=type==='TEXT'?/^[^%\\\r\n]*$/.test(rawText):
       /^(?:\\(?:P|[\\{}]|U\+[\da-f]{4})|[^\\{}%])+$/i.test(rawText);
      const e={id,nativeTextSource:id++,type:'TEXT',sourceTextType:type,preservedText:true,...(literal?{textContentOnly:true}:{rawText:decEsc(rawText)}),
       layer:visible(field(r,8)?.trim()||'0'),a,h,text:str,...(field(r,7)?{textStyle:visible(field(r,7))}:{}),
       ...(type==='TEXT'?{hJust:value(r,72),vJust:value(r,73)}:{}),
       angle:Number.isFinite(angle)?angle:0,mtext:type==='MTEXT',
       ...(type==='MTEXT'&&value(r,71)>=1&&value(r,71)<=9?{mtextAttachment:value(r,71)}:{}),...styleFromPairs(r,visible)};
      addEditable(e);entry.original=e;
     }else overlay.push({type:'text',a,h,str,sourceTextType:type,textStyle:visible(field(r,7)??'Standard'),angle:Number.isFinite(angle)?angle:0});
    }
   }
  }
 }
 if(i===p.length)throw Error('ENTITIES 섹션이 닫히지 않았습니다.');
 if(p.some(([k,v])=>k===0&&v.trim()==='DIMASSOC'))opaque.add('연관 치수');
 // Some CAD drawing types can be preserved but are not safe to infer as LINE/ARC boundaries.
 const layoutName=p.findIndex(([k,v],j)=>k===0&&v.trim()==='BLOCK_RECORD'&&p.slice(j+1,j+18).some(([a,b])=>a===2&&b.trim().toUpperCase()==='*MODEL_SPACE'));
 let modelRecord=null;if(layoutName>=0){const rec=[];for(let j=layoutName+1;j<p.length&&p[j][0]!==0;j++)rec.push(p[j]);modelRecord=field(rec,5)?.trim()}
 const owner=modelRecord||firstOwner,version=Number(asciiVer?.slice(2))||0;
 const layers=Object.create(null),layerNames=Object.create(null),ltPatterns=Object.create(null);
 for(let j=0;j<ix;j++)if(p[j][0]===0&&['LAYER','LTYPE'].includes(p[j][1].trim())){
  const r=[];for(let k=j+1;k<ix&&p[k][0]!==0;k++)r.push(p[k]);
  const rawName=field(r,2)?.trim(),name=visible(rawName),n=name.toUpperCase();if(!n)continue;
  if(p[j][1].trim()==='LAYER'){layers[n]={...styleFromPairs(r,visible),layerFlags:Number(field(r,70)??0),layerOn:Number(field(r,62)??7)>=0,layerPlot:Number(field(r,290)??1)!==0};layerNames[n]={name,raw:rawName};}
  else ltPatterns[n]=r.filter(x=>x[0]===49).map(x=>Number(x[1])).filter(Number.isFinite);
 }
 const lispSymbolTables=readLispSymbolTables(p,ix,visible),blockNames=[];
 for(let j=0;j<ix;j++){
  if(p[j][0]!==0||p[j][1].trim()!=='BLOCK_RECORD')continue;
  for(let k=j+1;k<ix&&p[k][0]!==0;k++)if(p[k][0]===2){blockNames.push(visible(p[k][1].trim()));break;}
 }
 for(const {r,original} of entries){
  if(!original)continue;
  for(const [[,app],...values] of dxfXdataGroups(r)){
   if(values.every(([code,value])=>code===1000||code===1040&&String(value).trim()&&Number.isFinite(Number(value)))){
    if(values.length)(original.xdata??=[]).push([app.trim(),values.map(([code,value])=>code===1040?Number(value):visible(value))]);
   }else (original.unhandledXdata??=[]).push(app.trim().toUpperCase());
  }
 }
 const dimAt=flag('$DIMSTYLE'),dimStyle=dimAt>=0&&p[dimAt+1]?.[0]===2?visible(p[dimAt+1][1].trim()):null;
 const txtAt=flag('$TEXTSTYLE'),textStyle=txtAt>=0&&p[txtAt+1]?.[0]===7?visible(p[txtAt+1][1].trim()):null;
 const originalIDs=new Set(data.map(x=>x.id)),protectedIDs=new Set(),
 refs=new Map();
 for(const [k,v] of p)if(k>=330&&k<=369||k>=390&&k<=399||[480,481,1005].includes(k)){let h=v.trim().toUpperCase();refs.set(h,(refs.get(h)??0)+1);}
 for(const entry of entries)if(entry.original){
  const h=field(entry.r,5)?.trim().toUpperCase();
  const direct=entry.r.some(([k,v])=>k===102&&v.trim().startsWith('{')&&v.trim()!=='{DRAFTOPS_DIM');
  if(!h||refs.has(h)||direct)protectedIDs.add(entry.original.id);
 }
 for(const type of ['TEXT','MTEXT'])if(entries.some(entry=>entry.original?.sourceTextType===type)&&
   entries.filter(entry=>entry.r[0][1].trim()===type&&model(entry.r)).every(entry=>entry.original))warn.delete(type);
 const blockPreview=importedBlockPreview(p,entries,visible,Boolean(viewUnit));
 const head=p.slice(0,ix+2),dimRefs=viewUnit?new Map():dimRefCandidates(head,entries,visible,model);
 // A reference label must also be fully rendered by the existing BLK reader.
 const rendered=new Set(blockPreview.previews.filter(g=>g.type==='DIMENSION'&&g.complete&&g.parts.filter(p=>p.kind==='text').length===1).map(g=>g.handle));
 for(const key of dimRefs.keys())if(!rendered.has(key))dimRefs.delete(key);
 return {data:viewUnit?[]:data,overlay:viewUnit?[]:overlay,viewUnit,declaredUnit:unit,inchEvidence:editableInch?inchDimensionEvidence(entries,model):null,insUnitsIndex:u+1,blockPreview,lineTypeScale,layers,layerNames,ltPatterns,lispSymbolTables,blockNames,dimStyle,textStyle,originalIDs,protectedIDs,opaque:[...opaque],warn:[...warn],p,entries,head,dimRefs,tail:p.slice(i),owner,version,legacy,bom};
}
function dxfXdataGroups(record){
 const groups=[];
 for(const row of record){
  if(row[0]===1001)groups.push([row]);
  else if(row[0]>=1000&&groups.length)groups.at(-1).push(row);
 }
 return groups;
}
function nativeTextChange(before,after){
 if(!before?.preservedText||!after?.preservedText)return false;
 if(before.blockAttributeTag){
  const text=after.text,legacy=typeof text==='string'?text.replace(/[^\x20-\x7e]/g,'1234567'):'';
  if(typeof text!=='string'||!text.trim()||legacy.length>249||/[\x00-\x1f\\%{}]/.test(text)||JSON.stringify(before.a)!==JSON.stringify(after.a))return false;
 }
 const fields=({id,a,text,rawText,...rest})=>rest;
 return JSON.stringify(fields(before))===JSON.stringify(fields(after));
}
function nativeTextRecord(entry,e,legacyText,handle=null){
 const old=entry.original;
 if(old.blockAttributeTag){
  if(handle||!nativeTextChange(old,e))throw Error('블록 속성은 내용만 변경할 수 있습니다.');
  const value=legacyText?e.text.replace(/[^\x20-\x7e]/g,c=>'\\U+'+c.charCodeAt(0).toString(16).padStart(4,'0')):e.text;
  return entry.r.map(row=>row[0]===1?[1,value,row[2]]:row);
 }
 const shift=vv(old.a,e.a),coordinates=new Map([[10,shift[0]],[20,shift[1]]]);
 if(old.sourceTextType==='TEXT'){coordinates.set(11,shift[0]);coordinates.set(21,shift[1]);}
 let record=entry.r.map(row=>{
  const [code,value,raw]=row;
  if(handle&&code===5)return [5,handle,raw];
  const delta=coordinates.get(code);
  return delta?[code,Number(value)+delta,raw]:row;
 });
 if(old.text===e.text&&old.rawText===e.rawText)return record;
 let content;
 if(e.rawText==null)content=dxfEntityPairs(e,'','','',legacyText).filter(([code])=>code===1||code===3);
 else{
  const text=legacyText?e.rawText.replace(/[^\x20-\x7e]/g,c=>'\\U+'+c.charCodeAt(0).toString(16).padStart(4,'0')):e.rawText;
  const utf8=new TextEncoder();
  content=[];let chunk='',bytes=0;
  for(const char of text){
   const n=utf8.encode(char).length;
   if(bytes+n>249){content.push([3,chunk]);chunk='';bytes=0;}
   chunk+=char;bytes+=n;
  }
  if(old.sourceTextType==='TEXT'&&content.length)throw Error('원본 한 줄 문자는 249바이트 이하로 입력하세요.');
  content.push([1,chunk]);
 }
 const at=record.findIndex(([code])=>code===1||code===3);
 record=record.filter(([code])=>code!==1&&code!==3);record.splice(at,0,...content);return record;
}
function patchDxfXdata(record,original,e,legacyText){
 const key=s=>s.trim().toUpperCase();
 const before=new Map((original.original.xdata??[]).map(g=>[key(g[0]),g[1]]));
 const after=new Map((e.xdata??[]).map(g=>[key(g[0]),g[1]]));
 const changed=new Set([...before.keys(),...after.keys()].filter(k=>JSON.stringify(before.get(k))!==JSON.stringify(after.get(k))));
 if(!changed.size&&record===original.r)return record;
 const oldGroups=dxfXdataGroups(original.r),oldRows=new Set(oldGroups.flat());
 return [...record.filter(row=>!oldRows.has(row)&&row[0]<1000),...original.r.filter(row=>row[0]>=1000&&!oldRows.has(row)),
  ...oldGroups.filter(([[,app]])=>!changed.has(key(app))).flat(),
  ...xdataPairs({xdata:e.xdata?.filter(([app])=>changed.has(key(app)))},legacyText)];
}
function addImportedAppIds(head,appids,next){
 if(!appids.length)return;
 const table=head.findIndex(([k,v],i)=>k===0&&v.trim()==='TABLE'&&head[i+1]?.[1]?.trim()==='APPID');
 if(table>=0){
  const end=head.findIndex(([k,v],i)=>i>table&&k===0&&v.trim()==='ENDTAB');
  if(end<0)throw Error('APPID 테이블이 닫히지 않았습니다.');
  const first=head.findIndex(([k,v],i)=>i>table&&i<end&&k===0&&v.trim()==='APPID');
  const header=head.slice(table+2,first<0?end:first);
  const owner=header.find(([k])=>k===5)?.[1]?.trim();
  if(!owner)throw Error('APPID 테이블 소유자가 없습니다.');
  const count=header.find(([k])=>k===70);
  if(count)head[head.indexOf(count)]=[70,head.slice(table+2,end).filter(([k,v])=>k===0&&v.trim()==='APPID').length+appids.length,count[2]];
  head.splice(end,0,...appids.flatMap(name=>appIdPairs(name,next(),owner)));
 }else{
  const start=head.findIndex(([k,v],i)=>k===0&&v.trim()==='SECTION'&&head[i+1]?.[1]?.trim()==='TABLES');
  const end=head.findIndex(([k,v],i)=>i>start&&k===0&&v.trim()==='ENDSEC');
  if(start<0||end<0)throw Error('DXF에 APPID 테이블을 추가할 수 없습니다.');
  const owner=next();
  head.splice(end,0,[0,'TABLE'],[2,'APPID'],[5,owner],[330,'0'],[100,'AcDbSymbolTable'],[70,appids.length],
   ...appids.flatMap(name=>appIdPairs(name,next(),owner)),[0,'ENDTAB']);
 }
}
// Keep imported symbol records separate from geometry and do not rewrite them.
function readLispSymbolTables(p,end,visible){
 const out={};
 const fields={DIMSTYLE:new Set([2,3,4,5,6,7,70,105,340,341,342,343,344,345,346,347]),
  STYLE:new Set([2,3,4,5,40,41,42,50,70,71]),APPID:new Set([2,5,70]),LTYPE:new Set([2,3,5,40,49,70,72,73])};
 let section='',table='';
 for(let i=0;i<end;i++){
  const [k,raw]=p[i];if(k!==0)continue;
  const type=raw.trim(),next=p[i+1]?.[0]===2?p[i+1][1].trim():'';
  if(type==='SECTION'){section=next;table='';continue;}
  if(type==='ENDSEC'){section='';table='';continue;}
  if(section!=='TABLES')continue;
  if(type==='TABLE'){table=Object.hasOwn(fields,next)?next:'';continue;}
  if(type==='ENDTAB'){table='';continue;}
  if(!table||type!==table)continue;
  const parts=[];
  for(let j=i+1;j<end&&p[j][0]!==0;j++){
   const [code,value]=p[j],dimNumber=type==='DIMSTYLE'&&((code>=40&&code<=49)||(code>=73&&code<=79)||(code>=140&&code<=149)||(code>=170&&code<=179)||(code>=270&&code<=299));
   if(!fields[type].has(code)&&!dimNumber)continue;
   const numeric=dimNumber||(code>=40&&code<=79);
   const v=numeric?Number(value):visible(value.trim());
   if(numeric&&(!value.trim()||!Number.isFinite(v)))continue;
   parts.push([code,type==='STYLE'&&code===50?v*Math.PI/180:v]);
  }
  if(!parts.find(([code])=>code===2)?.[1])continue;
  (out[table]??=[]).push([[0,type],...parts]);
 }
 return out;
}
function polyVisible(e){
 const ps=[], v=e.vs;
 for(let i=0;i<v.length-(e.closed?0:1);i++){
  const a=v[i],b=v[(i+1)%v.length],q=a[2],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  ps.push(point(a[0],a[1]));
  if(Math.abs(q)>1e-9&&len>1e-9){
   const d=len*(1-q*q)/(4*q),cx=(a[0]+b[0])/2-d*dy/len,cy=(a[1]+b[1])/2+d*dx/len,r=Math.hypot(a[0]-cx,a[1]-cy);
   const start=Math.atan2(a[1]-cy,a[0]-cx),da=4*Math.atan(q),n=Math.min(80,Math.max(2,Math.ceil(Math.abs(da)*15)));
   for(let h=1;h<n;h++)ps.push(point(cx+Math.cos(start+da*h/n)*r,cy+Math.sin(start+da*h/n)*r));
  }
 }
 const p=e.closed?v[0]:v.at(-1);ps.push(point(p[0],p[1]));return ps;
}
// Import editable fields without replacing any original record or reference.
function importedDrawingStyles(env){
 if(env.version<1015)return null;
 const rows=env.lispSymbolTables;
 if(!rows.STYLE?.length||!rows.DIMSTYLE?.length)return null;
 const f=(r,k)=>r.find(([code])=>code===k)?.[1];
 const baseline=blankDrawingStyles();
 const text=rows.STYLE.map(r=>({name:f(r,2),font:f(r,3)??'',big:f(r,4)??'',height:f(r,40)??0}));
 const textNames=new Map(rows.STYLE.map((r,i)=>[String(f(r,5)).toUpperCase(),text[i].name]));
 const dim=rows.DIMSTYLE.map(r=>({name:f(r,2),
  ...((Number(f(r,142))>0||[5,6,7,342,343,344].some(k=>{const v=String(f(r,k)??'').trim();return !!v&&!/^(?:0+|\.)$/.test(v);}))?{legacyArrow:true}:{}),
  settings:{
  ...Object.fromEntries(Object.entries(drawingDimFields).map(([key,[code,initial]])=>[key,dimFieldSupported(key,env.version)?f(r,code)??initial:initial])),
  DIMTXSTY:textNames.get(String(f(r,340)).toUpperCase())??findDrawingStyle(text,'Standard')?.name??text[0].name
 }}));
 if(new Set(text.map(r=>r.name.toUpperCase())).size!==text.length||new Set(dim.map(r=>r.name.toUpperCase())).size!==dim.length)return null;
 const active=findDrawingStyle(dim,env.dimStyle)??findDrawingStyle(dim,baseline.active)??dim[0];
 const activeText=(findDrawingStyle(text,env.textStyle)??findDrawingStyle(text,baseline.activeText)??text[0]).name;
 const settings={...active.settings};
 const textAt=env.head.findIndex(([k,v])=>k===9&&v.trim()==='$DIMTXSTY');
 if(textAt>=0&&env.head[textAt+1]?.[0]===7){
  const override=findDrawingStyle(text,decEsc(env.head[textAt+1][1].trim()));
  if(override)settings.DIMTXSTY=override.name;
 }
 for(const [key,[, ,min,max,integer]] of Object.entries(drawingDimFields)){
  if(!dimFieldSupported(key,env.version))continue;
  const at=env.head.findIndex(([k,v])=>k===9&&v.trim()==='$'+key),v=at<0?NaN:Number(env.head[at+1]?.[1]);
  if(Number.isFinite(v)&&v>=min&&v<=max&&(!integer||Number.isInteger(v)))settings[key]=v;
 }
 return {text,dim,active:active.name,activeText,settings};
}
function patchImportedDrawingStyles(head,env,state,next){
 const old=importedDrawingStyles(env);
 const fields=['text','dim','active','activeText','settings'];
 if(!old||!state||fields.every(key=>JSON.stringify(old[key])===JSON.stringify(state[key])))return false;
 const handles=new Map(),rawNames=new Map(),nameKey=s=>s.toUpperCase();
 const value=(r,k)=>r.find(([c])=>c===k)?.[1]?.trim();
 const named=(table,items,original,handleCode,subclass,changes)=>{
  const start=head.findIndex(([k,v],i)=>k===0&&v.trim()==='TABLE'&&head[i+1]?.[0]===2&&head[i+1][1].trim()===table);
  const end=head.findIndex(([k,v],i)=>i>start&&k===0&&v.trim()==='ENDTAB');
  if(start<0||end<0)throw Error('Missing imported '+table+' table');
  const key=v=>String(v??'').trim().toUpperCase();
  const byHandle=new Map();
  for(const [i,row] of env.lispSymbolTables[table].entries()){
   const id=key(value(row,handleCode)),base=original[i],item=findDrawingStyle(items,base.name);
   if(!item)throw Error('Style deletion is not supported on imported files');
   if(!id||byHandle.has(id))throw Error('Could not identify imported '+table+' records');
   byHandle.set(id,{base,item});
  }
  const positions=[];
  for(let i=start+2;i<end;i++)if(head[i][0]===0)positions.push(i);
  const first=positions[0]??end,records=[];
  let recordCount=0;
  for(const [i,at] of positions.entries()){
   if(head[at][1].trim()!==table)continue;
   recordCount++;
   const stop=positions[i+1]??end,r=head.slice(at,stop);
   const h=value(r,handleCode),pair=byHandle.get(key(h));
   // Shape-font STYLE entries have no name; there may also be other opaque records.
   // Do not bind either to an editable record by position or overwrite their data.
   if(!pair||!value(r,2))continue;
   if(pair.matched)throw Error('Duplicate imported '+table+' record handle');
   pair.matched=true;
   const {item,base}=pair;
   if(table==='STYLE'){handles.set(nameKey(item.name),h);rawNames.set('T:'+nameKey(item.name),value(r,2));}
   else rawNames.set('D:'+nameKey(item.name),value(r,2));
   const edits=changes(item,base);
   if(edits.length)records.push({at,stop,data:patchRecord(r,edits)});
  }
  if([...byHandle.values()].some(row=>!row.matched))throw Error('Could not match imported '+table+' records');
  const fresh=items.filter(r=>!findDrawingStyle(original,r.name));
  if(fresh.length){
   const owner=value(head.slice(start+2,first),5);
   if(!owner)throw Error('Missing imported '+table+' table handle');
   for(let i=start+2;i<first;i++)if(head[i][0]===70||table==='DIMSTYLE'&&head[i][0]===71)head[i]=[head[i][0],recordCount+fresh.length,head[i][2]];
   const added=[];
   for(const item of fresh){
    const h=next();
    if(table==='STYLE')handles.set(nameKey(item.name),h);
    rawNames.set((table==='STYLE'?'T:':'D:')+nameKey(item.name),item.name);
    added.push([0,table],[handleCode,h],[330,owner],[100,'AcDbSymbolTableRecord'],
     [100,subclass],[2,item.name],[70,0],...(table==='STYLE'?[[41,1],[50,0],[71,0],[42,2.5]]:[]),...changes(item,null));
   }
   head.splice(end,0,...added);
  }
  for(const {at,stop,data} of records.reverse())head.splice(at,stop-at,...data);
 };
 function patchRecord(r,changes){
  for(const [code,v] of changes){
   const i=r.findIndex(([c])=>c===code);
   if(i<0){
    const ext=r.findIndex(([c])=>c>=1000);
    // Native XData/extension payloads must stay untouched.
    r.splice(ext<0?r.length:ext,0,[code,v]);
   }else r[i]=[code,v,r[i][2]];
  }
  return r;
 }
 named('STYLE',state.text,old.text,5,'AcDbTextStyleTableRecord',(item,base)=>[[3,'font'],[4,'big'],[40,'height']].filter(([,k])=>!base||item[k]!==base[k]).map(([c,k])=>[c,item[k]]));
 named('DIMSTYLE',state.dim,old.dim,105,'AcDbDimStyleTableRecord',(item,base)=>{
  const a=Object.entries(drawingDimFields).filter(([k])=>dimFieldSupported(k,env.version)&&(!base||item.settings[k]!==base.settings[k])).map(([k,[code]])=>[code,item.settings[k]]);
  if(!base||item.settings.DIMTXSTY!==base.settings.DIMTXSTY){
   const h=handles.get(nameKey(item.settings.DIMTXSTY));
   if(!h)throw Error('Missing referenced text style');a.push([340,h]);
  }
  return a;
 });
 const put=(name,code,v)=>{
  const idx=head.findIndex(([k,s])=>k===9&&s.trim()===name);
  if(idx>=0){if(head[idx+1]?.[0]!==code)throw Error('Unexpected DXF header field '+name);head[idx+1]=[code,v,head[idx+1][2]];}
  else{
   const start=head.findIndex(([k,s],i)=>k===0&&s.trim()==='SECTION'&&head[i+1]?.[1]?.trim()==='HEADER');
   const end=head.findIndex(([k,s],i)=>i>start&&k===0&&s.trim()==='ENDSEC');
   if(start<0||end<0)throw Error('Missing DXF header');head.splice(end,0,[9,name],[code,v]);
  }
 };
 if(state.active!==old.active)put('$DIMSTYLE',2,rawNames.get('D:'+nameKey(state.active)));
 if(state.activeText!==old.activeText)put('$TEXTSTYLE',7,rawNames.get('T:'+nameKey(state.activeText)));
 for(const [k,[,,, ,integer]] of Object.entries(drawingDimFields)){
  if(!dimFieldSupported(k,env.version)||state.settings[k]===old.settings[k])continue;
  // DIMDSEP is stored using a short as well; supported switch/group fields are shorts.
  const at=head.findIndex(([c,s])=>c===9&&s.trim()==='$'+k);
  const code=at>=0?head[at+1][0]:integer?70:40;
  if(code!==70&&code!==40)throw Error('Unsupported header encoding '+k);
  put('$'+k,code,state.settings[k]);
 }
 if(state.settings.DIMTXSTY!==old.settings.DIMTXSTY)put('$DIMTXSTY',7,rawNames.get('T:'+nameKey(state.settings.DIMTXSTY)));
 return true;
}
function saveEnvelope(env,data,lineTypeScale=env.lineTypeScale,styles=null,referenceNotes=new Map()){
 if(env.version<1021&&drawingNeedsFixedExt(data,styles))throw Error('고정 길이 보조선 설정은 2007 DXF 이상이 필요합니다. 원본을 변경하지 않았습니다.');
 const refValues=new Map(),refLabels=new Map();
 for(const [handle,added] of referenceNotes){
  const opt=env.dimRefs?.get(handle);
  if(!opt||typeof added!=='boolean')throw Error('원본 치수 주석을 안전하게 저장할 수 없습니다.');
  if(added!==opt.hasNote){
   refValues.set(opt.value,[1,added?'<> REF':'<>',opt.value[2]]);
   refLabels.set(opt.label,[1,opt.prefix+opt.text+(added?' REF':''),opt.label[2]]);
  }
 }
 const model=new Map(data.map(e=>[e.id,e])), originals=new Set(),out=[], groups=v=>v.map(([k,val,raw])=>[raw??String(k),String(val)]);
 let used=new Set();for(const [k,v] of env.p)if([5,105].includes(k)&&/^[0-9a-f]{1,14}$/i.test(v.trim()))used.add(BigInt('0x'+v.trim()));
 let seed=Array.from(used).reduce((a,b)=>a>b?a:b,255n)+1n,next=()=>{while(used.has(seed))seed++;const s=seed++;used.add(s);return s.toString(16).toUpperCase()};
 const previousStyles=styles&&data.some(e=>e.type==='DIMENSION')?importedDrawingStyles(env):null;
 const occupied=env.p.filter(([k])=>k===2).map(([,v])=>v.trim().toUpperCase());
 const archives=archiveBlocks(data,next,occupied);
 const pictures=createDimensionBlocks(next,occupied.concat(archives.map(b=>b.name)));
 function preserve(entry){
   if(!entry.original)return refValues.size?entry.r.map(row=>refValues.get(row)??row):entry.r;
   const o=entry.original,e=model.get(o.id);originals.add(o.id);
   if(!e){if(o.blockAttributeTag)throw Error('블록 속성을 삭제할 수 없습니다.');if(env.protectedIDs.has(o.id))throw Error('다른 객체에서 참조 중인 원본 객체는 삭제할 수 없습니다.');return [];}
   if(o.type!==e.type)throw Error('원본 객체 유형을 변경할 수 없습니다.');
   if(JSON.stringify(o)===JSON.stringify(e)&&!(e.type==='DIMENSION'&&styles&&!env.protectedIDs.has(o.id)&&
    JSON.stringify(dimensionParts(e,previousStyles))!==JSON.stringify(dimensionParts(e,styles))))return entry.r;
   if(o.preservedText){
    if(!nativeTextChange(o,e)||env.protectedIDs.has(o.id))throw Error('이 문자의 배치와 서식은 원본에서 유지됩니다.');
    return nativeTextRecord(entry,e,env.version<1021);
   }
   if(env.protectedIDs.has(o.id))throw Error('다른 객체에서 참조 중인 원본 객체는 변경할 수 없습니다.');
   validate(e);
   if(e.type==='DIMENSION'){
    const originalHandle=entry.r.find(([k])=>k===5)?.[1].trim();
    return dimensionPairs(e,originalHandle,env.owner,layerRecordName(e.layer),pictures.add(e),env.version<1021,styles);
   }
   if(e.rgb!=null&&e.rgb!==o.rgb&&env.version<1018)throw Error('RGB 색은 DXF R2004 이상에서 저장할 수 있습니다.');
   if(e.type==='TEXT'){
    if(textTranslateOnly(o,e))return nativeTextRecord(entry,e,env.version<1021);
    const originalHandle=entry.r.find(([k])=>k===5)?.[1].trim();
    return dxfEntityPairs(e,originalHandle,env.owner,layerRecordName(e.layer),env.version<1021);
   }
   const fields=new Map();
   let source=entry.r;
   if(o.layer!==e.layer)fields.set(8,layerRecordName(e.layer));
   if(e.type==='LINE')for(const [k,v] of [[11,e.b[0]],[21,e.b[1]],[31,e.b[2]]])fields.set(k,v);
   else if(e.type==='ELLIPSE'){
    fields.set(11,e.b[0]-e.a[0]);fields.set(21,e.b[1]-e.a[1]);fields.set(31,e.b[2]-e.a[2]);fields.set(40,e.ratio);
   }
   else if(constructionLine(e)){
    const dx=e.b[0]-e.a[0],dy=e.b[1]-e.a[1],len=Math.hypot(dx,dy);
    fields.set(11,dx/len);fields.set(21,dy/len);fields.set(31,0);
   }
   else if(e.type==='SOLID')for(const [k,v] of solidPairs(e.vertices))fields.set(k,v);
   else if(e.type==='HATCH'){
    if(JSON.stringify(e.loops)!==JSON.stringify(o.loops)){
     const {start,end}=hatchLoops(source);
     source=[...source.slice(0,start),...hatchBoundaryPairs(e.loops),...source.slice(end)];
    }
   }
   else if(e.type!=='LWPOLYLINE'&&e.type!=='POINT'){
    fields.set(40,e.r);
    if(e.type==='ARC'){
     if(e.start!==o.start)fields.set(50,ang(e.start)*180/Math.PI);
     if(e.end!==o.end)fields.set(51,ang(e.end)*180/Math.PI);
    }
   }
   if(e.type==='LWPOLYLINE'){
    if(e.vertices.length!==o.vertices.length)throw Error('원본 폴리라인의 꼭짓점 개수는 변경할 수 없습니다.');
    if(e.closed!==o.closed){
     const flags=entry.r.find(([k])=>k===70);
     if(!flags)throw Error('원본 폴리라인에 닫힘 상태 그룹이 없습니다.');
     fields.set(70,(Number(flags[1])&~1)|(e.closed?1:0));
    }
   }else if(!fillShape(e))for(const [k,v] of [[10,e.a[0]],[20,e.a[1]],[30,e.a[2]]])fields.set(k,v);
   let vertex=-1;
   let lines=source.map(([k,v,raw])=>{
    if(e.type==='LWPOLYLINE'){
     if(k===10)vertex++;
     if(k===10||k===20)return [k,e.vertices[vertex][k===10?0:1],raw];
     if(k===42&&vertex>=0)return [k,e.bulges?.[vertex]??0,raw];
    }
    const replacement=fields.get(k);
    return [k,fields.has(k)&&(k===8?v!==replacement:Number(v)!==replacement)?replacement:v,raw];
   });
   if(e.type==='LWPOLYLINE'&&e.bulges?.some((b,i)=>b!==0&&b!==(o.bulges?.[i]??0))){
    // A source DXF can omit group 42 when the segment is straight.
    const packets=[];
    for(let i=0;i<lines.length;i++){
     const k=lines[i][0];
     if(k===10)packets.push({last:i,hasBulge:false});
     else if(packets.length&&[20,40,41,42,91].includes(k)){
      const packet=packets.at(-1);packet.last=i;if(k===42)packet.hasBulge=true;
     }
    }
    for(let i=packets.length-1;i>=0;i--)
     if(!packets[i].hasBulge&&e.bulges[i])lines.splice(packets[i].last+1,0,[42,e.bulges[i]]);
   }
   const codes=new Set();
   if(styleColorValue(e)!==styleColorValue(o))for(const code of [62,420,430])codes.add(code);
   if(styleType(e)!==styleType(o))codes.add(6);
   if(e.entityLineScale!==o.entityLineScale)codes.add(48);
   if(e.lineWeight!==o.lineWeight)codes.add(370);
   if(e.transparency!==o.transparency)codes.add(440);
   if(codes.size){
    const setters=stylePairs(e).filter(([code])=>codes.has(code));
    const a=lines.findIndex(([k,v])=>k===100&&v.trim()==='AcDbEntity');
    const b=a<0?lines.length:lines.findIndex(([k],i)=>k===100&&i>a);
    let head=lines.slice(0,b<0?lines.length:b).filter(([k])=>!codes.has(k));
    lines=[...head,...setters,...(b<0?[]:lines.slice(b))];
   }
   return lines;
 }
 let head=refLabels.size?env.head.map(row=>refLabels.get(row)??row):env.head.slice();
 if(env.declaredUnit===1&&env.workingUnit===4){
  const at=env.insUnitsIndex;
  if(head[at]?.[0]!==70||Number(head[at][1])!==1)throw Error('DXF 단위 헤더를 안전하게 변경할 수 없습니다.');
  head[at]=[70,'4',head[at][2]];
 }
 const editedLayers=styles?.layers??{}, layerSpellings=new Map();
 const layerEdited=Object.entries(editedLayers).length>0;
 if(layerEdited){
  const i=head.findIndex(([c,v],j)=>c===0&&v.trim()==='TABLE'&&head[j+1]?.[0]===2&&head[j+1][1].trim()==='LAYER');
  let end=head.findIndex(([c,v],j)=>j>i&&c===0&&v.trim()==='ENDTAB');
  const first=head.findIndex(([c,v],j)=>j>i&&j<end&&c===0&&v.trim()==='LAYER');
  const lOwner=head.slice(i+2,first).find(([c])=>c===5)?.[1]?.trim();
  if(i<0||first<0||end<0||!lOwner)throw Error('Missing editable DXF layer table');
  for(const [name,{aci,lineType,layerFlags,layerOn}] of Object.entries(editedLayers)){
   const original=env.layerNames[name.toUpperCase()];
   if(original){
    let at=first;
    while(at<end){
     let finish=at+1;while(finish<end&&head[finish][0]!==0)finish++;
     const actual=head.slice(at,finish).find(([c])=>c===2)?.[1]?.trim();
     if(actual===original.raw){
      const c=head.findIndex(([k],j)=>j>at&&j<finish&&k===62);
      if(c<0)throw Error('Missing color on layer record');
      head[c]=[62,aci*(layerOn==null?Math.sign(Number(head[c][1])||1):layerOn?1:-1),head[c][2]];
      if(layerFlags!=null){const k=head.findIndex(([code],j)=>j>at&&j<finish&&code===70);if(k<0)throw Error('Missing flags on layer record');head[k]=[70,layerFlags,head[k][2]];}
      break;
     }
     at=finish;
    }
    if(at>=end)throw Error('Imported layer record not found');
   }else{
    const count=head.findIndex(([c],j)=>j>i&&j<first&&c===70);
    if(count>=0)head[count]=[70,head.slice(first,end).filter(([c,v])=>c===0&&v.trim()==='LAYER').length+1,head[count][2]];
    const row=[[0,'LAYER'],[5,next()],[330,lOwner],[100,'AcDbSymbolTableRecord'],[100,'AcDbLayerTableRecord'],[2,name],[70,layerFlags??0],[62,aci*(layerOn===false?-1:1)],[6,lineType]];
    head.splice(end,0,...row);end+=row.length;
    layerSpellings.set(name.toUpperCase(),name);
   }
  }
 }
 const r=env.entries.flatMap(entry=>{
  const record=preserve(entry),e=entry.original&&model.get(entry.original.id);
  return e&&(e.xdata||entry.original.xdata||entry.original.unhandledXdata)?patchDxfXdata(record,entry,e,env.version<1021):record;
 });
 function layerRecordName(name){
  const layer=env.layerNames[name.toUpperCase()];
  if(layer)return layer.raw;
  if(layerSpellings.has(name.toUpperCase()))return layerSpellings.get(name.toUpperCase());
  if(name==='0')return name;
  throw Error('불러온 DXF에서는 기존 레이어만 사용할 수 있습니다.');
 }
 function append(e){
  if(e.rgb!=null&&env.version<1018)throw Error('RGB 색은 DXF R2004 이상에서 저장할 수 있습니다.');
  if(env.version<1015||!env.owner||!/^\w{1,16}$/.test(env.owner))throw Error('이 DXF는 새 객체를 안전하게 추가할 수 없습니다. DXF R2000 이상 사본을 사용하세요.');
  if(e.type==='DIMENSION')return dimensionPairs(e,next(),env.owner,layerRecordName(e.layer),pictures.add(e),env.version<1021,styles);
  return dxfEntityPairs(e,next(),env.owner,layerRecordName(e.layer),env.version<1021);
 }
 const nativeSources=new Map(env.entries.filter(entry=>entry.original?.preservedText).map(entry=>[entry.original.id,entry]));
 const added=data.filter(e=>!originals.has(e.id)).flatMap(e=>{
  if(!e.preservedText)return [...append(e),...xdataPairs(e,env.version<1021)];
  const entry=nativeSources.get(e.nativeTextSource);
  if(!entry||env.protectedIDs.has(e.nativeTextSource)||!nativeTextChange(entry.original,e))
   throw Error('이 문자는 참조를 보존하면서 복제할 수 없습니다.');
  return patchDxfXdata(nativeTextRecord(entry,e,env.version<1021,next()),entry,e,env.version<1021);
 });
 const styleEdited=patchImportedDrawingStyles(head,env,styles,next);
 const appids=styles?.appids??[];
 addImportedAppIds(head,appids,next);
 if(lineTypeScale!==env.lineTypeScale){
  const scale=head.findIndex(([k,v])=>k===9&&v.trim()==='$LTSCALE');
  if(scale>=0)head[scale+1]=[40,lineTypeScale,head[scale+1][2]];
  else{
   const header=head.findIndex(([k,v],i)=>k===0&&v.trim()==='SECTION'&&head[i+1]?.[1].trim()==='HEADER');
   const end=head.findIndex(([k,v],i)=>i>header&&k===0&&v.trim()==='ENDSEC');
   if(header<0||end<0)throw Error('DXF 헤더에 선종류 축척을 저장할 수 없습니다.');
   head.splice(end,0,[9,'$LTSCALE'],[40,lineTypeScale]);
  }
 }
 const missing=[...new Set(data.map(e=>styleType(e).toUpperCase()))].filter(n=>Object.hasOwn(LINETYPES,n)&&!Object.hasOwn(env.ltPatterns,n));
 if(missing.length){
  if(env.version<1015)throw Error('선 종류를 추가하려면 DXF R2000 이상가 필요합니다.');
  const idx=head.findIndex(([k,v],i)=>k===0&&v.trim()==='TABLE'&&head[i+1]?.[0]===2&&head[i+1][1].trim()==='LTYPE');
  if(idx>=0){
   const end=head.findIndex(([k,v],i)=>i>idx&&k===0&&v.trim()==='ENDTAB');
   if(end<0)throw Error('LTYPE 테이블이 닫히지 않았습니다.');
   const firstRecord=head.findIndex(([k,v],i)=>i>idx&&i<end&&k===0&&v.trim()==='LTYPE');
   const a=head.slice(idx+2,firstRecord<0?end:firstRecord),owner=a.find(x=>x[0]===5)?.[1]?.trim();
   if(!owner)throw Error('LTYPE 소유자 정보가 없습니다.');
   const count=a.find(x=>x[0]===70);
   if(count){const j=head.indexOf(count);head[j]=[70,head.slice(idx+2,end).filter(([k,v])=>k===0&&v.trim()==='LTYPE').length+missing.length,count[2]];}
   head.splice(end,0,...missing.flatMap(n=>lineTypeRecord(n,next(),owner)));
  }else{
   const end=head.findIndex(([k,v],i)=>k===0&&v.trim()==='ENDSEC'&&i>1&&head.slice(0,i).findLastIndex(([a,b],j)=>a===0&&b.trim()==='SECTION'&&head[j+1]?.[1]?.trim()==='TABLES')>head.slice(0,i).findLastIndex(([a,b])=>a===0&&b.trim()==='ENDSEC'));
   const owner=next(),table=[[0,'TABLE'],[2,'LTYPE'],[5,owner],[330,'0'],[100,'AcDbSymbolTable'],[70,missing.length],...missing.flatMap(n=>lineTypeRecord(n,next(),owner)),[0,'ENDTAB']];
   if(end>=0)head.splice(end,0,...table);else head.splice(head.length-2,0,[0,'SECTION'],[2,'TABLES'],...table,[0,'ENDSEC']);
  }
 }
 if(pictures.blocks.length||archives.length){
  const table=head.findIndex(([k,v],i)=>k===0&&v.trim()==='TABLE'&&head[i+1]?.[0]===2&&head[i+1][1].trim()==='BLOCK_RECORD');
  const tableEnd=head.findIndex(([k,v],i)=>i>table&&k===0&&v.trim()==='ENDTAB');
  const blockSection=head.findIndex(([k,v],i)=>k===0&&v.trim()==='SECTION'&&head[i+1]?.[0]===2&&head[i+1][1].trim()==='BLOCKS');
  const owner=head.slice(table+2,tableEnd).find(([k])=>k===5)?.[1]?.trim();
  if(table<0||tableEnd<0||blockSection<0||!owner)throw Error('이 DXF에 치수 블록을 추가할 수 없습니다.');
  const count=head.findIndex(([k],i)=>i>table&&i<tableEnd&&k===70);
  if(count>=0){
   const actual=head.slice(table+2,tableEnd).filter(([k,v])=>k===0&&v.trim()==='BLOCK_RECORD').length;
   head[count]=[70,actual+pictures.blocks.length+archives.length,head[count][2]];
  }
  head.splice(tableEnd,0,...[...pictures.blocks,...archives].flatMap(block=>dimensionBlockRecord(block,owner)).map(([k,v])=>[k,String(v)]));
  const blocks=head.findIndex(([k,v],i)=>k===0&&v.trim()==='SECTION'&&head[i+1]?.[0]===2&&head[i+1][1].trim()==='BLOCKS');
  const end=head.findIndex(([k,v],i)=>i>blocks&&k===0&&v.trim()==='ENDSEC');
  if(end<0)throw Error('DXF BLOCKS 섹션이 닫히지 않았습니다.');
  head.splice(end,0,...pictures.blocks.flatMap(block=>dimensionBlockPairs(block,next,env.version<1021,styles)),
   ...archives.flatMap(block=>archiveBlockPairs(block,next,env.version<1021,layerRecordName)));
 }
 if(added.length||missing.length||pictures.blocks.length||archives.length||styleEdited||layerEdited||appids.length){const i=head.findIndex(([k,v])=>k===9&&v.trim()==='$HANDSEED');if(i>=0&&head[i+1]?.[0]===5)head[i+1]=[5,seed.toString(16).toUpperCase(),head[i+1][2]];}
 const s=(env.bom?'\uFEFF':'')+groups([...head,...r,...added,...env.tail]).flat().join('\r\n')+'\r\n';
 if(env.legacy)return Uint8Array.from(s,c=>{if(c.charCodeAt(0)>255)throw Error('새 문자열을 기존 DXF 코드페이지로 저장할 수 없습니다.');return c.charCodeAt(0)});
 return s;
}
// A whole imported DXF may only change version when the supported writer can
// reconstruct every original group and every target group round-trips back.
// Unknown records, referenced blocks/attributes, metadata and custom tables
// are never discarded merely because they are absent from the editable model.
function downgradeStyles(env){
 const styles=importedDrawingStyles(env);
 if(!styles)return null;
 styles.layers=Object.fromEntries(Object.entries(env.layerNames).map(([key,row])=>[row.name,env.layers[key]]));
 styles.appids=(env.lispSymbolTables.APPID??[]).map(row=>row.find(([code])=>code===2)?.[1]).filter(n=>n&&n.toUpperCase()!=='ACAD');
 return styles;
}
function sameDrawingGroups(a,b){
 return a.length===b.length&&a.every(([code,value],i)=>code===b[i][0]&&value===b[i][1]);
}
function convertPreservedDxfCopy(source,version){
 const opts={selectPreservedText:true},env=readEnvelope(source,opts);
 if(version===env.version)return source;
 if(!dxfSaveVersions.includes(version)||!dxfSaveVersions.includes(env.version))
  throw Error('지원하지 않는 DXF 버전입니다. 원본 버전으로 저장하세요.');
 if(env.declaredUnit!==4||env.viewUnit||env.legacy||env.data.length!==env.entries.length||env.data.some(e=>e.unhandledXdata?.length))
  throw Error('전체 도면의 단위·객체·참조를 그대로 유지할 수 없어 버전 변경을 중단했습니다. 원본 버전 또는 WBLOCK 선택 사본을 사용하세요.');
 if(version<1024&&env.p.some(([code])=>code===440))
  throw Error('투명도가 포함되어 있습니다. 2010 DXF 이상으로 저장하세요.');
 const styles=downgradeStyles(env);
 const rebuilt=readEnvelope(dxfWrite(env.data,env.lineTypeScale,env.version,styles),opts);
 if(!sameDrawingGroups(env.p,rebuilt.p))
  throw Error('전체 도면의 블록·속성·설정 등 원본 기록을 완전히 재현하지 못해 버전 변경을 중단했습니다. 원본 버전 또는 WBLOCK 선택 사본을 사용하세요.');
 const output=dxfWrite(env.data,env.lineTypeScale,version,styles),after=readEnvelope(output,opts);
 if(after.version!==version||after.data.length!==after.entries.length||
    !sameDrawingGroups(env.p,readEnvelope(dxfWrite(after.data,after.lineTypeScale,env.version,downgradeStyles(after)),opts).p))
  throw Error('버전 변경 후 다시 읽었을 때 원본 기록이 달라져 저장하지 않았습니다. 원본 버전으로 저장하세요.');
 return output;
}
function reliefConcern(meta,model){
 const concern=new Set((meta?.opaque??[]).filter(x=>x!=='CIRCLE'));
 if(model.some(e=>e.type==='LWPOLYLINE'))concern.add('LWPOLYLINE');
 return [...concern];
}
function protectCircles(before,after){
 const holes=before.filter(e=>e.type==='CIRCLE'),ids=new Set(before.map(e=>e.id));
 for(const a of after.filter(e=>e.type==='ARC'&&!ids.has(e.id))){
  const sweep=ang(a.end-a.start);
  for(const h of holes){
   const dx=h.a[0]-a.a[0],dy=h.a[1]-a.a[1],d=Math.hypot(dx,dy),theta=ang(Math.atan2(dy,dx));
   const endpoint=t=>Math.hypot(dx-a.r*Math.cos(t),dy-a.r*Math.sin(t));
   const min=(d===0||ang(theta-a.start)<=sweep)?Math.abs(d-a.r):Math.min(endpoint(a.start),endpoint(a.end));
   if(min<h.r+.001)throw Error('새 RC와 원형 객체가 간섭할 수 있습니다.');
  }
 }
}
if(typeof module!=='undefined'){Object.assign(globalThis,require('./runtime'),require('./geometry'),require('./style'),require('./cadextras'),require('./dimensions'),require('./block-preview'));module.exports={readEnvelope,saveEnvelope,importedDrawingStyles,polyVisible,reliefConcern,protectCircles}}

"use strict";
const SNAP_NAMES={END:'끝점',MID:'중간점',CEN:'중심',QUA:'사분점',INT:'교차점',PER:'수직점',NEA:'최근접점',TAN:'접점',NOD:'노드',INS:'삽입점',GCEN:'도심',APP:'가상 교차점',EXT:'연장선',PAR:'평행',NON:'스냅 없음'};
const SNAP_BITS={END:1,MID:2,CEN:4,NOD:8,QUA:16,INT:32,INS:64,PER:128,TAN:256,NEA:512,GCEN:1024,APP:2048,EXT:4096,PAR:8192};
const SNAP_DEFAULT=['END','MID','CEN','QUA','INT'];
const vv=(a,b)=>[b[0]-a[0],b[1]-a[1]], cross2=(a,b)=>a[0]*b[1]-a[1]*b[0], dot2=(a,b)=>a[0]*b[0]+a[1]*b[1], norm2=a=>Math.hypot(a[0],a[1]);
const off=(p,v,t=1)=>point(p[0]+v[0]*t,p[1]+v[1]*t), theta=(a,b)=>ang(Math.atan2(b[1]-a[1],b[0]-a[0])), at=(e,t)=>off(e.a,[Math.cos(t),Math.sin(t)],e.r);
function withinArc(e,t){return e.type!=='ARC'||ang(t-e.start)<=ang(e.end-e.start)+1e-9||ang(e.start-t)<1e-9}
function foot(p,e,clamp=true){const v=vv(e.a,e.b),d=dot2(v,v);if(!d)return null;const t=dot2(vv(e.a,p),v)/d;return clamp?off(e.a,v,Math.max(0,Math.min(1,t))):t>=-1e-9&&t<=1+1e-9?off(e.a,v,t):null}
function onCurve(p,e){
 if(constructionLine(e))return infiniteProjection(p,e);
 if(e.type==='ELLIPSE'){
  const points=curve(e);
  return points.slice(1).map((b,i)=>foot(p,{a:points[i],b})).reduce((a,b)=>norm2(vv(p,a))<=norm2(vv(p,b))?a:b);
 }
 if(e.type==='LWPOLYLINE')return polySegments(e).map(segment=>onCurve(p,segment))
  .reduce((a,b)=>norm2(vv(p,a))<=norm2(vv(p,b))?a:b);
 if(e.type==='LINE')return foot(p,e);
 const t=theta(e.a,p);if(withinArc(e,t))return at(e,t);
 const a=at(e,e.start),b=at(e,e.end);return norm2(vv(a,p))<=norm2(vv(b,p))?a:b;
}
function intersects(a,b){
 if(a.type==='LWPOLYLINE')return polySegments(a).flatMap(line=>intersects(line,b));
 if(b.type==='LWPOLYLINE')return polySegments(b).flatMap(line=>intersects(a,line));
 if(constructionLine(a))return infiniteCross(a,b);
 if(constructionLine(b))return infiniteCross(b,a);
 if(a.type==='LINE'&&b.type==='LINE'){
  const u=vv(a.a,a.b),v=vv(b.a,b.b),w=vv(a.a,b.a),d=cross2(u,v);
  if(Math.abs(d)<1e-12*norm2(u)*norm2(v))return [];const t=cross2(w,v)/d,s=cross2(w,u)/d;
  return t>=-1e-9&&s>=-1e-9&&t<=1+1e-9&&s<=1+1e-9?[off(a.a,u,t)]:[];
 }
 if(a.type==='LINE'||b.type==='LINE'){
  if(a.type!=='LINE')[a,b]=[b,a];const u=vv(a.a,a.b),w=vv(b.a,a.a),d=dot2(u,u),t=-dot2(w,u)/d;
  const h2=b.r*b.r-dot2(off(w,u,t),off(w,u,t));if(h2< -1e-9)return [];
  const dt=Math.sqrt(Math.max(0,h2)/d);return (dt<1e-10?[t]:[t-dt,t+dt]).filter(x=>x>=-1e-9&&x<=1+1e-9).map(x=>off(a.a,u,x)).filter(p=>withinArc(b,theta(b.a,p)));
 }
 const dx=b.a[0]-a.a[0],dy=b.a[1]-a.a[1],d=Math.hypot(dx,dy);
 if(d<1e-10||d>a.r+b.r+1e-9||d<Math.abs(a.r-b.r)-1e-9)return [];
 const x=(a.r*a.r-b.r*b.r+d*d)/(2*d),h=Math.sqrt(Math.max(0,a.r*a.r-x*x)),p=off(a.a,[dx,dy],x/d);
 return (h<1e-10?[p]:[off(p,[-dy,dx],h/d),off(p,[-dy,dx],-h/d)]).filter(q=>withinArc(a,theta(a.a,q))&&withinArc(b,theta(b.a,q)));
}
function snapPick(p,es,modes,tol,ref){
 const want=new Set(modes),rank={END:0,INT:1,MID:2,CEN:3,QUA:4,PER:5,TAN:6,NOD:1,INS:2,GCEN:3,APP:7,NEA:30};let best=null,local=[];
 const tryAdd=(key,q,score,source)=>{if(!q||!want.has(key))return;const d=norm2(vv(p,q)),s=score??d;if(s>tol)return;
  if(!best||rank[key]<30&&best.key==='NEA'||((key==='NEA')===(best.key==='NEA')&&(s<best.s-0.07*tol||Math.abs(s-best.s)<=0.07*tol&&rank[key]<rank[best.key])))best=source?{key,p:q,s,source}:{key,p:q,s};
 };
 if(want.has('GCEN'))for(const e of es){
  if(e.type!=='LWPOLYLINE'||!e.closed||curvedPoly(e))continue;
  const origin=e.vertices[0];
  let area=0,x=0,y=0;
  for(const {a,b} of polySegments(e)){
   const u=vv(origin,a),v=vv(origin,b),weight=cross2(u,v);
   area+=weight;x+=(u[0]+v[0])*weight;y+=(u[1]+v[1])*weight;
  }
  if(Math.abs(area)>1e-9)tryAdd('GCEN',off(origin,[x,y],1/(3*area)));
 }
 for(const e of es.flatMap(e=>e.type==='LWPOLYLINE'?polySegments(e):[e])){
  if(e.type==='ELLIPSE'){
   if(want.has('NEA'))tryAdd('NEA',onCurve(p,e));
   tryAdd('CEN',e.a);
   for(let i=0;i<4;i++)tryAdd('QUA',ellipsePoint(e,i*Math.PI/2));
   continue;
  }
  if(constructionLine(e)){
   const q=infiniteProjection(p,e),d=norm2(vv(p,q));
   if(e.type==='RAY')tryAdd('END',e.a);
   if(ref){
    const per=infiniteProjection(ref,e);
    if(e.type==='XLINE'||dot2(vv(e.a,ref),vv(e.a,e.b))>=0)tryAdd('PER',per);
   }
   tryAdd('NEA',q);
   if((want.has('INT')||want.has('APP'))&&d<=tol&&!(e.type==='LINE'&&want.has('APP')))local.push({e,d});
   continue;
  }
  if(e.type==='POINT'){tryAdd('NOD',e.a);tryAdd('NEA',e.a);continue;}
  if(e.type==='TEXT'){tryAdd('INS',e.a);continue;}
  if(!['LINE','ARC','CIRCLE'].includes(e.type))continue;
  const q=onCurve(p,e),d=norm2(vv(p,q));
  if(e.type==='LINE'){
   if(want.has('APP')){
    const extended={...e,type:'XLINE'},near=norm2(vv(p,infiniteProjection(p,extended)));
    if(near<=tol)local.push({e,d:near});
   }
   if(d>tol)continue;
   tryAdd('END',e.a,undefined,e);tryAdd('END',e.b,undefined,e);tryAdd('MID',off(e.a,vv(e.a,e.b),.5));
   if(ref)tryAdd('PER',foot(ref,e,false));
  }else{
   if(want.size===1&&want.has('CEN'))tryAdd('CEN',e.a,Math.min(norm2(vv(p,e.a)),d));
   else tryAdd('CEN',e.a,Math.min(norm2(vv(p,e.a)),d+.28*tol));
   if(d>tol)continue;
   if(e.type==='ARC'){tryAdd('END',at(e,e.start));tryAdd('END',at(e,e.end));tryAdd('MID',at(e,e.start+ang(e.end-e.start)/2));}
   for(let j=0;j<4;j++){const t=j*Math.PI/2;if(withinArc(e,t))tryAdd('QUA',at(e,t));}
   if(ref&&norm2(vv(e.a,ref))>1e-10){
    const t=theta(e.a,ref);for(const u of [t,t+Math.PI])if(withinArc(e,u))tryAdd('PER',at(e,u));
    const l=norm2(vv(e.a,ref));if(l>=e.r){const da=Math.acos(e.r/l);for(const u of [t+da,t-da])if(withinArc(e,u))tryAdd('TAN',at(e,u));}
   }
  }
  tryAdd('NEA',q);if((want.has('INT')||want.has('APP'))&&d<=tol&&!(e.type==='LINE'&&want.has('APP')))local.push({e,d});
 }
 local=local.sort((a,b)=>a.d-b.d).slice(0,48);
 for(let i=0;i<local.length;i++)for(let j=i+1;j<local.length;j++){
  const a=local[i].e,b=local[j].e;
  if(want.has('INT'))for(const q of intersects(a,b))tryAdd('INT',q);
  if(want.has('APP')){
   const extended=e=>e.type==='LINE'||e.type==='RAY'?{...e,type:'XLINE'}:e;
   for(const q of intersects(extended(a),extended(b)))tryAdd('APP',q);
  }
 }
 return best;
}
function orthoPoint(p,b){if(!b)return p;const [dx,dy]=vv(b,p);return Math.abs(dx)>=Math.abs(dy)?point(p[0],b[1]):point(b[0],p[1])}
function CADpoint(input,base,cursor){
 const src=input.trim(),rel=src.startsWith('@'),s=rel?src.slice(1):src;
 const okNum=x=>/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(x);
 if(s.includes(',')){
  const v=s.split(',').map(x=>x.trim());if(v.length!==2||!v.every(okNum))throw Error('좌표는 x,y 또는 @dx,dy로 입력하세요.');
  if(rel&&!base)throw Error('상대좌표에는 기준점이 필요합니다.');
  const [x,y]=v.map(Number);if(![x,y].every(Number.isFinite))throw Error('좌표가 너무 큽니다.');
  return rel?point(base[0]+x,base[1]+y):point(x,y);
 }
 if(rel&&s.includes('<')){
  const v=s.split('<').map(x=>x.trim());if(!base||v.length!==2||!v.every(okNum))throw Error('기준점을 찍은 뒤 @거리<각도로 입력하세요.');
  const [d,a]=v.map(Number);if(![d,a].every(Number.isFinite))throw Error('좌표가 너무 큽니다.');
  return off(base,[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)],d);
 }
 if(!rel&&okNum(s)&&base&&cursor){const d=Number(s),dir=vv(base,cursor),n=norm2(dir);if(!Number.isFinite(d)||n<1e-9)throw Error('마우스로 방향을 정한 뒤 길이를 입력하세요.');return off(base,dir,d/n);}
 throw Error('좌표나 거리를 입력하세요.');
}
if(typeof module!=='undefined'){Object.assign(globalThis,require('./runtime'),require('./geometry'));module.exports={snapPick,intersects,orthoPoint,CADpoint,onCurve,withinArc,vv,cross2,dot2,norm2,off,theta,at};}

"use strict";
const EXTRA_ALIASES={M:'MOVE',RO:'ROTATE',RR:'ROTATE',SC:'SCALE',SA:'SCALE',MM:'MIRROR',MI:'MIRROR',O:'OFFSET',E:'ERASE',ER:'ERASE',EE:'EXTEND',EX:'EXTEND',ET:'EXTEND',TR:'TRIM','`':'LENGTHEN',LEN:'LENGTHEN',T:'-MTEXT',MT:'MTEXT','4':'DIMLINEAR',DLI:'DIMLINEAR',DAL:'DIMALIGNED',DA:'DIMALIGNED',DRA:'DIMRADIUS',DAR:'DIMARC',DAN:'DIMANGULAR',DCE:'DIMCENTER',D0:'DIMCENTER',DCO:'DIMCONTINUE',DC:'DIMCONTINUE',PR:'PROPERTIES',PRC:'PROPERTIESCLOSE',LI:'PROPERTIES',LS:'PROPERTIES'};
const G=(a,b,layer='0')=>({type:'LINE',a,b,layer});
const TXT=(a,text,h=2.5,angle=0,layer='0')=>({type:'TEXT',a,text,h,angle,layer});
const ARC=(a,r,start,end,layer='0')=>({type:'ARC',a,r,start:ang(start),end:ang(end),layer});
const numText=n=>Number(n.toFixed(3)).toString();
const unit=v=>{const n=norm2(v);if(n<1e-9)throw Error('서로 다른 점을 지정하세요.');return v.map(x=>x/n)};
function moveEntity(e,b,p,kind='MOVE',angleOrFactor){
 const delta=vv(b,p),direction=kind==='MIRROR'?unit(delta):null,cs=Math.cos(angleOrFactor||0),sn=Math.sin(angleOrFactor||0);
 const tr=q=>{let [x,y]=vv(b,q);
  if(kind==='MOVE')return off(q,delta);
  if(kind==='SCALE')return off(b,[x,y],angleOrFactor);
  if(kind==='ROTATE')return off(b,[cs*x-sn*y,sn*x+cs*y]);
  const t=dot2([x,y],direction);return off(b,[2*t*direction[0]-x,2*t*direction[1]-y]);
 };
 if(e.type==='DIMENSION'){
  const axis=e.kind==='DIMLINEAR'?
   theta(tr(e.a),tr(off(e.a,[Math.cos(e.axis),Math.sin(e.axis)]))):undefined;
  const reverse=e.kind==='DIMARC'&&kind==='MIRROR';
  return validate({...e,a:tr(e.a),b:tr(reverse?e.c:e.b),p:tr(e.p),...(e.c?{c:tr(reverse?e.b:e.c)}:{}),...(axis==null?{}:{axis})});
 }
 if(e.type==='HATCH')return validate({...e,loops:e.loops.map(loop=>moveEntity(loop,b,p,kind,angleOrFactor))});
 if(e.type==='SOLID')return validate({...e,vertices:e.vertices.map(tr)});
 if(e.type==='LWPOLYLINE')return validate({...e,vertices:e.vertices.map(tr),...(kind==='MIRROR'&&e.bulges?{bulges:e.bulges.map(b=>-b)}:{})});
 const out={...e,a:tr(e.a)};if(e.b)out.b=tr(e.b);
 if(e.r&&kind==='SCALE')out.r=e.r*angleOrFactor;
 if(e.type==='ARC'&&(kind==='ROTATE'||kind==='MIRROR')){
  const s=theta(out.a,tr(at(e,e.start))),f=theta(out.a,tr(at(e,e.end)));
  [out.start,out.end]=kind==='MIRROR'?[f,s]:[s,f];
 }
 if(e.type==='TEXT'&&kind==='ROTATE')out.angle=ang(e.angle+angleOrFactor);
 if(e.type==='TEXT'&&kind==='SCALE')out.h=e.h*angleOrFactor;
 return validate(out);
}
function shiftOffset(e,dist,p){
 if(constructionLine(e)||e.type==='LINE'){const n=unit(vv(e.a,e.b)),perp=[-n[1],n[0]],side=Math.sign(dot2(vv(e.a,p),perp));if(!side)throw Error('선 밖의 복사 방향을 찍으세요.');return {...e,a:off(e.a,perp,side*dist),b:off(e.b,perp,side*dist)}}
 if(e.type==='ARC'||e.type==='CIRCLE'){const side=Math.sign(norm2(vv(e.a,p))-e.r);if(!side||e.r+side*dist<=0)throw Error('유효한 원 안/밖 방향을 찍으세요.');return {...e,r:e.r+side*dist}}
 if(e.type==='LWPOLYLINE')return offsetConvex(e,dist,p);
 throw Error('OFFSET을 지원하지 않는 객체입니다.');
}
function lineIntersection(a,u,b,v){
 const d=cross2(u,v);
 if(Math.abs(d)<1e-10)throw Error('평행하거나 같은 방향의 모서리입니다.');
 return off(a,u,cross2(vv(a,b),v)/d);
}
function offsetConvex(e,distance,p){
 if(!e.closed||curvedPoly(e))throw Error('OFFSET의 폴리라인은 볼록한 직선 폐곡선이어야 합니다.');
 const edges=polySegments(e).map(({a,b})=>({a,u:unit(vv(a,b))}));
 const turn=edges.map(({u},i)=>{
  const v=edges[(i+1)%edges.length].u;
  return Math.atan2(cross2(u,v),dot2(u,v));
 });
 const sign=Math.sign(turn[0]);
 const inside=(q,{a,u})=>sign*cross2(u,vv(a,q));
 if(!sign||turn.some(t=>sign*t<=1e-10)||Math.abs(Math.abs(turn.reduce((a,b)=>a+b,0))-tau)>1e-7)
  throw Error('OFFSET의 폴리라인은 볼록해야 합니다.');
 const near=edges.reduce((nearest,line)=>Math.min(nearest,inside(p,line)),Infinity);
 if(Math.abs(near)<1e-9)throw Error('폴리라인 안쪽 또는 바깥쪽을 찍으세요.');
 const shift=near>0?distance:-distance;
 const bounds=edges.map(({a,u})=>({a:off(a,[-u[1],u[0]],sign*shift),u}));
 const vertices=bounds.map(({a,u},i)=>{
  const prev=bounds[(i+bounds.length-1)%bounds.length];
  return lineIntersection(prev.a,prev.u,a,u);
 });
 if(vertices.some((q,i)=>dot2(vv(q,vertices[(i+1)%vertices.length]),edges[i].u)<=1e-9))
  throw Error('간격이 너무 커서 안쪽 폴리라인을 만들 수 없습니다.');
 return validate({...e,vertices});
}
function filletLines(a,p,b,q,r){
 const u=unit(vv(a.a,a.b)),v=unit(vv(b.a,b.b)),corner=lineIntersection(a.a,u,b.a,v);
 const keep=(line,pick,dir)=>{
  const side=dot2(vv(corner,pick),dir);
  if(Math.abs(side)<1e-9)throw Error('교점에서 떨어진 위치를 찍으세요.');
  const ray=dir.map(x=>x*Math.sign(side));
  const fromA=dot2(vv(corner,line.a),ray),fromB=dot2(vv(corner,line.b),ray);
  return {ray,near:fromA<fromB?'a':'b',length:Math.max(fromA,fromB)};
 };
 const x=keep(a,p,u),y=keep(b,q,v);
 const angle=Math.acos(Math.min(1,Math.max(-1,dot2(x.ray,y.ray))));
 const trim=r/Math.tan(angle/2);
 if(trim>=Math.min(x.length,y.length)-1e-9)throw Error('필렛 반지름이 남길 직선보다 큽니다.');
 const tx=off(corner,x.ray,trim),ty=off(corner,y.ray,trim);
 const replace=[{...a,[x.near]:tx},{...b,[y.near]:ty}];
 if(!r)return {replace};
 const bisector=unit([x.ray[0]+y.ray[0],x.ray[1]+y.ray[1]]);
 const center=off(corner,bisector,r/Math.sin(angle/2));
 let start=theta(center,tx),end=theta(center,ty);
 if(ang(end-start)>Math.PI)[start,end]=[end,start];
 return {replace,add:[{...ARC(center,r,start,end,a.layer),aci:a.aci,rgb:a.rgb,lineType:a.lineType,lineWeight:a.lineWeight}]};
}
// A fillet center lies on a pair of offset supports. A circle is never
// shortened; its contact may be external, internal, or on an enclosing fillet.
const filletCircleSupports=(e,r)=>[
 {a:e.a,r:e.r+r,sign:1},
 ...(Math.abs(e.r-r)>1e-9?[{a:e.a,r:Math.abs(e.r-r),sign:Math.sign(e.r-r)}]:[])
];
function filletCircleIntersections(a,b){
 const v=vv(a.a,b.a),d=norm2(v),tol=1e-9*Math.max(1,a.r,b.r);
 if(d<=tol||d>a.r+b.r+tol||d<Math.abs(a.r-b.r)-tol)return [];
 const u=v.map(x=>x/d),x=(d+(a.r-b.r)*(a.r+b.r)/d)/2;
 const h=Math.sqrt(Math.max(0,(a.r-x)*(a.r+x))),p=off(a.a,u,x);
 return h<=tol?[p]:[off(p,[-u[1],u[0]],h),off(p,[-u[1],u[0]],-h)];
}
function filletLineCircleCenters(line,circle,r){
 const u=unit(vv(line.a,line.b)),n=[-u[1],u[0]];
 return [-r,r].flatMap(side=>{
  const base=off(line.a,n,side),v=vv(base,circle.a);
  const along=dot2(v,u),normal=Math.abs(dot2(v,n)),tol=1e-9*Math.max(1,circle.r);
  if(normal>circle.r+tol)return [];
  const h=Math.sqrt(Math.max(0,(circle.r-normal)*(circle.r+normal))),p=off(base,u,along);
  return h<=tol?[p]:[off(p,u,h),off(p,u,-h)];
 });
}
const filletCircleContact=(circle,center,support)=>off(circle.a,unit(vv(circle.a,center)),support.sign*circle.r);
function filletAdjustLine(line,pick,contact){
 const u=unit(vv(line.a,line.b)),length=norm2(vv(line.a,line.b));
 const picked=dot2(vv(line.a,pick),u),cut=dot2(vv(line.a,contact),u);
 const keepA=Math.abs(picked-cut)<=1e-9?cut>=length/2:picked<cut;
 if(keepA?cut<=1e-9:cut>=length-1e-9)throw Error('필렛 반지름이 남길 직선보다 큽니다.');
 return {...line,[keepA?'b':'a']:contact};
}
function filletEntities(a,p,b,q,r,trim=true){
 if(!Number.isFinite(r)||r<0)throw Error('반지름은 0 이상이어야 합니다.');
 if(a.type==='LINE'&&b.type==='LINE'){
  const patch=filletLines(a,p,b,q,r);
  if(trim)return patch;
  if(!patch.add)throw Error('자르지 않음 모드에서는 양수 반지름을 지정하세요.');
  return {replace:[],add:patch.add};
 }
 if(!['LINE','CIRCLE'].includes(a.type)||!['LINE','CIRCLE'].includes(b.type))throw Error('직선 또는 원을 선택하세요.');
 if(r<=1e-9)throw Error('원을 연결하려면 0보다 큰 필렛 반지름을 지정하세요.');
 const candidates=[];
 const add=(center,ta,tb)=>{
  const start=theta(center,ta),end=theta(center,tb),sweep=ang(end-start);
  if(Math.min(sweep,tau-sweep)<=1e-8)return;
  const score=norm2(vv(p,ta))+norm2(vv(q,tb));
  candidates.push({center,ta,tb,start,end,sweep,score});
 };
 if(a.type===b.type){
  for(const x of filletCircleSupports(a,r))for(const y of filletCircleSupports(b,r))
   for(const center of filletCircleIntersections(x,y))
    add(center,filletCircleContact(a,center,x),filletCircleContact(b,center,y));
 }else{
  const lineFirst=a.type==='LINE',line=lineFirst?a:b,circle=lineFirst?b:a,u=unit(vv(line.a,line.b));
  for(const support of filletCircleSupports(circle,r))for(const center of filletLineCircleCenters(line,support,r)){
   const tl=off(line.a,u,dot2(vv(line.a,center),u)),tc=filletCircleContact(circle,center,support);
   add(center,lineFirst?tl:tc,lineFirst?tc:tl);
  }
 }
 if(!candidates.length)throw Error('이 반지름으로 두 객체에 접하는 필렛을 만들 수 없습니다.');
 candidates.sort((a,b)=>a.score-b.score||a.center[0]-b.center[0]||a.center[1]-b.center[1]);
 let {center,ta,tb,start,end,sweep}=candidates[0];
 if(sweep>Math.PI)[start,end]=[end,start];
 const replace=!trim?[]:a.type==='LINE'?[filletAdjustLine(a,p,ta)]:b.type==='LINE'?[filletAdjustLine(b,q,tb)]:[];
 return {replace,add:[{...ARC(center,r,start,end,a.layer),aci:a.aci,rgb:a.rgb,lineType:a.lineType,lineWeight:a.lineWeight}]};
}
function entityGrips(e){
 const grip=(p,key)=>({p,key});
 if(e.type==='DIMENSION')return [grip(e.p,'p')];
 if(e.type==='HATCH')return [grip(e.loops[0].vertices[0],'move')];
 if(e.type==='SOLID')return e.vertices.map(grip);
 if(constructionLine(e))return [grip(e.a,'move'),grip(e.b,'b')];
 if(e.type==='LWPOLYLINE')return e.vertices.map(grip);
 if(e.type==='LINE')return [grip(e.a,'a'),grip(e.b,'b'),grip(off(e.a,vv(e.a,e.b),.5),'move')];
 if(e.type==='ELLIPSE')return [grip(e.a,'move')];
 if(e.type==='ARC')return [grip(e.a,'move'),grip(at(e,e.start),'start'),grip(at(e,e.end),'end')];
 if(e.type==='CIRCLE')return [grip(e.a,'move'),...[0,Math.PI/2,Math.PI,3*Math.PI/2].map(t=>grip(at(e,t),'radius'))];
 return [grip(e.a,'move')];
}
function moveGrip(e,grip,p){
 if(grip.key==='move')return moveEntity(e,grip.p,p);
 if(e.type==='LWPOLYLINE'||e.type==='SOLID')return validate({...e,vertices:e.vertices.map((q,i)=>i===grip.key?p:q)});
 if(grip.key==='radius')return validate({...e,r:norm2(vv(e.a,p))});
 if(e.type==='ARC'){
  if(norm2(vv(e.a,p))<1e-9)throw Error('호 중심 바깥에 점을 지정하세요.');
  const out={...e,[grip.key]:theta(e.a,p)};
  if(ang(out.end-out.start)<1e-9)throw Error('호의 양쪽 끝은 서로 달라야 합니다.');
  return out;
 }
 return validate({...e,[grip.key]:p});
}
function editLine(e,p,all,kind,d=0){
 const v=vv(e.a,e.b),len=norm2(v),u=unit(v),loc=dot2(vv(e.a,p),u),start=loc<len/2;
 const finite=all.filter(o=>['LINE','ARC','CIRCLE','LWPOLYLINE'].includes(o.type)).flatMap(o=>o.type==='LWPOLYLINE'?polySegments(o):[o]);
 const hostSpan=finite.reduce((max,o)=>Math.max(max,norm2(vv(e.a,o.a))+(o.r??0)+(o.b?norm2(vv(o.a,o.b)):0)),len*4)+len;
 const ray=G(off(e.a,u,-hostSpan),off(e.a,u,hostSpan));
 const cuts=all.filter(o=>o.id!==e.id&&['LINE','CIRCLE','ARC','LWPOLYLINE','XLINE','RAY'].includes(o.type)).flatMap(o=>intersects(constructionLine(o)?{...ray,type:'XLINE'}:ray,o)).map(q=>dot2(vv(e.a,q),u)).sort((a,b)=>a-b).filter((t,i,a)=>i===0||t-a[i-1]>1e-7);
 if(kind==='LENGTHEN'){if(len+d<=1e-7)throw Error('변경 후 길이는 0보다 커야 합니다.');return [{...e,...(start?{a:off(e.a,u,-d)}:{b:off(e.b,u,d)})}];}
 if(kind==='EXTEND'){const t=start?cuts.filter(t=>t< -1e-7).at(-1):cuts.find(t=>t>len+1e-7);if(t==null)throw Error('선 연장 방향에 실제 경계가 없습니다.');return [{...e,...(start?{a:off(e.a,u,t)}:{b:off(e.a,u,t)})}];}
 const inner=cuts.filter(t=>t>1e-7&&t<len-1e-7),k=inner.findIndex(t=>t>=loc);
 if(!inner.length)throw Error('잘라낼 실제 교차점이 없습니다.');
 if(k===0)return [{...e,a:off(e.a,u,inner[0])}];
 if(k<0)return [{...e,b:off(e.a,u,inner.at(-1))}];
 return [{...e,b:off(e.a,u,inner[k-1])},{...e,a:off(e.a,u,inner[k])}];
}
function tick(p,u,h){let v=unit([u[0]-u[1],u[0]+u[1]]);return G(off(p,v,-h*.5),off(p,v,h*.5));}
function linearGraphics(a,b,p,aligned=false,axis,extensions=true){
 let u=aligned?unit(vv(a,b)):typeof axis==='number'?[Math.cos(axis),Math.sin(axis)]:axis==='Y'?[0,1]:[1,0];
 if(!aligned&&axis==null){const mid=off(a,vv(a,b),.5),dx=Math.abs(p[0]-mid[0]),dy=Math.abs(p[1]-mid[1]);u=dy>=dx?[1,0]:[0,1];}
 const n=[-u[1],u[0]],sa=dot2(vv(a,p),n),sb=dot2(vv(b,p),n),a1=off(a,n,sa),b1=off(b,n,sb),sz=norm2(vv(a1,b1));
 if(sz<1e-8)throw Error('치수 길이가 0입니다.');
 const h=Math.max(.2,Math.min(2.5,sz/4)),mid=off(a1,vv(a1,b1),.5),out=[G(a1,b1),tick(a1,u,h),tick(b1,u,h),TXT(off(mid,n,h*.45),numText(sz),h,theta(a1,b1)%Math.PI)];
 if(extensions&&Math.abs(sa)>1e-8)out.push(G(a,off(a1,n,Math.sign(sa)*h*.3)));
 if(extensions&&Math.abs(sb)>1e-8)out.push(G(b,off(b1,n,Math.sign(sb)*h*.3)));
 return {out,dim:{b,aligned,axis:u[1]===0?'X':'Y',p}};
}
function curveGraphics(kind,e,p,inner=true){
 if(kind==='DIMCENTER'){const k=Math.max(.5,e.r*.16);return [G(off(e.a,[-k,0]),off(e.a,[k,0])),G(off(e.a,[0,-k]),off(e.a,[0,k]))];}
 const u=unit(vv(e.a,p)),h=Math.max(.2,Math.min(2.5,e.r*.3));
 if(kind==='DIMRADIUS'||kind==='DIMDIAMETER'){
  const q=onCurve(p,e),diameter=kind==='DIMDIAMETER';
  const out=[tick(q,u,h),TXT(off(p,[0,1],h*.35),diameter?'⌀'+numText(e.r*2):'R'+numText(e.r),h)];
  if(inner)out.push(G(diameter?off(e.a,vv(e.a,q),-1):e.a,q));
  if(norm2(vv(q,p))>1e-8)out.push(G(q,p));
  return out;
 }
 if(e.type!=='ARC')throw Error('호 길이 치수에는 ARC를 선택하세요.');
 const rr=norm2(vv(e.a,p));if(rr<1e-8)throw Error('호 밖에 치수 위치를 지정하세요.');
 const s=ang(e.end-e.start);return [ARC(e.a,rr,e.start,e.end),TXT(off(p,[0,1],h*.4),'호 '+numText(e.r*s),h)];
}
function angularGraphics(p,a,b,q){
 let t=theta(p,a),s=theta(p,b),da=ang(s-t);if(da>Math.PI){[t,s]=[s,t];da=ang(s-t);}
 const r=norm2(vv(p,q));if(r<1e-8||da<1e-8)throw Error('유효한 각도와 치수 위치를 지정하세요.');
 const h=Math.max(.2,Math.min(2.5,r*.22));return [ARC(p,r,t,s),TXT(off(q,[0,1],h*.4),numText(da*180/Math.PI)+'°',h)];
}
if(typeof module!=='undefined'){Object.assign(globalThis,require('./runtime'),require('./geometry'),require('./snap'));module.exports={moveEntity,shiftOffset,editLine,linearGraphics,curveGraphics,angularGraphics,filletLines,filletEntities,entityGrips,moveGrip,EXTRA_ALIASES,G,TXT,ARC,numText,unit,tick};}

"use strict";
const dimensionTypes={DIMLINEAR:0,DIMALIGNED:1,DIMDIAMETER:3,DIMRADIUS:4,DIMANGULAR:5,DIMARC:8};
const nativeDimension=e=>e.type==='DIMENSION';
const dimensionCache=new WeakMap();
function dimNumber(n,precision,zero,sep,scientific=false){
 const decimals=Math.max(0,Math.min(8,Number.isInteger(precision)?precision:2));
 let label=scientific?n.toExponential(decimals):n.toFixed(decimals);
 if(!scientific){
  if((zero&8)&&label.includes('.'))label=label.replace(/0+$/,'').replace(/\.$/,'');
  if(zero&4)label=label.replace(/^(-?)0\./,'$1.');
 }
 label=label.replace(/^-0(?=\.0*$|$)/,'0');
 const dsep=sep>=32&&sep<127?String.fromCharCode(sep):'.';
 return label.replace('.',dsep);
}
function filledDimensionHead(tip,intoSpan,size,aci){
 const base=off(tip,intoSpan,size),normal=[-intoSpan[1],intoSpan[0]];
 const half=size/Math.sqrt(37);
 return {type:'SOLID',vertices:[tip,off(base,normal,half),off(base,normal,-half)],aci};
}
function styledDimension(e,parts,s,styles){
 const scale=s.DIMSCALE>0?s.DIMSCALE:1;
 const textStyle=findDrawingStyle(styles.text,s.DIMTXSTY);
 const size=Math.min(100000,Math.max(.01,(textStyle?.height>0?textStyle.height:s.DIMTXT)*scale));
 const h=Number.isFinite(e.dimHeight)&&e.dimHeight>0?e.dimHeight:size;
 const arrow=s.DIMASZ*scale, gap=s.DIMGAP*scale;
 const linear=e.kind==='DIMLINEAR'||e.kind==='DIMALIGNED';
 const closedCurveArrow=e.closedCurveArrow&&!findDrawingStyle(styles.dim,e.dimStyle??'Standard')?.legacyArrow;
 let raw,prefix='',pos,angle=0;
 if(linear){
  const [line]=parts;
  const u=unit(vv(line.a,line.b)),n=[-u[1],u[0]];
  raw=norm2(vv(line.a,line.b));
  angle=s.DIMTIH?0:theta(line.a,line.b)%Math.PI;
  const toward=(Math.sign(dot2(vv(e.a,line.a),n))||Math.sign(dot2(vv(e.b,line.b),n))||1);
  pos=off(off(line.a,vv(line.a,line.b),.5),n,s.DIMTAD?(s.DIMTAD===4?-toward:toward)*gap:h*.35);
  const out=[{...line,aci:s.DIMCLRD}];
  if(arrow>1e-8){
   const unmodeled=findDrawingStyle(styles.dim,e.dimStyle??'Standard')?.legacyArrow;
   const reverse=[-u[0],-u[1]];
   if(!unmodeled&&raw>2*arrow+1e-8)
    out.push(filledDimensionHead(line.a,u,arrow,s.DIMCLRD),filledDimensionHead(line.b,reverse,arrow,s.DIMCLRD));
   else if(!unmodeled&&s.DIMATFIT===3&&s.DIMTOFL===1&&s.DIMTMOVE===0&&!s.DIMSOXD&&!s.DIMTIX){
    // Keep the measured line first: DIMENSION group 10 uses its original anchor.
    for(const [tip,outward] of [[line.a,reverse],[line.b,u]]){
     out.push(filledDimensionHead(tip,outward,arrow,s.DIMCLRD),
      {...G(off(tip,outward,arrow),off(tip,outward,2*arrow)),aci:s.DIMCLRD});
    }
   }else if(unmodeled||!s.DIMSOXD)
    out.push({...tick(line.a,u,arrow),aci:s.DIMCLRD},{...tick(line.b,u,arrow),aci:s.DIMCLRD});
  }
  if(!e.hideExtensions)for(const [from,to,suppressed] of [[e.a,line.a,s.DIMSE1],[e.b,line.b,s.DIMSE2]]){
   if(suppressed)continue;
   const d=norm2(vv(from,to));
   if(d>1e-8){
    const direction=unit(vv(from,to));
    const minOffset=s.DIMEXO*scale, fixedOffset=s.DIMFXLON?d-s.DIMFXL*scale:0;
    const start=off(from,direction,Math.min(d,Math.max(minOffset,fixedOffset)));
    const end=off(to,direction,s.DIMEXE*scale);
    if(norm2(vv(start,end))>1e-8)out.push({...G(start,end),aci:s.DIMCLRE});
   }
  }
  parts=out;
 }else{
  parts=parts.filter(part=>part.type!=='TEXT').map(part=>({...part,aci:s.DIMCLRD}));
  pos=off(e.p,[0,1],gap);
  if(e.kind==='DIMANGULAR'){
   const sweep=ang(theta(e.a,e.c)-theta(e.a,e.b));raw=Math.min(sweep,2*Math.PI-sweep);
  }else{
   raw=norm2(vv(e.a,e.b));
   if(e.kind==='DIMRADIUS'||e.kind==='DIMDIAMETER'){
    const u=unit(vv(e.a,e.b));
    if(arrow>1e-8&&closedCurveArrow){
     const outside=e.outsideOnly||dot2(vv(e.b,e.p),u)>1e-8||raw<arrow;
     const into=outside?u:[-u[0],-u[1]];
     parts[0]=filledDimensionHead(e.b,into,arrow,s.DIMCLRD);
     if(e.kind==='DIMDIAMETER'&&!outside&&raw>arrow)
      parts.push(filledDimensionHead(off(e.a,vv(e.a,e.b),-1),u,arrow,s.DIMCLRD));
    }else if(arrow>1e-8)parts[0]={...tick(e.b,u,arrow),aci:s.DIMCLRD};
    else parts.shift();
    if(e.kind==='DIMDIAMETER'){raw*=2;prefix='⌀';}else prefix='R';
   }else if(e.kind==='DIMARC'){
    raw*=ang(theta(e.a,e.c)-theta(e.a,e.b));prefix='호 ';
   }
  }
  if(closedCurveArrow&&arrow>1e-8&&(e.kind==='DIMANGULAR'||e.kind==='DIMARC')){
   const curve=parts[0];
   if(curve?.type==='ARC'){
    const sweep=ang(curve.end-curve.start);
    const outside=curve.r*sweep<=2*arrow;
    for(const [theta,sign] of [[curve.start,1],[curve.end,-1]]){
     const direction=sign*(outside?-1:1);
     const tangent=[-Math.sin(theta)*direction,Math.cos(theta)*direction];
     parts.push(filledDimensionHead(at(curve,theta),tangent,arrow,s.DIMCLRD));
    }
   }
  }
 }
 const angular=e.kind==='DIMANGULAR',dec=s.DIMADEC<0?s.DIMDEC:s.DIMADEC;
 const label=angular
  ?(s.DIMAUNIT===2?dimNumber(raw*200/Math.PI,dec,s.DIMAZIN<<2,46)+'g':
    s.DIMAUNIT===3?dimNumber(raw,dec,s.DIMAZIN<<2,46)+'r':
    dimNumber(raw*180/Math.PI,dec,s.DIMAZIN<<2,46)+'°')
  :prefix+dimNumber(raw*s.DIMLFAC,s.DIMDEC,s.DIMZIN,s.DIMDSEP,s.DIMLUNIT===1);
 parts.push({...TXT(pos,label,h,angle),textStyle:textStyle?.name,aci:s.DIMCLRT,...(linear?{mtextAttachment:8}:{})});
 return parts;
}
function dimensionParts(e,styles=null){
 // Browser drawing styles are snapshots; mutable runtime callers can opt out
 // of caching. The cached object never outlives its style snapshot.
 const cached=styles&&Object.isFrozen(styles)?dimensionCache.get(e):null;
 if(cached?.styles===styles)return cached.parts;
 let out;
 if(e.kind==='DIMLINEAR'||e.kind==='DIMALIGNED'){
  out=linearGraphics(e.a,e.b,e.p,e.kind==='DIMALIGNED',e.axis,!e.hideExtensions).out;
 }else if(e.kind==='DIMARC'){
  out=curveGraphics('DIMARC',ARC(e.a,norm2(vv(e.a,e.b)),theta(e.a,e.b),theta(e.a,e.c)),e.p);
 }else if(e.kind==='DIMANGULAR'){
  out=angularGraphics(e.a,e.b,e.c,e.p);
 }else{
  const r=norm2(vv(e.a,e.b)),u=unit(vv(e.a,e.b)),h=Math.max(.2,Math.min(2.5,r*.3));
  const dia=e.kind==='DIMDIAMETER';
  out=[tick(e.b,u,h),TXT(off(e.p,[0,1],h*.35),dia?'⌀'+numText(2*r):'R'+numText(r),h)];
  if(!e.outsideOnly)out.push(G(dia?off(e.a,vv(e.a,e.b),-1):e.a,e.b));
  if(norm2(vv(e.b,e.p))>1e-8)out.push(G(e.b,e.p));
 }
 const settings=styles?dimensionStyleSettings(e,styles):null;
 if(settings)out=styledDimension(e,out,settings,styles);
 else if(Number.isFinite(e.dimHeight)&&e.dimHeight>0)out=out.map(part=>part.type==='TEXT'?{...part,h:e.dimHeight}:part);
 if(e.textOverride!=null)out=out.map(part=>part.type==='TEXT'?{...part,text:e.textOverride.replaceAll('<>',part.text)}:part);
 if(styles&&Object.isFrozen(styles))dimensionCache.set(e,{styles,parts:out});
 return out;
}
function pointPairs(code,p){return [[code,p[0]],[code+10,p[1]],[code+20,p[2]??0]];}
function dimensionPairs(e,handle,owner,layer,block,legacyText,styles){
 const parts=dimensionParts(e,styles),label=parts.find(part=>part.type==='TEXT');
 const type=dimensionTypes[e.kind],flag=(e.hideExtensions?1:0)|(e.outsideOnly?2:0)|(e.closedCurveArrow?4:0);
 const def=type===3?off(e.a,vv(e.a,e.b),-1):type===4?e.a:type<=1?parts[0].a:e.p;
 const overrides=Object.entries({...e.dimOverrides,...(Number.isFinite(e.dimScale)?{DIMSCALE:e.dimScale}:{})})
  .filter(([key,value])=>validDimOverride(key,value)).map(([key,value])=>[1,'DO:'+key+'='+dxfText(String(value),legacyText)]);
 const groups=[[0,type===8?'ARC_DIMENSION':'DIMENSION'],[5,handle],[330,owner],[102,'{DRAFTOPS_DIM'],[90,flag],...(Number.isFinite(e.dimHeight)?[[40,e.dimHeight]]:[]),...pointPairs(10,e.p),...overrides,[102,'}'],
  [100,'AcDbEntity'],[8,layer],...stylePairs(e),[100,'AcDbDimension'],[280,0],[2,block],[3,e.dimStyle??'Standard'],
  ...pointPairs(10,def),...pointPairs(11,label.a),[70,32+type],[71,5],[1,e.textOverride==null?'<>':dxfText(e.textOverride,legacyText)]];
 if(type<=1){
  groups.push([100,'AcDbAlignedDimension'],...pointPairs(13,e.a),...pointPairs(14,e.b));
  if(type===0)groups.push([50,(e.axis??0)*180/Math.PI],[100,'AcDbRotatedDimension']);
 }else if(type===8){
  groups.push([100,'AcDbArcDimension'],...pointPairs(13,e.b),...pointPairs(14,e.c),...pointPairs(15,e.a),[40,0],[41,0],[70,0],[71,0],...pointPairs(16,[0,0,0]),...pointPairs(17,[0,0,0]));
 }else if(type===5){
  groups.push([100,'AcDb3PointAngularDimension'],...pointPairs(13,e.b),...pointPairs(14,e.c),...pointPairs(15,e.a),...pointPairs(16,e.p));
 }else groups.push([100,type===3?'AcDbDiametricDimension':'AcDbRadialDimension'],...pointPairs(15,e.b));
 return groups;
}
function readDimensionRecord(raw,visible=x=>x){
 const marker=raw.findIndex(([k,v])=>k===102&&v.trim()==='{DRAFTOPS_DIM');
 if(marker<0)return null;
 const markerEnd=raw.findIndex(([k,v],i)=>i>marker&&k===102&&v.trim()==='}');
 if(markerEnd<0)return null;
 const app=raw.slice(marker+1,markerEnd);
 const entity=raw.slice(raw.findIndex(([k,v])=>k===100&&v.trim()==='AcDbDimension'));
 const val=(rows,k)=>rows.find(pair=>pair[0]===k)?.[1];
 const p=(rows,k)=>[Number(val(rows,k)??NaN),Number(val(rows,k+10)??NaN),Number(val(rows,k+20)??0)];
 const type=Number(val(entity,70))&31,kind=Object.keys(dimensionTypes).find(n=>dimensionTypes[n]===type);
 const flags=Number(val(app,90)??0);
 if(!kind)return null;
 const e={type:'DIMENSION',kind,a:p(entity,13),b:p(entity,14),p:p(app,10)};
 if(type===0)e.axis=Number(val(entity,50)??0)*Math.PI/180;
 if(type===5||type===8){e.a=p(entity,15);e.b=p(entity,13);e.c=p(entity,14);}
 if(type===4||type===3){
  e.b=p(entity,15);
  const d=p(entity,10);
  e.a=type===4?d:off(d,vv(d,e.b),.5);
 }
 if(flags&1)e.hideExtensions=true;
 if(flags&2)e.outsideOnly=true;
 if(flags&4)e.closedCurveArrow=true;
 const style=visible(val(entity,3)??'Standard'),height=Number(val(app,40));
 if(style&&!/[\x00-\x1f<>/\\":;?*|=]/.test(style))e.dimStyle=style;
 for(const [code,entry] of app)if(code===1){
  const match=/^DO:(DIM[A-Z]+)=(.*)$/.exec(entry);if(!match)continue;
  const [,key,raw]=match,value=key==='DIMTXSTY'?visible(raw):Number(raw);
  if(validDimOverride(key,value))(e.dimOverrides??={})[key]=value;
 }
 if(Number.isFinite(height)&&height>0&&height<=100000)e.dimHeight=height;
 const text=val(entity,1);
 if(text!=null&&text!=='<>')e.textOverride=visible(text).replace(/\\([\\{}])/g,'$1');
 try{validate(e);dimensionParts(e);return e;}catch{return null;}
}
function createDimensionBlocks(next,existing=[]){
 const names=new Set(existing.map(String)),blocks=[];
 let serial=1;
 return {blocks,add(e){
  let name;
  do{name='*D'+serial++;}while(names.has(name.toUpperCase()));
  names.add(name.toUpperCase());
  blocks.push({e,name,handle:next()});
  return name;
 }};
}
function dimensionBlockRecord(block,owner){
 return [[0,'BLOCK_RECORD'],[5,block.handle],[330,owner],[100,'AcDbSymbolTableRecord'],[100,'AcDbBlockTableRecord'],[2,block.name]];
}
function dimensionBlockPairs(block,next,legacyText=false,styles){
 const {e,name,handle}=block;
 return [[0,'BLOCK'],[5,next()],[330,handle],[100,'AcDbEntity'],[8,'0'],[100,'AcDbBlockBegin'],[2,name],
  [70,1],[10,0],[20,0],[30,0],[3,name],[1,''],
  ...dimensionParts(e,styles).flatMap(part=>dxfEntityPairs(part,next(),handle,'0',legacyText)),
  [0,'ENDBLK'],[5,next()],[330,handle],[100,'AcDbEntity'],[8,'0'],[100,'AcDbBlockEnd']];
}
if(typeof module!=='undefined')Object.assign(globalThis,require('./drawing-styles'));
if(typeof module!=='undefined')module.exports={nativeDimension,dimensionParts,dimensionPairs,readDimensionRecord,createDimensionBlocks,dimensionBlockRecord,dimensionBlockPairs};
"use strict";
// Definitions describe input and geometry. The session owns dispatch and command lifetime.
