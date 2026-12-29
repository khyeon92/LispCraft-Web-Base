"use strict";

(() => {
 const limit=8;
 const list=document.createElement('div');
 list.id='command-suggestions';
 list.role='listbox';
 list.setAttribute('aria-label',lcUi('추천 명령'));
 list.hidden=true;
 Object.assign(list.style,{
  position:'fixed',zIndex:'50',maxHeight:'min(236px,36vh)',overflowY:'auto',
  boxSizing:'border-box',padding:'4px',border:'1px solid #4e6177',borderRadius:'8px',
  background:'#202831',color:'#e9f4ff',boxShadow:'0 6px 18px #0008'
 });
 document.body.append(list);
 cmd.setAttribute('role','combobox');
 cmd.setAttribute('aria-autocomplete','list');
 cmd.setAttribute('aria-controls',list.id);
 cmd.setAttribute('aria-expanded','false');

 let rows=[],active=-1;
 const idle=()=>!session&&!job&&!document.querySelector('dialog[open]');
 const position=()=>{
  const rect=cmd.getBoundingClientRect();
  list.style.left=rect.left+'px';
  list.style.bottom=(window.innerHeight-rect.top+4)+'px';
  list.style.width=Math.max(1,Math.min(window.innerWidth-rect.left-4,Math.max(rect.width,180)))+'px';
 };
 function hide(){
  list.hidden=true;rows=[];active=-1;
  cmd.setAttribute('aria-expanded','false');
  cmd.removeAttribute('aria-activedescendant');
 }
 function nativeUsable(key){
  return directUiCommands.includes(key)||(commands.has(key)&&!commands.get(key).internal);
 }
 function matches(query){
  const scope=/^(CAD:|LISP:|_\.|\._|_|\.)/.exec(query)?.[0]??'';
  const needle=query.slice(scope.length);
  if(!needle||!/^[-_A-Z0-9가-힣]+$/u.test(needle))return [];
  const candidates=new Map();
  const add=(key,detail='')=>{
   if(!key.includes(needle)&&!detail.includes(needle))return;
   if(!/^[-_A-Z0-9가-힣]+$/u.test(key))return;
   candidates.set(key,{key:scope+key,detail,score:key===needle?0:key.startsWith(needle)?1:key.includes(needle)?2:3});
  };
  if(scope!=='LISP:'){
   for(const key of directUiCommands)add(key);
   for(const key of commands.keys())if(nativeUsable(key))add(key);
   for(const [key,target] of [...Object.entries(aliases),...commandNames])if(nativeUsable(target))add(key,target===key?'':target);
  }
  if(!scope||scope==='LISP:')for(const key of lspCommands.keys())add(key,'LISP');
  if(!scope)for(const [key,target] of Object.entries(commandWorkspace.aliases)){
   const [kind,name]=target.split(':');
   // Unavailable user aliases shadow inherited commands, but are not runnable.
   candidates.delete(key);
   if(kind==='LISP'?lspCommands.has(name):nativeUsable(name))add(key,target);
  }
  return [...candidates.values()].sort((a,b)=>a.score-b.score||a.key.length-b.key.length||a.key.localeCompare(b.key)).slice(0,limit);
 }
 function choose(index){
  const row=rows[index];
  if(!row||!idle()){hide();return false;}
  cmd.value=row.key;
  hide();
  return true;
 }
 function activate(index){
  active=(index+rows.length)%rows.length;
  [...list.children].forEach((child,i)=>{
   child.setAttribute('aria-selected',String(i===active));
   child.style.background=i===active?'#344d66':'';
  });
  const row=list.children[active];
  cmd.setAttribute('aria-activedescendant',row.id);
  row.scrollIntoView({block:'nearest'});
 }
 function refresh(){
  if(document.activeElement!==cmd||!idle()){hide();return;}
  rows=matches(cmd.value.trim().toUpperCase());
  active=-1;
  cmd.removeAttribute('aria-activedescendant');
  if(!rows.length){hide();return;}
  const options=rows.map(({key,detail},i)=>{
   const row=document.createElement('div');
   row.id=list.id+'-'+i;row.role='option';row.setAttribute('aria-selected','false');
   Object.assign(row.style,{padding:'5px 8px',borderRadius:'5px',cursor:'pointer',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'});
   row.textContent=key+(detail?' · '+detail:'');
   row.onpointerdown=e=>{if(e.button===0)e.preventDefault();};
   row.onclick=()=>{if(choose(i)){const key=cmd.value;cmd.focus({preventScroll:true});submit(key);}};
   return row;
  });
  list.replaceChildren(...options);
  position();list.hidden=false;cmd.setAttribute('aria-expanded','true');
 }
 cmd.addEventListener('input',e=>{if(!e.isComposing)refresh();});
 cmd.addEventListener('compositionend',refresh);
 cmd.addEventListener('blur',hide);
 cmd.addEventListener('command-submit',hide);
 window.addEventListener('resize',()=>{if(!list.hidden)position();});
 cmd.addEventListener('keydown',e=>{
  if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
  if(!idle()){hide();return;}
  if(list.hidden)return;
  let handled=true;
  if(e.key==='Escape'){hide();}
  else if(e.key==='ArrowDown'){activate(active+1);}
  else if(e.key==='ArrowUp'&&active>=0){activate(active-1);}
  else if(e.key==='Tab'&&!e.shiftKey){choose(Math.max(0,active));}
  else if((e.key==='Enter'||e.key===' ')&&active>=0){
   const key=rows[active]?.key;
   if(choose(active))submit(key);
  }else{
   if(e.key==='ArrowUp'||e.key==='Enter'||e.key===' ')hide();
   handled=false;
  }
  if(handled){e.preventDefault();e.stopPropagation();}
 });
})();



// Presentation only. Keep the existing drawing commands and layout nodes intact.
(() => {
 if(typeof document==='undefined')return;
 const band=document.querySelector('.drafting-band');
 if(!band)return;
 const commandById={new:'NEW',open:'OPEN',save:'QSAVE','save-as':'SAVEAS',undo:'UNDO',
  profile:'OPTIONS',load:'APPLOAD','prop-toggle':'PROPERTIES'};
 const selector='button[data-square-tool], button[data-layout-generated]';
 const demos=Object.freeze({
 'DXTAUDIT': ['외곽에서 끊긴 끝점이나 겹친 선을 표시합니다.', 'Mark open ends and duplicate lines on the outline.', '<path d="M60 23h66v31H60V43m0-12v-8" stroke="#dbe2e2"/><path d="M60 23h39" stroke="#ef9292" stroke-width="2.3"/><circle cx="60" cy="31" r="3" stroke="#e6c575"/><circle cx="60" cy="43" r="3" stroke="#e6c575"/>'],
 'TEXTTRANSLATE': ['TEXT·MTEXT를 선택하고 번역안을 확인한 뒤 적용합니다.', 'Select TEXT or MTEXT, then review and apply a translation.', '<rect x="13" y="25" width="67" height="27" stroke="#687574"/><rect x="104" y="25" width="67" height="27" stroke="#91b3af"/><path d="M86 38h12m-4-4 4 4-4 4" stroke="#a8c9c5"/><text x="46.5" y="42" fill="#e4e9e9" font-size="9" text-anchor="middle" stroke="none">THICKNESS</text><text x="137.5" y="42" fill="#e4e9e9" font-size="10" text-anchor="middle" stroke="none">{thickness}</text>'],
 'XCHECK': ['직선과 다른 선·원·호를 선택해 교차점 좌표를 읽습니다.', 'Pick a line and another line, circle or arc to read intersection coordinates.', '<circle cx="101" cy="35" r="22" stroke="#909a9d"/><path d="M41 44h102" stroke="#dbe2e2"/><circle cx="80.93" cy="44" r="3.1" fill="#a8cbc6" stroke="none"/><circle cx="121.07" cy="44" r="3.1" fill="#a8cbc6" stroke="none"/>'],
 'DMG': ['지원하는 도면을 골라 현재 도면 오른쪽에 나란히 배치합니다.', 'Place supported drawings to the right of the current drawing.', '<path d="M28 24h45v29H28zm8 8h22v12H36zM112 24h45v29h-45zm9 20 10-13 16 13z" stroke="#dbe2e2"/><path d="M80 38h23m-5-4 5 4-5 4" stroke="#a8c9c5"/>'],
 });
 const tip=document.createElement('div');
 tip.id='lc-tool-tooltip';tip.setAttribute('role','tooltip');tip.hidden=true;
 document.body.append(tip);
 let active=null;
 const command=b=>commandById[b.id]||b.dataset.op||b.dataset.mode||
  (b.hasAttribute('data-layout-generated')?b.title:'');
 const label=b=>[...b.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.data).join('').trim();
 function refresh(){
  for(const b of Array.from(band.querySelectorAll(selector))){
   if(b.hasAttribute('data-layout-generated')&&!b.hasAttribute('data-square-tool')){
    b.dataset.squareTool='';
    const glyph=document.createElement('i');glyph.setAttribute('aria-hidden','true');glyph.textContent='›_'; b.prepend(glyph);
   }
   const name=label(b);
   if(name&&b.getAttribute('aria-label')!==name)b.setAttribute('aria-label',name);
  }
  if(active&&!active.getClientRects().length)hide();
 }
 function hide(){tip.hidden=true;active?.removeAttribute('aria-describedby');active=null;}
 function contents(b,caption,code){
  const key=(code??'').replace(/^CAD:/,'');
  const demo=Object.hasOwn(demos,key)?demos[key]:null;
  tip.toggleAttribute('data-demo',Boolean(demo));
  tip.textContent=caption;
  if(!demo){tip.style.width='';return;}
  tip.style.width='218px';
  const art=document.createElementNS('http://www.w3.org/2000/svg','svg');
  art.setAttribute('class','lc-tip-demo');art.setAttribute('viewBox','0 0 184 74');
  art.setAttribute('aria-hidden','true');art.setAttribute('focusable','false');
  const grid='<path d="M12 16h160M12 27h160M12 38h160M12 49h160M12 60h160M25 14v48m22-48v48m22-48v48m22-48v48m22-48v48m22-48v48m22-48v48" stroke="#2b3033" stroke-width=".6"/>';
  // Diagram markup comes only from fixed local literals, never a drawing, LISP, or user label.
  art.innerHTML=grid+'<g fill="none" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
   demo[2].replace('{thickness}',lcPair('두께','Thickness'))+'</g>';
  const copy=document.createElement('p');
  copy.className='lc-tip-copy';copy.textContent=lcPair(demo[0],demo[1]);
  tip.append(art,copy);
 }
 function place(){
  if(!active||tip.hidden)return;
  const r=active.getBoundingClientRect(), gap=6, vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight;
  const zoom=tip.currentCSSZoom||1;
  tip.style.maxWidth=(vw-2*gap)/zoom+'px';
  const {width,height}=tip.getBoundingClientRect();
  const left=Math.max(gap,Math.min(r.left+(r.width-width)/2,vw-width-gap));
  const below=band.getBoundingClientRect().bottom+gap, above=r.top-height-gap;
  tip.style.left=left/zoom+'px';
  tip.style.top=Math.max(gap,below+height<=vh-gap?below:above)/zoom+'px';
 }
 function show(b){
  if(active!==b)hide();
  active=b;
  // Custom commands keep their native title as fallback; avoid a duplicate popup.
  if(b.hasAttribute('data-layout-generated')&&b.title){b.dataset.tipCommand=b.title;b.removeAttribute('title');}
  const name=label(b)||b.getAttribute('aria-label'), code=b.dataset.tipCommand||command(b);
  contents(b,code&&code!==name?name+' · '+code:name,code);
  tip.hidden=false;b.setAttribute('aria-describedby',tip.id);place();
 }
 const from=e=>e.target.closest?.(selector);
 band.addEventListener('pointerover',e=>{const b=from(e);if(e.pointerType!=='touch'&&b&&!b.contains(e.relatedTarget))show(b);});
 band.addEventListener('pointerout',e=>{const b=from(e);if(b===active&&!b.contains(e.relatedTarget))hide();});
 band.addEventListener('focusin',e=>{const b=from(e);if(b&&b.matches(':focus-visible'))show(b);});
 band.addEventListener('focusout',e=>{if(from(e)===active)hide();});
 band.addEventListener('pointerdown',hide);
 window.addEventListener('scroll',e=>{if(!active)return;if(e.target===document||e.target===window)place();else if(e.target.contains?.(active))hide();},true);
 window.addEventListener('resize',place);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();},true);
 window.addEventListener('lispcraft-display-language-change',()=>{refresh();if(active)show(active);});
 new MutationObserver(refresh).observe(band,{subtree:true,childList:true,characterData:true});
 refresh();
})();



initPersonalAppload();
