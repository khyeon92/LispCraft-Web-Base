"use strict";

function normalizeRibbonLayout(raw){
 if(raw===undefined||raw===null)return null;
 if(!raw||![1,2].includes(raw.version)||!Array.isArray(raw.rows)||raw.rows.length<1||raw.rows.length>(raw.version===1?3:6)||
    raw.rows.some(row=>!Array.isArray(row))||!Array.isArray(raw.hidden)||(raw.version===2&&!Array.isArray(raw.quick))||
    raw.rows.reduce((n,row)=>n+row.length,raw.hidden.length+(raw.version===2?raw.quick.length:0))-(raw.version===2&&[...raw.rows.flat(),...raw.hidden,...raw.quick].includes('BASE:fit')?1:0)>(raw.version===1?80:layoutShortcutLimit+layoutBase.size))return null;
 // Invalid or future layout metadata cannot erase aliases and personal buttons.
 const known=new Set(),base=new Set(layoutBase.keys());
 let addedShortcutCount=0;
 const filter=row=>row.filter(key=>{
  if(typeof key!=='string'||known.has(key)||(raw.version===1&&layoutQuickKeys.includes(key)))return false;
  const native=key.startsWith('CMD:CAD:')?key.slice(8):'';
  const lsp=key.startsWith('CMD:LISP:')?key.slice(9):'';
  if(!base.has(key)&&!(native&&userShortcutName.test(native)&&isNativeCommand(native)&&!commands.get(native)?.internal)&&!(lsp&&userShortcutName.test(lsp)))return false;
  if(!base.has(key))addedShortcutCount++;
  known.add(key);return true;
 });
 const rows=raw.rows.map(filter),hidden=filter(raw.hidden);
 const quick=raw.version===1?layoutQuickKeys.slice():filter(raw.quick);
 if(raw.version===1)for(const key of quick)known.add(key);
 if(addedShortcutCount>layoutShortcutLimit)return null;
 // New registered actions appear in their original zone.
 for(const key of base)if(!known.has(key))(layoutQuickKeys.includes(key)?quick:newWorkflowTools.has(key)?hidden:rows[0]).push(key);
 return {version:2,rows,hidden,quick};
}

function renderRibbonLayout(){
 const ribbon=$('ribbon'),wrap=$('ribbon-custom'),parking=ribbon.querySelector('.toolbar-park');
 if(!wrap||!parking)return;
 const layout=commandWorkspace.layout,quick=$('settings-group').querySelector('.quick-actions');
 quick.querySelectorAll('[data-layout-generated]').forEach(node=>node.remove());
 ribbon.toggleAttribute('data-custom',Boolean(layout));wrap.hidden=!layout;
 if(!layout){
  for(const {node,parent,before} of layoutBase.values())parent.insertBefore(node,before);
  wrap.replaceChildren();
  return;
 }
 // Hidden native controls remain attached so existing application lookups stay valid.
 for(const {node} of layoutBase.values())parking.append(node);
 function appendTools(row,keys){
  for(const key of keys){
   const native=layoutBase.get(key);
   if(native){row.append(native.node);continue;}
   const target=key.slice(4),button=document.createElement('button');
   button.type='button';button.textContent=target.split(':')[1];button.title=target;button.dataset.layoutGenerated='';
   button.onclick=()=>{
    if(job||session){err('현재 명령을 먼저 종료하세요.');return;}
    if(target.startsWith('LISP:')&&!lspCommands.has(target.slice(5))){err('APPLOAD에서 이 리습을 먼저 불러오세요.');return;}
    submit(target);
   };
   row.append(button);
  }
 }
 appendTools(quick,layout.quick);
 wrap.replaceChildren(...layout.rows.map((keys,i)=>{
  const row=document.createElement('div');row.className='toolbar-row tools';
  row.setAttribute('role','group');row.setAttribute('aria-label',lcPair('제도 도구 '+(i+1)+'줄','Drafting tools row '+(i+1)));
  appendTools(row,keys);return row;
 }));
}

function moveLayoutItem(key,row,anchor=null,after=false){
 const lists=[layoutDraft.hidden,layoutDraft.quick,...layoutDraft.rows];
 for(const list of lists){const i=list.indexOf(key);if(i>=0)list.splice(i,1);}
 const dest=row===-1?layoutDraft.hidden:row===-2?layoutDraft.quick:layoutDraft.rows[row];
 const i=anchor===null?-1:dest.indexOf(anchor);
 dest.splice(i<0?dest.length:i+(after?1:0),0,key);
}

function openRibbonLayout(){
 const active=commandWorkspace.layout;
 layoutDraft=active?{version:2,rows:active.rows.map(row=>row.slice()),hidden:active.hidden.slice(),quick:active.quick.slice()}:
  {version:2,rows:[[...layoutBase].filter(([,v])=>v.groupId&&!commandWorkspace.hidden.includes(v.groupId)).sort(([,a],[,b])=>commandWorkspace.order.indexOf(a.groupId)-commandWorkspace.order.indexOf(b.groupId)).map(([key])=>key)],
   hidden:[...layoutBase].filter(([,v])=>v.groupId&&commandWorkspace.hidden.includes(v.groupId)).map(([key])=>key),quick:layoutQuickKeys.slice()};
 $('layout-search').value='';$('layout-result').textContent='';refreshRibbonLayoutEditor();$('ui-layout-dialog').showModal();$('layout-count').focus({preventScroll:true});
}

function refreshRibbonLayoutEditor(focusId=null){
 $('layout-count').value=String(layoutDraft.rows.length);
 const rowName=i=>i===-2?lcUi('상단 빠른 도구'):i===-1?lcUi('숨김'):lcPair((i+1)+'줄','Row '+(i+1));
 function dropAt(e){
  const region=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-layout-row]');
  if(!region)return null;
  const item=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-layout-key]');
  const bounds=item?.getBoundingClientRect();
  return {row:Number(region.dataset.layoutRow),key:item?.dataset.layoutKey??null,after:bounds&&e.clientY>bounds.top+bounds.height/2,target:item??region};
 }
 const list=[[-2,layoutDraft.quick],...layoutDraft.rows.map((items,i)=>[i,items]),[-1,layoutDraft.hidden]];
 const placement=$('layout-add-target'),previous=placement.value;
 placement.replaceChildren(...list.filter(([id])=>id!==-1).map(([id])=>new Option(rowName(id),String(id))));
 placement.value=[...placement.options].some(o=>o.value===previous)?previous:'0';
 $('layout-rows').replaceChildren(...list.map(([i,items])=>{
  const section=document.createElement('section'),heading=document.createElement('h3'),ul=document.createElement('ul');
  section.className='layout-row';section.dataset.layoutRow=i;
  heading.textContent=rowName(i);ul.setAttribute('aria-label',lcPair(rowName(i)+' 도구',rowName(i)+' tools'));section.append(heading,ul);
  for(const [pos,key] of items.entries()){
   const li=document.createElement('li'),span=document.createElement('span'),name=layoutBase.has(key)?lcUi(layoutBase.get(key).label):key.split(':')[2];
   const stableId='layout-item-'+key,grip=document.createElement('button');
   li.dataset.layoutKey=key;span.textContent=name;
   grip.type='button';grip.dataset.layoutGrip='';grip.id=stableId+'-grip';grip.textContent='⠿';grip.setAttribute('aria-label',lcPair(name+' 끌어서 이동','Drag '+name));grip.setAttribute('aria-describedby','ui-layout-title');
   grip.onpointerdown=e=>{if(e.button!==0)return;layoutDrag={key,pointerId:e.pointerId,target:null};grip.setPointerCapture(e.pointerId);};
   grip.onpointermove=e=>{
    if(layoutDrag?.pointerId!==e.pointerId)return;
    const target=dropAt(e)?.target??null;if(target===layoutDrag.target)return;
    layoutDrag.target?.classList.remove('layout-drop');layoutDrag.target=target;target?.classList.add('layout-drop');
   };
   grip.onlostpointercapture=()=>{layoutDrag?.target?.classList.remove('layout-drop');layoutDrag=null;};
   grip.onpointerup=e=>{
    if(layoutDrag?.pointerId!==e.pointerId)return;
    const drop=dropAt(e);layoutDrag.target?.classList.remove('layout-drop');layoutDrag=null;
    if(!drop||drop.key===key)return;
    if(grip.hasPointerCapture(e.pointerId))grip.releasePointerCapture(e.pointerId);
    moveLayoutItem(key,drop.row,drop.key,drop.after);refreshRibbonLayoutEditor(grip.id);
   };
   const button=(text,label,delta)=>{
    const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',name+' '+lcUi(label));
    b.id=stableId+'-'+label;b.disabled=pos+delta<0||pos+delta>=items.length;
    b.onclick=()=>{[items[pos],items[pos+delta]]=[items[pos+delta],items[pos]];refreshRibbonLayoutEditor(b.id);};return b;
   };
   const select=document.createElement('select');select.id=stableId+'-row';select.setAttribute('aria-label',lcPair(name+' 줄 선택','Choose a row for '+name));
   for(const [row] of list)select.add(new Option(rowName(row),String(row),false,row===i));
   select.onchange=e=>{moveLayoutItem(key,Number(e.target.value));refreshRibbonLayoutEditor(select.id);};
   li.append(grip,span,button('↑','앞으로',-1),button('↓','뒤로',1),select);
   if(key.startsWith('CMD:')){
    const remove=document.createElement('button');remove.type='button';remove.textContent=lcUi('삭제');remove.setAttribute('aria-label',lcPair(name+' 도구 삭제','Remove '+name));
    remove.onclick=()=>{items.splice(pos,1);refreshRibbonLayoutEditor('layout-command');};li.append(remove);
   }
   ul.append(li);
  }
  return section;
 }));
 refreshLayoutCommandOptions();
 if(focusId){const element=$(focusId);(element?.disabled?element.closest('li')?.querySelector('[data-layout-grip]'):element)?.focus({preventScroll:true});}
}

function refreshLayoutCommandOptions(){
 const add=$('layout-command'),present=new Set([...layoutDraft.rows.flat(),...layoutDraft.hidden,...layoutDraft.quick]),current=add.value;
 const term=$('layout-search').value.trim().toUpperCase();
 const native=[...new Set([...commands.keys(),...directUiCommands])].filter(k=>userShortcutName.test(k)&&!commands.get(k)?.internal&&!layoutBase.has('BASE:'+k)).sort().map(k=>['CMD:CAD:'+k,k]);
 const lisp=[...lspCommands].filter(k=>userShortcutName.test(k)).sort().map(k=>['CMD:LISP:'+k,k+' (LISP)']);
 const options=[...native,...lisp].filter(([key,label])=>!present.has(key)&&key!=='CMD:CAD:COMMUNITY'&&(!term||label.toUpperCase().includes(term)));
 add.replaceChildren(new Option(lcUi(options.length?'추가할 명령 선택':'일치하는 명령 없음'),''),...options.map(([key,label])=>new Option(label,key)));
 if(options.some(([key])=>key===current))add.value=current;
}

function isNativeCommand(key){return commands.has(key)||directUiCommands.includes(key);}

function normalizeUserTarget(raw){
 const text=String(raw??'').trim().toUpperCase();
 if(['`TA','`CA','`TAP','ROR','`ROR'].includes(text))return text;
 if(text.startsWith('LISP:')&&userShortcutName.test(text.slice(5)))return text;
 const key=text.replace(/^CAD:/,'');
 if(!userShortcutName.test(key)||(!isNativeCommand(key)||commands.get(key)?.internal))throw Error('기본 명령 이름 또는 LISP:명령 형태로 입력하세요.');
 return 'CAD:'+key;
}

function normalizeCommandWorkspace(data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('명령 설정 형식이 올바르지 않습니다.');
 const entries=Object.entries(data.aliases??{}),out=Object.create(null);
 if(entries.length>120)throw Error('명령 별칭은 120개까지 등록할 수 있습니다.');
 for(const [raw,value] of entries){
  const key=raw.trim().toUpperCase();
  if(!userShortcutName.test(key)||isReservedCommandKey(key)||Object.hasOwn(out,key))throw Error('기본 명령 전체 이름 또는 중복 이름은 별칭으로 쓸 수 없습니다: '+key);
  out[key]=normalizeUserTarget(value);
 }
 const favorites=data.favorites??[];
 if(!Array.isArray(favorites)||favorites.length>12)throw Error('상단 버튼은 12개까지 등록할 수 있습니다.');
 const shortcuts=favorites.map(row=>{
  if(!row||typeof row.label!=='string'||!row.label.trim()||row.label.trim().length>24)throw Error('버튼 이름은 1~24자로 입력하세요.');
  return {label:row.label.trim(),target:normalizeUserTarget(row.target)};
 });
 const groups=Array.isArray(data.order)?data.order.filter(key=>defaultRibbonGroups.includes(key)):[];
 const hidden=Array.isArray(data.hidden)?[...new Set(data.hidden.filter(key=>defaultRibbonGroups.includes(key)))]:[];
 return {aliases:out,favorites:shortcuts,order:[...new Set([...groups,...defaultRibbonGroups])],hidden,layout:normalizeRibbonLayout(data.layout)};
}

function setCommandWorkspace(raw){
 const next=normalizeCommandWorkspace(raw);
 localStorage.setItem(userCommandKey,JSON.stringify(next));commandWorkspace=next;renderCommandWorkspace();
}
