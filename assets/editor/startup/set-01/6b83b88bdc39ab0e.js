"use strict";


const textTranslateEnglish=Object.freeze({
 '도면 문자 번역 · TEXTTRANSLATE':'Translate Drawing Text · TEXTTRANSLATE',
 '영어·일본어 문자를 한국어로 바꿉니다. 기본 CAD 용어 제안이나 직접 입력을 먼저 확인하세요. 기기 번역을 누르면 모델을 내려받을 수 있지만 도면과 문자는 서버로 보내지지 않습니다.':
  'Translate English or Japanese drawing text into Korean. Review the CAD glossary suggestions or enter a translation yourself. On-device translation may download a language model, but does not send the drawing or its text to a server.',
 '기기 번역 원문 언어':'Source language for on-device translation',
 '영어':'English',
 '일본어':'Japanese',
 '기기에서 번역 제안':'Suggest On-Device Translation',
 '체크한 번역 적용':'Apply Checked Translations',
 '취소':'Cancel',
 '블록 속성은 번역하지 않습니다.':'Block attributes are not translated.',
 '다른 객체가 참조하는 문자입니다.':'Another object references this text.',
 '잠금 또는 동결된 레이어의 문자입니다.':'Text on a locked or frozen layer.',
 '내부 서식, 특수 기호 또는 필드가 있는 문자는 원본을 유지합니다.':
  'Text containing formatting, special codes, or fields is left unchanged.',
 '원문과 다른 한국어 번역을 입력하세요.':'Enter a Korean translation that differs from the source.',
 '제어 문자·CAD 서식 코드를 제거하거나 길이를 줄이세요.':'Remove control characters or CAD formatting codes, or shorten the text.',
 '원문과 같은 줄 수를 유지하세요.':'Keep the same number of lines as the source.',
 '원문의 수치·부품번호·기호를 같은 순서로 남겨주세요.':'Keep the source values, part numbers, and symbols in the same order.',
 '한 줄 문자에는 줄바꿈을 넣을 수 없습니다.':'Single-line text cannot contain a line break.',
 '한 줄 문자 DXF 길이 한도(249바이트)를 넘었습니다.':'Single-line text exceeds the DXF limit of 249 bytes.',
 '기기 번역 응답 시간이 지났습니다. 용어 제안이나 직접 입력을 사용하세요.':
  'On-device translation timed out. Use glossary suggestions or enter a translation yourself.',
 '일부 용어 제안 · 남은 원문은 직접 확인':'Partial glossary suggestion. Review the remaining source text.',
 '기본 CAD 용어 제안':'CAD glossary suggestion',
 '용어 사전에 없음 · 기기 번역이나 직접 입력':'Not in the glossary. Try on-device translation or enter a translation yourself.',
 '직접 수정 · 적용 전에 대조하세요.':'Manually edited. Compare with the source before applying.',
 '선택한 언어에 새로 제안할 문자가 없습니다. 언어나 선택 목록을 확인하세요.':
  'There is no new text to translate in the chosen language. Check the language or selection.',
 '이 기기에서 번역 지원 여부를 확인하는 중…':'Checking on-device translation support…',
 '이 기기에서는 선택한 언어를 번역할 수 없습니다. 용어 제안이나 직접 입력을 사용하세요.':
  'This device cannot translate the chosen language. Use glossary suggestions or enter a translation yourself.',
 '기기 번역 모델을 준비하는 중…':'Preparing the on-device translation model…',
 '기기용 번역 모델을 내려받는 중…':'Downloading the on-device translation model…',
 '기기 번역 제안 · 확인 후 체크하세요.':'On-device suggestion. Review it, then check the box.',
 '기기 제안이 수치·서식 검사를 통과하지 못했습니다. 직접 확인하세요.':
  'This suggestion did not pass the value or formatting checks. Review it manually.',
 '기기 번역 모델을 사용할 수 없습니다. 기본 용어 제안이나 직접 입력을 사용하세요.':
  'The on-device translation model is unavailable. Use glossary suggestions or enter a translation yourself.',
 '도면이 바뀌었습니다. 취소한 뒤 다시 실행하세요.':'The drawing changed. Cancel and run the command again.',
 '편집할 수 없는 문자가 있어 변경하지 않았습니다.':'Some text cannot be edited. No changes were made.',
 '적용할 문자를 체크하세요. 원본은 변경하지 않았습니다.':'Check at least one translation to apply. The drawing is unchanged.',
});

registerCommand('TEXTTRANSLATE',['TTL'],{start:'selection',preselect:true,stages:{
 selection:selectionInput('번역할 TEXT·MTEXT를 선택하고 Enter. 원문은 적용 전까지 유지됩니다.',(_,entities,owner)=>{
  // selectionInput does not capture the owner; use the active command session.
  startTextTranslate(entities,owner??session);
  return 'preview';
 }),
 preview:{kind:'text',allowSpaces:true,prompt:'번역 제안을 확인하고 대화상자에서 적용하거나 취소하세요.',accept:()=>undefined}
}});

registerCommand('QUICKCALC',['QC'],{start:'formula',stages:{
 formula:listText('계산식을 입력하세요.',(_,text)=>done('계산 결과 '+quickCalc(text)),true)
}});

registerCommand('ELLIPSE',['EL'],{start:'first',stages:{
 first:pointInput('장축의 첫 끝점이나 [C 중심].',captureFirst('end'),{
  options:[{keys:['C','CENTER'],run:()=> 'center'}]
 }),
 end:pointInput('장축의 반대쪽 끝점.',(d,p)=>{
  const v=vv(d.first,p);unit(v);
  d.center=off(d.first,v,.5);d.major=p;return 'minor';
 },{base:fromFirst,preview:(d,p)=>[[d.first,p]]}),
 center:pointInput('타원 중심.',captureFirst('axis')),
 axis:pointInput('장축의 끝점.',(d,p)=>{unit(vv(d.first,p));d.center=d.first;d.major=p;return 'minor';},{
  base:fromFirst,preview:(d,p)=>[[d.first,p]]
 }),
 minor:pointInput('단반경 길이 또는 방향점.',(d,p)=>doneAdd(ellipseEntity(d,p)),{
  distance:true,base:d=>d.center,preview:(d,p)=>[curve(ellipseEntity(d,p))]
 })
}});

registerCommand('BOUNDARY',['BO','-BO','BP','-BOUNDARY','BPOLY'],{start:'point',stages:{
 point:pointInput('닫힌 직선 경계 내부를 클릭하세요.',(_,p)=>{
  const polygons=[...model.filter(e=>e.type==='LWPOLYLINE'&&e.closed&&!curvedPoly(e)),...closedLineLoops()];
  let found,smallest=Infinity;
  for(const polygon of polygons){
   const area=areaAtPoint(polygon,p);
   if(area<smallest&&area>1e-9){found=polygon;smallest=area;}
  }
  if(!found)throw Error('닫힌 직선 폴리라인이나 분기 없는 선 루프 내부를 지정하세요.');
  return doneAdd(polygonEntity(found.vertices),'닫힌 경계 폴리라인을 만들었습니다.');
 })
}});


registerCommand('DRAWORDER',['DW'],{start:'selection',preselect:true,stages:{
 selection:selectionInput('표시 순서를 바꿀 객체를 선택하고 Enter.',captureSources('order')),
 order:listText('[F 앞으로 / B 뒤로].',(d,s)=>{
  if(meta)throw Error('불러온 DXF의 원본 레코드 순서는 보존됩니다. 새 도면에서 사용하세요.');
  if(!/^[FB]$/i.test(s))throw Error('F 또는 B를 입력하세요.');
  const ids=new Set(d.sources.map(e=>e.id));
  const rest=model.filter(e=>!ids.has(e.id));
  const source=model.filter(e=>ids.has(e.id));
  beginChange();model=/^F$/i.test(s)?[...rest,...source]:[...source,...rest];
  return done('표시 순서를 바꿨습니다.');
 })
}});


registerCommand('LTSCALE',['LTS'],{start:'factor',stages:{
 factor:scalarInput(()=> '도면 전체의 선 종류 축척 <'+numText(lineTypeScale)+'>.',(_,n)=>{
  positive(n,'축척');
  if(meta&&!meta.head.some(([code,value])=>code===2&&value.trim()==='HEADER'))throw Error('이 DXF에는 선종류 축척을 저장할 헤더가 없습니다.');
  beginChange();lineTypeScale=n;
  return done('선 종류 축척 '+numText(n)+'을 적용했습니다.');
 })
}});

const cadWeights=new Set([0,5,9,13,15,18,20,25,30,35,40,50,53,60,70,80,90,100,106,120,140,158,200,211]);

registerCommand('LWEIGHT',['LW','LINEWEIGHT'],{start:'value',stages:{
 value:listText('선가중치(mm) 또는 BYLAYER를 입력하세요. 예: 0.25, 0.50, 1.00.',(_,s)=>{
  const byLayer=s.toUpperCase()==='BYLAYER',weight=Number(s)*100,rounded=Math.round(weight);
  if(!byLayer&&(!isCommandNumber(s)||Math.abs(weight-rounded)>1e-8||!cadWeights.has(rounded)))
   throw Error('표준 DXF 선가중치를 입력하세요.');
  if(meta&&meta.version<1015)throw Error('DXF 선가중치는 R2000 이상에서 지원합니다.');
  const apply=e=>({...e,lineWeight:byLayer?undefined:rounded});
  if(selected.size)applyGeometry({replace:model.filter(e=>selected.has(e.id)).map(apply)});
  else currentStyle=apply(currentStyle);
  return done('선가중치를 적용했습니다.');
 })
}});


registerCommand('UNITS',['UN','-UN','-UNITS'],{start:'precision',stages:{
 precision:scalarInput(()=> '도면 단위 mm · 좌표 표시 소수 자릿수 (0~6) <'+coordPrecision+'>.',(_,n)=>{
  if(!Number.isInteger(n)||n<0||n>6)throw Error('0~6 사이 정수를 입력하세요.');
  coordPrecision=n;return done('좌표 표시 소수 자릿수 '+n+'을 적용했습니다.');
 })
}});

registerCommand('DDGRIPS',['GR'],{start:'value',stages:{
 value:listText('그립 표시 [ON/OFF].',(_,s)=>{
  if(!/^(ON|OFF)$/i.test(s))throw Error('ON 또는 OFF를 입력하세요.');
  showGrips=s.toUpperCase()==='ON';
  return done('그립 표시 '+s.toUpperCase()+' 상태입니다.',true);
 })
}});


registerCommand('TEXTALIGN',['TA'],{start:'selection',preselect:true,stages:{
 selection:selectionInput('정렬할 문자 객체를 선택하고 Enter.',(d,es)=>{
  d.sources=es.filter(e=>e.type==='TEXT');
  if(!d.sources.length)throw Error('편집 가능한 문자 객체를 선택하세요.');
  return 'first';
 }),
 first:pointInput('정렬 기준선의 첫 점.',captureFirst('end')),
 end:pointInput('정렬 기준선의 끝점.',(d,p)=>{
  const u=unit(vv(d.first,p));
  return replaceGeometry(d.sources.map(e=>({...e,a:off(d.first,u,dot2(vv(d.first,e.a),u))})));
 },{base:fromFirst,preview:(d,p)=>[[d.first,p]]})
}});

registerCommand('TEXTTOFRONT',['TTF'],{start:'kind',stages:{
 kind:listText('앞으로 가져올 문자 객체 [T 문자].',(_,s)=>{
  if(!/^(T|TEXT)$/i.test(s))throw Error('T를 입력하세요. 원본 연관 치수 표시 순서는 유지됩니다.');
  const texts=model.filter(e=>e.type==='TEXT'&&!meta?.originalIDs.has(e.id));
  if(!texts.length)throw Error('표시 순서를 바꿀 수 있는 문자 객체가 없습니다.');
  const textIDs=new Set(texts.map(e=>e.id));
  beginChange();model=[...model.filter(e=>!textIDs.has(e.id)),...texts];
  return done('문자 객체를 앞으로 가져왔습니다.');
 })
}});

registerCommand('QLEADER',['QL'],{start:'tip',stages:{
 tip:pointInput('지시선 화살표 위치.',captureFirst('label')),
 label:pointInput('지시선 끝점.',(d,p)=>{
  d.label=p;unit(vv(d.first,p));return 'caption';
 },{base:fromFirst,preview:(d,p)=>[[d.first,p]]}),
 caption:listText('지시선 내용을 입력하세요.',(d,text)=>{
  const u=unit(vv(d.first,d.label)),length=Math.min(2.5,norm2(vv(d.first,d.label))*.25);
  const arms=[[-u[1],u[0]],[u[1],-u[0]]].map(n=>G(d.first,off(off(d.first,u,length),n,length*.35)));
  return newGeometry([G(d.first,d.label),...arms,TXT(d.label,text)],'그래픽 지시선을 그렸습니다.');
 },true)
}});

const inputVariables={
 OSMODE:{get:()=>getOsMode(),set:n=>setOsMode(n)},
 PICKBOX:{get:()=>pickbox,set:n=>{
  if(!Number.isInteger(n)||n<0||n>50)throw Error('PICKBOX는 0~50 사이 정수입니다.');
  pickbox=n;settings();return done('PICKBOX = '+n);
 }},
 APERTURE:{get:()=>aperture,set:n=>{
  if(!Number.isInteger(n)||n<1||n>50)throw Error('APERTURE는 1~50 사이 정수입니다.');
  aperture=n;clearTracking();settings();return done('APERTURE = '+n);
 }}
};

for(const [name,variable] of Object.entries(inputVariables)){
 registerCommand(name,[],{start:'value',stages:{
  value:scalarInput(()=>name+' 새 값 <'+variable.get()+'>.',(_,n)=>variable.set(n))
 }});
}
