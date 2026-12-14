(() => {
 'use strict';
 const aliases=Object.freeze({'`TA':'TA','`CA':'CA','`TAP':'TAP'});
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
 const tap=el('fieldset'),tapMaterial=el('select'),tapSize=input('tap-size','5',2,'numeric');
 tapMaterial.name='tap-material';
 for(const material of ['SS','SUS']){const opt=el('option',material);opt.value=material;tapMaterial.append(opt);}
 tap.append(label('탭 재질',tapMaterial),label('나사 규격 (M)',tapSize));
 const calc=el('button','계산'),close=el('button','닫기');calc.type='submit';close.type='button';
 form.append(description,ta,ca,tap,calc,close,output);dialog.append(title,form);document.body.append(dialog);
 let active=null,kind=null;
 close.onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{if(dialog.open)return;active?.abort();active=null;});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(active||!window.lispCraftPagesCalculate)return;
  if(kind==='TAP'&&!/^(?:[2-9]|1[0-9]|2[0-4])$/.test(tapSize.value.trim())){output.textContent='M2~M24 범위의 정수를 입력해 주세요.';return;}
  const fields=kind==='TAP'?{material:tapMaterial.value,size:Number(tapSize.value.trim())}:kind==='TA'?{material:mat.value,thickness:th.value.trim(),angle:angle.value.trim(),ta90Override:ta90.value.trim()}:{expression:expr.value.trim()};
  const controller=new AbortController(),command=kind;
  active=controller;calc.disabled=true;output.textContent='계산 중…';
  const timer=setTimeout(()=>controller.abort(),7500);
  try{
   const response=await window.lispCraftPagesCalculate(command,fields,controller.signal);
   const b=await response.json();
   if(active!==controller||!dialog.open)return;
   if(response.status===401&&b?.status==='login-required'){
    output.textContent='서버 리습을 사용하려면 로그인하세요.';output.append(' ',window.lispCraftLoginLink());
   }else if(response.ok&&b?.status==='verified'&&command==='CA'&&Number.isFinite(b.value))output.textContent='계산 결과: '+b.value;
   else if(response.ok&&b?.status==='verified'&&command==='TAP'&&b.material===fields.material&&
     b.size===fields.size&&Number.isFinite(b.drillMm)&&b.drillMm>0&&b.drillMm<b.size)output.textContent=b.material+' M'+b.size+' 기초홀: Ø'+b.drillMm+' mm';
   else if(response.status===422&&b?.status==='review'&&command==='TAP')output.textContent='원본 표에서 이 규격을 찾지 못했어요.';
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
  if(!Object.hasOwn(aliases,key)||!window.lispCraftPagesCalculate)return false;
  if(dialog.open)return true;
  kind=aliases[key];active?.abort();active=null;calc.disabled=false;const isTa=kind==='TA';
  const isTap=kind==='TAP';
  title.textContent=isTap?'TAP · 기초홀 조회':isTa?'TA · 연신율 계산':'CA · 사칙연산';
  description.textContent=isTap?'재질과 나사 규격만 서버에 보냅니다. 도면을 수정하지 않습니다.':isTa?'재질·두께·각도·연신율만 서버에 보냅니다. 도면은 보내지 않습니다.':'계산식만 서버에 보냅니다. 도면은 보내지 않습니다.';
  ta.hidden=!isTa;ca.hidden=isTa||isTap;tap.hidden=!isTap;calc.textContent=isTap?'조회':'계산';output.textContent='';dialog.showModal();(isTap?tapMaterial:isTa?mat:expr).focus();return true;
 };
})();
