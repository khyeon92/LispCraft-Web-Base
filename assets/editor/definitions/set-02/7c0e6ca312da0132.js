"use strict";

function resolveUserCommand(text){
 if(typeof text!=='string'||text.includes(':'))return text;
 return Object.hasOwn(commandWorkspace.aliases,text)?commandWorkspace.aliases[text]:text;
}

function renderCommandWorkspace(){
 if(!ribbonGroups)return;
 const ribbon=$('ribbon');
 for(const key of commandWorkspace.order){
  const n=ribbonGroups.get(key);if(n){n.hidden=commandWorkspace.hidden.includes(key);ribbon.append(n);}
 }
 const bar=$('personal-tools'),buttons=commandWorkspace.favorites.map(({label,target})=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;b.title=target;b.onclick=()=>{if(job||session){err('현재 명령을 먼저 종료하세요.');return;}submit(target);};return b;
 });
 bar.replaceChildren(...buttons);bar.hidden=buttons.length===0;renderRibbonLayout();
}

function openCommandWorkspace(){
 if(job||session){err('현재 명령을 먼저 종료하세요.');return;}
 $('commands-result').textContent='';refreshCommandEditor();$('commands-dialog').showModal();
}

function refreshCommandEditor(){
 const info=$('commands-targets');
 const keys=[...new Set([...commands.keys(),...directUiCommands])].filter(k=>userShortcutName.test(k)&&!commands.get(k)?.internal);
 info.replaceChildren(...[...keys.sort(),...lspCommands].map((key,index)=>{
  const o=document.createElement('option');o.value=index<keys.length?key:'LISP:'+key;return o;
 }));
 const feedback=$('commands-result');
 const update=(next,message)=>{
  try{setCommandWorkspace(next);feedback.textContent=message;refreshCommandEditor();}
  catch(error){feedback.textContent=error.message;}
 };
 const line=(text,buttons)=>{
  const row=document.createElement('li'),span=document.createElement('span');span.textContent=text;row.append(span,...buttons);return row;
 };
 const action=(text,label,work,disabled=false)=>{
  const b=document.createElement('button');b.type='button';b.textContent=lcUi(text);b.setAttribute('aria-label',label);b.disabled=disabled;b.onclick=work;return b;
 };
 const move=(list,index,delta)=>{
  const next=list.slice();[next[index],next[index+delta]]=[next[index+delta],next[index]];return next;
 };
 const moveButtons=(name,index,count,fn)=>[
  action('↑',name+' 위로',()=>fn(-1),index===0),action('↓',name+' 아래로',()=>fn(1),index===count-1)];
 const safe=commandWorkspace;
 $('alias-items').replaceChildren(...Object.entries(safe.aliases).sort().map(([key,target])=>line(key+' → '+target,[
  action('삭제',key+' 별칭 삭제',()=>{const aliases={...safe.aliases};delete aliases[key];update({...safe,aliases},'별칭을 삭제했습니다.');})
 ])));
 $('favorite-items').replaceChildren(...safe.favorites.map(({label,target},i)=>line(label+' · '+target,[
  ...moveButtons(label,i,safe.favorites.length,d=>update({...safe,favorites:move(safe.favorites,i,d)},'버튼 순서를 저장했습니다.')),
  action('삭제',label+' 버튼 삭제',()=>update({...safe,favorites:safe.favorites.filter((_,j)=>i!==j)},'버튼을 삭제했습니다.'))
 ])));
 $('ribbon-items').replaceChildren(...safe.order.map((key,i)=>{
  const title=lcUi(ribbonTitles[key]),hidden=safe.hidden.includes(key);
  return line(title+(hidden?' · '+lcUi('숨김'):''),[
   ...moveButtons(title,i,safe.order.length,d=>update({...safe,order:move(safe.order,i,d)},'리본 순서를 저장했습니다.')),
   action(hidden?'표시':'숨기기',title+(hidden?' 표시':' 숨기기'),()=>update({...safe,hidden:hidden?safe.hidden.filter(x=>x!==key):[...safe.hidden,key]},'리본 표시를 저장했습니다.'))
  ]);
 }));
}

function readPersonalPgp(text,current){
 const aliases={...current},pending=Object.create(null);
 let ignored=0,conflicts=0;
 for(const line of text.replace(/^\uFEFF/,'').split(/\r\n|\n|\r/)){
  const s=line.trim();if(!s||s.startsWith(';'))continue;
  const m=/^([A-Z0-9_-]{1,24})\s*,\s*\*([A-Z0-9_-]{1,24})\s*(?:;.*)?$/i.exec(s);
  if(!m){ignored++;continue;}
  const key=m[1].toUpperCase(),cmd=m[2].toUpperCase();
  if(!portablePgpCommands.has(cmd)||!isNativeCommand(cmd)||commands.get(cmd)?.internal||isReservedCommandKey(key)){ignored++;continue;}
  pending[key]='CAD:'+cmd; // Desktop PGP: last definition wins within the imported file.
 }
 for(const [key,value] of Object.entries(pending)){
  if(Object.hasOwn(aliases,key)){if(aliases[key]!==value)conflicts++;else ignored++;continue;}
  if(Object.keys(aliases).length>=120){ignored++;continue;}
  aliases[key]=value;
 }
 return {aliases,added:Object.keys(aliases).length-Object.keys(current).length,ignored,conflicts};
}

function writePersonalPgp(aliases){
 const lines=[],excludes=[];
 for(const [key,target] of Object.entries(aliases).sort()){
  const cmd=target.startsWith('CAD:')?target.slice(4):'';
  if(pgpKey.test(key)&&portablePgpCommands.has(cmd)&&isNativeCommand(cmd))lines.push(key+', *'+cmd);
  else excludes.push(key);
 }
 return {text:['; LispCraft CAD - portable user aliases','; Merge these lines into a backup copy of your CAD user PGP.','; Shell commands, LISP source and application settings are not included.',...lines,''].join('\r\n'),count:lines.length,excluded:excludes.length};
}

function initPgpTransfer(){
 const result=$('commands-result'),file=$('pgp-file');
 $('pgp-import').onclick=()=>file.click();
 file.onchange=async event=>{
  const picked=event.target.files[0];event.target.value='';if(!picked)return;
  try{
   if(!/\.pgp$/i.test(picked.name)||picked.size>262144)throw Error('256KB 이하 .pgp 파일을 선택하세요.');
   const raw=await picked.arrayBuffer();let text;
   try{text=new TextDecoder('utf-8',{fatal:true}).decode(raw);}catch{text=new TextDecoder('euc-kr').decode(raw);}
   const review=readPersonalPgp(text,commandWorkspace.aliases);
   if(review.added){setCommandWorkspace({...commandWorkspace,aliases:review.aliases});refreshCommandEditor();}
   result.textContent='PGP 가져오기 · 새 별칭 '+review.added+'개 · 기존 설정 유지 '+review.conflicts+'개 · 제외 '+review.ignored+'줄';
  }catch(error){result.textContent=error.message;}
 };
 $('pgp-export').onclick=()=>{
  const resultData=writePersonalPgp(commandWorkspace.aliases);
  if(!resultData.count){result.textContent='정식 CAD에 보낼 공통 기본 명령 별칭이 없습니다.';return;}
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([resultData.text],{type:'text/plain'}));
  a.href=url;a.download='LispCraft-user-aliases.pgp';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
  result.textContent='PGP 사본 '+resultData.count+'개 · 웹 전용 또는 LISP 대상 제외 '+resultData.excluded+'개';
 };
}


function initCommandWorkspace(){
 ribbonGroups=new Map(defaultRibbonGroups.map((id,i)=>[id,$('ribbon').children[i]]));
 for(const [key,group] of ribbonGroups)if(group)group.dataset.workspaceGroup=key;
 initRibbonLayout();
 try{const saved=storedData(userCommandKey);if(saved)commandWorkspace=normalizeCommandWorkspace(saved);}catch{}
 renderCommandWorkspace();initPgpTransfer();
 $('profile-commands').onclick=()=>{$('profile-dialog').close();openCommandWorkspace();};
 $('commands-done').onclick=()=>$('commands-dialog').close();
 const save=(data,message)=>{
  try{setCommandWorkspace(data);refreshCommandEditor();$('commands-result').textContent=message;}
  catch(error){$('commands-result').textContent=error.message;}
 };
 $('alias-form').onsubmit=ev=>{
  ev.preventDefault();
  const key=$('alias-name').value.trim().toUpperCase(),target=$('alias-target').value;
  if(!userShortcutName.test(key)){$('commands-result').textContent='별칭은 한글·영문·숫자·-·_로 입력하세요.';return;}
  save({...commandWorkspace,aliases:{...commandWorkspace.aliases,[key]:target}},'별칭을 저장했습니다. 다시 입력하면 같은 별칭을 수정할 수 있습니다.');
 };
 $('favorite-form').onsubmit=ev=>{
  ev.preventDefault();save({...commandWorkspace,favorites:[...commandWorkspace.favorites,{label:$('favorite-name').value,target:$('favorite-target').value}]},'상단 버튼을 추가했습니다.');
 };
 $('commands-reset').onclick=()=>{if(confirm('개인 명령 별칭과 도구 배치를 기본값으로 되돌릴까요?'))save({},'기본값으로 되돌렸습니다.');};
}

function refreshCommandHistory(){
 const recent=$('command-history'),expanded=$('history-content');
 const duplicate=commandTranscript.at(-1)===status.textContent||error.textContent&&commandTranscript.at(-1)==='오류: '+error.textContent;
 const lines=duplicate?commandTranscript.slice(0,-1):commandTranscript;
 for(const [area,output] of [[recent,lines.join('\n')],[expanded,commandTranscript.join('\n')]]){
  if(area.textContent===output)continue;
  area.replaceChildren(...output.split('\n').flatMap((line,i)=>{
   const node=document.createElement('span');
   if(line.startsWith('오류:'))node.className='history-error';
   node.textContent=line;return i?[document.createTextNode('\n'),node]:[node];
  }));
  area.scrollTop=area.scrollHeight;
 }
}

function recordCommandLine(value,repeat=false){
 if(value&&(repeat||commandTranscript.at(-1)!==value)){
  commandTranscript.push(value);
  if(commandTranscript.length>300)commandTranscript.shift();
 }
 refreshCommandHistory();
}

function beginChange(){
 const change={model,lastDim,lineTypeScale,documentStyles,currentStyle,referenceNotes,token:{}};
 redoHistory=[];history.push(change);if(history.length>40)history.shift();dirty=true;
 return change.token;
}

function restoreChange(change){model=change.model;lastDim=change.lastDim;lineTypeScale=change.lineTypeScale;documentStyles=change.documentStyles;currentStyle=change.currentStyle??{};referenceNotes=change.referenceNotes??new Map();dirty=true;}

function reset(data,n,envelope=null){
 drawingPointMode=0;drawingPointSize=0;lastCircleRadius=null;previousCommandSelection=[];
 drawingOrigin=null;referenceNotes=new Map();meta=envelope;documentStyles=Object.freeze(envelope?importedDrawingStyles(envelope):blankDrawingStyles());lineTypeScale=envelope?.lineTypeScale??1;lastDim=null;currentStyle={};
 $('quick-color').value='256';$('quick-type').value='BYLAYER';
 stop();clearDxt();model=data;selected.clear();history=[];redoHistory=[];viewHistory=[];filename=n;dirty=false;
 propsKey='';fit(false);
}

function undo(count=1){
 if(!Number.isSafeInteger(count))count=1;
 if(job){msg('실행 중인 리습을 먼저 종료하세요.');return;}
 if(session?.name==='LINE'&&session.data.steps?.length){submit('U');return;}
 if(session?.name==='COPY'&&session.transaction.changed)endCommand();
 if(session){msg('실행 중인 명령을 먼저 종료하세요.');return;}
 const steps=Math.min(count,history.length);
 if(steps){
  for(let i=0;i<steps;i++){redoHistory.push({model,lastDim,lineTypeScale,documentStyles,currentStyle,referenceNotes});restoreChange(history.pop());}
  selected.clear();msg(steps===1?'이전 상태로 되돌렸습니다.':steps+'개 작업을 되돌렸습니다.');
 }
 else msg('되돌릴 변경이 없습니다.');
 render();
}

function redo(count=1){
 if(!Number.isSafeInteger(count))count=1;
 if(job||session){msg('실행 중인 명령을 먼저 종료하세요.');return;}
 if(!redoHistory.length){msg('다시 실행할 변경이 없습니다.');return;}
 const steps=Math.min(count,redoHistory.length);
 for(let i=0;i<steps;i++){
  history.push({model,lastDim,lineTypeScale,documentStyles,currentStyle,referenceNotes,token:{}});
  restoreChange(redoHistory.pop());
 }
 selected.clear();msg(steps===1?'변경을 다시 실행했습니다.':steps+'개 작업을 다시 실행했습니다.');render();
}

function rememberView(){
 if(viewHistory.at(-1)?.every((v,i)=>v===[zoom,ox,oy][i]))return;
 viewHistory.push([zoom,ox,oy]);if(viewHistory.length>24)viewHistory.shift();
}

function previousView(){
 if(!viewHistory.length)throw Error('이전 화면이 없습니다.');
 [zoom,ox,oy]=viewHistory.pop();refreshSnap();render();
}

function displayCurve(e){
 if(!displayCurves.has(e))displayCurves.set(e,curve(e));
 return displayCurves.get(e);
}
