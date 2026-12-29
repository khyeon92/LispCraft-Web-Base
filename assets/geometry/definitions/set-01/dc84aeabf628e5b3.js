"use strict";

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
