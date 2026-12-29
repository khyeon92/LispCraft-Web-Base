"use strict";

const dclGroups=new Set(['column','row','boxed_column','boxed_row','radio_column','radio_row','boxed_radio_column','boxed_radio_row']);

const dclInputs=new Set(['edit_box','toggle','popup_list','list_box','radio_button','slider']);

const dclRadioGroups=new Set(['radio_column','radio_row','boxed_radio_column','boxed_radio_row']);

const dclValueTile=t=>dclInputs.has(t)||dclRadioGroups.has(t);

const dclTiles=new Set([...dclGroups,...dclInputs,'text','button','image','spacer','spacer_0','spacer_1','ok_cancel','ok_only']);

const dclAttributes=new Set(['label','key','value','is_default','is_cancel','is_enabled','height','width','fixed_width','edit_width','label_width','allow_accept','alignment','multiple_select','is_bold','tabs','tab_truncate','initial_focus','edit_limit','bcad_label','mnemonic','fixed_width_font','fixed_height','color','aspect_ratio','is_tab_stop','min_value','max_value','small_increment','big_increment','layout']);

class LispDialogs{
 constructor(files,vm,parseExpression){this.files=files;this.vm=vm;this.parseExpression=parseExpression;this.loaded=new Map();this.next=1;this.active=null;}
 load(path){
  const filename=String(path).split(/[\\/]/).at(-1).toLowerCase();
  const generated=this.vm.b.files.text(path),file=generated===undefined?(this.files.get(filename)??this.files.get(filename+'.dcl')):parseDcl(generated);
  if(!file)return -1;
  const id=this.next++;this.loaded.set(id,file);return id;
 }
 open(key,id,action,position){
  if(action||position)throw Error('DCL 기본 콜백과 시작 위치 지정은 지원하지 않습니다.');
  const dialog=this.loaded.get(id)?.get(key);
  if(!dialog){this.active=null;return null;}
  this.active={dialog,values:new Map(),lists:new Map(),actions:new Map(),images:new Map(),imageKey:null,disabled:new Set(),focus:dialog.props.initial_focus??null,selectText:false,status:null};
  let imagePixels=0;
  for(const [k,item] of dialog.fields){
   this.active.values.set(k,item.props.value??(['toggle','popup_list','radio_button','slider'].includes(item.type)?'0':''));
   if(item.type==='image'){const size=dclImageSize(item.props);imagePixels+=size.width*size.height;if(imagePixels>4194304)throw Error('DCL 이미지 총 크기 한도 초과');dclImageColor(Number(item.props.color??-15));this.active.images.set(k,{...size,ops:[]});}
  }
  for(const [k,members] of dialog.radioGroups??[]){const v=this.active.values.get(k);const selected=members.includes(v)?v:members.find(m=>this.active.values.get(m)==='1')??members[0];this.active.values.set(k,selected);for(const m of members)this.active.values.set(m,m===selected?'1':'0');}
  return Symbol.for('T');
 }
 mode(key,mode){
  const s=this.state();if(!s.dialog.fields.has(key))return null;
  if(mode===0)s.disabled.delete(key);
  else if(mode===1)s.disabled.add(key);
  else if(mode===2||mode===3){s.focus=key;s.selectText=mode===3;}
  else throw Error('지원하지 않는 MODE_TILE 값: '+mode);
  return null;
 }
 state(){if(!this.active)throw Error('먼저 new_dialog를 호출하세요.');return this.active;}
 get(key){return this.state().values.get(key)??null;}
 set(key,value){
  const s=this.state();if(!s.values.has(key))return null;
  if(typeof value!=='string')throw Error('잘못된 DCL 타일 값: '+key);
  if(s.dialog.radioGroups?.has(key)){const members=s.dialog.radioGroups.get(key);if(!members.includes(value))throw Error('DCL radio 그룹에 없는 선택 항목: '+value);for(const m of members)s.values.set(m,m===value?'1':'0');}
  else if(value==='1')for(const [g,members] of s.dialog.radioGroups??[])if(members.includes(key)){s.values.set(g,key);for(const m of members)s.values.set(m,m===key?'1':'0');}
  s.values.set(key,value);return value;
 }
 action(key,expr){
  const s=this.state(),tile=s.dialog.fields.get(key);if(!tile)return null;
  if(tile.type!=='button'&&!dclValueTile(tile.type))throw Error('DCL 콜백 미지원 타일: '+key);
  s.actions.set(key,this.parseExpression(expr));return Symbol.for('T');
 }
 image(key){const model=this.state().images.get(key);if(!model)throw Error('DCL 이미지 타일이 없습니다: '+key);return model;}
 startImage(key){const s=this.state();this.image(key);if(s.imageKey!==null)throw Error('먼저 end_image를 호출하세요.');s.imageKey=key;return key;}
 endImage(){const s=this.state();const key=s.imageKey;if(key===null)throw Error('먼저 start_image를 호출하세요.');s.imageKey=null;return key;}
 imageOp(type,x,y,a,b,color){
  const s=this.state(),image=this.image(s.imageKey);
  if(![x,y,a,b].every(v=>Number.isInteger(v)&&Math.abs(v)<=1000000)||type==='fill'&&(a<0||b<0))throw Error('DCL 이미지 좌표/크기 오류');
  dclImageColor(color);
  if(type==='fill'&&x<=0&&y<=0&&x+a>=image.width&&y+b>=image.height)image.ops.length=0;
  if(image.ops.length>=50000)throw Error('DCL 이미지 그리기 한도 초과');
  image.ops.push([type,x,y,a,b,color]);return null;
 }
 startList(key,op=3){
  const s=this.state();if(!['popup_list','list_box'].includes(s.dialog.fields.get(key)?.type)||op!==3)throw Error('DCL 목록은 목록 전체 채우기만 지원합니다.');
  s.listKey=key;s.lists.set(key,[]);return null;
 }
 addList(value){
  const s=this.state(),items=s.lists.get(s.listKey);
  if(!items||items.length>=500||typeof value!=='string')throw Error('잘못된 DCL 목록 항목');
  items.push(value);return value;
 }
 endList(){this.state().listKey=null;return null;}
 done(status=1){if(!Number.isInteger(status)||status<0)throw Error('잘못된 DCL 종료 상태');this.state().status=status;return null;}
 start(){
  const s=this.state();
  for(let count=0;count<100;count++){
   let response;
   try{response=this.vm.b.input('dialog',s.dialog.props.label||'LISP 대화상자');}
   catch(error){
    if(error.kind==='dialog')error.dialog={root:s.dialog,values:s.values,lists:s.lists,images:s.images,actions:new Set(s.actions.keys()),disabled:s.disabled,focus:s.focus,selectText:s.selectText};
    throw error;
   }
   const {key,values,event='button',focusKey}=response,tile=s.dialog.fields.get(key);
   if(event==='change'&&typeof focusKey==='string'&&s.dialog.fields.has(focusKey)){s.focus=focusKey;s.selectText=false;}
   if(key!==null&&(event==='change'?!dclValueTile(tile?.type):tile?.type!=='button'))throw Error('잘못된 DCL 입력');
   for(const [k,v] of Object.entries(values))if(dclValueTile(s.dialog.fields.get(k)?.type))this.set(k,v);
   const action=s.actions.get(key);
   if(action){
    const context=new Map([['$KEY',key],['$VALUE',this.get(key)],['$REASON',event==='change'&&tile.type==='edit_box'?2:1]]);
    this.vm.seq(action,context);
   }
   if(s.status!==null)return s.status;
   if(event==='change')continue;
   if(key===null||key==='cancel'||tile?.props.is_cancel==='true')return 0;
   if(!action)return 1;
  }
  throw Error('DCL 입력 처리 한도 초과');
 }
}

const lispIniKey='draftops-lisp-ini-v1';

const lispIniRoot='/draftops-appdata/';

const lispIniMax=262144;

const lispIniName=/^[\p{L}\p{N} _.-]{1,150}\.ini$/iu;

const teamIniRoot='/draftops-team/';

const S=Symbol.for, name=v=>typeof v==='symbol'?Symbol.keyFor(v):null, T=S('T'), ok=v=>v==null||v===false?null:T, nil=v=>Array.isArray(v)&&!v.length?null:v, list=v=>v==null?[]:Array.isArray(v)?v:(()=>{throw Error("리스트 필요")})();

const isPair=v=>v&&typeof v==='object'&&Object.hasOwn(v,'d');

const car=v=>isPair(v)?v.a:list(v)[0]??null, cdr=v=>isPair(v)?v.d:nil(list(v).slice(1)), cons=(a,d)=>d==null||Array.isArray(d)?[a,...list(d)]:{a,d};

const lispTempPrefix='/draftops-temp/';
