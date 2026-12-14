(() => {
 const el=(tag,label)=>{const e=document.createElement(tag);if(label)e.textContent=label;return e;};
 const form=el('form'), dialog=el('dialog'), title=el('h2','ROR · 원통 전개'), message=el('p'),
       status=el('p'), calc=el('button','미리보기'), place=el('button','위치 지정'), close=el('button','취소');
 title.id='ror-editor-title';dialog.id='visitor-calc-dialog-ror';dialog.setAttribute('aria-labelledby',title.id);
 status.setAttribute('role','status');
 message.textContent='두께·지름·높이만 서버에 보냅니다. 위치는 도면에서 지정합니다.';
 form.append(message);
 const fields={};
 for(const [key,label,value] of [['thicknessMm','두께 (mm)','1.6'],['diameterMm','지름 (mm)','100'],['heightMm','높이 (mm)','80']]){
  const wrapper=el('label',label+' '), field=el('input');
  field.name=key;field.type='number';field.min='.01';field.max='10000';field.step='any';field.required=true;field.value=value;
  fields[key]=field;wrapper.append(field);form.append(wrapper);
 }
 calc.type='submit';place.type=close.type='button';place.disabled=true;
 form.append(calc,place,close,status);dialog.append(title,form);document.body.append(dialog);
 const css=document.createElement('style');
 css.textContent='#visitor-calc-dialog-ror{min-width:min(24rem,85vw)} #visitor-calc-dialog-ror label{display:block;margin:.5rem 0} #visitor-calc-dialog-ror input{width:8rem}';
 document.head.append(css);
 const snapshot=()=>({model,meta,documentStyles,filename,currentStyle,selection:[...selected].join(',')});
 const same=s=>{if(!s)return false;const now=snapshot();return Object.keys(now).every(k=>s[k]===now[k]);};
 const rectangleAt=(d,p)=>rectangle(p,point(p[0]+d.widthMm,p[1]+d.heightMm));
 const placementMessage='도면 또는 선택이 바뀌었습니다. ROR를 다시 실행하세요.';
 registerCommand('ROR:PLACE',[],{internal:true,start:'placement',stages:{
  placement:pointInput('ROR: 전개도를 놓을 위치를 지정하세요. ESC 취소.',(d,p)=>{
   if(!same(d.snapshot))return done(placementMessage,true);
   applyGeometry({add:[{...rectangleAt(d,p),...currentStyle},
    {type:'TEXT',sourceTextType:'MTEXT',mtext:true,mtextAttachment:1,a:p,h:10,angle:0,text:d.note,layer:currentStyle.layer??'0',textStyle:'Standard'}]});
   return done('ROR: 원통 전개도를 만들었습니다.',true);
  },{empty:'required',preview:(d,p)=>[[...rectangleAt(d,p).vertices,p]]})
 }});
 let active=null, plan=null;
 const forget=()=>{plan=null;place.disabled=true;};
 close.onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{if(!dialog.open){active?.abort();active=null;calc.disabled=false;forget();}});
 form.addEventListener('input',forget);
 place.onclick=()=>{
  if(!plan)return;
  if(!same(plan.snapshot)||session||job){forget();status.textContent=placementMessage;return;}
  const confirmed=plan;dialog.close();startCommand('ROR:PLACE',confirmed);
 };
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(active||!dialog.open)return;
  forget();const input=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.valueAsNumber]));
  if(Object.values(input).some(n=>!Number.isFinite(n)||n<.01||n>10000)||input.diameterMm-input.thicknessMm<.01){
   status.textContent='지름은 두께보다 0.01 mm 이상 커야 합니다.';return;
  }
  const atRequest=snapshot(),c=new AbortController();active=c;calc.disabled=true;status.textContent='계산 중…';
  const timer=setTimeout(()=>c.abort(),7500);
  try{
   const res=await window.lispCraftPagesCalculate('ROR',input,c.signal);
   const result=await res.json();
   if(!dialog.open||active!==c)return;
   if(!same(atRequest)||Object.entries(fields).some(([k,v])=>v.valueAsNumber!==input[k])){status.textContent=placementMessage;return;}
   if(res.status===401&&result?.status==='login-required'){
    status.textContent='서버 리습을 사용하려면 로그인하세요.';status.append(' ',window.lispCraftLoginLink());return;
   }
   if(!res.ok||!result||result.status!=='verified'||Object.keys(result).length!==4||
    !Number.isFinite(result.widthMm)||result.widthMm<=0||result.widthMm>40000||
    result.heightMm!==input.heightMm||typeof result.note!=='string'||result.note.length>160||
    !/^두께 : [\d.]+\n지름 : %%C[\d.]+\n높이 : [\d.]+$/.test(result.note)){
    status.textContent=res.status===429?'요청 한도에 도달했어요. 잠시 후 시도하세요.':'결과를 확인하지 못했습니다. 도면 변경 없음.';return;
   }
   plan={...result,snapshot:atRequest};place.disabled=false;
   status.textContent='미리보기: '+Number(result.widthMm.toFixed(4))+' × '+result.heightMm+' mm';
  }catch{if(dialog.open&&active===c)status.textContent='서버에서 계산하지 못했습니다. 도면 변경 없음.';}
  finally{clearTimeout(timer);if(active===c){active=null;calc.disabled=false;}}
 });
 window.lispCraftRorCommand=key=>{
  if(key!=='`ROR')return false;
  if(!window.lispCraftPagesCalculate)return false;
  if(dialog.open)return true;
  if(meta?.viewUnit||meta&&meta.version<1015){err('편집 가능한 mm DXF R2000 이상에서 사용할 수 있습니다.');return true;}
  forget();status.textContent='';dialog.showModal();fields.thicknessMm.focus();return true;
 };
})();

