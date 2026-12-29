"use strict";

function lispPrintable(value){
 if(value==null)return 'nil';
 if(Array.isArray(value))return '('+value.map(lispPrintable).join(' ')+')';
 if(isPair(value))return '('+lispPrintable(value.a)+' . '+lispPrintable(value.d)+')';
 return name(value)??String(value);
}

function execute(forms,command,data,prefs,args,variables,dialogs,pickset,sources,ini={},team={}){
 const b=new Bridge(data,prefs,args,variables,dialogs,pickset,sources,ini,command,team),vm=new Lisp(b);
 try{
  if(sources)for(const key of sources.keys())vm.loadSource(key);
  else vm.run(forms);
  b.logs=[];vm.call(S('C:'+command),[]);return {b};
 }catch(e){
  if(e instanceof LispExit){
   const unchanged=new Bridge(data,prefs,args,variables,dialogs,pickset,sources,ini,command,team);
   unchanged.logs=[...b.logs,'\n명령이 취소되었습니다.'];
   return {b:unchanged};
  }
  if(e instanceof Need)return {b,need:e};
  throw e;
 }
}

function loadLspSources(records){
 if(!Array.isArray(records)||records.length>lspCountLimit)throw Error('활성 LSP/DCL은 최대 '+lspCountLimit+'개까지 불러올 수 있습니다.');
 let total=0;
 const parsed=[],library=new Map(),dialogs=new Map();
 for(const file of records){
  if(!file||typeof file.name!=='string'||typeof file.text!=='string')throw Error('시작 파일 목록 형식이 잘못됐습니다.');
  const size=lspBytes(file.text);
  if(size>lspFileLimit)throw Error('파일당 UTF-8 환산 4 MB까지 지원합니다.');
  total+=size;
  if(total>lspTotalLimit)throw Error('LSP/DCL 합계는 UTF-8 환산 12 MB까지 지원합니다.');
  try{
   if(library.has(sourceKey(file))||dialogs.has(sourceKey(file)))throw Error('이름이 같은 LSP/DCL이 있습니다.');
   if(/\.dcl$/i.test(file.name))dialogs.set(sourceKey(file),parseDcl(file.text));
   else if(/\.lsp$/i.test(file.name)){
    const expressions=parse(file.text);library.set(sourceKey(file),{name:file.name,expressions});
    for(const expression of expressions)parsed.push(expression);
   }
   else throw Error('텍스트 .lsp와 .dcl을 사용할 수 있습니다. FAS/VLX/DES는 실행할 수 없습니다.');
  }catch(error){throw Error(file.name+' · '+error.message);}
 }
 const bridge=new Bridge(model,prefs,[],readLispVariables(),dialogs,[],library),vm=new Lisp(bridge);
 vm.budget=500000;
 for(const file of library.keys())vm.loadSource(file);
 if(JSON.stringify(bridge.data)!==JSON.stringify(model))throw Error('로드 시 도면을 바꾸는 LSP는 실행할 수 없습니다.');
 forms=parsed;lspSources=records;lspDialogs=dialogs;lspLibrary=library;
 lspCommands=new Set([...vm.f.keys()].filter(k=>k?.startsWith('C:')).map(k=>k.slice(2)));
 lspOwners=vm.commandDefinitions;
 sourceName=records.at(-1)?.name??'로드된 리습 없음';
 if(records.length>1)sourceName+=' 외 '+(records.length-1)+'개';
 return [...lspCommands];
}

async function readLspFile(file){
 if(!/\.(lsp|dcl)$/i.test(file.name))throw Error('텍스트 .lsp 또는 .dcl 파일을 선택하세요. FAS/VLX/DES 실행은 지원하지 않습니다.');
 if(file.size>lspFileLimit)throw Error('원본 파일은 파일당 4 MB까지 지원합니다.');
 const bytes=await file.arrayBuffer();
 let content;
 try{content=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}
 catch{content=new TextDecoder('euc-kr',{fatal:true}).decode(bytes);}
 return {name:file.name,text:content};
}

function apploadStatus(text){$('appload-result').textContent=text;}

function refreshPersonalAppload(){
 const list=$('appload-list');
 list.replaceChildren(...lspSources.map(f=>{const row=document.createElement('li');row.textContent=f.name+' · '+lspBytes(f.text).toLocaleString()+' bytes';return row;}));
 $('appload-commands').textContent=[...lspCommands].sort().join(', ')||'등록한 명령 없음';
 $('appload-add').disabled=lspBusy;$('appload-remember').disabled=lspBusy||!lspSources.length;
 let saved=null,readable=true;try{saved=localStorage.getItem(personalLspKey);}catch{readable=false;}
 $('appload-startup-status').textContent=!readable?'자동 로드 저장소에 접근할 수 없습니다.':saved===null?'자동 로드: 꺼짐':saved===JSON.stringify(lspSources)?'자동 로드: 켜짐 · 현재 등록 사본 저장됨':'자동 로드: 켜짐 · 이전 사본 저장됨 (다시 저장하면 갱신)';
 $('appload-forget').disabled=lspBusy||!readable||saved===null;
 $('appload-clear').disabled=lspBusy||(!lspSources.length&&saved===null);
 if(layoutDraft)refreshLayoutCommandOptions();refreshCommandEditor();renderCommandWorkspace();
}

function openAppload(){if(job||session){err('진행 중인 명령을 먼저 종료하세요.');return;}refreshPersonalAppload();$('appload-dialog').showModal();}

function unloadAllLsp(){
 if(job||session||lspBusy){err('진행 중인 명령을 먼저 종료하세요.');return;}
 try{localStorage.removeItem(personalLspKey);}catch(e){err('브라우저 저장 사본을 지울 수 없습니다: '+e.message);return;}
 loadLspSources([]);refreshPersonalAppload();apploadStatus('등록한 LSP/DCL과 이 사이트에 저장된 시작 파일을 해제했습니다. 다른 CAD 설정은 보존합니다.');render();
}

function initPersonalAppload(){
 $('load').onclick=openAppload;$('appload-close').onclick=()=>$('appload-dialog').close();
 $('appload-add').onclick=()=>$('lsp').click();
 $('lsp').onchange=async ev=>{
  const files=[...ev.target.files];ev.target.value='';
  if(job||session||lspBusy||!files.length)return;
  if(files.length>lspCountLimit||files.some(f=>f.size>lspFileLimit)||files.reduce((n,f)=>n+f.size,0)>lspTotalLimit){apploadStatus('파일 수 또는 용량 한도를 넘었습니다. 이전 등록은 유지합니다.');return;}
  lspBusy=true;refreshPersonalAppload();
  try{
   const next=new Map(lspSources.map(f=>[sourceKey(f),f]));
   for(const f of files){const r=await readLspFile(f);next.set(sourceKey(r),r);}
   loadLspSources([...next.values()]);apploadStatus(files.length+'개 파일 읽기 완료. 등록 명령 '+lspCommands.size+'개. 다음 접속 때 복구하려면 자동 로드 저장을 누르세요.');
  }catch(e){apploadStatus(e.message+' · 이전 등록은 유지합니다.');}
  finally{lspBusy=false;refreshPersonalAppload();render();}
 };
 $('appload-remember').onclick=()=>{
  try{localStorage.setItem(personalLspKey,JSON.stringify(lspSources));refreshPersonalAppload();apploadStatus('현재 사본을 이 브라우저에 저장했습니다. 다음 접속 때 자동 등록합니다.');}
  catch{apploadStatus('브라우저 로컬 저장 용량이 부족합니다. 현재 메모리 등록은 유지됩니다.');}
 };
 $('appload-forget').onclick=()=>{try{localStorage.removeItem(personalLspKey);refreshPersonalAppload();apploadStatus('다음 접속 시 자동 로드를 해제했습니다. 현재 등록은 유지합니다.');}catch{apploadStatus('브라우저 저장 사본을 제거하지 못했습니다.');}};
 $('appload-clear').onclick=unloadAllLsp;
 try{const saved=localStorage.getItem(personalLspKey);if(saved!==null){loadLspSources(JSON.parse(saved));apploadStatus('이 기기의 저장한 LSP/DCL 사본을 복구했습니다.');}}
 catch(e){apploadStatus('저장 사본을 불러오지 못했습니다. '+e.message);}
 refreshPersonalAppload();
}
