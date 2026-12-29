"use strict";

function initProfileControls(){
 $('profile').onclick=openProfile;
 $('profile-save-format').onchange=event=>{
  defaultSaveFormat=event.target.value==='dwg'?'dwg':'dxf';
  profileFeedback(persistProfile()?'기본 저장 형식을 저장했습니다.':'이 탭에서만 기본 저장 형식을 변경했습니다.');
 };
 $('profile-close').onclick=()=>$('profile-dialog').close();
 $('profile-export').onclick=()=>{
  const payload={type:'LispCraftUserProfile',version:1,settings:profileOptions(),commandWorkspace};
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
  a.href=url;a.download='LispCraft-프로필.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
  profileFeedback('설정 파일 다운로드를 요청했습니다.');
 };
 $('profile-import').onclick=()=>$('profile-file').click();
 $('profile-file').onchange=async event=>{
  const file=event.target.files[0];event.target.value='';
  if(!file)return;
  try{
   if(file.size>25000)throw Error('프로필 파일 한도는 25KB입니다.');
   const data=JSON.parse(await file.text());
   if(!['LispCraftUserProfile','DraftOpsUserProfile'].includes(data?.type)||data.version!==1)throw Error('지원하는 CAD 프로필 파일이 아닙니다.');
   const workspace=data.commandWorkspace===undefined?null:normalizeCommandWorkspace(data.commandWorkspace);
   const importedLayout=data.commandWorkspace?.layout;
   if([1,2].includes(importedLayout?.version)&&!workspace?.layout)throw Error('프로필의 메뉴 배치 형식 또는 추가 명령 한도(100개)가 올바르지 않습니다. 기존 설정을 유지합니다.');
   readProfileOptions(data.settings);
   $('profile-save-format').value=defaultSaveFormat;
   if(workspace)setCommandWorkspace(workspace);
   for(const checkbox of document.querySelectorAll('[data-snap]'))checkbox.checked=snapModes.includes(checkbox.dataset.snap);
   clearTracking();setProps(propertiesOpen);setHistoryHeight(commandHistoryHeight);settings();
   profileFeedback(persistProfile()?'프로필을 적용하고 저장했습니다.':'현재 탭에 프로필을 적용했습니다. 브라우저 저장소를 사용할 수 없습니다.');
  }catch(error){profileFeedback(error.message);}
 };
}

function supportB64(bytes){
 const chunks=[];
 for(let i=0;i<bytes.length;i+=8190){
  chunks.push(btoa(String.fromCharCode(...bytes.subarray(i,i+8190))));
 }
 return chunks.join('');
}

function supportHeader(value){
 const words=[];let text='',length=0;
 for(const point of value){
  const n=supportUtf8(point).length;
  if(length+n>36){words.push(text);text='';length=0;}
  text+=point;length+=n;
 }
 if(text)words.push(text);
 return words.map(w=>'=?UTF-8?B?'+supportB64(supportUtf8(w))+'?=').join('\r\n ');
}

function supportFilename(v){
 return [...v.normalize('NFC').replace(/[\\/:*?"<>|\x00-\x1f\x7f]/g,'_')].slice(0,48).join('')||'attachment';
}

async function supportMessageBlob(subject,body,files){
 const boundary='LispCraft_'+crypto.randomUUID().replaceAll('-','');
 const lines=['To: '+supportAddress,'Subject: '+supportHeader(subject),'MIME-Version: 1.0','X-Unsent: 1',
  'Content-Type: multipart/mixed; boundary="'+boundary+'"','',
  '--'+boundary,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',supportWrap(supportB64(supportUtf8(body)))];
 for(const item of files){
  const name=supportFilename(item.name);
  const encoding=encodeURIComponent(name).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
  const mime=supportImageTypes.has(item.file.type)?item.file.type:'application/octet-stream';
  lines.push('--'+boundary,'Content-Type: '+mime,'Content-Transfer-Encoding: base64',
   'Content-Disposition: attachment;',' filename*=UTF-8'+"''"+encoding,'',supportWrap(supportB64(new Uint8Array(await item.file.arrayBuffer()))));
 }
 lines.push('--'+boundary+'--','');
 return new Blob([lines.join('\r\n')],{type:'message/rfc822'});
}

function initSupportMail(){
 const $=supportLookup,dialog=$('support-dialog'),status=$('support-status'),form=$('support-form');
 const items=[];
 let sequence=0;
 const alert=text=>{status.textContent=text;};
 const btn=(text,handler)=>{const e=document.createElement('button');e.type='button';e.textContent=text;e.onclick=handler;return e;};
 function download(blob,name){
  const link=document.createElement('a'),url=URL.createObjectURL(blob);
  link.download=name;link.href=url;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 function renderFiles(){
  const content=items.map(item=>{
   const li=document.createElement('li'),label=document.createElement('span');
   if(item.preview){const img=document.createElement('img');img.src=item.preview;img.alt='';li.append(img);}
   label.textContent=item.name+' · '+(item.file.size/1024).toFixed(1)+' KiB';
   const save=btn('받기',()=>download(item.file,item.name)),remove=btn('제거',()=>{
    if(item.preview)URL.revokeObjectURL(item.preview);
    items.splice(items.indexOf(item),1);renderFiles();alert(item.name+' 제거됨');
   });
   remove.setAttribute('aria-label',item.name+' 제거');
   li.append(label,save,remove);return li;
  });
  $('support-list').replaceChildren(...content);
 }
 function add(files){
  let rejected=0;
  for(const file of files){
   if(!file.size||items.length>=supportMaxFiles||file.size+items.reduce((n,item)=>n+item.file.size,0)>supportMaxBytes){rejected++;continue;}
   const ext=({ 'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'})[file.type];
   const name=file.name&&file.name!=='image.png'?supportFilename(file.name):'capture-'+(++sequence)+'.'+(ext??'bin');
   items.push({file,name,preview:supportImageTypes.has(file.type)?URL.createObjectURL(file):null});
  }
  renderFiles();
  alert(rejected?'빈 파일 또는 첨부 한도를 초과한 '+rejected+'개는 추가하지 않았습니다.':items.length+'개 첨부됨. 아직 발송되지 않았습니다.');
 }
 const recipient=$('support-recipient');
 recipient.textContent=supportAddress;
 $('support-copy-recipient').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(supportAddress);
   alert('메일 주소를 복사했습니다.');
  }catch{
   const range=document.createRange(),selection=window.getSelection();
   range.selectNodeContents(recipient);
   selection.removeAllRanges();selection.addRange(range);
   alert('자동 복사가 차단됐습니다. 선택된 메일 주소를 Ctrl+C(맥은 ⌘C)로 복사해 주세요.');
  }
 };
 $('profile-support').onclick=()=>{$('profile-dialog').close();dialog.showModal();$('support-subject').focus();};
 $('support-close').onclick=()=>dialog.close();
 $('support-files').onchange=e=>{add(Array.from(e.target.files));e.target.value='';};
 dialog.addEventListener('paste',event=>{
  const files=[...(event.clipboardData?.items??[])].filter(item=>item.kind==='file'&&supportImageTypes.has(item.type)).map(item=>item.getAsFile()).filter(Boolean);
  if(files.length){event.preventDefault();add(files);}
 });
 dialog.addEventListener('dragover',e=>{if(Array.from(e.dataTransfer?.types??[]).includes('Files')){e.preventDefault();e.stopPropagation();}});
 dialog.addEventListener('drop',e=>{if(e.dataTransfer?.files?.length){e.preventDefault();e.stopPropagation();add(Array.from(e.dataTransfer.files));}});
 function values(){
  const title=$('support-subject').value.trim(),body=$('support-body').value.trim();
  if(!form.reportValidity()||!title||!body){alert('제목과 내용을 입력해 주세요.');return null;}
  return ['[LispCraft CAD] '+title,body];
 }
 form.onsubmit=async e=>{
  e.preventDefault();const valuesNow=values();if(!valuesNow)return;
  $('support-draft').disabled=true;
  try{
   download(await supportMessageBlob(...valuesNow,items.slice()),'LispCraft-CAD-request.eml');
   alert('첨부가 들어 있는 초안을 내려받았습니다. 아직 발송되지 않았습니다.');
  }catch{alert('메일 초안을 만들지 못했습니다. 파일을 다시 선택해 주세요.');}
  finally{$('support-draft').disabled=false;}
 };
 $('support-mailto').onclick=()=>{
  const v=values();if(!v)return;
  const href='mailto:'+supportAddress+'?subject='+encodeURIComponent(v[0])+'&body='+encodeURIComponent(v[1].replace(/\r?\n/g,'\r\n'));
  if(href.length>1800){alert('내용이 길어요. 첨부 포함 초안 내려받기를 사용하세요.');return;}
  // mailto deliberately omits local attachment paths and never sends on its own.
  alert(items.length?'메일 앱에서 첨부를 직접 넣고 보내세요. 아직 발송되지 않았습니다.':'메일 앱에서 받는 사람·내용을 확인한 후 보내세요.');
  window.location.href=href;
 };
}

async function drawingFingerprint(bytes){
 if(!globalThis.crypto?.subtle)return null;
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
}

async function saveOriginalDrawing(){
 if(meta?.viewUnit){err('이 도면 단위는 읽기 전용입니다. 원본은 변경하지 않았습니다.');return;}
 if(job||session){err('명령을 종료한 뒤 저장하세요.');return;}
 if(originalSaveBusy)return;
 const origin=drawingOrigin;
 if(!origin?.handle){
  openSaveDialog();
  if(origin?.format==='dwg'&&!meta?.workingUnit)$('save-result').textContent='불러온 '+(dxfYears.get(origin.version)??'')+' DWG는 원본을 덮어쓰지 않습니다. 보존 DXF 사본으로 저장하세요.';
  return;
 }
 const envelope=meta,data=model,scale=lineTypeScale,styles=documentStyles,notes=referenceNotes,handle=origin.handle;
 let writer;
 originalSaveBusy=true;
 try{
  // Request in the actual Save click before lengthy serialization or file reads.
  if(typeof handle.requestPermission==='function'&&await handle.requestPermission({mode:'readwrite'})!=='granted')
   throw Error('원본에 쓸 권한이 없습니다.');
  if(origin!==drawingOrigin)return;
  const current=await handle.getFile();
  checkDrawingInputSize(current.size,'dxf');
  if(origin.fingerprint!==await drawingFingerprint(await current.arrayBuffer()))
   throw Error('다른 프로그램에서 원본을 바꿨습니다. 덮어쓰지 않았습니다.');
  if(origin!==drawingOrigin)return;
  const saved=saveEnvelope(envelope,data,scale,styles,notes);
  const blob=new Blob([saved],{type:'application/dxf'});
  const bytes=await blob.arrayBuffer();
  if(readEnvelope(bytes).version!==origin.version)throw Error('원본 DXF 버전을 유지할 수 없습니다.');
  const fingerprint=await drawingFingerprint(bytes);
  if(origin!==drawingOrigin)return;
  writer=await handle.createWritable({mode:'exclusive'});
  if(origin!==drawingOrigin){await writer.abort();return;}
  // The browser's exclusive writer cannot lock other desktop applications.
  const latest=await handle.getFile();
  checkDrawingInputSize(latest.size,'dxf');
  if(origin.fingerprint!==await drawingFingerprint(await latest.arrayBuffer()))
   throw Error('다른 프로그램에서 원본을 바꿨습니다. 덮어쓰지 않았습니다.');
  if(origin!==drawingOrigin){await writer.abort();return;}
  await writer.write(blob);await writer.close();writer=null;
  origin.fingerprint=fingerprint;
  if(origin===drawingOrigin){
   if(model===data&&lineTypeScale===scale&&documentStyles===styles&&referenceNotes===notes)dirty=false;
   msg(origin.name+' 원본에 저장했습니다.');
  }
 }catch(error){
  if(writer)try{await writer.abort();}catch{}
  if(origin===drawingOrigin){
   openSaveDialog();
   if($('save-dialog').open)$('save-result').textContent=(error.name==='AbortError'?'원본 저장을 취소했습니다.':error.message)+' 사본으로 저장할 수 있습니다.';
  }
 }finally{originalSaveBusy=false;}
}
