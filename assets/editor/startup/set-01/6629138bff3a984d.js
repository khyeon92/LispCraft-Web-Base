"use strict";


const activeTextHeight=()=>findDrawingStyle(documentStyles?.text??[],documentStyles?.activeText)?.height||2.5;

const textStages={
 first:pointInput('문자 삽입점을 찍으세요.',captureFirst('height')),
 height:scalarInput(()=> '문자 높이 <'+activeTextHeight()+'>',(d,n)=>{d.height=positive(n,'문자 높이');return 'text';},{
  empty:'accept',defaultValue:activeTextHeight
 }),
 text:{kind:'text',allowSpaces:true,prompt:'문자 내용을 입력한 뒤 Enter.',empty:'required',
  accept:(d,s)=>doneAdd(TXT(d.first,s,d.height))}
};

registerCommand('-MTEXT',['T','-T','TEXT','DT','TT'],{start:'first',stages:textStages});

registerCommand('MTEXT',['MT'],{start:'first',stages:{...textStages,
 height:scalarInput(()=> '문자 높이 <'+activeTextHeight()+'>',(d,n)=>{
  d.height=positive(n,'문자 높이');openMultiline(d);return 'editor';
 },{empty:'accept',defaultValue:activeTextHeight}),
 editor:{kind:'text',allowSpaces:true,empty:'required',prompt:'여러 줄 문자를 입력한 뒤 적용하세요.',accept:(d,s)=>doneAdd({...TXT(d.first,s,d.height),mtext:true})}
}});

for(const kind of ['DIMLINEAR','DIMALIGNED']){
 editCommand(kind,{
  first:pointInput('첫 치수보조선 원점 또는 Enter로 객체 선택.',captureFirst('second'),{
   options:[{keys:['','O','OBJECT'],run:()=> 'object'}]
  }),
  object:entityInput('치수를 표시할 선·원·호 또는 폴리라인 구간을 클릭하세요.',(d,{e,p})=>{
   if(e.type==='CIRCLE'){
    d.circle=e;d.circleDirection=theta(e.a,p);return 'location';
   }
   const candidates=['LINE','ARC'].includes(e.type)?[e]:e.type==='LWPOLYLINE'?polySegments(e):[];
   const segment=candidates.sort((a,b)=>norm2(vv(p,onCurve(p,a)))-norm2(vv(p,onCurve(p,b))))[0];
   if(!segment)throw Error('선·원·호 또는 폴리라인 구간을 선택하세요.');
   d.first=segment.type==='ARC'?at(segment,segment.start):segment.a;
   d.second=segment.type==='ARC'?at(segment,segment.end):segment.b;return 'location';
  }),
  second:pointInput('두 번째 치수보조선 원점을 찍으세요.',(d,p)=>{d.second=p;return 'location';},{base:fromFirst}),
  ...dimensionPlacement('치수선 위치를 찍으세요.',(d,p)=>linearDimensionPreview(d,p,kind),{
   base:d=>d.second,label:' / [S 보조선 전환]',options:[{keys:['S','SUPPRESS'],run:d=>{d.hideExtensions=!d.hideExtensions;}}],
   entity:(d,p)=>{
    const {dim,a,b}=linearDimensionPreview(d,p,kind);
    return {entity:{type:'DIMENSION',kind,a,b,p,axis:dim.axis==='Y'?Math.PI/2:0,
     hideExtensions:d.hideExtensions,layer:'0'},follow:dim};
   }
  })
 });
}

editCommand('DIMCONTINUE',{first:pointInput('다음 치수보조선 원점을 찍으세요. Enter 종료.',(_,p)=>{
 if(!lastDim)throw Error('먼저 선형 또는 정렬 치수를 작성하세요.');
 const previous=lastDim;
 const {dim}=linearGraphics(previous.b,p,previous.p,previous.aligned,previous.axis);
 drawAdd({type:'DIMENSION',kind:previous.aligned?'DIMALIGNED':'DIMLINEAR',a:previous.b,b:p,p:previous.p,
  axis:previous.axis==='Y'?Math.PI/2:0,layer:'0'});
 lastDim=dim;
},{base:()=>lastDim?.b})});

editCommand('DIMANGULAR',{
 first:pointInput('각의 꼭짓점을 찍거나 [L 두 직선].',captureFirst('ray1'),{options:[{keys:['','L','LINE'],run:()=> 'line1'}]}),
 ray1:pointInput('첫 번째 방향의 점을 찍으세요.',(d,p)=>{d.ray1=p;return 'ray2';},{base:fromFirst}),
 ray2:pointInput('두 번째 방향의 점을 찍으세요.',(d,p)=>{d.ray2=p;return 'location';},{base:d=>d.ray1}),
 line1:entityInput('첫 번째 직선에서 치수를 놓을 방향 쪽을 클릭하세요.',(d,hit)=>{
  if(hit.e.type!=='LINE')throw Error('직선을 선택하세요.');
  d.angularLine=hit;return 'line2';
 }),
 line2:entityInput('두 번째 직선에서 치수를 놓을 방향 쪽을 클릭하세요.',(d,{e,p})=>{
  const a=d.angularLine;
  if(e.type!=='LINE'||e.id===a.e.id)throw Error('다른 직선을 선택하세요.');
  d.first=lineIntersection(a.e.a,unit(vv(a.e.a,a.e.b)),e.a,unit(vv(e.a,e.b)));
  d.ray1=onCurve(a.p,a.e);d.ray2=onCurve(p,e);
  unit(vv(d.first,d.ray1));unit(vv(d.first,d.ray2));return 'location';
 }),
 ...dimensionPlacement('각도 치수 위치를 찍으세요.',(d,p)=>({out:angularGraphics(d.first,d.ray1,d.ray2,p)}),{base:d=>d.ray2,
  entity:(d,p)=>({entity:{type:'DIMENSION',kind:'DIMANGULAR',a:d.first,b:d.ray1,c:d.ray2,p,layer:'0'}})
 })
});

for(const kind of ['DIMRADIUS','DIMARC','DIMCENTER','DIMDIAMETER']){
 const external=kind==='DIMRADIUS'||kind==='DIMDIAMETER';
 const stages={
  first:entityInput('대상 '+(kind==='DIMARC'?'호':'원 또는 호')+'를 클릭하세요.',(d,{e})=>{
   if(!['CIRCLE','ARC'].includes(e.type)||kind==='DIMARC'&&e.type!=='ARC')throw Error('지원하는 원 또는 호를 선택하세요.');
   if(kind==='DIMCENTER'){drawDimension(curveGraphics(kind,e));return done('중심 표시를 그렸습니다.');}
   d.target=e;return 'location';
  }),
  ...dimensionPlacement('치수 위치를 찍으세요.',(d,p)=>({out:curveGraphics(kind,d.target,p,!d.outsideOnly)}),{
   base:d=>d.target.a,label:external?' / [F 내부 치수선 전환]':'',
   options:external?[{keys:['F','FORCELINE'],run:d=>{d.outsideOnly=!d.outsideOnly;}}]:[],
   entity:kind==='DIMCENTER'?null:(d,p)=>({entity:{type:'DIMENSION',kind,a:d.target.a,
    b:kind==='DIMARC'?at(d.target,d.target.start):onCurve(p,d.target),p,
    ...(kind==='DIMARC'?{c:at(d.target,d.target.end)}:{}),outsideOnly:d.outsideOnly,layer:'0'}})
  })
 };
 if(kind==='DIMDIAMETER')registerCommand(kind,['DD'],{start:'first',stages});
 else editCommand(kind,stages);
}

registerCommand('PAN',['P'],{start:'first',stages:{
 first:pointInput('중간/오른쪽 버튼으로 끌거나 기준점을 찍으세요.',captureFirst('target')),
 target:pointInput('이동점을 찍으세요.',(d,p)=>{
  const [dx,dy]=vv(d.first,p);rememberView();ox+=dx*zoom;oy-=dy*zoom;return done();
 },{base:fromFirst})
}});

registerCommand('ZOOM',['Z'],{start:'factor',stages:{
 factor:scalarInput('배율 또는 [W 윈도우 / A 전체 / E 범위 / P 이전].',(_,n)=>{
  positive(n,'배율');rememberView();
  const p=s2w(width/2,height/2);
  zoom=Math.min(10000,Math.max(.00001,zoom*n));
  ox=width/2-p[0]*zoom;oy=height/2+p[1]*zoom;return done();
 },{parse:s=>Number(s.replace(/x$/i,'')),options:[
  {keys:['E','EXTENTS','A','ALL'],run:()=>{fit();return done();}},
  {keys:['P','PREVIOUS'],run:()=>{previousView();return done();}},
  {keys:['W','WINDOW'],run:()=> 'first'}
 ]}),
 first:pointInput('확대할 영역의 첫 모서리. 클릭하거나 드래그하세요.',captureFirst('corner'),{windowStart:true,unSnapped:true}),
 corner:pointInput('확대 영역의 반대 모서리.',(d,p)=>{
  if(Math.min(Math.abs(d.first[0]-p[0]),Math.abs(d.first[1]-p[1]))<1e-9)throw Error('가로와 세로가 있는 영역을 지정하세요.');
  rememberView();fitPoints([d.first,p],42);return done('영역을 확대했습니다.');
 },{base:fromFirst,unSnapped:true,preview:rectPreview((_,p)=>p)})
}});


registerCommand('GRIP',[],{internal:true,start:'location',stages:{
 location:pointInput('그립의 새 위치를 찍거나 좌표를 입력하세요.',(d,p)=>replaceGeometry([moveGrip(d.e,d.grip,p)]),{
  base:d=>d.grip.p,ortho:true,preview:(d,p)=>[curve(moveGrip(d.e,d.grip,p))]
 })
}});


"use strict";


const selectedCommand=(name,aliases,prompt,accept)=>registerCommand(name,aliases,{
 start:'selection',preselect:true,stages:{selection:selectionInput(prompt,accept)}
});

const newGeometry=(add,message)=>{
 drawAdd(...add);
 return done(message);
};

const appearance=e=>({layer:e.layer,aci:e.aci,rgb:e.rgb,lineType:e.lineType,lineWeight:e.lineWeight,entityLineScale:e.entityLineScale,transparency:e.transparency});

const sameAppearance=(a,b)=>JSON.stringify(appearance(a))===JSON.stringify(appearance(b));

const samePoint=(a,b)=>norm2(vv(a,b))<1e-8;


selectedCommand('EXPLODE',['X','EP'],'폭파할 평면 폴리라인을 선택하고 Enter.',(_,entities)=>{
 const polylines=entities.filter(e=>e.type==='LWPOLYLINE');
 if(!polylines.length)throw Error('폭파할 평면 폴리라인을 선택하세요.');
 const add=polylines.flatMap(e=>polySegments(e).map(segment=>({...segment,...appearance(e)})));
 applyGeometry({remove:polylines.map(e=>e.id),add});
 return done(polylines.length+'개 폴리라인을 선·호 '+add.length+'개로 폭파했습니다.');
});

registerCommand('JOIN',['J'],{start:'selection',preselect:true,stages:{
 selection:selectionInput('결합할 객체 또는 기준 객체를 선택하고 Enter.',(d,es)=>{
  d.source=es.find(e=>e.id===selected.values().next().value)??es[0];
  if(es.length>1)return joinSelected([d.source,...es.filter(e=>e.id!==d.source.id)]);
  return 'others';
 }),
 others:selectionInput('결합할 다른 객체를 선택하고 Enter.',(d,es)=>
  joinSelected([d.source,...es.filter(e=>e.id!==d.source.id)]))
}});

registerCommand('PEDIT',['PE'],{start:'entity',stages:{
 entity:entityInput('편집할 선·호·폴리라인을 클릭하세요.',(d,{e})=>{
  if(!['LINE','ARC','LWPOLYLINE'].includes(e.type))throw Error('선·호·폴리라인을 선택하세요.');
  d.target=e;selected=new Set([e.id]);return e.type==='LWPOLYLINE'?'action':'convert';
 }),
 convert:{kind:'text',prompt:'폴리라인으로 변환할까요? [Y/N] <Y>',empty:'accept',defaultValue:()=> 'Y',accept:(d,text,s)=>{
  if(/^N(?:O)?$/i.test(text))return done('폴리라인 변환을 취소했습니다.');
  if(!/^Y(?:ES)?$/i.test(text))throw Error('Y 또는 N을 입력하세요.');
  return editPolyline(d,joinPath([d.target]),s.transaction);
 }},
 action:{kind:'text',prompt:d=>'[J 결합 / '+(d.target.closed?'O 열기':'C 닫기')+' / R 방향 반전] · Enter 종료',accept:(d,text,s)=>{
  const key=text.toUpperCase(),e=d.target;
  if(key==='J'){
   if(e.closed)throw Error('닫힌 폴리라인을 먼저 여세요.');
   selected=new Set([e.id]);return 'join';
  }
  if(key==='C'||key==='O'){
   if(e.closed===(key==='C'))throw Error(key==='C'?'이미 닫힌 폴리라인입니다.':'이미 열린 폴리라인입니다.');
   const bulges=e.bulges?.map((b,i)=>i===e.vertices.length-1?0:b);
   const updated={...e,closed:key==='C',...(bulges?{bulges}:{})};
   if(meta?.originalIDs.has(e.id)&&curvedPoly(e))return editPolyline(d,updated,s.transaction);
   applyGeometry({replace:[updated]},s.transaction);d.target=updated;return;
  }
  if(key==='R'){
   const chain=reversedChain(chainPart(e.closed?{...e,closed:false}:e));
   const last=e.closed?-(e.bulges?.at(-1)??0):0;
   return editPolyline(d,{...e,vertices:chain.vertices,bulges:[...chain.bulges,last]},s.transaction);
  }
  throw Error('표시된 폴리라인 옵션을 선택하세요.');
 }},
 join:selectionInput('결합할 다른 객체를 선택하고 Enter.',(d,es,s)=>{
  const other=es.filter(e=>e.id!==d.target.id);
  if(!other.length)throw Error('결합할 다른 객체를 선택하세요.');
  const e=joinPath([d.target,...other],false);
  applyGeometry({remove:[d.target.id,...other.map(o=>o.id)],add:[e]},s.transaction);
  d.target=model.at(-1);selected=new Set([d.target.id]);return 'action';
 })
}});


registerCommand('POINT',['PO'],{start:'location',stages:{
 location:pointInput('점의 위치를 지정하세요.',(_,p)=>doneAdd({type:'POINT',a:p,layer:'0'}))
}});

const polygonVertices=(center,n,r,angle)=>Array.from({length:n},(_,i)=>at({a:center,r},angle+tau*i/n));

const polygonEntity=(vertices,closed=true)=>({type:'LWPOLYLINE',vertices,closed,layer:'0'});
