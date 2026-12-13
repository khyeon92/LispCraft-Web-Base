(() => {
 'use strict';
 const aliases=Object.freeze({'`TA':'TA','`CA':'CA'});
 const config=document.currentScript?.dataset.endpoint;
 let endpoint;
 try{
  const v=new URL(config);
  if(v.protocol==='https:'&&!v.username&&!v.password&&!v.hash&&!v.search&&v.pathname==='/api/cad/trial/calculate')endpoint=v.href;
 }catch{}
 const el=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n;};
 const form=el('form'),dialog=el('dialog'),title=el('h2'),description=el('p'),output=el('p');
 dialog.id='visitor-calc-dialog';title.id='visitor-calc-title';dialog.setAttribute('aria-labelledby',title.id);output.setAttribute('role','status');
 const input=(name,initial,max,mode)=>{const n=el('input');n.name=name;n.value=initial;n.maxLength=max;n.inputMode=mode;n.autocomplete='off';return n;};
 const label=(caption,field)=>{const w=el('label',caption+' ');w.append(field);return w;};
 const mat=el('select');mat.name='material';for(const m of ['SS','SUS','AL']){const n=el('option',m);n.value=m;mat.append(n);}
 const th=input('thickness','1.6',8,'decimal'),angle=input('angle','115',8,'decimal'),ta90=input('ta90Override','',8,'decimal'),expr=input('expression','',96,'text');
 const ta=el('fieldset'),ca=el('fieldset');
 ta.append(label('재질',mat),label('두께 (mm)',th),label('완성 내각 (도)',angle),label('개인 90도 한쪽 연신율 (mm, 선택)',ta90));
 ca.append(label('계산식',expr));expr.placeholder='(2+3)*4';
 const calc=el('button','계산'),close=el('button','닫기');calc.type='submit';close.type='button';
 form.append(description,ta,ca,calc,close,output);dialog.append(title,form);document.body.append(dialog);
 let active=null,kind=null;
 close.onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{if(dialog.open)return;active?.abort();active=null;});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(!endpoint||active)return;
  const fields=kind==='TA'?{material:mat.value,thickness:th.value.trim(),angle:angle.value.trim(),ta90Override:ta90.value.trim()}:{expression:expr.value.trim()};
  const controller=new AbortController(),command=kind;
  active=controller;calc.disabled=true;output.textContent='계산 중…';
  const timer=setTimeout(()=>controller.abort(),7500);
  try{
   const response=await fetch(endpoint,{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify({command,input:fields}),signal:controller.signal});
   const b=await response.json();
   if(active!==controller||!dialog.open)return;
   if(response.ok&&b?.status==='verified'&&command==='CA'&&Number.isFinite(b.value))output.textContent='계산 결과: '+b.value;
   else if(response.ok&&b?.status==='verified'&&command==='TA'&&Number.isFinite(b.angle)&&Number.isFinite(b.oneSideMm)){
    const result=[b.angle+'° 한쪽 연신율: '+b.oneSideMm+' mm'];
    if(Number.isFinite(b.reference?.tableMm))result.push('90° 기본표: '+b.reference.tableMm+' mm');
    if(Number.isFinite(b.reference?.appliedMm))result.push('90° 적용값: '+b.reference.appliedMm+' mm');
    if(Number.isFinite(b.kFactor))result.push('추정 K: '+b.kFactor.toFixed(4));
    if(Number.isFinite(b.radiusMm))result.push('90° 내측 R 추정: '+b.radiusMm+' mm');
    output.textContent=result.join(' · ');
   }else output.textContent=response.status===429?'요청 한도에 도달했어요. 잠시 후 다시 시도해 주세요.':[400,422].includes(response.status)?'입력값을 확인해 주세요.':'서버에서 계산하지 못했어요.';
  }catch{if(active===controller&&dialog.open)output.textContent='서버에서 계산하지 못했어요.';}
  finally{clearTimeout(timer);if(active===controller){active=null;calc.disabled=false;}}
 });
 window.lispCraftVisitorCommand=key=>{
  if(!Object.hasOwn(aliases,key)||!endpoint)return false;
  if(dialog.open)return true;
  kind=aliases[key];active?.abort();active=null;calc.disabled=false;const isTa=kind==='TA';
  title.textContent=isTa?'TA · 연신율 계산':'CA · 사칙연산';
  description.textContent=isTa?'재질·두께·각도·연신율만 서버에 보냅니다. 도면은 보내지 않습니다.':'계산식만 서버에 보냅니다. 도면은 보내지 않습니다.';
  ta.hidden=!isTa;ca.hidden=isTa;output.textContent='';dialog.showModal();(isTa?mat:expr).focus();return true;
 };
})();
