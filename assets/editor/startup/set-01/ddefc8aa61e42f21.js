"use strict";


registerCommand('ALIGN',['AL'],{start:'selection',preselect:true,stages:{
 selection:selectionInput('정렬할 객체를 선택하고 Enter.',captureSources('source1')),
 source1:pointInput('첫 번째 원본점.',captureFirst('destination1')),
 destination1:pointInput('첫 번째 대상점.',(d,p)=>{d.destination=p;return 'source2';},{base:fromFirst}),
 source2:pointInput('두 번째 원본점.',(d,p)=>{
  d.sourceDelta=vv(d.first,p);unit(d.sourceDelta);return 'destination2';
 },{base:fromFirst}),
 destination2:pointInput('두 번째 대상점.',(d,p)=>{
  d.destinationDelta=vv(d.destination,p);unit(d.destinationDelta);return 'scale';
 },{base:d=>d.destination}),
 scale:{kind:'text',prompt:'대상점의 거리에 맞게 축척하시겠습니까? [Y/N] <N>',empty:'accept',defaultValue:()=> 'N',accept:(d,text)=>{
  if(!/^[YN]$/i.test(text))throw Error('Y 또는 N을 입력하세요.');
  const slope=v=>Math.atan2(v[1],v[0]);
  const angle=slope(d.destinationDelta)-slope(d.sourceDelta);
  const scale=/^Y$/i.test(text)?norm2(d.destinationDelta)/norm2(d.sourceDelta):1;
  return replaceGeometry(d.sources.map(e=>{
   const rotated=moveEntity(e,d.first,d.first,'ROTATE',angle);
   return moveEntity(moveEntity(rotated,d.first,d.first,'SCALE',scale),d.first,d.destination);
  }));
 }}
}});

registerCommand('STRETCH',['S'],{start:'first',stages:{
 first:pointInput('오른쪽에서 왼쪽으로 늘일 끝점·꼭짓점 또는 원 중심을 둘러싸세요. 클릭 또는 드래그.',captureFirst('corner'),{windowStart:true,unSnapped:true}),
 corner:pointInput('교차 영역의 반대 모서리를 찍으세요.',(d,p)=>{
  d.parts=p[0]<d.first[0]&&p[1]!==d.first[1]?stretchSelection(d.first,p):[];
  selected=new Set(d.parts.map(({e})=>e.id));
  if(!d.parts.length){
   err(p[0]>=d.first[0]?'늘이기는 오른쪽에서 왼쪽으로 교차 선택하세요. 첫 모서리부터 다시 지정하세요.':
    '늘일 끝점·꼭짓점 또는 이동할 중심이 없습니다. 첫 모서리부터 다시 지정하세요.');
   return 'first';
  }
  return 'base';
 },{
  base:fromFirst,unSnapped:true,preview:rectPreview((_,p)=>p)
 }),
 base:pointInput(d=>d.parts.length+'개 객체 선택 · 늘이기 기준점을 지정하세요.',(d,p)=>{
  if(p){d.base=p;return 'target';}
 },{empty:'accept'}),
 target:pointInput('늘이기 대상점.',(d,p)=>{
  if(samePoint(d.base,p))throw Error('기준점과 다른 대상점을 지정하세요.');
  return replaceGeometry(stretchTargets(d,p));
 },{base:d=>d.base,ortho:true,geometryPreview:stretchTargets})
}});


selectedCommand('SELECT',[],'객체를 선택하고 Enter.',(_,es)=>done(es.length+'개 객체를 선택했습니다.',true));

registerCommand('QSELECT',['QS','FILTER','FIL'],{start:'filter',stages:{
 filter:listText('객체 유형(예: LINE) 또는 [L 레이어].',(_,text)=>{
  const type=text.toUpperCase();
  if(type==='L'||type==='LAYER')return 'layer';
  if(!['LINE','ARC','CIRCLE','LWPOLYLINE','TEXT','POINT','ELLIPSE','SOLID','HATCH','XLINE','RAY','DIMENSION','ALL','*'].includes(type))throw Error('유효한 객체 유형을 입력하세요.');
  selected=new Set(model.filter(e=>e.type===type||type==='ALL'||type==='*').map(e=>e.id));
  return done(selected.size+'개 객체를 선택했습니다.',true);
 }),
 layer:listText('선택할 레이어 이름.',(_,text)=>{
  selected=new Set(model.filter(e=>e.layer.toUpperCase()===text.toUpperCase()).map(e=>e.id));
  return done(selected.size+'개 객체를 선택했습니다.',true);
 },true)
}});

registerCommand('LAYER',['LA','-LA','-LAYER'],{start:'name',stages:{
 name:listText('현재 레이어 이름을 입력하세요. 선택 객체가 있으면 해당 객체에 적용합니다.',(_,text)=>{
  const layer=layerValue(text);
  if(selected.size)applyGeometry({replace:model.filter(e=>selected.has(e.id)).map(e=>({...e,layer}))});
  else currentStyle={...currentStyle,layer};
  return done('레이어 '+layer+'를 적용했습니다.');
 },true)
}});

for(const [name,alias,set] of [['COLOR',['COL'],withColor],['LINETYPE',['LT','-LT','-LINETYPE'],withLineType]]){
 registerCommand(name,alias,{start:'value',stages:{
  value:listText(name==='COLOR'?'ACI 번호 (0~256) 또는 #RRGGBB.':'선 종류 이름 (예: DASHED, BYLAYER).',(_,text)=>{
   if(name==='LINETYPE'){
    text=text.toUpperCase();
    if(!Object.hasOwn(TYPE_LABEL,text)&&!Object.hasOwn(meta?.ltPatterns??{},text))
     throw Error('도면에 정의된 선 종류 이름을 입력하세요.');
   }
   if(selected.size)applyGeometry({replace:model.filter(e=>selected.has(e.id)).map(e=>set(e,text))});
   else currentStyle=set(currentStyle,text);
   return done('특성을 적용했습니다.');
  },name==='LINETYPE')
 }});
}

selectedCommand('CHANGE',['CH','CG'],'특성을 바꿀 객체를 선택하고 Enter.',(_,es)=>{
 setProps(true);return done(es.length+'개 객체의 특성을 열었습니다.',true);
});

registerCommand('DDEDIT',['DE','ED','TEXTEDIT'],{start:'entity',stages:{
 entity:entityInput('수정할 문자 또는 치수를 클릭하세요.',(d,{e})=>{
  if(!['TEXT','DIMENSION'].includes(e.type))throw Error('편집할 문자 또는 치수를 선택하세요.');
  if(e.type==='TEXT'&&e.preservedText&&meta?.protectedIDs.has(e.id))throw Error('다른 객체에서 참조하는 문자는 편집할 수 없습니다.');
  d.target=e;
  if(e.type==='TEXT'&&(e.mtext||e.preservedText||d.openEditor)){openMultiline(e,e.sourceTextType==='TEXT'||!e.mtext);return 'editor';}
  return 'text';
 }),
 editor:{kind:'text',allowSpaces:true,empty:'required',prompt:'문자를 수정한 뒤 적용하세요.',accept:(d,s)=>{
  if(d.target.textContentOnly&&/%%|%</.test(s))throw Error('이 원본 문자에는 일반 텍스트만 입력하세요.');
  if(d.target.rawText!=null){
   if(/[\x00-\x09\x0b-\x1f]/.test(s))throw Error('원본 서식 창에는 제어 문자를 입력할 수 없습니다.');
   const rawText=s.replace(/\n/g,'\\P');
   const text=d.target.sourceTextType==='MTEXT'?visiblePreservedMtext(rawText):decEsc(rawText);
   return replaceGeometry([{...d.target,rawText,text}]);
  }
  return replaceGeometry([{...d.target,text:s}]);
 }},
 text:listText(d=>'새 문자 내용을 입력하세요. 현재 값: '+(d.target.textOverride??d.target.text??'<>'),(d,text)=>replaceGeometry([{...d.target,[d.target.type==='DIMENSION'?'textOverride':'text']:text}]),true)
}});


// Text translation is opt-in. Never send drawing content, run a page translator,
// or silently swap an engineering value. Rich CAD formatting stays untouched.
const textTranslateGlossary=new Map([
 ['FRONT VIEW','정면도'],['REAR VIEW','배면도'],['BACK VIEW','배면도'],
 ['TOP VIEW','평면도'],['BOTTOM VIEW','저면도'],['SIDE VIEW','측면도'],
 ['LEFT SIDE VIEW','좌측면도'],['RIGHT SIDE VIEW','우측면도'],
 ['SECTION VIEW','단면도'],['CROSS SECTION','단면도'],['DETAIL VIEW','상세도'],
 ['ISOMETRIC VIEW','등각도'],['FLAT PATTERN','전개도'],['BEND LINE','절곡선'],
 ['CUT LINE','절단선'],['CENTER LINE','중심선'],['HIDDEN LINE','숨은선'],
 ['MATERIAL','재질'],['THICKNESS','두께'],['QUANTITY','수량'],['SCALE','축척'],
 ['DRAWING NO.','도면 번호'],['PART NO.','부품 번호'],['REVISION','개정'],
 ['GENERAL TOLERANCE','일반 공차'],['BEND RADIUS','절곡 반경'],['DIAMETER','직경'],
 ['REMOVE ALL BURRS','버를 모두 제거하세요'],['DEBURR ALL EDGES','모든 모서리의 버를 제거하세요'],
 ['DO NOT SCALE DRAWING','도면을 재서 치수를 정하지 마세요'],
 ['ALL DIMENSIONS IN MM','모든 치수 단위는 mm입니다'],
 ['正面図','정면도'],['背面図','배면도'],['平面図','평면도'],['底面図','저면도'],
 ['側面図','측면도'],['左側面図','좌측면도'],['右側面図','우측면도'],
 ['断面図','단면도'],['詳細図','상세도'],['展開図','전개도'],['曲げ線','절곡선'],
 ['切断線','절단선'],['中心線','중심선'],['隠れ線','숨은선'],['材質','재질'],
 ['板厚','판 두께'],['厚さ','두께'],['数量','수량'],['尺度','축척'],
 ['図面番号','도면 번호'],['部品番号','부품 번호'],['一般公差','일반 공차'],
 ['曲げ半径','절곡 반경'],['直径','직경'],['バリ取り','버 제거'],
]);

const textTranslateHangeul=/[\u1100-\u11ff\u3131-\u318e\uac00-\ud7a3]/u;

const textTranslateJapanese=/[\u3041-\u30ff\u3400-\u9fff\uff66-\uff9f]/u;

const textTranslateKana=/[\u3041-\u30ff\uff66-\uff9f]/u;

const textTranslateSyntax=/%%|%<|[\\{}\x00-\x08\x0b-\x1f\x7f]|\p{Cf}/u;

let textTranslateLive=null;
