"use strict";

editCommand('MIRROR',{
 selection:selectObjects,
 base:pointInput('대칭축의 첫 점을 찍으세요.',captureFirst('axis')),
 axis:pointInput('대칭축의 두 번째 점을 찍으세요.',(d,p)=>{
  d.mirrored=mirroredGeometry(d,p);d.axisEnd=p;return 'retain';
 },{base:fromFirst,ortho:true,preview:(d,p)=>[[d.first,p]],geometryPreview:mirroredGeometry}),
 retain:{kind:'text',fixedPreview:true,preview:d=>[[d.first,d.axisEnd]],geometryPreview:d=>d.mirrored,prompt:'원본을 지울까요? [Y/N] <N>',empty:'accept',defaultValue:()=> 'N',accept:(d,s)=>{
  if(/^Y(?:ES)?$/i.test(s))return replaceGeometry(d.mirrored);
  if(/^N(?:O)?$/i.test(s))return addGeometry(d.mirrored);
  throw Error('Y 또는 N을 입력하세요.');
 }}
},'selection',true);

editCommand('ROTATE',{
 selection:selectObjects,
 base:pointInput('회전 기준점을 지정하세요.',captureFirst('amount')),
 amount:pointInput(d=>'회전 각도나 방향점 또는 [C 복사 / R 참조]'+(d.copy?' · 복사 중':''),(d,p)=>{
  return rotateAngle(d,rotationInputAngle(d,p));
 },{base:fromFirst,distance:true,options:rotationOptions(),previewValue:rotationPreviewValue,geometryPreview:(d,p)=>rotatedGeometry(d,rotationInputAngle(d,p))}),
 ref1:pointInput('현재 각도를 숫자로 입력하거나 기준선의 첫 점.',(d,p)=>{
  if(typeof p==='number')return referenceAngle(d,p);
  d.refPoint=p;return 'ref2';
 },{distance:true}),
 ref2:pointInput('기준선의 두 번째 점.',(d,p)=>{
  unit(vv(d.refPoint,p));return referenceAngle(d,theta(d.refPoint,p)*180/Math.PI);
 },{base:d=>d.refPoint,preview:(d,p)=>[[d.refPoint,p]]}),
 newAngle:pointInput('새 각도나 방향점을 지정하거나 [P 두 점].',(d,p)=>{
  return rotateAngle(d,rotationInputAngle(d,p));
 },{base:fromFirst,distance:true,options:[{keys:['P','POINTS'],run:()=> 'new1'}],previewValue:rotationPreviewValue,geometryPreview:(d,p)=>rotatedGeometry(d,rotationInputAngle(d,p))}),
 new1:pointInput('새 방향의 첫 점.',(d,p)=>{d.refPoint=p;return 'new2';}),
 new2:pointInput('새 방향의 두 번째 점.',(d,p)=>{
  return rotateAngle(d,rotationInputAngle(d,p,d.refPoint));
 },{base:d=>d.refPoint,preview:(d,p)=>[[d.refPoint,p]],geometryPreview:(d,p)=>rotatedGeometry(d,rotationInputAngle(d,p,d.refPoint))})
},'selection',true);

editCommand('SCALE',{
 selection:selectObjects,
 base:pointInput('축척 기준점을 지정하세요.',captureFirst('amount')),
 amount:scalarInput('양수 축척 배율을 입력하거나 [R 참조]를 선택하세요.',scaleByFactor,{options:[{keys:['R','REFERENCE'],run:()=> 'refStart'}]}),
 refStart:pointInput('기준 길이를 입력하거나 기준 거리의 첫 점을 지정하세요.',(d,p)=>{
  if(typeof p==='number'){d.originalLength=positive(p,'기준 길이');return 'newLength';}
  d.measureFrom=p;return 'refEnd';
 },{distance:true}),
 refEnd:pointInput('기준 거리의 두 번째 점을 지정하세요.',(d,p)=>{
  d.originalLength=positive(norm2(vv(d.measureFrom,p)),'기준 길이');return 'newLength';
 },{base:d=>d.measureFrom,preview:(d,p)=>[[d.measureFrom,p]]}),
 newLength:pointInput('새 길이 또는 기준점으로부터의 점을 입력하거나 [P 두 점].',(d,p)=>{
  return scaleByFactor(d,(typeof p==='number'?p:norm2(vv(d.first,p)))/d.originalLength);
 },{base:fromFirst,distance:true,options:[{keys:['P','POINTS'],run:()=> 'newFrom'}]}),
 newFrom:pointInput('새 거리의 첫 점을 지정하세요.',(d,p)=>{d.measureFrom=p;return 'newTo';}),
 newTo:pointInput('새 거리의 두 번째 점을 지정하세요.',(d,p)=>scaleByFactor(d,norm2(vv(d.measureFrom,p))/d.originalLength),
  {base:d=>d.measureFrom,preview:(d,p)=>[[d.measureFrom,p]]})
},'selection',true);

editCommand('ERASE',{selection:selectionInput('삭제할 객체를 선택하고 Enter를 누르세요.',(_,entities)=>{
 applyGeometry({remove:entities.map(e=>e.id)});return done();
})},'selection',true);


const offsetTypes=new Set(['LINE','ARC','CIRCLE','LWPOLYLINE','XLINE','RAY']);

const offsetModes={distance:null,erase:false,layer:'source'};

const offsetExit={keys:['X','EXIT'],run:()=>done()};

const offsetUndoOption={keys:['U','UNDO'],run:offsetUndo};

const offsetSide=d=>d.distance==='through'?'through':'side';

const offsetPreview=(d,p)=>[curve(offsetResult(d.target,d.distance,p))];

const offsetSideOptions=[offsetExit,offsetUndoOption,
 {keys:['M','MULTIPLE'],run:d=>{d.multiple=true;} }];

editCommand('OFFSET',{
 first:scalarInput(()=>('간격 입력 또는 [T 통과점 / E 원본 삭제 / L 레이어]'+
  (offsetModes.distance==null?'':' <'+(offsetModes.distance==='through'?'통과점':numText(offsetModes.distance))+'>')),(d,n)=>{
  Object.assign(d,offsetModes,{distance:n==='through'?n:positive(n,'간격')});
  offsetModes.distance=d.distance;return 'entity';
 },{options:[
  {keys:['T','THROUGH'],run:d=>{Object.assign(d,offsetModes,{distance:'through'});offsetModes.distance='through';return 'entity';}},
  {keys:['E','ERASE'],run:()=> 'erase'},{keys:['L','LAYER'],run:()=> 'layer'},offsetExit,
  {keys:[''],run:d=>{if(offsetModes.distance==null)return done();Object.assign(d,offsetModes);return 'entity';}}
 ]}),
 erase:{kind:'text',prompt:()=>('원본을 지울까요? [Y 예 / N 아니오] <'+(offsetModes.erase?'Y':'N')+'>'),
  empty:'accept',defaultValue:()=>offsetModes.erase?'Y':'N',accept:(_,s)=>{
   if(!/^(Y(?:ES)?|N(?:O)?)$/i.test(s))throw Error('Y 또는 N을 입력하세요.');
   offsetModes.erase=/^Y/i.test(s);return 'first';
  }},
 layer:{kind:'text',prompt:()=>('새 객체의 레이어 [C 현재 / S 원본] <'+(offsetModes.layer==='current'?'C':'S')+'>'),
  empty:'accept',defaultValue:()=>offsetModes.layer==='current'?'C':'S',accept:(_,s)=>{
   if(!/^(C(?:URRENT)?|S(?:OURCE)?)$/i.test(s))throw Error('C 또는 S를 입력하세요.');
   offsetModes.layer=/^C/i.test(s)?'current':'source';return 'first';
  }},
 entity:{...entityInput('간격띄울 객체를 선택하세요. [U 되돌리기 / X 종료]',(d,{e})=>{
  if(!offsetTypes.has(e.type))throw Error('간격띄우기를 지원하는 객체를 선택하세요.');
  d.target=e;d.multiple=false;return offsetSide(d);
 }),options:[offsetUndoOption,offsetExit]},
 side:pointInput(d=>'방향을 찍으세요. [M 다중 / U 되돌리기 / X 종료]'+(d.multiple?' · 다중':''),offsetAdd,
  {unSnapped:true,preview:offsetPreview,options:offsetSideOptions}),
 through:pointInput(d=>'새 객체가 지날 점을 찍으세요. [M 다중 / U 되돌리기 / X 종료]'+(d.multiple?' · 다중':''),offsetAdd,
  {preview:offsetPreview,options:offsetSideOptions})
});

const boundaryType=e=>['LINE','CIRCLE','ARC','LWPOLYLINE','XLINE','RAY'].includes(e.type);

const cutModes={TRIM:'quick',EXTEND:'quick'};

const trimBoundsCache=new WeakMap();

const trimBoundsCross=(a,b)=>!a||!b||a[0]<=b[2]+1e-8&&b[0]<=a[2]+1e-8&&a[1]<=b[3]+1e-8&&b[1]<=a[3]+1e-8;

const cutTarget=(e,kind)=>e.type==='LINE'||e.type==='ARC'||kind==='TRIM'&&['CIRCLE','LWPOLYLINE'].includes(e.type);

for(const [kind,label] of [['TRIM','자를'],['EXTEND','연장할']]){
 const pickBoundary=selectionInput('경계를 선택하고 Enter · 빈 선택은 전체 · [M 모드 / Q 빠른].',(d,es)=>{
  if(es.some(e=>!boundaryType(e)))throw Error('경계로 쓸 선·원·호·폴리라인만 선택하세요.');
  d.boundaryIDs=new Set(es.map(e=>e.id));d.ready=true;selected.clear();return 'entity';
 });
 pickBoundary.options=[{keys:[''],run:d=>{
  const es=model.filter(e=>selected.has(e.id));
  if(es.length)return pickBoundary.accept(d,es);
  d.boundaryIDs=null;d.ready=true;return 'entity';
 }},{keys:['M','MODE'],run:()=> 'mode'},{keys:['Q','QUICK'],run:d=>quick(d)}];
 const chooseMode={kind:'text',prompt:'[Q 빠른 / S 표준] 모드를 선택하세요.',empty:'required',accept:(d,s)=>{
  if(/^S(?:TANDARD)?$/i.test(s))return standard(d);
  if(/^Q(?:UICK)?$/i.test(s))return quick(d);
  throw Error('Q 또는 S를 입력하세요.');
 }};
 const standard=d=>{cutModes[kind]='standard';d.boundaryIDs=null;return 'boundary';};
 const quick=d=>{cutModes[kind]='quick';d.boundaryIDs=null;selected.clear();return 'entity';};
 const entity=entityInput(d=>(d.feedback?d.feedback+' · ':'')+label+' 구간 클릭'+(kind==='TRIM'?' 또는 드래그':'')+' · [M 모드 / S 표준 / C 교차 창] · '+(!d.ready&&kind==='TRIM'?'Enter 전체 경계':'Enter 종료.'),(d,hit)=>{
  d.ready=true;applyGeometry(geometryCut(d,hit,kind));d.feedback='';
 });
 if(kind==='TRIM')entity.dragFence=fenceTrim;
 entity.options=[{keys:['M','MODE'],run:()=> 'mode'},{keys:['S','STANDARD'],run:standard},
  {keys:['Q','QUICK'],run:quick},{keys:['C','CROSSING'],run:()=> 'cross1'},
  {keys:[''],run:d=>{
   if(d.ready)return done('명령을 종료했습니다.');
   d.ready=true;d.feedback='전체 경계 사용';
  }}];
 const definition={get start(){return cutModes[kind]==='standard'?'boundary':'entity';},stages:{
  entity,boundary:pickBoundary,mode:chooseMode,
  cross1:pointInput('교차 창 첫 모서리를 클릭하거나 드래그하세요.',(d,p)=>{d.corner=p;return 'cross2';},{windowStart:true,unSnapped:true}),
  cross2:pointInput('교차 창 두 번째 모서리.',(d,p)=>crossTrim(d,p,kind),{
   base:d=>d.corner,unSnapped:true,preview:(d,p)=>[[d.corner,point(p[0],d.corner[1]),p,point(d.corner[0],p[1]),d.corner]]
  })
 }};
 registerCommand(kind,editAliases(kind),definition);
}

editCommand('LENGTHEN',{
 first:{...entityInput('대상 선·호를 클릭하여 길이 확인 / [DE 증감 / T 전체].',(d,{e})=>{
  d.length=lengthenLength(e);
 }),prompt:d=>(d.length==null?'대상 선·호를 클릭하여 길이 확인.':'길이 '+numText(d.length)+' mm.')+' [DE 증감 / T 전체]',
 typed:(d,s)=>lengthenAmount(d,s),options:[
  {keys:['DE','DELTA','IN','INCREMENT'],run:d=>{d.total=false;return 'amount';}},
  {keys:['T','TOTAL'],run:d=>{d.total=true;return 'amount';}}
 ]},
 amount:{...entityInput(d=>(d.total?'변경 후 전체 길이':'증가량')+'(mm)를 입력하세요.',()=>{
  throw Error('값을 입력한 뒤 변경할 끝을 클릭하세요.');
 }),typed:(d,s)=>lengthenAmount(d,s)},
 entity:entityInput('길이를 바꿀 객체의 끝을 클릭하거나 Enter로 끝냅니다.',(d,{e,p})=>{applyGeometry({replace:[lengthenResult(e,p,d.total,d.amount)]});})
});


const filletPickable=e=>e&&['LINE','CIRCLE'].includes(e.type);

registerCommand('FILLET',['F'],{start:'first',stages:{
 first:{...entityInput(d=>'첫 번째 직선·원을 클릭하거나 [R 반지름 / T 자르기]를 입력하세요. <'+(d.radius??filletRadius)+'>',(d,{e,p})=>{
  if(!filletPickable(e))throw Error('필렛할 직선 또는 원을 선택하세요.');
  d.source=e;d.pick=p;return 'second';
 }),options:[{keys:['R','RADIUS'],run:()=> 'radius'},{keys:['T','TRIM'],run:()=> 'trim'}]},
 radius:scalarInput('필렛 반지름을 입력하세요. 직선끼리 0이면 모서리를 맞춥니다.',(d,n)=>{
  if(n<0)throw Error('반지름은 0 이상이어야 합니다.');
  d.radius=filletRadius=n;return 'first';
 },{empty:'accept',defaultValue:()=>filletRadius}),
 trim:{...entityInput('필렛 자르기 모드 [T 자르기 / N 자르지 않음] · 원은 항상 유지됩니다.',()=>{throw Error('T 또는 N을 입력하세요.');}),options:[
  {keys:['T','TRIM'],run:()=>{filletTrim=true;return 'first';}},
  {keys:['N','NOTRIM'],run:()=>{filletTrim=false;return 'first';}}
 ]},
 second:{...entityInput('두 번째 직선·원에서 원하는 접점 쪽을 클릭하세요.',(d,{e,p})=>{
  if(!filletPickable(e)||e.id===d.source.id)throw Error('다른 직선 또는 원을 선택하세요.');
  applyGeometry(filletEntities(d.source,d.pick,e,p,d.radius??filletRadius,filletTrim));return done();
 }),preview:(d,p)=>{
  const e=hit(p);
  if(!filletPickable(e)||e.id===d.source.id)return [];
  const patch=filletEntities(d.source,d.pick,e,p,d.radius??filletRadius,filletTrim);
  return [...patch.replace,...(patch.add??[])].map(curve);
 }}
}});

let filletRadius=0,filletTrim=true;
