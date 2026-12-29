"use strict";

function advance(){
 let restoreIni=null;
 try{
  const r=execute(forms,job.name,job.data,prefs,job.args,job.variables,lspDialogs,job.pickset,lspLibrary,job.ini,job.team);
  applyLispView(r.b.viewActions);
  log.textContent=r.b.logs.join('').trim();if(!r.need)recordCommandLine(log.textContent);$('actions').replaceChildren();
  if(r.need){
   if(r.b.picksetChanged&&r.need.kind==='selection')selected=new Set(r.b.pickset);
   job.need=r.need;job.ghost=r.b.ghost;job.lispPickset=r.b.picksetChanged?new Set(r.b.pickset):null;job.highlight=r.b.variable('HIGHLIGHT');
   msg(r.need.prompt.trim());cmd.placeholder=r.need.kind==='selection'?'Enter: 선택 완료':'값을 입력하거나 버튼 사용';
   if(r.need.kind==='alert'){const button=document.createElement('button');button.textContent='확인';button.onclick=()=>answer(null);$('actions').append(button);}
   if(r.need.kind==='raw-key'){const original=new Set(job.data.map(e=>e.id));job.previewEntities=r.b.data.filter(e=>!original.has(e.id)&&['LINE','ARC','DIMENSION'].includes(e.type)).slice(0,128);}
   else job.previewEntities=[];
   if(r.need.kind==='dialog'){openLispDialog(r.need);render();return;}
   if(r.need.kind==='keyword')for(const k of r.need.keys.split(/ +/).filter(Boolean)){const b=document.createElement('button');b.textContent=k;b.dataset.key=k;b.onclick=()=>answer(k);$('actions').append(b);}
   if(r.need.kind==='selection'){const b=document.createElement('button');b.textContent='전체 선택';b.onclick=()=>{selected=new Set(lispAllIds());render();};$('actions').append(b);}
   if(!document.activeElement?.matches('#cmd'))cmd.focus({preventScroll:true});
  }else{
   if(r.b.files.iniChanged)restoreIni=saveLispIniStore(r.b.files.ini);
   const idMap=new Map(),liveData=r.b.data,changed=JSON.stringify(liveData)!==JSON.stringify(model);
   if(changed){const before=new Map(model.map(e=>[e.id,e])),after=new Map(liveData.map(e=>[e.id,e])),add=liveData.filter(e=>!before.has(e.id));
    applyGeometry({remove:model.filter(e=>!after.has(e.id)).map(e=>e.id),replace:liveData.filter(e=>before.has(e.id)&&JSON.stringify(before.get(e.id))!==JSON.stringify(e)),add,styles:r.b.styleState});
    if(add.length)model.slice(-add.length).forEach((e,i)=>idMap.set(add[i].id,e.id));selected.clear();
   }
   if(r.b.picksetChanged){const live=new Set(model.map(e=>e.id));selected=new Set(r.b.pickset.map(id=>idMap.get(id)??id).filter(id=>live.has(id)));}
   if(r.b.styleDirty){if(!changed)beginChange();documentStyles=Object.freeze(r.b.styleState);}
   applyLispVariables(r.b);prefs=r.b.prefs;try{localStorage.setItem(prefKey,JSON.stringify(prefs));}catch{}
   stop();msg(r.b.logs.at(-1)?.trim()||'명령이 완료되었습니다.');
  }
 }catch(e){if(restoreIni)try{restoreIni();}catch{}stop();err(e.message+' · 명령이 중단됐습니다.');msg('명령이 중단됐습니다.');}
 render();
}


function answer(a){err('');if(job.args.length>=256){cancel();err('LISP 입력 한도를 초과했습니다.');return;}job.args.push(a);advance()}

function lispKeyword(options,key){
 if(!key)return null;
 const words=options.split(/\s+/).filter(Boolean);
 const exact=words.find(x=>x.toUpperCase()===key);
 if(exact)return exact;
 // A mixed-case menu can advertise an internal shortcut (linetYpe → Y).
 const hot=words.filter(x=>/[a-z]/.test(x)&&x.replace(/[^A-Z]/g,'')===key);
 if(hot.length===1)return hot[0];
 if(hot.length>1)return null;
 const guessed=words.filter(x=>x[0].toUpperCase()===key);
 return guessed.length===1?guessed[0]:null;
}

function submit(external){
 const s=typeof external==='string'?external:cmd.value.trim(),key=s.toUpperCase();cmd.value='';cmd.dispatchEvent(new Event('command-submit'));err('');
 if(s){
  recordCommandLine((job||session?'  > ':'명령: ')+s);
  if(commandInputs.at(-1)!==s){commandInputs.push(s);if(commandInputs.length>150)commandInputs.shift();}
 }
 inputHistoryAt=commandInputs.length;inputDraft='';
 windowStart=null;
 try{
 if(job){switch(job.need.kind){
 case 'selection': if(key==='ALL'){selected=new Set(lispAllIds());render();return}if(s)throw Error('마우스로 선택한 뒤 Enter를 누르세요.');answer([...selected]);return;
 case 'point':{
   if(key in SNAP_NAMES){snapOverride=key;refreshSnap();render();return;}
   if(job.need.corner){
    const keyword=lispKeyword(job.need.keys,key);
    if(keyword){answer(keyword);return;}
    if(!s&&(job.need.flags&1))throw Error('반대쪽 모서리를 지정하세요.');
   }
   const value=s?CADpoint(s,job.need.corner??null,mouse):null;
   if(s){snapOverride=null;clearTracking();}
   answer(value);return;
 }
 case 'entity':if(s)throw Error('도면에서 대상선을 클릭하세요.');answer(job.name==='C2C'&&job.need.prompt.includes('지름 직접 입력')?{typedEntityEnter:true}:null);return;
 case 'real':case 'integer':{
   if(!s){if(job.need.flags&1)throw Error('값을 입력하세요.');answer(null);return;}
   if(key==='AUTO'&&job.need.keys.includes('Auto')){answer('Auto');return;}
   const n=Number(s),flags=job.need.flags;
   if(!Number.isFinite(n)||job.need.kind==='integer'&&!Number.isInteger(n)||flags&2&&n===0||flags&4&&n<0)throw Error('허용되는 숫자를 입력하세요.');
   answer(n);return;
 }
 case 'string':answer(s);return;
 case 'raw-key':{
   if(s&&!(job.need.pointer?/^[ -~]{1,32}$/:/^[0-9]{1,8}$/).test(s))throw Error(job.need.pointer?'영문 명령 옵션 또는 숫자를 입력하세요.':'후보 번호만 입력하세요.');
   const current=job;
   for(const digit of s){if(job!==current||job.need.kind!=='raw-key')return;answer([2,digit.charCodeAt(0)]);}
   if(job===current&&job.need.kind==='raw-key')answer([2,13]);
   return;
 }
 case 'dialog':return;
 case 'alert':if(s)throw Error('Enter를 눌러 메시지를 확인하세요.');answer(null);return;
 case 'keyword':{const k=lispKeyword(job.need.keys,key);if(s&&!k)throw Error('표시된 선택지 중 하나를 고르세요.');answer(k||null);return;}
 }}
 if(session){submitCommand(s);return;}
 const historyCount=/^(?:(?:_\.|\._|[_.])?)(UNDO|U|MREDO|REDO)(?:\s+|:)(\d+|ALL)$/.exec(key);
 if(historyCount){
  const redoCommand=historyCount[1]==='REDO'||historyCount[1]==='MREDO';
  if(historyCount[2]==='ALL'&&!redoCommand)throw Error('되돌릴 작업 수를 입력하세요.');
  const count=historyCount[2]==='ALL'?redoHistory.length:Number(historyCount[2]);
  if(historyCount[2]!=='ALL'&&(!Number.isSafeInteger(count)||count<1))throw Error('작업 수는 양의 정수여야 합니다.');
  if(redoCommand)redo(count);else undo(count);return;
 }
 // AutoCAD-style global/standard names on the native command line.
 // An ordinary command keeps the user's alias and LISP precedence.
 const prefix=s?/^(?:[_.]|_\.|\._)(?=-?[A-Z][A-Z0-9_-]*$)/.exec(key)?.[0]:null;
 const request=s?(prefix?'CAD:'+key.slice(prefix.length):resolveUserCommand(key)):lastCommand;
 if(!request)return;
 if(['`TA','`CA','`TAP','`ROR'].includes(request)&&!lspCommands.has(request)){err('서버 기능은 제공하지 않습니다. 사용할 개인 LSP를 APPLOAD에서 먼저 등록하세요.');return;}
 const explicitLisp=request.startsWith('LISP:'),explicitCad=request.startsWith('CAD:');
 const exact=explicitLisp||explicitCad?request.slice(request.indexOf(':')+1):request;
 const command=commandNames.get(exact)??aliases[exact]??exact;
 if(explicitLisp){run(exact);lastCommand=request;return;}
 // DXT is product extraction when loaded; DXTAUDIT is the native geometry check.
 // CAD:DXT remains a backward-compatible route to the latter.
 if(exact==='DXT'&&!explicitCad&&lspCommands.has(exact)){run(exact);lastCommand='LISP:DXT';return;}
 if(command==='COMMUNITY'||command==='커뮤니티'){err('커뮤니티는 현재 개인 모드에서 제공하지 않습니다.');return;}
 if(command==='APPLOAD'||command==='LSPSTARTUP'){openAppload();return;}
 if(command==='UNLOADLSP'){
  void unloadAllLsp();return;
 }
 if(command==='PROFILE'||command==='OPTIONS'){openProfile();return;}
 if(command==='DIMREF'&&(explicitCad||!lspCommands.has(exact))){openDimReference();lastCommand='CAD:DIMREF';return;}
 if(command==='CUSTOMIZE'||command==='ALIASEDIT'){openCommandWorkspace();return;}
 if(!explicitCad&&lspCommands.has(exact)&&(exact!==command||!commands.has(command))&&
    !['UNDO','REDO','OSNAP','GRID','FIT','SEL','PLOT','PREVIEW','COMMANDLINE','PROPERTIES','PROPERTIESCLOSE','PROFILE','OPTIONS'].includes(command)){
  run(exact);lastCommand='LISP:'+exact;return;
 }
 if(command==='NEW'||command==='QNEW'){
  freshDrawingTab();
  return;
 }
 if(command==='OPEN'){$('open').click();return;}
 // Match desktop AutoCAD's typed SAVE (copy) vs QSAVE. The toolbar and
 // Ctrl+S retain their original-save behavior; SAVEAS is a browser copy.
 if(command==='QSAVE'){$('save').click();return;}
 if(command==='SAVE'||command==='SAVEAS'){$('save-as').click();return;}
 if(command==='UNDO'){undo();return}
 if(command==='REDO'||command==='MREDO'){redo();return}
 if(command==='FIT'){fit();return}
 if(['REDRAW','REDRAWALL','REGEN','REGENALL'].includes(command)){render();msg('화면을 다시 그렸습니다.');return;}
 if(command==='GRID'){toggleGrid();return;}
 if(command==='ORTHO'){$('ortho').click();msg('직교 모드 '+(ortho?'켜짐':'꺼짐'));return;}
 if(command==='COMMANDLINE'){showCommandHistory(true);return;}
 if(command==='PLOT'||command==='PREVIEW'){window.print();return;}
 if(command==='PROPERTIES'||command==='PROPERTIESCLOSE'){setProps(command==='PROPERTIES');return}
 if(command==='OSNAP'){$('snap-dialog').showModal();return}
 if(command==='SEL'){endCommand();return;}
 if(commands.has(command)&&!commands.get(command).internal){startCommand(command);return;}
 if(!explicitCad&&lspCommands.has(command)){run(command);lastCommand='LISP:'+command;return;}
 throw Error('알 수 없는 명령: '+exact);
 }catch(e){err(e.message)}
}

function toggle(e,shift){
 if(!e)return;
 if(shift)selected.delete(e.id);else selected.add(e.id);
}

function selectBox(a,b,shift){
 // New window/crossing selections add to the current set unless Shift removes.
 afSelectable().filter(o=>boxHits(o,a,b,b[0]<a[0])).forEach(o=>toggle(o,shift));
 windowStart=null;
 announceCanvasSelection();
}

function announceCanvasSelection(){
 const p=stage()?.prompt;
 if(session&&p){msg(typeof p==='function'?p(session.data):p);return;}
 if(!job)msg('객체 클릭 또는 박스 선택 · Ctrl+A로 전체 선택');
}

function pointPulse(p){
 if(typeof requestAnimationFrame!=='function')return;
 gripPulse={p,time:performance.now()};mouseRender();
}

function clicked(p,shift){
 if(selecting()){
  if(windowStart){selectBox(w2s(windowStart),w2s(p),shift);return;}
  const entity=hit(p,afSelectable()),grip=showGrips&&!job&&!session&&!shift&&gripHit(p);
  if(grip){pointPulse(grip.grip.p);startCommand('GRIP',grip);return;}
  if(entity){toggle(entity,shift);return;}
  windowStart=p;
  msg('반대쪽 모서리를 지정하세요.');
  return;
 }
 if(job){switch(job.need?.kind){
  case 'point':{const q=snapped??trackingResult?.p??p;snapOverride=null;clearTracking();answer(q);return;}
  case 'entity':{const e=hit(p,job.qqEntities??model);answer(e?[e.id,p]:false);return;}
  case 'raw-key':if(job.need.pointer)answer([3,p]);return;
  default:return;
 }}
 if(session){
  if(stage()?.kind==='point'&&snapped)pointPulse(snapped);
  clickCommand(p,shift);
 }
}
