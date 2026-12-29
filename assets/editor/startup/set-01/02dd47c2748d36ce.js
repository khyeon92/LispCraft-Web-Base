"use strict";

let lcLanguage=(()=>{try{return localStorage.getItem(lcLanguageKey)==='en-US'?'en-US':'ko-KR';}catch{return 'ko-KR';}})();

const lcUi=s=>lcLanguage==='en-US'&&Object.hasOwn(lcEnglish,s)?lcEnglish[s]:s;

const lcPair=(ko,en)=>lcLanguage==='en-US'?en:ko;

const lcStaticChrome=[];


if(typeof document!=='undefined')captureLcChrome();

const commands=new Map(),commandNames=new Map();

let session=null,lastRectDims=null,lastCircleRadius=null,previousCommandSelection=[];

const isCommandNumber=s=>/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(s);

const done=(message='완료했습니다.',keepSelection=false)=>({done:message,keepSelection});

const pointInput=(prompt,accept,options={})=>({kind:'point',prompt,accept,...options});

const scalarInput=(prompt,accept,options={})=>({kind:'scalar',prompt,accept,...options});

const entityInput=(prompt,accept)=>({kind:'entity',prompt,accept});

const selectionInput=(prompt,accept)=>({kind:'selection',prompt,accept});

const fromFirst=d=>d.first;

const drawAdd=(...entities)=>applyGeometry({add:entities.map(e=>({...e,...currentStyle}))});

const captureFirst=next=>(d,p)=>{d.first=p;return next;};

const captureSources=next=>(d,entities)=>{d.sources=entities;return next;};

const doneAdd=(entity,message)=>{drawAdd(entity);return done(message);};

const rectPreview=corner=>(d,p)=>{
 const a=d.first,b=corner(d,p);
 return [[a,point(b[0],a[1]),b,point(a[0],b[1]),a]];
};

const rectCommit=corner=>(d,p)=>{
 const result=doneAdd(rectangle(d.first,corner(d,p)),'사각형을 만들었습니다.');
 if(d.width!=null)lastRectDims={width:d.width,height:d.height};
 return result;
};

registerCommand('RECTANG',['REC','REW','R2','RECTANGLE'],{start:'first',stages:{
 first:pointInput('사각형 첫 모서리를 찍거나 x,y 좌표를 입력하세요.',captureFirst('corner')),
 corner:pointInput('반대쪽 모서리 지정 또는 [D 치수].',rectCommit((_,p)=>p),{
  base:fromFirst,preview:rectPreview((_,p)=>p),
  options:[{keys:['D','DIMENSIONS'],run:()=> 'width'}]
 }),
 width:rectSize('width','height'),
 height:rectSize('height','placement'),
 placement:pointInput(d=>'배치할 방향을 찍으세요. 가로 '+numText(d.width)+' × 세로 '+numText(d.height)+' mm.',
  rectCommit(sizedCorner),{base:fromFirst,empty:'required',preview:rectPreview(sizedCorner)})
}});


const copyPreview=(d,p)=>[...d.sources.flatMap(e=>{
 const moved=moveEntity(e,d.first,p);
 return fillShape(moved)?fillOutlines(moved):[curve(moved)];
}),[d.first,p]];

registerCommand('COPY',['CC','CO','CP'],{start:'selection',preselect:true,stages:{
 selection:selectionInput('COPY: 복사할 객체를 선택하고 Enter를 누르세요.',captureSources('base')),
 base:pointInput('COPY: 기준점을 지정하세요.',captureFirst('target')),
 target:pointInput(d=>'COPY: '+(d.placed?'배치 '+d.placed+'회 · ':'')+'다음 위치 또는 Enter 종료.',(d,p,s)=>{
  if(norm2(vv(d.first,p))<1e-9)throw Error('기준점과 다른 위치를 지정하세요.');
  applyGeometry({add:d.sources.map(e=>moveEntity(e,d.first,p))},s.transaction);
  d.placed=(d.placed??0)+1;
 },{base:fromFirst,ortho:true,preview:copyPreview})
}});


registerCommand('PASTECLIP',[],{internal:true,start:'target',stages:{
 target:pointInput('클립보드 객체를 붙여넣을 위치를 찍으세요. Esc 취소.',(d,p)=>{
  if(!d.sources?.length)throw Error('도면 객체를 Ctrl+C 또는 Ctrl+X 한 뒤 Ctrl+V로 붙여넣으세요.');
  const add=d.sources.map(e=>moveEntity(e,d.first,p));
  applyGeometry({add});
  return done(add.length+'개 객체를 붙여넣었습니다.');
 },{base:fromFirst,ortho:true,preview:copyPreview,annotationPreview:true})
}});

registerCommand('LINE',['L'],{start:'first',stages:{
 first:pointInput('선의 시작점을 찍거나 x,y 좌표를 입력하세요.',captureFirst('end')),
 end:pointInput(d=>d.steps?.length?'다음 점 지정 또는 [C 닫기 / U 되돌리기] · Enter 종료':'끝점을 찍으세요.',addLine,{
  base:fromFirst,ortho:true,preview:(d,p)=>[[d.first,p]],options:[
   {keys:['U','UNDO'],run:undoLine},
   {keys:['C','CLOSE'],run:d=>{if((d.steps?.length??0)<2)throw Error('두 선 이상을 먼저 그리세요.');addLine(d,d.steps[0].from);return done('선을 닫았습니다.');}}
  ]
 })
}});

registerCommand('PLINE',['PL','POLYLINE'],{start:'first',stages:{
 first:pointInput('폴리라인 첫 점을 찍으세요.',(d,p)=>{d.vertices=[p];d.bulges=[];return 'vertex';}),
 vertex:pointInput('다음 꼭짓점 또는 [A 3점 호 / C 닫기 / U 점 취소] · Enter로 열린 폴리라인 확정.',(d,p)=>polylineVertex(d,p),{
  base:d=>d.vertices.at(-1),ortho:true,preview:(d,p)=>polylinePreview(d,p),options:[
   {keys:['','OPEN'],run:d=>finishPolyline(d,false)},
   {keys:['C','CLOSE'],run:d=>finishPolyline(d,true)},
   {keys:['A','ARC'],run:()=> 'arcMiddle'},
   {keys:['U','UNDO'],run:d=>{if(d.vertices.length>1){d.vertices.pop();d.bulges.pop();}}}
  ]
 }),
 arcMiddle:pointInput('호가 지날 중간점을 지정하세요.',(d,p)=>{d.middle=p;return 'arcEnd';},{base:d=>d.vertices.at(-1)}),
 arcEnd:pointInput('호의 끝점을 지정하세요.',(d,p)=>{
  polylineVertex(d,p,throughBulge(d.vertices.at(-1),d.middle,p));
  return 'vertex';
 },{base:d=>d.vertices.at(-1),preview:(d,p)=>polylinePreview(d,p,throughBulge(d.vertices.at(-1),d.middle,p))})
}});

const radiusStage=diameter=>pointInput(()=>
 (diameter?'지름':'반지름')+' 숫자를 입력하거나 끝점을 찍으세요.'+
 (lastCircleRadius==null?'':' <'+Number((lastCircleRadius*(diameter?2:1)).toPrecision(12))+'>'),(d,p)=>{
 const distance=typeof p==='number'?p:p?norm2(vv(d.first,p)):0;
 if(!(distance>0))throw Error('크기는 0보다 커야 합니다.');
 return commitCircle(circleOf(d.first,distance/(diameter?2:1)));
},{base:fromFirst,distance:true,empty:'accept',defaultValue:()=>lastCircleRadius==null?null:lastCircleRadius*(diameter?2:1),
 preview:(d,p)=>[curve(circleOf(d.first,norm2(vv(d.first,p))/(diameter?2:1)))],
 options:diameter?[]:[{keys:['D','DIAMETER'],run:()=> 'diameter'}]});

registerCommand('CIRCLE',['C'],{start:'first',stages:{
 first:pointInput('원의 중심점 또는 [2P 지름 양끝 / 3P 세 점 / TTR 접선·접선·반지름].',captureFirst('radius'),{options:[
  {keys:['2P','2'],run:()=> 'firstDiameter'},
  {keys:['3P','3'],run:()=> 'firstThrough'},
  {keys:['TTR','T'],run:()=> 'tangent1'}
 ]}),
 radius:radiusStage(false),diameter:radiusStage(true),
 firstDiameter:pointInput('지름의 첫 번째 끝점.',captureFirst('endDiameter')),
 endDiameter:pointInput('지름의 두 번째 끝점 또는 방향을 가리킨 뒤 지름 입력.',(d,p)=>{
  const u=vv(d.first,p);return commitCircle(circleOf(off(d.first,u,.5),norm2(u)/2));
 },{base:fromFirst,ortho:true,preview:(d,p)=>[curve(circleOf(off(d.first,vv(d.first,p),.5),norm2(vv(d.first,p))/2))]}),
 firstThrough:pointInput('원이 지날 첫 점.',captureFirst('secondThrough')),
 secondThrough:pointInput('원이 지날 두 번째 점.',(d,p)=>{d.middle=p;return 'thirdThrough';},{base:fromFirst}),
 thirdThrough:pointInput('원이 지날 세 번째 점.',(d,p)=>commitCircle(circleThrough(d.first,d.middle,p)),
 {base:d=>d.middle,preview:(d,p)=>[curve(circleThrough(d.first,d.middle,p))]}),
 tangent1:tangentObject('tangent2','firstTangent'),
 tangent2:tangentObject('tangentRadius','secondTangent'),
 tangentRadius:scalarInput('두 객체에 접하는 원의 반지름(mm).',(d,r)=>commitCircle(tangentCircle(d.firstTangent,d.secondTangent,r)))
}});

registerCommand('ARC',[],{start:'first',stages:{
 first:pointInput('호의 중심점 또는 [S 시작점 방식].',captureFirst('start'),{options:[{keys:['S','START'],run:()=> 'startChord'}]}),
 start:pointInput('호의 시작점을 찍으세요.',(d,p)=>{
  if(norm2(vv(d.first,p))<1e-8)throw Error('중심과 다른 점을 선택하세요.');
  d.start=p;return 'end';
 },{base:fromFirst,preview:(d,p)=>[[d.first,p]]}),
 end:pointInput('호가 끝날 방향을 찍으세요(반시계).',(d,p)=>doneAdd(arcFromPoints(d,p)),{
  base:d=>d.start,preview:(d,p)=>[curve(arcFromPoints(d,p))]
 }),
 startChord:pointInput('호의 시작점을 찍으세요.',captureFirst('endChord')),
 endChord:pointInput('[E]를 누르거나 호의 끝점을 지정하세요.',(d,p)=>{
  unit(vv(d.first,p));d.end=p;return 'arcRadiusOption';
 },{base:fromFirst,options:[{keys:['E','END'],run:()=> 'endChord'}],preview:(d,p)=>[[d.first,p]]}),
 arcRadiusOption:scalarInput('[R]을 누르거나 반지름을 직접 입력하세요(음수는 장호).',(d,r)=>doneAdd(radiusArc(d,r,mouse)),{
  options:[{keys:['R','RADIUS'],run:()=> 'arcRadius'}]
 }),
 arcRadius:scalarInput('호 반지름(mm). 마우스로 호가 놓일 쪽을 지정하세요.',(d,r)=>doneAdd(radiusArc(d,r,mouse)),{
  preview:(d,p)=>isCommandNumber(cmd.value.trim())?[curve(radiusArc(d,Number(cmd.value),p))]:[]
 })
}});

registerCommand('DIST',['DI'],{start:'first',stages:{
 first:pointInput('첫 점을 찍어 거리를 측정하세요.',captureFirst('end')),
 end:pointInput('두 번째 점을 찍으세요.',(d,p)=>done('거리 '+norm2(vv(d.first,p)).toFixed(4)+' mm'),{
  base:fromFirst,preview:(d,p)=>[[d.first,p]]
 })
}});


/* LispCraft optional read-only intersection check.
 * Includes CADCraft v0.21.0 CADCraft geometry © upstream contributors (MIT OR Apache-2.0).
 * See the accompanying notices/ files; only the XCHECK command uses this engine.
 */
let lcIntersectInstance;

registerCommand('XCHECK',[],{start:'first',stages:{
 first:entityInput('교차점 검증: 직선·원·원호 중 하나를 고르세요.',(d,{e})=>{
  if(!['LINE','CIRCLE','ARC'].includes(e.type))throw Error('직선·원·원호 중 하나를 고르세요.');
  d.firstObject=e;return 'second';
 }),
 second:entityInput('다른 객체를 고르세요. 직선은 하나 이상 필요합니다.',(d,{e})=>{
  const xy=lcCheckIntersection(d.firstObject,e);
  return done(xy.length?'교차점 검증 · '+xy.length+'점 · '+xy.map(p=>'('+pp(p)+')').join(' / '):
   '교차점 검증 · 유일한 교차점이 없습니다. (평행·중첩 포함)',true);
 })
}});


registerCommand('ID',[],{start:'point',stages:{
 point:pointInput('좌표를 확인할 점을 지정하세요.',(_,p)=>done('X = '+p[0].toFixed(coordPrecision)+' · Y = '+p[1].toFixed(coordPrecision)+' · Z = '+(p[2]??0).toFixed(coordPrecision)),{empty:'required'})
}});


"use strict";

let lastDim=null;

const editAliases=name=>Object.keys(EXTRA_ALIASES).filter(key=>EXTRA_ALIASES[key]===name);

const editCommand=(name,stages,start='first',preselect=false)=>
 registerCommand(name,editAliases(name),{start,stages,preselect});

const selectObjects=selectionInput('객체를 선택한 뒤 Enter를 누르세요.',captureSources('base'));

const replaceGeometry=replace=>{applyGeometry({replace});return done();};

const addGeometry=add=>{applyGeometry({add});return done();};

const positive=(n,label)=>{if(!(n>0))throw Error(label+'에 0보다 큰 값을 입력하세요.');return n;};


editCommand('MOVE',{
 selection:selectObjects,
 base:pointInput('이동 기준점을 지정하세요.',captureFirst('target')),
 target:pointInput('이동할 점을 지정하세요.',(d,p)=>replaceGeometry(d.sources.map(e=>moveEntity(e,d.first,p))),{
  base:fromFirst,ortho:true,preview:copyPreview,annotationPreview:true
 })
},'selection',true);
