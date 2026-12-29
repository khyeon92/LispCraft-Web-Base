"use strict";

function renderPropertyTotals(es,body){
 const groups=propertySelectionGroups(es),mixed=groups.size>1;
 if(!mixed||!groups.has(propTotalsType))propTotalsType='';
 const labeled=(tag,label)=>{const el=document.createElement(tag);el.textContent=label;return el;};
 const typeRow=document.createElement(mixed?'label':'div');typeRow.className='prop-row';
 const typeLabel=mixed?lcPair('집계할 유형','Totals by type'):lcUi('객체 유형');
 typeRow.append(labeled('span',typeLabel));
 let dropdown;
 if(mixed){
  dropdown=document.createElement('select');
  dropdown.id='prop-total-type';dropdown.setAttribute('aria-label',typeLabel);
  dropdown.setAttribute('aria-describedby','prop-total-scope');
  dropdown.append(new Option(lcPair('전체','All')+' ('+propertyCount(es.length)+')',''));
  for(const [key,group] of groups)dropdown.append(new Option(propertyTypeName(key)+' ('+propertyCount(group.count)+')',key));
  dropdown.value=propTotalsType;
  typeRow.append(dropdown);
 }else typeRow.append(labeled('output',propertyTypeName(groups.keys().next().value)));
 body.append(typeRow);
 const out=document.createElement('div');out.id='prop-total-values';out.setAttribute('aria-live','polite');body.append(out);
 const summary=(label,value,key)=>{const line=document.createElement('div');line.className='prop-row lc-total-row';
  const data=labeled('output',value);data.dataset.metric=key;line.append(labeled('span',label),data);out.append(line);};
 const draw=()=>{
  out.replaceChildren();
  let shown=0;
  for(const [key,{values}] of groups){
   if(propTotalsType&&key!==propTotalsType)continue;
   for(const [i,[metric,ko,en,degree]] of (propertyTotalMetrics[key]??[]).entries()){
    const value=values[i];if(!Number.isFinite(value))continue;
    const unit=propertyLengthUnit()+(degree===2?'²':'');
    summary(lcPair(ko,en),numText(value)+' '+unit,metric);shown++;
   }
  }
  if(!shown)out.append(labeled('small',lcPair('이 유형은 개수만 표시합니다.','Only a count is available for this selection.')));
 };
 if(mixed){
  const note=labeled('small',lcPair('집계만 바뀌고 도면 선택은 유지됩니다.','Totals only. Drawing selection stays unchanged.'));
  note.id='prop-total-scope';body.append(note);
  dropdown.addEventListener('change',()=>{propTotalsType=groups.has(dropdown.value)?dropdown.value:'';draw();});
 }
 draw();
}



function nextID(){
 return 1+Math.max(0,...model.map(e=>e.id),...(meta?.originalIDs??[]));
}

function applyGeometry({replace=[],add=[],remove=[],styles=documentStyles},transaction){
 if(styles)add=add.map(e=>bindDimensionStyle(e,styles));
 if(documentStyles?.activeText&&documentStyles.activeText!=='Standard')add=add.map(e=>e.type==='TEXT'&&!e.textStyle?{...e,textStyle:documentStyles.activeText}:e);
 const removed=new Set(remove),changed=new Map(replace.map(e=>[e.id,e]));
 if(add.some(e=>e.blockAttributeTag)||model.some(e=>e.blockAttributeTag&&removed.has(e.id)))
  throw Error('블록 속성은 복사·삭제할 수 없습니다. 문자 값만 변경하세요.');
 if(model.some(e=>e.preservedText&&changed.has(e.id)&&!nativeTextChange(e,changed.get(e.id))))
  throw Error('원본 문자는 내용·위치를 편집할 수 있습니다. 서식과 다른 특성은 원본에서 유지됩니다.');
 if(add.some(e=>e.preservedText&&(!meta?.originalIDs.has(e.nativeTextSource)||meta.protectedIDs.has(e.nativeTextSource))))
  throw Error('다른 객체가 참조하는 원본 문자는 복제할 수 없습니다.');
 if(add.some(e=>e.unhandledXdata?.length))throw Error('지원하지 않는 XData가 있는 객체를 복제할 수 없습니다.');
 if(!changed.size&&!add.length&&!removed.size)return;
 if(model.length+add.length-removed.size>importedEntityMax)throw Error('브라우저 편집 객체 30,000개 한도를 넘습니다.');
 for(const e of [...replace,...add]){
  validate(e);
  if(e.type==='INSERT'){
   const prior=model.find(x=>x.id===e.id);
   if(prior?.type==='INSERT'&&changed.has(e.id)&&JSON.stringify(e)!==JSON.stringify(prior))
    throw Error('보관 블록은 현재 편집할 수 없습니다. 원본 블록은 변경하지 않았습니다.');
   for(const p of e.blockParts)if(p.layer!=='0'&&!Object.hasOwn(meta?.layerNames??{},p.layer.toUpperCase())&&
    !Object.hasOwn(styles?.layers??{},p.layer)&&!model.some(x=>x.layer===p.layer))throw Error('블록 내부 레이어를 찾을 수 없습니다.');
  }
  if(typeof e.layer!=='string'||!e.layer||/[\x00-\x1f<>/\\":;?*|=]/.test(e.layer))throw Error('유효한 레이어 이름을 입력하세요.');
  if(meta&&!Object.hasOwn(meta.layerNames,e.layer.toUpperCase())&&e.layer!=='0'&&
     !Object.keys(styles?.layers??{}).some(name=>name.toUpperCase()===e.layer.toUpperCase())&&
     (!changed.has(e.id)||model.find(o=>o.id===e.id)?.layer!==e.layer))throw Error('불러온 DXF에서는 기존 레이어만 사용할 수 있습니다.');
 }
 if(meta){
  if([...removed,...changed.keys()].some(id=>meta.protectedIDs.has(id)))throw Error('치수·그룹 등에서 참조 중인 원본 객체는 변경할 수 없습니다.');
  if(meta.opaque.includes('연관 치수')&&[...removed,...changed.keys()].some(id=>meta.originalIDs.has(id)))
   throw Error('연관 치수가 있는 DXF의 기존 객체 편집은 지원하지 않습니다.');
  if(meta.version<1018&&[...replace,...add].some(e=>e.rgb!=null&&
     (!changed.has(e.id)||model.find(o=>o.id===e.id)?.rgb!==e.rgb)))throw Error('RGB는 DXF R2004 이상에서 지원합니다.');
  if(add.length&&(meta.version<1015||!meta.owner))throw Error('새 객체를 추가하려면 DXF R2000 이상 사본이 필요합니다.');
 }
 if(replace.some(e=>model.find(x=>x.id===e.id)?.type!==e.type))throw Error('객체 유형 변경은 지원하지 않습니다.');
 let id=nextID();
 const updated=[...model.filter(e=>!removed.has(e.id)).map(e=>changed.get(e.id)??e),...add.map(e=>({...e,id:id++}))];
 let change;
 if(!transaction?.changed){
  change=beginChange();
  if(transaction)transaction.changed=true;
 }
 model=updated;
 if(session)session.committed=true;
 for(const id of removed)selected.delete(id);
 return change;
}

function setProps(open){
 propertiesOpen=open;$('properties').hidden=!open;$('prop-toggle').setAttribute('aria-pressed',open);
 persistProfile();propsKey='';render();if(!open)cmd.focus({preventScroll:true});
}

function propertyPanel(){
 const panel=$('properties'),body=$('prop-body');if(panel.hidden)return;
 const es=model.filter(e=>selected.has(e.id)),key=JSON.stringify(es),dimStyles=es.some(e=>e.type==='DIMENSION')?documentStyles:null;
 if(key===propsKey&&dimStyles===propsDimStyles)return;propsKey=key;propsDimStyles=dimStyles;
 body.replaceChildren();
 const line=(label,value,fn,options)=>{
  const r=document.createElement('label');r.className='prop-row';
  const t=document.createElement('span');t.textContent=lcUi(label);r.append(t);
  if(fn){
   const i=document.createElement(options?'select':'input');
   if(options){for(const [k,v] of options){const o=document.createElement('option');o.value=k;o.textContent=v;i.append(o);}}
   i.value=value;i.setAttribute('aria-label',lcUi(label));
   i.onchange=()=>{try{
    if(job||session)throw Error('명령을 종료한 뒤 속성을 편집하세요.');
    fn(i.value);err('');propsKey='';render();
   }catch(e){err(e.message);i.value=value;}};
   i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();i.blur();}};
   r.append(i);
  }else{const v=document.createElement('output');v.textContent=value;r.append(v);}
  body.append(r);
 };
 if(!es.length){propTotalsType='';line('선택',lcUi('객체 없음'));line('도면 단위',meta?.viewUnit??propertyLengthUnit());return;}
 line('선택',propertyCount(es.length));
 if(es.length>1)renderPropertyTotals(es,body);
 else{propTotalsType='';line('객체 유형',propertyTypeName(propertyEntityType(es[0])));}
 if(es.some(e=>e.preservedText)){
  line('편집',lcUi(es.some(e=>meta?.protectedIDs.has(e.id))?'다른 객체에서 참조하는 문자':'문자를 두 번 클릭하여 편집'));
  if(es.length===1){if(es[0].blockAttributeTag)line('블록 속성 태그',es[0].blockAttributeTag);line('유형',es[0].sourceTextType);line('레이어',es[0].layer);line('내용',es[0].text);}
  return;
 }
 const layerValue=es.every(x=>x.layer===es[0].layer)?es[0].layer:'';
 const options=meta?[...new Set(['0',...Object.values(meta.layerNames).map(l=>l.name),...es.map(e=>e.layer)])].map(n=>[n,n]):null;
 if(options&&!layerValue)options.unshift(['',lcUi('여러 레이어')]);
 line('레이어',layerValue,v=>{if(v.trim())applyGeometry({replace:es.map(e=>({...e,layer:v.trim()}))});},options);
 const uniform=f=>es.every(e=>f(e)===f(es[0]))?f(es[0]):'';
 line('선 색',uniform(styleColorValue),v=>applyStyleToSelection(withColor,v),colorOptions(uniform(styleColorValue)));
 line('선 종류',uniform(styleType),v=>applyStyleToSelection(withLineType,v),typeOptions(uniform(styleType)));
 if(es.length===1)line('RGB 색 (#RRGGBB)',es[0].rgb==null?'':styleColorValue(es[0]),v=>{if(!/^#[0-9a-f]{6}$/i.test(v.trim()))throw Error('#RRGGBB 형식으로 입력하세요.');applyStyleToSelection(withColor,v.trim());});
 if(es.length!==1)return;
 const e=es[0];
 if(e.type==='LWPOLYLINE'){line('닫힘',lcUi(e.closed?'예':'아니요'));line('꼭짓점',String(e.vertices.length));return;}
 const set=diff=>applyGeometry({replace:[{...e,...diff}]});
 const scalar=(label,v,fn)=>line(label,numText(v),fn?s=>{if(!s.trim()||!Number.isFinite(Number(s)))throw Error('수치를 입력하세요.');fn(Number(s));}:null);
 const p=(label,k)=>line(label,pp(e[k]),x=>set({[k]:CADpoint(x)}));
 if(e.type==='DIMENSION'){
  line('치수 유형',e.kind);
  const name=e.dimStyle??'Standard',rows=dimStyles?.dim??[];
  if(rows.some(row=>row.name.toUpperCase()===name.toUpperCase()))
   line('치수 스타일',findDrawingStyle(rows,name).name,dimStyle=>set({dimStyle}),rows.map(row=>[row.name,row.name]));
  else line('치수 스타일',name);
  scalar('유효 문자 높이',dimensionParts(e,dimStyles).find(part=>part.type==='TEXT').h);
  line('표시 문자',e.textOverride??'<>',textOverride=>set({textOverride}));
  p('치수 위치 XY','p');
  return;
 }
 if(fillShape(e)){line('경계 수',String(e.loops?.length??1));return;}
 if(constructionLine(e)){p('기준점 XY','a');p('방향점 XY','b');return;}
 if(e.type==='POINT'){p('점 XY','a');return;}
 if(e.type==='ELLIPSE'){
  const major=norm2(vv(e.a,e.b));
  line('중심 XY',pp(e.a));scalar('장반경 (mm)',major);scalar('단반경 (mm)',major*e.ratio);return;
 }
 p(e.type==='LINE'?'시작점 XY':e.type==='TEXT'?'삽입점 XY':'중심 XY','a');
 if(e.type==='LINE'){p('끝점 XY','b');scalar('길이 (mm)',norm2(vv(e.a,e.b)));scalar('각도 (°)',theta(e.a,e.b)*180/Math.PI);}
 else if(e.type==='TEXT'){line('내용',e.text,x=>set({text:x}));scalar('문자 높이',e.h,n=>set({h:n}));}
 else{scalar('반지름 (mm)',e.r,n=>set({r:n}));scalar('지름 (mm)',e.r*2,n=>set({r:n/2}));
 if(e.type==='ARC'){scalar('시작각 (°)',e.start*180/Math.PI,n=>set({start:ang(n*Math.PI/180)}));scalar('끝각 (°)',e.end*180/Math.PI,n=>set({end:ang(n*Math.PI/180)}));}}
}


function colorOptions(current){
 const ready=[['256','ByLayer'],['0','ByBlock'],['1','빨강'],['2','노랑'],['3','초록'],['4','하늘'],['5','파랑'],['6','자홍'],['7','흰색 / 검정'],['8','회색'],['9','밝은 회색']];
 if(current!=null&&!ready.some(([k])=>k===current))ready.unshift([current,current||'여러 색']);
 return ready.map(([key,label])=>[key,lcUi(label)]);
}

function typeOptions(current){
 const ready=Object.entries(TYPE_LABEL).map(([key,label])=>[key,lcUi(label)]),known=new Set(ready.map(e=>e[0]));
 for(const n of [...Object.keys(meta?.ltPatterns??{}),...model.map(styleType)]){if(!known.has(n)){known.add(n);ready.push([n,n]);}}
 if(current!=null&&!known.has(current))ready.unshift([current,current||lcUi('여러 선 종류')]);
 return ready;
}
