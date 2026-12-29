"use strict";

function openLispDialog(need){
 const d=$('lisp-dcl-dialog'),body=$('lisp-dcl-body'),form=$('lisp-dcl-form');
 const {root,values,lists,images,actions,disabled,focus,selectText}=need.dialog,fields=new Map(),focusTargets=new Map();
 let nextFocus=null;
 const finish=(key,event='button')=>{const result=Object.fromEntries([...fields].map(([id,read])=>[id,read()]));d.close();answer({key,values:result,event,...(event==='change'&&nextFocus?{focusKey:nextFocus}:{})});};
 const button=(key,label,locked=false)=>{const el=document.createElement('button');el.type='button';el.textContent=label;el.disabled=locked;el.onclick=()=>finish(key);return el;};
 let accept=null,cancelKey=null,radioGroup=0;const imageCanvases=[];
 const draw=(node,groupName,groupKey)=>{
  const {type,props,children}=node,{key,label}=props;
  if(type==='ok_cancel'||type==='ok_only'){accept='accept';const row=document.createElement('div');row.className='dcl-row';row.append(button('accept','확인'));if(type==='ok_cancel'){cancelKey='cancel';row.append(button('cancel','취소'));}return row;}
  if(type==='button'){const locked=props.is_enabled==='false'||disabled?.has(key);if(!locked&&props.is_default==='true')accept=key;if(!locked&&props.is_cancel==='true')cancelKey=key;const el=button(key,label??key,locked);el.dataset.dclKey=key;focusTargets.set(key,el);return el;}
  if(type==='image'){
   const model=images?.get(key)??dclImageSize(props),canvas=document.createElement('canvas');
   canvas.className='dcl-image';canvas.dataset.dclKey=key;canvas.width=model.width;canvas.height=model.height;
   canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label??'DCL 이미지 미리보기');
   canvas.style.cssText='display:block;max-width:100%;height:auto;object-fit:contain;box-sizing:border-box';
   imageCanvases.push([canvas,model,props]);return canvas;
  }
  if(dclInputs.has(type)){
   const el=document.createElement('label'),input=document.createElement(['popup_list','list_box'].includes(type)?'select':'input'),title=document.createElement('span');title.textContent=label??props.bcad_label??key;el.dataset.dclKey=key;el.append(title,input);input.disabled=props.is_enabled==='false'||disabled?.has(key);focusTargets.set(key,input);
   if(type==='slider'){input.type='range';const min=Number(props.min_value??0),max=Number(props.max_value??100),step=Number(props.small_increment??1);if(![min,max,step].every(Number.isFinite)||max<min||step<=0)throw Error('DCL 슬라이더 범위 오류');input.min=min;input.max=max;input.step=step;input.value=values.get(key)??String(min);const output=document.createElement('output');output.textContent=input.value;input.oninput=()=>{output.textContent=input.value;};el.append(output);fields.set(key,()=>input.value);}
   else if(type==='toggle'||type==='radio_button'){input.type=type==='toggle'?'checkbox':'radio';if(type==='radio_button')input.name=groupName??'dcl-default-radio';input.checked=values.get(key)==='1';fields.set(key,()=>input.checked?'1':'0');}
   else if(type==='popup_list'||type==='list_box'){if(type==='list_box'){input.size=Math.max(3,Math.min(12,Number(props.height)||5));input.multiple=props.multiple_select==='true';el.className='dcl-list-field';}
    const selectedValues=new Set((values.get(key)??'').split(/\s+/));for(const [index,text] of (lists.get(key)??[]).entries()){const option=document.createElement('option');option.value=String(index);option.textContent=text;option.selected=selectedValues.has(option.value);input.append(option);}fields.set(key,()=>[...input.selectedOptions].map(option=>option.value).join(' '));
   }else{input.type='text';input.maxLength=Math.min(4000,Number(props.edit_limit)||4000);input.value=values.get(key)??'';fields.set(key,()=>input.value);}
   if(type==='edit_box'&&props.allow_accept==='false')input.dataset.dclNoAccept='1';
   if(props.is_tab_stop==='false')input.tabIndex=-1;
   if(props.edit_width&&type==='edit_box'){const w=Number(props.edit_width);if(w>0&&w<300)input.style.width=w+'ch';}
   if(actions?.has(key))input.onchange=()=>{if(images?.size&&!nextFocus)nextFocus=key;finish(key,'change');};else if(type==='radio_button'&&groupKey&&actions?.has(groupKey))input.onchange=()=>finish(groupKey,'change');
   return el;
  }
  if(type==='text'||type.startsWith('spacer')){const el=document.createElement('div');el.textContent=type==='text'?((key?values.get(key):null)||label||props.value||''):'\u00a0';if(type==='spacer_0'){el.style.lineHeight='0';el.style.minHeight='0';}return el;}
  const group=document.createElement(type.startsWith('boxed_')?'fieldset':'div');if(type.startsWith('boxed_')&&label){const legend=document.createElement('legend');legend.textContent=label;group.append(legend);}
  const interior=document.createElement('div');interior.className=type.endsWith('row')?'dcl-row':'dcl-column';const ownRadio=dclRadioGroups.has(type),scoped=ownRadio?'dcl-radio-'+(++radioGroup):groupName,activeKey=ownRadio?key:groupKey;interior.append(...children.map(child=>draw(child,scoped,activeKey)));if(ownRadio&&key){fields.set(key,()=>{const node=interior.querySelector('input[type=radio]:checked');return node?.closest('[data-dcl-key]')?.dataset.dclKey??values.get(key)??'';});}group.append(interior);return group;
 };
 $('lisp-dcl-title').textContent=need.prompt;body.replaceChildren(...root.children.map(n=>draw(n)));
 form.onsubmit=event=>{event.preventDefault();if(accept!==null)finish(accept);};
 form.onpointerdown=event=>{nextFocus=event.target.closest('[data-dcl-key]')?.dataset.dclKey??null;};
 form.onkeydown=event=>{
  if(event.key==='Tab'&&images?.size){
   const order=[...focusTargets].filter(([,el])=>!el.disabled&&el.tabIndex!==-1),index=order.findIndex(([,el])=>el===event.target);
   nextFocus=index>=0?order[(index+(event.shiftKey?-1:1)+order.length)%order.length]?.[0]??null:null;
  }
  if(event.key==='Enter'&&event.target.matches('input[type=text]')){event.preventDefault();if(!event.target.dataset.dclNoAccept&&accept!==null)finish(accept);}
 };
 d.oncancel=event=>{event.preventDefault();finish(cancelKey);};d.showModal();
 for(const [canvas,model,props] of imageCanvases)drawDclImage(canvas,model,props);
 const target=focusTargets.get(focus);if(target&&!target.disabled){target.focus();if(selectText&&target.matches('input[type=text]'))target.select();}
}
