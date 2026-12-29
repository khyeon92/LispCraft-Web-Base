"use strict";

registerCommand('SETVAR',['SET'],{start:'variable',stages:{
 variable:listText('변수 이름 [GRIDMODE / SNAPMODE / ORTHOMODE / LTSCALE / OSMODE / PICKBOX / APERTURE].',(d,s)=>{
  d.name=s.toUpperCase();
  if(!Object.hasOwn(inputVariables,d.name)&&!['GRIDMODE','SNAPMODE','ORTHOMODE','LTSCALE'].includes(d.name))
   throw Error('지원하는 변수 이름을 입력하세요.');
  return 'value';
 }),
 value:scalarInput(d=>d.name+' 값.',(d,n)=>{
  if(Object.hasOwn(inputVariables,d.name))return inputVariables[d.name].set(n);
  if(d.name==='LTSCALE')return commands.get('LTSCALE').stages.factor.accept(d,n);
  if(n!==0&&n!==1)throw Error('0 또는 1을 입력하세요.');
  if(d.name==='GRIDMODE')grid=Boolean(n);
  if(d.name==='SNAPMODE')gridSnap=Boolean(n);
  if(d.name==='ORTHOMODE')ortho=Boolean(n);
  settings();return done(d.name+' = '+n);
 })
}});

const hatchEntity=loops=>({type:'HATCH',loops,layer:'0'});

registerCommand('HATCH',['H','BH','BHATCH','-H','-HATCH'],{start:'seed',stages:{
 seed:pointInput('SOLID 해치 내부점을 찍거나 [O 객체].',(_,p)=>{
  const objects=model.filter(e=>e.type==='CIRCLE'||e.type==='LWPOLYLINE'&&e.closed);
  const loops=[...objects.map(hatchBoundary),...closedLineLoops()];
  let best=null,smallest=Infinity;
  for(const loop of loops){
   if(!insideFill(hatchEntity([loop]),p))continue;
   const area=polyMetrics(loop).area;
   if(area>1e-9&&area<smallest){best=loop;smallest=area;}
  }
  if(!best)throw Error('닫힌 경계 안쪽을 클릭하세요.');
  return doneAdd(hatchEntity([best]),'선택한 내부를 채웠습니다.');
 },{options:[{keys:['O','OBJECT'],run:()=> 'object'}]}),
 object:entityInput('원 또는 닫힌 평면 폴리라인을 선택하세요.',(_,{e})=>doneAdd(hatchEntity([hatchBoundary(e)]),'경계 내부를 채웠습니다.'))
}});


registerCommand('DONUT',['DO'],{start:'inside',stages:{
 inside:scalarInput('안쪽 지름(mm) · 꽉 채우려면 0.',(d,n)=>{
  if(n<0)throw Error('0 이상을 입력하세요.');
  d.inside=n;return 'outside';
 }),
 outside:scalarInput('바깥쪽 지름(mm).',(d,n)=>{
  if(n<=d.inside)throw Error('안쪽보다 큰 바깥 지름을 입력하세요.');
  d.outside=n;return 'center';
 }),
 center:pointInput('중심점을 찍으세요. Enter 또는 Esc로 종료.',(d,p,s)=>{
  const loops=[circleLoop(p,d.outside/2)];
  if(d.inside)loops.push(circleLoop(p,d.inside/2));
  applyGeometry({add:[{...hatchEntity(loops),...currentStyle}]},s.transaction);
 },{preview:(d,p)=>[polyOutline(circleLoop(p,d.outside/2)),...(d.inside?[polyOutline(circleLoop(p,d.inside/2))]:[])]})
}});


const solidEntity=vertices=>({type:'SOLID',vertices,layer:'0'});

registerCommand('SOLID',['SO'],{start:'first',stages:{
 first:pointInput('채움 면의 첫 꼭짓점을 찍으세요.',captureFirst('second')),
 second:pointInput('두 번째 꼭짓점.',(d,p)=>{d.second=p;return 'third';},{base:fromFirst}),
 third:pointInput('세 번째 꼭짓점.',(d,p)=>{
  validate(solidEntity([d.first,d.second,p]));
  d.third=p;return 'fourth';
 },{base:d=>d.second,preview:(d,p)=>[[d.first,d.second,p,d.first]]}),
 fourth:pointInput('바깥 둘레의 네 번째 꼭짓점 · Enter로 삼각형.',(d,p)=>
  doneAdd(solidEntity([d.first,d.second,d.third,...(p?[p]:[])]),'채움 면을 만들었습니다.'),
 {base:d=>d.third,empty:'accept',preview:(d,p)=>[[d.first,d.second,d.third,p,d.first]]})
}});


for(const kind of ['XLINE','RAY']){
 const ray=kind==='RAY';
 const prompt=ray?'반직선의 시작점.':'구성선이 지날 점 또는 [H 수평 / V 수직 / A 각도].';
 const aliases=ray?[]:['XL'];
 const line=(a,b)=>({type:kind,a,b,layer:'0'});
 const orientation=dir=>(d,p)=>doneAdd(line(p,off(p,dir)));
 registerCommand(kind,aliases,{start:'first',stages:{
  first:pointInput(prompt,captureFirst('direction'),{
   options:ray?[]:[{keys:['H','HOR'],run:()=> 'horizontal'},{keys:['V','VER'],run:()=> 'vertical'},{keys:['A','ANG'],run:()=> 'angle'}]
  }),
  direction:pointInput('두 번째 통과점을 찍으세요. Enter 또는 Esc로 종료.',(d,p,s)=>{
   applyGeometry({add:[{...line(d.first,p),...currentStyle}]},s.transaction);
  },{base:fromFirst,ortho:true,preview:(d,p)=>samePoint(d.first,p)?[]:[constructionStroke(line(d.first,p))]}),
  horizontal:pointInput('수평 구성선의 통과점.',orientation([1,0])),
  vertical:pointInput('수직 구성선의 통과점.',orientation([0,1])),
  angle:scalarInput('구성선 각도(도).',(d,n)=>{d.angle=n*Math.PI/180;return 'pass';}),
  pass:pointInput('구성선의 통과점.',(d,p)=>orientation([Math.cos(d.angle),Math.sin(d.angle)])(d,p))
 }});
}

registerCommand('LC_PRINT_SELECTION',[],{
 internal:true,start:'selection',preselect:true,stages:{selection:selectionInput('인쇄할 객체를 선택한 뒤 Enter.',(_,entities)=>{
  selectedPrintPreview(entities);return done('33: 선택 객체 인쇄 미리보기.');
 })}
});


"use strict";

let propsKey='',propsDimStyles=null;

// Keep the CAD selection and all existing editing targets independent of these read-only aggregates.
const propertyEntityTypes=Object.freeze({
 LINE:['선','Line'],ARC:['호','Arc'],CIRCLE:['원','Circle'],LWPOLYLINE:['2D 폴리라인','2D polyline'],
 ELLIPSE:['타원','Ellipse'],TEXT:['한 줄 문자','Text'],MTEXT:['여러 줄 문자','Multiline text'],
 ATTRIB:['블록 속성','Block attribute'],ATTDEF:['속성 정의','Attribute definition'],
 DIMENSION:['치수','Dimension'],POINT:['점','Point'],XLINE:['구성선','Construction line'],
 RAY:['반직선','Ray'],SOLID:['채움 면','Solid'],HATCH:['솔리드 해치','Solid hatch'],INSERT:['블록','Block']
});

let propTotalsType='';

const propertyEntityType=e=>e.type==='TEXT'?(e.blockAttributeTag?'ATTRIB':
 e.sourceTextType==='ATTDEF'?'ATTDEF':(e.mtext||e.sourceTextType==='MTEXT')?'MTEXT':'TEXT'):e.type;

const propertyTypeName=key=>Object.hasOwn(propertyEntityTypes,key)?lcPair(...propertyEntityTypes[key]):key;

const propertyCount=n=>lcPair(n+'개',String(n));

const propertyLengthUnit=()=>meta?.workingUnit===1?'in':'mm';

const propertyTotalMetrics=Object.freeze({
 LINE:[['line-length','선 길이 합계','Total line length',1]],
 ARC:[['arc-length','호 길이 합계','Total arc length',1]],
 CIRCLE:[['circle-length','원 둘레 합계','Total circumference',1],
  ['circle-area','원 면적 합계','Sum of circle areas',2]],
 LWPOLYLINE:[['polyline-length','폴리라인 길이 합계','Total polyline length',1]]
});

let quickKey='';


"use strict";

const localFontCode=()=>document.getElementById('lc-opentype-parser').textContent;

let fontOutlineRequest=0;

registerCommand('TXTEXP',[],{start:'selection',preselect:true,stages:{selection:selectionInput('같은 TTF·OTF를 사용하는 일반 문자를 선택한 뒤 Enter.',(_,entities)=>{
 fontOutlinePrompt(entities);return done('글꼴을 선택하세요.');
})}});



"use strict";


"use strict";

const supportAddress='lispcraft.support@gmail.com';

const supportMaxFiles=5,supportMaxBytes=15*1024*1024;

const supportImageTypes=new Set(['image/png','image/jpeg','image/webp','image/gif']);

const supportLookup=id=>document.getElementById(id);

const supportWrap=b64=>b64.match(/.{1,76}/g)?.join('\r\n')??'';

const supportUtf8=value=>new TextEncoder().encode(value);

initSupportMail();


"use strict";

// Web-only presentation settings; retain the original WK.ini keys and DCL actions.
const dxfYears=new Map([[1015,2000],[1018,2004],[1021,2007],[1024,2010],[1027,2013],[1032,2018]]);

let defaultSaveFormat='dxf',drawingOrigin=null,originalSaveBusy=false;

let blockSave=null;

let dwgRequest=0,preparedDwg=null,preparedDxf=null;

const dwgOptions=new Map([['dwg2000',1015],['dwg2004',1018],['dwg2007',1021],['dwg2010',1024],['dwg2013',1027],['dwg2018',1032]]);

const dwgWritableTypes=new Set(['LINE','ARC','CIRCLE','LWPOLYLINE','POINT','TEXT']);

const fullImportedSave=()=>Boolean(meta&&!blockSave?.portable);

registerCommand('WBLOCK',['W','WB','-WBLOCK'],{start:'selection',preselect:true,stages:{
 selection:{...selectionInput('내보낼 객체를 선택하고 Enter. 전체 도면은 [D].',(d,entities)=>{
  if(meta)d.styles=blockSelectionStyles(entities);
  d.entities=entities;return 'base';
 }),options:[{keys:['D','DRAWING','*'],run:()=>{
  if(!meta&&!model.length)throw Error('내보낼 객체가 없습니다.');
  return saveDrawingBlock(model);
 }}]},
 base:pointInput('새 파일의 원점으로 사용할 기준점을 지정하세요. <0,0>',(d,base)=>
  saveDrawingBlock(d.entities.map(e=>moveEntity(e,base,point(0,0))),base,d.styles),{empty:'accept',defaultValue:()=>point(0,0)})
}});


// These two owned utilities use Windows htmlfile/COM in a desktop CAD.
// Expose only browser-approved handles; do not emulate arbitrary clipboard COM.
const dxtTypes=new Set(['LINE','ARC','CIRCLE','LWPOLYLINE']);

const dxtPoint=(e,t)=>[e.a[0]+e.r*Math.cos(t),e.a[1]+e.r*Math.sin(t)];

let dxtPreview=null;

const dxtColors={duplicate:'#fb7777',overlap:'#ffad62',open:'#fbe269',branch:'#f68ae9'};


// Product extraction intentionally stays browser-local. The source of members
// is the original DXT Lisp row, not an inferred window from an approximate font.
const dmgTypes=new Set(['LINE','ARC','CIRCLE','LWPOLYLINE','POINT','TEXT']);

const dmgFileCount=16,dmgBatchBytes=128*1024*1024;

if(typeof module!=='undefined')module.exports={dmgDrawingBounds,dmgPlan};
else registerCommand('DMG',[],{start:'choose',onStart:dmgStart,stages:{
 choose:{kind:'text',prompt:'DMG: 합칠 DXF 또는 DWG 파일을 선택하세요.',accept:()=>undefined},
 confirm:{kind:'text',empty:'accept',prompt:d=>'DMG: '+d.count+'개 파일 · 객체 '+d.added.length+'개 · 현재 도면 오른쪽에 배치. Enter 적용 / Esc 취소.',
  accept:(d,value)=>{
   if(value!==undefined)throw Error('Enter로 적용하거나 Esc로 취소하세요.');
   if(model!==d.currentModel||meta!==d.currentMeta||documentStyles!==d.currentStyles)throw Error('현재 도면이 바뀌었습니다. DMG를 다시 실행하세요.');
   applyGeometry({add:d.added,styles:d.styles});documentStyles=d.styles;fit();
   return done('DMG: '+d.count+'개 파일 · 객체 '+d.added.length+'개를 추가했습니다. 한 번에 되돌릴 수 있습니다.');
  }}
}});


"use strict";

const userCommandKey='draftops-command-workspace-v1';

const defaultRibbonGroups=['files','workflow','draw','edit','annotation','properties'];

const ribbonTitles={files:'파일',workflow:'작업 도구',draw:'그리기',edit:'수정',annotation:'주석',properties:'특성'};

const userShortcutName=/^[A-Z0-9가-힣_-]{1,24}$/u;

const directUiCommands=['DIMREF','UNDO','REDO','MREDO','COMMUNITY','PROFILE','OPTIONS','PROPERTIES','PROPERTIESCLOSE','COMMANDLINE',
 'OSNAP','ORTHO','GRID','FIT','SEL','PLOT','PREVIEW','REDRAW','REDRAWALL','REGENALL','CUSTOMIZE','ALIASEDIT',
 'NEW','QNEW','OPEN','SAVE','QSAVE','SAVEAS'];

// A profile created before these names were added may already use them as aliases.
// Additional toolbar controls register once, using stable keys. Layout storage only
// records positions; it does not recreate controls or route CAD commands itself.
let layoutBase=new Map(),layoutDraft=null,layoutDrag=null;

const layoutShortcutLimit=100;

const newWorkflowTools=new Set(['BASE:DXTAUDIT','BASE:TEXTTRANSLATE','BASE:DMG']);

const layoutQuickIds=['load','site-info','prop-toggle'],layoutQuickKeys=layoutQuickIds.map(id=>'BASE:'+id);


const compatibleAliasKeys=new Set(['NEW','QNEW','OPEN','SAVE','QSAVE','SAVEAS','ID','TEXTEDIT','ORTHO','MREDO','BREAKATPOINT']);

const isReservedCommandKey=key=>isNativeCommand(key)&&!compatibleAliasKeys.has(key);

let commandWorkspace={aliases:{},favorites:[],order:defaultRibbonGroups.slice(),hidden:[]};

let ribbonGroups;
