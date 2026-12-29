"use strict";

function stretchTargets(d,p){
 const delta=vv(d.base,p);
 return d.parts.map(({e,mask})=>{
  if(!mask)return moveEntity(e,d.base,p);
  if(e.type==='DIMENSION')return validate({...e,a:mask[0]?off(e.a,delta):e.a,
   b:mask[1]?off(e.b,delta):e.b,p:mask[2]?off(e.p,delta):e.p});
  if(e.type==='LINE')return {...e,a:mask[0]?off(e.a,delta):e.a,b:mask[1]?off(e.b,delta):e.b};
  return {...e,vertices:e.vertices.map((q,i)=>mask[i]?off(q,delta):q)};
 });
}


function layerValue(text){
 if(!text||/[\x00-\x1f<>\/\\":;?*|=]/.test(text)||text.length>255)throw Error('유효한 레이어명을 입력하세요.');
 const added=Object.keys(documentStyles?.layers??{}).find(n=>n.toUpperCase()===text.toUpperCase());
 if(added)return added;
 if(meta&&text!=='0'){
  const layer=meta.layerNames[text.toUpperCase()];
  if(!layer)throw Error('불러온 도면에서는 기존 레이어를 선택하세요.');
  return layer.name;
 }
 return Object.keys(documentStyles?.layers??{}).find(n=>n.toUpperCase()===text.toUpperCase())??model.find(e=>e.layer.toUpperCase()===text.toUpperCase())?.layer??text;
}

function textTranslateUi(ko,en){
 return typeof getLcDisplayLanguage==='function'&&getLcDisplayLanguage()==='en-US'?(en??(Object.hasOwn(textTranslateEnglish,ko)?textTranslateEnglish[ko]:ko)):ko;
}

function textTranslateStatus(state,ko,en){
 state.status={ko,en};
 $('text-translate-status').textContent=textTranslateUi(ko,en);
}

function renderTextTranslateLanguage(){
 const dialog=$('text-translate-dialog'),select=$('text-translate-language');
 for(const [id,ko] of [
  ['text-translate-title','도면 문자 번역 · TEXTTRANSLATE'],
  ['text-translate-help','영어·일본어 문자를 한국어로 바꿉니다. 기본 CAD 용어 제안이나 직접 입력을 먼저 확인하세요. 기기 번역을 누르면 모델을 내려받을 수 있지만 도면과 문자는 서버로 보내지지 않습니다.'],
  ['text-translate-device','기기에서 번역 제안'],
  ['text-translate-apply','체크한 번역 적용'],
  ['text-translate-cancel','취소']
 ])$(id).textContent=textTranslateUi(ko);
 dialog.querySelector('label[for="text-translate-language"]').textContent=textTranslateUi('기기 번역 원문 언어');
 select.options[0].textContent=textTranslateUi('영어');select.options[1].textContent=textTranslateUi('일본어');
 const state=textTranslateLive;
 if(!state)return;
 if(state.status)$('text-translate-status').textContent=textTranslateUi(state.status.ko,state.status.en);
 $('text-translate-error').textContent=textTranslateUi(state.alert);
 for(const row of state.rows){
  row.pick.setAttribute('aria-label',textTranslateUi('문자 '+row.number+' 적용','Apply translation '+row.number));
  const label=textTranslateUi('한국어 제안 '+row.number,'Korean suggestion '+row.number);
  row.labelText.data=label;
  row.input.setAttribute('aria-label',label);
  row.note.textContent=textTranslateUi(row.blocked||row.error||row.label);
 }
}


function textTranslatePadding(line, transform){
 const m=/^([ \t]*)(.*?)([ \t]*)$/u.exec(line);
 return m?m[1]+transform(m[2])+m[3]:line;
}

function textTranslateGlossaryHint(source){
 let uncovered=false,changes=0;
 const text=source.split('\n').map(line=>textTranslatePadding(line,core=>{
  if(!core)return core;
  const name=s=>s.normalize('NFKC').replace(/[ \t]+/g,' ').toUpperCase();
  const exact=textTranslateGlossary.get(name(core));
  if(exact){changes++;return exact;}
  const label=/^([^:：]+?)([ \t]*[:：][ \t]*)(.*)$/u.exec(core),labelText=label&&textTranslateGlossary.get(name(label[1]));
  if(labelText&&label[3]&&!/[a-z]{3} [a-z]{3}|[\u3041-\u30ff\u3400-\u9fff]/iu.test(label[3])){changes++;return labelText+label[2]+label[3];}
  if(/[A-Za-z]/.test(core)||textTranslateJapanese.test(core))uncovered=true;
  return core;
 })).join('\n');
 return {text,changes,uncovered};
}

function textTranslateOnly(before,after){
 if(before?.type!=='TEXT'||after?.type!=='TEXT'||before.text===after.text||before.rawText!=null||after.rawText!=null)return false;
 const rest=({text,...fields})=>fields;
 return JSON.stringify(rest(before))===JSON.stringify(rest(after));
}

function textTranslateBlocked(e){
 if(!['TEXT','MTEXT'].includes(e.sourceTextType??(e.mtext?'MTEXT':'TEXT'))||e.blockAttributeTag)return '블록 속성은 번역하지 않습니다.';
 if(meta?.protectedIDs.has(e.id)||meta?.opaque.includes('연관 치수')&&meta.originalIDs.has(e.id))return '다른 객체가 참조하는 문자입니다.';
 const layer=documentStyles?.layers?.[e.layer]??meta?.layers?.[e.layer.toUpperCase()];
 if(layer?.layerFlags&5)return '잠금 또는 동결된 레이어의 문자입니다.';
 if(e.rawText!=null||textTranslateSyntax.test(e.text))return '내부 서식, 특수 기호 또는 필드가 있는 문자는 원본을 유지합니다.';
 return '';
}

function textTranslateCheck(e,value){
 if(typeof value!=='string'||!value.trim()||value===e.text||!textTranslateHangeul.test(value))throw Error('원문과 다른 한국어 번역을 입력하세요.');
 if(value.length>4000||textTranslateSyntax.test(value))throw Error('제어 문자·CAD 서식 코드를 제거하거나 길이를 줄이세요.');
 const src=e.text.split('\n'),out=value.split('\n');
 if(src.length!==out.length)throw Error('원문과 같은 줄 수를 유지하세요.');
 const technical=s=>s.match(/(?:\b[A-Z][A-Z0-9]*(?:[-_/][A-Z0-9]+)+\b|[A-Za-z][A-Za-z0-9._/-]*[0-9][A-Za-z0-9._/-]*|[+\-−]?(?:[0-9０-９]+(?:[.,][0-9０-９]+)*|[.,][0-9０-９]+)|[Ø⌀°±×]|(?:^|\s)(?:mm|cm|kg|MPa|rpm|N·m)\b)/gu)?.map(v=>v.trim())??[];
 if(src.some((line,i)=>JSON.stringify(technical(line))!==JSON.stringify(technical(out[i]))))throw Error('원문의 수치·부품번호·기호를 같은 순서로 남겨주세요.');
 if(!e.mtext){
  if(out.length!==1)throw Error('한 줄 문자에는 줄바꿈을 넣을 수 없습니다.');
  const encoded=meta?.version<1021?value.replace(/[^\x20-\x7e]/g,'1234567'):value;
  if(new TextEncoder().encode(encoded).length>249)throw Error('한 줄 문자 DXF 길이 한도(249바이트)를 넘었습니다.');
 }
 return value;
}

function textTranslateCanRun(){return false;}

function textTranslateDeadline(p,ms,signal){
 return new Promise((resolve,reject)=>{
  if(signal.aborted){reject(new DOMException('Cancelled','AbortError'));return;}
  const cleanup=()=>{clearTimeout(timer);signal.removeEventListener('abort',aborted);};
  const aborted=()=>{cleanup();reject(new DOMException('Cancelled','AbortError'));};
  const timer=setTimeout(()=>{cleanup();reject(new Error('기기 번역 응답 시간이 지났습니다. 용어 제안이나 직접 입력을 사용하세요.'));},ms);
  signal.addEventListener('abort',aborted,{once:true});
  Promise.resolve(p).then(v=>{cleanup();resolve(v);},e=>{cleanup();reject(e);});
 });
}

function textTranslateSourceMatches(text,source){
 if(textTranslateHangeul.test(text))return false;
 return source==='ja'?textTranslateJapanese.test(text):/[A-Za-z]/.test(text)&&!textTranslateJapanese.test(text);
}

function textTranslateElement(name, text){
 const e=document.createElement(name);if(text!=null)e.textContent=text;return e;
}

function textTranslateReview(row,{autoCheck=false}={}){
 if(row.blocked)return;
 const old=row.error;
 try{textTranslateCheck(row.entity,row.input.value);row.error='';}
 catch(error){row.error=row.input.value.trim()?error.message:'';}
 row.pick.disabled=!!row.error||!row.input.value.trim();
 if(row.pick.disabled)row.pick.checked=false;
 else if(autoCheck)row.pick.checked=true;
 row.note.textContent=textTranslateUi(row.error||row.label);
 row.input.setAttribute('aria-invalid',String(!!row.error));
 return old!==row.error;
}

function textTranslateClose(){
 const live=textTranslateLive;
 if(live){live.controller?.abort();textTranslateLive=null;}
 const dialog=$('text-translate-dialog');
 if(dialog?.open)dialog.close();
 $('text-translate-rows')?.replaceChildren(); // Do not retain drawing strings after dismissing.
 if($('text-translate-status'))$('text-translate-status').textContent='';
 if($('text-translate-error'))$('text-translate-error').textContent='';
}

function startTextTranslate(entities,owner){
 const eligible=entities.filter(e=>e.type==='TEXT');
 if(!eligible.length)throw Error('번역할 TEXT 또는 MTEXT를 선택하세요.');
 if(eligible.length>40)throw Error('한 번에 문자 40개까지 선택하세요. 원본은 변경하지 않았습니다.');
 const host=$('text-translate-rows'),dialog=$('text-translate-dialog');
 const state={owner,model,meta,rows:[],busy:false,controller:null,status:null,alert:''};
 textTranslateLive=state;
 host.replaceChildren();
 $('text-translate-error').textContent='';
 $('text-translate-language').value=eligible.some(e=>textTranslateKana.test(e.text))?'ja':'en';
 $('text-translate-device').disabled=!textTranslateCanRun();
 $('text-translate-apply').disabled=false;
 const canRun=textTranslateCanRun(),skipped=entities.length-eligible.length;
 textTranslateStatus(state,eligible.length+'개 문자 · '+skipped+'개 다른 객체 제외. '+
  (canRun?'기본 용어 제안과 직접 입력은 기기 번역 없이도 사용할 수 있습니다.':'이 브라우저에서는 기기 번역을 사용할 수 없습니다. 기본 용어 제안과 직접 입력은 가능합니다.'),
  eligible.length+(eligible.length===1?' text object':' text objects')+' · '+skipped+' other '+(skipped===1?'object':'objects')+' excluded. '+
  (canRun?'Glossary suggestions and manual entry work without on-device translation.':'This browser does not support on-device translation. Glossary suggestions and manual entry are still available.'));
 eligible.forEach((entity,i)=>{
  const box=textTranslateElement('div'),pick=textTranslateElement('input'),source=textTranslateElement('pre',entity.text);
  box.className='text-translate-row';pick.type='checkbox';
  const note=textTranslateElement('small'),label=textTranslateElement('label'),labelText=document.createTextNode('');
  const input=textTranslateElement('textarea');input.rows=Math.min(4,Math.max(2,entity.text.split('\n').length));input.maxLength=4000;
  label.append(labelText,input);
  const blocked=textTranslateBlocked(entity),row={entity,pick,input,note,blocked,number:i+1,labelText,manual:false,label:'',error:''};
  state.rows.push(row);
  box.append(pick,source,label,note);host.append(box);
  if(blocked){pick.disabled=input.disabled=true;return;}
  const hint=textTranslateGlossaryHint(entity.text);
  row.label=hint.changes?(hint.uncovered?'일부 용어 제안 · 남은 원문은 직접 확인':'기본 CAD 용어 제안'):'용어 사전에 없음 · 기기 번역이나 직접 입력';
  if(hint.changes)input.value=hint.text;
  textTranslateReview(row,{autoCheck:hint.changes>0&&!hint.uncovered});
  input.oninput=()=>{row.manual=true;row.label='직접 수정 · 적용 전에 대조하세요.';textTranslateReview(row,{autoCheck:true});};
 });
 renderTextTranslateLanguage();
 dialog.showModal();
 $('text-translate-language').focus();
}

async function textTranslateUsingDevice(){err('서버 없는 개인 모드는 기본 용어 제안과 직접 입력만 지원합니다.');}
