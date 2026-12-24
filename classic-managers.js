/* LispCraft local classic CAD managers. Uses existing geometry/style transactions. */
'use strict';
(()=>{
const $m=id=>document.getElementById(id),dialog=document.createElement('dialog');
dialog.id='classic-manager';dialog.className='classic-manager';dialog.setAttribute('aria-labelledby','classic-manager-title');
const el=(tag,txt,attrs={})=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e;};
const head=el('h2','',''),body=el('section'),feedback=el('div',null,{role:'alert',class:'classic-feedback'}),footer=el('footer');head.id='classic-manager-title';dialog.append(head,body,feedback,footer);document.body.append(dialog);
function button(parent,label,fn){const b=el('button',label,{type:'button'});b.onclick=()=>{try{feedback.textContent='';fn();}catch(e){feedback.textContent=e.message;}};parent.append(b);return b;}
function row(label,input){const wrapper=el('label',null,{class:'classic-row'});wrapper.append(el('span',label),input);body.append(wrapper);return input;}
function input(label,id,value,type='text'){const i=el('input',null,{id,type});i.value=String(value??'');return row(label,i);}
function choice(label,id,entries,value){const s=el('select',null,{id});for(const item of entries){const [v,t]=Array.isArray(item)?item:[item,item];s.append(el('option',t,{value:v}));}s.value=value;return row(label,s);}
function note(t){body.append(el('p',t,{class:'classic-note'}));}
function clear(title){head.textContent=title;body.replaceChildren();footer.replaceChildren();feedback.textContent='';}
function show(title,draw){clear(title);draw();button(footer,'취소',()=>{dialog.close();endCommand('취소했습니다. 미확정 변경은 반영되지 않았습니다.',true);});if(!dialog.open)dialog.showModal();}
function finish(message,keep=false){dialog.close();endCommand(message,keep);cmd.focus({preventScroll:true});}
function stageSelection(){dialog.close();enterStage('selection');cmd.focus({preventScroll:true});}
function editStyle(next){requireEditableUnits();if(!documentStyles)throw Error('원본 스타일 테이블은 읽기 전용입니다.');beginChange();documentStyles=Object.freeze(next);propsKey='';quickKey='';}
function currentLayers(){const names=['0',currentStyle.layer??'0',...Object.values(meta?.layerNames??{}).map(x=>x.name),...Object.keys(documentStyles?.layers??{}),...model.flatMap(e=>[e.layer,...(e.blockParts??[]).map(p=>p.layer)])];const seen=new Set();return names.filter(n=>n&&!seen.has(n.toUpperCase())&&seen.add(n.toUpperCase()));}
function layerRecord(n){return documentStyles?.layers?.[n]??meta?.layers?.[n.toUpperCase()]??{aci:7,lineType:'CONTINUOUS'};}
function applyToSelection(fn){const es=model.filter(e=>selected.has(e.id));if(es.length)applyGeometry({replace:es.map(fn)});else{beginChange();currentStyle=fn(currentStyle);}propsKey='';quickKey='';}
function layerManager(){show('레이어 특성 관리자',()=>{
 const layers=currentLayers(),pick=choice('레이어 목록','classic-layer',layers,currentStyle.layer??'0'),name=input('새 레이어 이름','classic-layer-new',''),color=choice('레이어 색상','classic-layer-color',Array.from({length:255},(_,i)=>[String(i+1),String(i+1)+' · '+(colorOptions(String(i+1)).find(x=>x[0]===String(i+1))?.[1]??'ACI')]),'7'),type=choice('레이어 선 종류','classic-layer-type',[...new Set([...Object.keys(LINETYPES),...Object.keys(meta?.ltPatterns??{})])],'CONTINUOUS');
 const update=()=>{const r=layerRecord(pick.value);color.value=String(r.aci??7);type.value=r.lineType??'CONTINUOUS';};pick.onchange=update;update();
 const editable=Boolean(documentStyles)&&(!meta||meta.version>=1015&&meta.owner);
 note(meta?'원본 DXF는 그대로 유지합니다. 새 레이어 생성과 기존 ACI 색 변경을 지원합니다. 기존 레이어 선 종류·RGB는 원본을 보존합니다.':'새 도면에서는 레이어 생성, 색상, 선 종류를 지정할 수 있습니다.');
 const save=(n,create)=>{if(!editable)throw Error('원본 레이어 테이블을 안전하게 편집할 수 없습니다.');const original=meta?.layerNames?.[n.toUpperCase()];
  const key=create?validateDrawingStyleName(n):layerValue(n),next=structuredClone(documentStyles),layers={...(next.layers??{})};const prior=layerRecord(key);
  if(!Object.hasOwn(layers,key)&&Object.keys(layers).length>=128)throw Error('레이어 편집 한도입니다.');
  if(original&&prior.rgb!=null)throw Error('기존 RGB 레이어 색상은 원본을 보존합니다.');
  if(!color.value||!type.value)throw Error('레이어 색상과 선 종류를 확인하세요.');
  if(original&&type.value!==(prior.lineType??'CONTINUOUS'))throw Error('기존 원본 레이어 선 종류 변경은 지원하지 않습니다.');
  Object.defineProperty(layers,key,{value:{...prior,aci:Number(color.value),lineType:type.value},enumerable:true,writable:true,configurable:true});delete layers[key].rgb;next.layers=layers;editStyle(next);return key;};
 if(editable){button(footer,'새 레이어',()=>{const n=name.value.trim();if(!n||layers.some(x=>x.toUpperCase()===n.toUpperCase()))throw Error('중복되지 않는 레이어명을 입력하세요.');const key=save(n,true);currentStyle={...currentStyle,layer:key};finish('새 레이어 '+key+'를 만들었습니다.',true);});button(footer,'특성 저장',()=>{const n=save(pick.value,false);finish(n+' 레이어 특성을 저장했습니다.',true);});}
 else{name.disabled=true;color.disabled=true;type.disabled=true;}
 button(footer,'현재 레이어',()=>{const n=layerValue(pick.value);beginChange();currentStyle={...currentStyle,layer:n};quickKey='';finish(n+'를 현재 레이어로 설정했습니다.',true);});
 button(footer,'선택 객체에 적용',()=>{if(!selected.size)throw Error('먼저 객체를 선택하세요.');const n=layerValue(pick.value);applyToSelection(e=>({...e,layer:n}));finish(n+' 레이어를 적용했습니다.',true);});
});}
function appearanceManager(kind){const isColor=kind==='COLOR';show(isColor?'색상 선택':'선 종류 관리자',()=>{
 const options=isColor?colorOptions(styleColorValue(currentStyle)):typeOptions(styleType(currentStyle));const s=choice(isColor?'색상':'선 종류','classic-appearance',options,isColor?styleColorValue(currentStyle):styleType(currentStyle));
 const custom=isColor?input('직접 입력 (ACI 0~256 또는 #RRGGBB)','classic-custom-color',''):null;
 note(selected.size?'선택 객체의 특성을 변경합니다.':'새 객체의 기본 특성을 변경합니다.');
 button(footer,'적용',()=>{const v=custom?.value.trim()||s.value;applyToSelection(e=>isColor?withColor(e,v):withLineType(e,v));finish('특성을 적용했습니다.',true);});
});}
function unitsManager(){show('도면 단위 설정',()=>{note('현재 편집 단위는 mm입니다. 좌표 표시 정밀도만 바뀌며 형상 크기는 변경하지 않습니다.');const n=choice('좌표 소수 자릿수','classic-precision',Array.from({length:7},(_,i)=>String(i)),String(coordPrecision));button(footer,'적용',()=>{coordPrecision=Number(n.value);finish('표시 정밀도를 적용했습니다.',true);});});}
function selectManager(){show('빠른 선택',()=>{const type=choice('객체 유형','classic-q-type',['ALL','LINE','ARC','CIRCLE','LWPOLYLINE','TEXT','POINT','ELLIPSE','SOLID','HATCH','XLINE','RAY','DIMENSION','INSERT'],'ALL'),layer=choice('레이어','classic-q-layer',[['*','모든 레이어'],...currentLayers()],'*');button(footer,'선택',()=>{selected=new Set(model.filter(e=>(type.value==='ALL'||e.type===type.value)&&(layer.value==='*'||e.layer===layer.value)).map(e=>e.id));finish(selected.size+'개 객체를 선택했습니다.',true);});});}
function textManager(){show('문자 스타일 관리자',()=>{
 if(!documentStyles){note('원본의 문자 스타일 테이블은 읽기 전용입니다.');return;}
 const styles=documentStyles.text,active=choice('스타일','classic-text-style',styles.map(x=>x.name),documentStyles.activeText),name=input('새 스타일 이름','classic-text-new',''),font=input('글꼴 이름','classic-text-font',''),big=input('큰 글꼴','classic-text-big',''),height=input('고정 문자 높이 (0=가변)','classic-text-height',0,'number');height.min='0';height.max='100000';height.step='any';
 const read=()=>{const r=findDrawingStyle(styles,active.value);font.value=r.font??'';big.value=r.big??'';height.value=r.height??0;};active.onchange=read;read();note('글꼴 이름은 DXF 스타일에 기록됩니다. 브라우저에서 실제 SHX 글꼴 모양까지 동일하게 표시되는 것은 아닙니다.');
 const put=(newName,create)=>{const next=structuredClone(documentStyles),old=findDrawingStyle(next.text,newName);if(create&&old)throw Error('이미 있는 문자 스타일입니다.');if(create&&next.text.length>=128)throw Error('스타일 수 한도');const n=old?.name??validateDrawingStyleName(newName),h=Number(height.value);if(!height.value.trim()||!validLispStyleHeight(h)||!validLispStyleFont(font.value)||!validLispStyleFont(big.value))throw Error('글꼴 이름 또는 문자 높이를 확인하세요.');const r={name:n,font:font.value,big:big.value,height:h};if(old)Object.assign(old,r);else next.text.push(r);next.activeText=n;editStyle(next);finish('문자 스타일 '+n+'를 적용했습니다.',true);};
 button(footer,'새 스타일 저장',()=>put(name.value.trim(),true));button(footer,'수정 및 현재 지정',()=>put(active.value,false));button(footer,'현재 지정',()=>{const next=structuredClone(documentStyles);next.activeText=active.value;editStyle(next);finish('현재 문자 스타일을 변경했습니다.',true);});
});}
const dimLabels={DIMTXT:'문자 높이',DIMSCALE:'전체 축척',DIMLFAC:'측정값 축척',DIMASZ:'화살표 크기',DIMEXO:'보조선 시작 간격',DIMDLI:'기준선 간격',DIMEXE:'보조선 연장 길이',DIMFXL:'고정 보조선 길이',DIMFXLON:'고정 보조선 사용 (0/1)',DIMSE1:'첫 보조선 숨김 (0/1)',DIMSE2:'둘째 보조선 숨김 (0/1)',DIMGAP:'문자 간격',DIMTMOVE:'문자 이동 방식',DIMDEC:'길이 소수 자릿수',DIMADEC:'각도 소수 자릿수',DIMZIN:'길이 0 억제',DIMAZIN:'각도 0 억제',DIMCLRT:'문자 색상 ACI',DIMCLRD:'치수선 색상 ACI',DIMCLRE:'보조선 색상 ACI',DIMTAD:'문자 위치',DIMTIX:'문자 안쪽 (0/1)',DIMTIH:'안쪽 문자 수평 (0/1)',DIMTOH:'바깥 문자 수평 (0/1)',DIMTOFL:'안쪽 치수선 (0/1)',DIMATFIT:'문자·화살표 배치',DIMSOXD:'바깥 치수선 억제 (0/1)',DIMLUNIT:'길이 형식',DIMDSEP:'소수 구분 문자 코드',DIMAUNIT:'각도 형식'};
function dimManager(){show('치수 스타일 관리자',()=>{
 if(!documentStyles){note('원본 치수 스타일 테이블은 읽기 전용입니다.');return;}
 const state=documentStyles,pick=choice('스타일','classic-dim-style',state.dim.map(x=>x.name),state.active),name=input('새 스타일 이름','classic-dim-new',''),text=choice('치수 문자 스타일','classic-dim-text',state.text.map(x=>x.name),state.settings.DIMTXSTY),fields={};
 for(const [key,[,,min,max,integer]] of Object.entries(drawingDimFields)){if(meta&&!dimFieldSupported(key,meta.version))continue;const f=input((dimLabels[key]??key)+' ('+key+')','classic-'+key,state.settings[key],'number');f.min=min;f.max=max;f.step=integer?'1':'any';fields[key]=f;}
 const read=()=>{const r=findDrawingStyle(state.dim,pick.value);text.value=r.settings.DIMTXSTY;for(const [k,f] of Object.entries(fields))f.value=r.settings[k];};pick.onchange=read;
 note('치수 스타일을 저장하면 새 치수에 적용됩니다. 기존 원본 스타일의 변경은 해당 스타일을 참조하는 치수에도 영향을 줄 수 있습니다.');
 const put=(n,create)=>{const next=structuredClone(documentStyles),old=findDrawingStyle(next.dim,n);if(create&&old)throw Error('이미 있는 치수 스타일입니다.');if(create&&next.dim.length>=128)throw Error('스타일 수 한도');const key=old?.name??validateDrawingStyleName(n),s={...(old?.settings??next.settings),DIMTXSTY:text.value};for(const [k,f] of Object.entries(fields)){const v=Number(f.value);if(!f.value.trim()||!validDimOverride(k,v))throw Error(k+' 입력 범위를 확인하세요.');s[k]=v;}if(old)old.settings=s;else next.dim.push({name:key,settings:s});next.active=key;next.settings={...s};editStyle(next);finish('치수 스타일 '+key+'를 적용했습니다.',true);};
 button(footer,'새 스타일 저장',()=>put(name.value.trim(),true));button(footer,'수정 및 현재 지정',()=>put(pick.value,false));button(footer,'현재 지정',()=>{const next=structuredClone(documentStyles),r=findDrawingStyle(next.dim,pick.value);next.active=r.name;next.settings={...r.settings};editStyle(next);finish('현재 치수 스타일을 변경했습니다.',true);});
});}
function blockPeek(){return [...new Map(model.filter(e=>e.type==='INSERT').map(e=>[e.blockName.toUpperCase(),e])).values()];}
function createBlock(n,p,selectedEntities){if(!/^[A-Za-z0-9_$-]{1,64}$/.test(n)||[...blockPeek().map(e=>e.blockName),...(meta?.blockNames??[])].some(x=>x.toUpperCase()===n.toUpperCase()))throw Error('새 고유 블록 이름을 입력하세요.');if(!selectedEntities.length||selectedEntities.length>256||selectedEntities.some(e=>!['LINE','ARC','CIRCLE'].includes(e.type)||e.xdata?.length||e.unhandledXdata?.length||e.preservedText||e.blockAttributeTag))throw Error('지원하는 선·호·원만 선택할 수 있습니다.');if(meta)blockSelectionStyles(selectedEntities);const parts=selectedEntities.map(({id,...e})=>structuredClone(e));const entity={type:'INSERT',a:p,blockBase:p,blockName:n,blockParts:parts,layer:'0'};applyGeometry({remove:selectedEntities.map(e=>e.id),add:[entity]});}
function blockManager(d){show('블록 작성',()=>{const selectedEntities=model.filter(e=>selected.has(e.id));const name=input('블록 이름','classic-block-name',''),base=input('기준점 X,Y','classic-block-base','0,0');note('선택 '+selectedEntities.length+'개. 현재 지원하는 블록은 LINE / ARC / CIRCLE (최대 256개)입니다. 원본 형상은 블록 참조로 한 번에 교체합니다.');if(meta)note('불러온 도면의 기존 블록 정의와 참조는 보존합니다. 안전한 단순 객체만 블록으로 변환합니다.');button(footer,'객체 다시 선택',stageSelection);
 button(footer,'작성',()=>{const n=name.value.trim();createBlock(n,CADpoint(base.value),selectedEntities);finish('블록 '+n+'을 작성했습니다.');});});}
function insertManager(){show('블록 삽입',()=>{const blocks=blockPeek(),names=blocks.map(e=>e.blockName);const pick=choice('삽입할 블록','classic-insert-name',names,names[0]??''),p=input('삽입점 X,Y','classic-insert-point','0,0');if(meta?.blockNames?.length)note('기존 도면에 포함된 일반 블록 정의는 읽기 전용으로 보존합니다. 여기에서는 웹에서 생성한 지원 블록 참조를 복제할 수 있습니다.');if(!names.length)note('삽입할 수 있는 웹 블록이 없습니다. BLOCK으로 먼저 작성하세요.');button(footer,'삽입',()=>{const e=blocks.find(x=>x.blockName===pick.value);if(!e)throw Error('삽입 가능한 블록을 선택하세요.');const {id,...copy}=structuredClone(e);applyGeometry({add:[{...copy,a:CADpoint(p.value)}]});finish('블록을 삽입했습니다.');});});}
const idleStage={kind:'text',empty:'required',prompt:'대화상자에서 설정을 확인하세요.',accept:()=>{throw Error('대화상자를 사용하세요.');}};
function manager(name,aliases,draw,extra={}){registerCommand(name,aliases,{start:'dialog',onStart:draw,stages:{dialog:idleStage,...extra}});}
function keepLine(name,line,aliases=[]){const old=commands.get(name);if(!old)throw Error('Missing existing command '+name);registerCommand(line,aliases,old);}
keepLine('LAYER','-LAYER',['-LA']);manager('LAYER',['LA'],layerManager);
keepLine('COLOR','-COLOR',['-COL']);manager('COLOR',['COL'],()=>appearanceManager('COLOR'));
keepLine('LINETYPE','-LINETYPE',['-LT']);manager('LINETYPE',['LT'],()=>appearanceManager('LINETYPE'));
keepLine('UNITS','-UNITS',['-UN']);manager('UNITS',['UN'],unitsManager);
keepLine('QSELECT','-QSELECT',['FILTER','FIL']);manager('QSELECT',['QS'],selectManager);
manager('STYLE',['ST','DDSTYLE'],textManager);manager('DIMSTYLE',['DSTYLE','DDIM'],dimManager);
manager('BLOCK',['B'],blockManager,{selection:selectionInput('블록으로 만들 객체를 선택하고 Enter.',d=>{blockManager(d);return 'dialog';})});
manager('INSERT',['I','DDINSERT'],insertManager);
function wblockManager(){show('블록 파일 저장 (WBLOCK)',()=>{const es=model.filter(e=>selected.has(e.id));const mode=choice('저장 대상','classic-wblock-mode',[['selected','선택 객체 ('+es.length+'개)'],['drawing','전체 도면']],es.length?'selected':'drawing'),base=input('새 원점 X,Y','classic-wblock-base','0,0');note('객체 선택 내보내기는 기존 WBLOCK 검증 경로를 사용합니다. 원본 파일을 변경하지 않습니다.');button(footer,'객체 선택',stageSelection);button(footer,'저장 설정',()=>{const all=mode.value==='drawing';if(!all&&!es.length)throw Error('내보낼 객체를 선택하세요.');if(all&&!meta&&!model.length)throw Error('내보낼 객체가 없습니다.');const b=all?null:CADpoint(base.value),styles=!all&&meta?blockSelectionStyles(es):null;const output=all?model:es.map(e=>moveEntity(e,b,point(0,0)));dialog.close();const result=saveDrawingBlock(output,b,styles);endCommand(result.done,true);});});}
keepLine('WBLOCK','-WBLOCK',['W','WB']);manager('WBLOCK',[],wblockManager,{selection:selectionInput('내보낼 객체를 선택하고 Enter.',()=>{wblockManager();return 'dialog';})});

registerCommand('-BLOCK',['-B'],{start:'name',stages:{name:listText('블록 이름.',(d,n)=>{d.name=n;return 'base';}),base:pointInput('블록 기준점.',(d,p)=>{d.base=p;return 'selection';}),selection:selectionInput('블록 객체 선택 후 Enter.',(d,es)=>{createBlock(d.name,d.base,es);return done('블록을 작성했습니다.');})}});
registerCommand('-INSERT',['-I'],{start:'name',stages:{name:listText('블록 이름.',(d,n)=>{const e=blockPeek().find(x=>x.blockName.toUpperCase()===n.toUpperCase());if(!e)throw Error('삽입 가능한 블록이 없습니다.');d.e=e;return 'point';}),point:pointInput('삽입점.',(d,p)=>{const {id,...copy}=structuredClone(d.e);applyGeometry({add:[{...copy,a:p}]});return done('블록을 삽입했습니다.');})}});
registerCommand('-STYLE',['-ST'],{start:'name',stages:{name:listText('기존 문자 스타일 이름.',(_,n)=>{const r=findDrawingStyle(documentStyles?.text??[],n);if(!r)throw Error('기존 문자 스타일 이름을 입력하세요. 새 스타일은 STYLE 창에서 작성하세요.');const next=structuredClone(documentStyles);next.activeText=r.name;editStyle(next);return done('현재 문자 스타일을 변경했습니다.');})}});
registerCommand('-DIMSTYLE',['-DDIM'],{start:'name',stages:{name:listText('기존 치수 스타일 이름.',(_,n)=>{const r=findDrawingStyle(documentStyles?.dim??[],n);if(!r)throw Error('기존 치수 스타일 이름을 입력하세요. 새 스타일은 DIMSTYLE 창에서 작성하세요.');const next=structuredClone(documentStyles);next.active=r.name;next.settings={...r.settings};editStyle(next);return done('현재 치수 스타일을 변경했습니다.');})}});
// Existing classic ARRAY dialog is reused; A and the hyphenated command retain old CLI behaviour.
keepLine('ARRAY','-ARRAY',['A','-AR']);commandNames.set('ARRAY','ARRAYCLASSIC');commandNames.set('_ARRAY','ARRAYCLASSIC');
// Retain explicit command-line aliases for the existing commands, and use popup choices only for supported operations.
keepLine('HATCH','-HATCH',['-H']);manager('HATCH',['H','BH','BHATCH'],()=>show('해치 작성',()=>{note('현재 지원하는 패턴: SOLID. 내부점 또는 원/닫힌 폴리라인을 직접 선택합니다.');button(footer,'내부점 선택',()=>{dialog.close();session=null;startCommand('-HATCH');});button(footer,'경계 객체 선택',()=>{dialog.close();session=null;startCommand('-HATCH');enterStage('object');});}));
keepLine('BOUNDARY','-BOUNDARY',['-BO']);manager('BOUNDARY',['BO','BP','BPOLY'],()=>show('경계 작성',()=>{note('닫힌 평면 영역을 폴리라인 경계로 작성합니다.');button(footer,'내부점 지정',()=>{dialog.close();session=null;startCommand('-BOUNDARY');});}));
dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close();endCommand('취소했습니다. 미확정 변경은 반영되지 않았습니다.',true);});
window.LC_CLOSE_CLASSIC_MANAGER=()=>{if(dialog.open)dialog.close();};
const bar=el('div',null,{class:'classic-manager-bar',role:'group','aria-label':'클래식 관리자'});
for(const [label,op] of [['레이어','LAYER'],['블록','BLOCK'],['삽입','INSERT'],['블록 저장','WBLOCK'],['문자 스타일','STYLE'],['치수 스타일','DIMSTYLE'],['단위','UNITS'],['빠른 선택','QSELECT']]){button(bar,label,()=>{if(job||session){err('현재 명령을 먼저 종료하세요.');return;}submit('CAD:'+op);});}
$m('ribbon').after(bar);
})();
