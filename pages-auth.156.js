(() => {
 'use strict';
 const api='https://lispcraft-visitor-7820869740.asia-northeast3.run.app';
 const root='/LispCraft-Web-Base/';
 if(location.origin!=='https://khyeon92.github.io'||location.pathname!==root)return;
 const pattern=/^[A-Za-z0-9_-]{43}$/;
 let token=null,pending=null;
 const account=document.createElement('button'), status=document.createElement('span');
 account.type='button';account.id='lc-pages-account';status.setAttribute('role','status');status.className='sr-only';status.id='lc-pages-account-status';
 const el=(tag,label='')=>{const n=document.createElement(tag);n.textContent=label;return n;};
 const dialog=el('dialog'), heading=el('h2','웹캐드 로그인');
 const bar=el('header'), identity=el('span','LISPCRAFT CAD'), dismiss=el('button','×');
 const description=el('p','카카오로 로그인하면 서버 리습을 사용할 수 있어요. 도면은 열린 상태 그대로 유지됩니다.');
 const proceed=el('button','카카오로 계속'), modalStatus=el('p','카카오 계정 입력과 동의는 카카오 인증 창에서만 진행합니다.');
 dialog.id='lc-login-dialog';heading.id='lc-login-title';description.id='lc-login-description';
 dialog.setAttribute('aria-labelledby',heading.id);dialog.setAttribute('aria-describedby',description.id);
 identity.className='lc-login-brand';dismiss.className='lc-login-close';dismiss.type='button';dismiss.setAttribute('aria-label','로그인 닫기');
 proceed.className='lc-login-proceed';proceed.type='button';proceed.autofocus=true;
 modalStatus.className='lc-login-note';modalStatus.setAttribute('role','status');
 bar.append(identity,dismiss);dialog.append(bar,heading,description,proceed,modalStatus);document.body.append(dialog);
 const modalHint=modalStatus.textContent;
 const showLogin=()=>{
  if(dialog.open)return;
  modalStatus.textContent=modalHint;proceed.textContent='카카오로 계속';
  dialog.showModal();
 };
 const guest=()=>{token=null;account.textContent='카카오 로그인';account.title='카카오 로그인';};
 const signed=()=>{account.textContent='로그아웃';account.title='카카오 로그인됨 · 클릭하여 웹캐드에서 로그아웃';};
 const notify=text=>{
  status.textContent=text;account.title=text;
  if(dialog.open){modalStatus.textContent=text;proceed.textContent='다시 시도';}
  status.classList.remove('sr-only');clearTimeout(status.timer);
  status.timer=setTimeout(()=>status.classList.add('sr-only'),8000);
 };
 const random=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 async function request(path, options={},credential=token){
  const headers=new Headers(options.headers);
  if(credential)headers.set('Authorization','Bearer '+credential);
  return fetch(api+path,{...options,headers,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:options.signal??AbortSignal.timeout(7500)});
 }
 const closePending=()=>{
  if(!pending)return;
  clearTimeout(pending.timeout);pending.channel.close();try{pending.popup.close();}catch{}
  pending=null;
 };
 const dismissLogin=()=>{
  closePending();dialog.close();
 };
 dismiss.onclick=dismissLogin;
 dialog.addEventListener('cancel',e=>{e.preventDefault();dismissLogin();});
 dialog.addEventListener('close',()=>{if(!dialog.open)closePending();});
 // Ensure typing or CAD keyboard shortcuts do not change the drawing underneath.
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 window.addEventListener('keydown',e=>{
  if(!dialog.open)return;
  if(e.key==='Escape'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='w')){
   e.preventDefault();e.stopImmediatePropagation();dismissLogin();
  }
 },true);
 const login=async()=>{
  if(pending)closePending();
  if(!('BroadcastChannel' in window)||!crypto?.subtle){notify('이 브라우저에서는 로그인 팝업을 연결할 수 없어요.');return;}
  const width=480,height=640;
  const left=Math.round(window.screenX+Math.max(0,(window.outerWidth-width)/2));
  const top=Math.round(window.screenY+Math.max(0,(window.outerHeight-height)/2));
  const popup=window.open('about:blank','_blank',`popup,width=${width},height=${height},left=${left},top=${top}`);
  if(!popup){notify('팝업이 차단됐어요. 이 사이트의 팝업을 허용해 주세요.');return;}
  try{
   popup.opener=null;
   popup.document.title='카카오 로그인 · LispCraft';
   popup.document.body.textContent='카카오 로그인 화면을 여는 중…';
   const verifier=random(), name=random(), channel=new BroadcastChannel('lispcraft-pages-v1:'+name);
   const current={popup,channel,timeout:setTimeout(()=>{
    if(pending===current){closePending();notify('로그인 시간이 지났어요. 다시 시도해 주세요.');}
   },305000)};
   pending=current;
   modalStatus.textContent='카카오 창에서 인증을 완료해 주세요. 카카오 창을 닫았다면 다시 열 수 있어요.';
   proceed.textContent='카카오 창 다시 열기';
   channel.onmessage=async e=>{
    if(pending!==current||e.data?.kind!=='complete'||!pattern.test(e.data?.receipt??''))return;
    if(current.verifying)return;current.verifying=true;
    try{
     const candidate=verifier+'.'+e.data.receipt;
     const r=await request('/api/pages/session',{},candidate);
     if(!r.ok||(await r.json())?.signedIn!==true)throw Error('not signed in');
     if(pending===current){token=candidate;signed();status.textContent='카카오 로그인 완료';dismissLogin();}
    }catch{if(pending===current){closePending();notify('로그인을 완료하지 못했어요. 다시 시도해 주세요.');}}
   };
   const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));
   const challenge=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
   if(pending!==current)return;
   const form=popup.document.createElement('form');form.method='post';form.action=api+'/auth/start/kakao?pages=1';
   for(const [key,value] of Object.entries({challenge,channel:name})){
    const field=popup.document.createElement('input');field.type='hidden';field.name=key;field.value=value;form.append(field);
   }
   popup.document.body.append(form);form.submit();
  }catch{closePending();try{popup.close();}catch{}notify('로그인 팝업을 열지 못했어요. 다시 시도해 주세요.');}
 };
 proceed.onclick=login;
 account.onclick=async()=>{
  if(!token){showLogin();return;}
  const current=token;account.disabled=true;
  try{
   const r=await request('/api/pages/logout',{method:'POST'},current);
   if(!r.ok&&r.status!==401)throw Error('logout');
   guest();status.textContent='로그아웃했습니다.';
  }catch{notify('로그아웃하지 못했어요. 다시 시도해 주세요.');}
  finally{account.disabled=false;}
 };
 window.lispCraftLoginLink=()=>{const b=document.createElement('button');b.type='button';b.textContent='카카오 로그인';b.onclick=showLogin;return b;};
 window.lispCraftPagesCalculate=async (command,input,signal)=>{
  if(!['CA','TA','TAP','ROR'].includes(command)||!token)return new Response('{"status":"login-required"}',{status:401});
  const current=token;
  const r=await request('/api/pages/calculate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({command,input}),signal},current);
  if(r.status===401&&token===current){guest();status.textContent='로그인이 만료됐어요.';}
  return r;
 };
 const area=document.querySelector('#lc-account-slot');
 if(area){guest();area.replaceChildren(account,status);}
})();
