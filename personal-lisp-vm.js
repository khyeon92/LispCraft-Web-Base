"use strict";
const dclGroups=new Set(['column','row','boxed_column','boxed_row','radio_column','radio_row','boxed_radio_column','boxed_radio_row']);
const dclInputs=new Set(['edit_box','toggle','popup_list','list_box','radio_button','slider']);
const dclRadioGroups=new Set(['radio_column','radio_row','boxed_radio_column','boxed_radio_row']);
const dclValueTile=t=>dclInputs.has(t)||dclRadioGroups.has(t);
const dclTiles=new Set([...dclGroups,...dclInputs,'text','button','image','spacer','spacer_0','spacer_1','ok_cancel','ok_only']);
const dclAttributes=new Set(['label','key','value','is_default','is_cancel','is_enabled','height','width','fixed_width','edit_width','label_width','allow_accept','alignment','multiple_select','is_bold','tabs','tab_truncate','initial_focus','edit_limit','bcad_label','mnemonic','fixed_width_font','fixed_height','color','aspect_ratio','is_tab_stop','min_value','max_value','small_increment','big_increment','layout']);
function parseDcl(source){
 const tokens=source.replace(/^\uFEFF/,'').match(/\s+|\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|[a-z_][\w.-]*|[+-]?\d+(?:\.\d+)?|[{}=:;]|./gi)??[];
 const parts=tokens.filter(t=>!/^(?:\s|\/\/|\/\*)/.test(t));
 let i=0,count=0;
 const prototypes=new Map(),dialogs=new Map();
 const next=()=>parts[i++];
 const expect=t=>{if(next()!==t)throw Error('DCL 구문 오류 · '+t+' 필요');};
 function tile(type,depth){
  if(depth>24||++count>500)throw Error('DCL 타일 처리 한도 초과');
  if(type!=='dialog'&&!dclTiles.has(type))throw Error('미지원 DCL 타일: '+type);
  const props=Object.create(null),children=[];
  if(parts[i]===';'){next();return {type,props,children};}
  expect('{');
  while(parts[i]!=='}'){
   if(parts[i]===':'){next();children.push(tile(next(),depth+1));continue;}
   if(parts[i+1]===';'&&(dclTiles.has(parts[i])||prototypes.has(parts[i])||parts[i]==='errtile')){
    const builtin=parts[i];
    if(dclTiles.has(builtin)){children.push(tile(next(),depth+1));continue;}
    next();next();
    if(builtin==='errtile'){children.push({type:'text',props:{key:'error'},children:[]});continue;}
    const clone=(n,d)=>{
     if(d>24||++count>500)throw Error('DCL 타일 처리 한도 초과');
     return {type:n.type,props:{...n.props},children:n.children.map(c=>clone(c,d+1))};
    };
    children.push(clone(prototypes.get(builtin),depth+1));continue;
   }
   const key=next();
   if(!dclAttributes.has(key))throw Error('미지원 DCL 속성 또는 구문: '+(key??'파일 끝'));
   expect('=');
   const value=next();
   if(!value||!/^(?:"[\s\S]*"|[\w.+-]+)$/.test(value))throw Error('잘못된 DCL 속성 값');
   props[key]=value.startsWith('"')?value.slice(1,-1).replace(/\\([n"\\])/g,(_,c)=>c==='n'?'\n':c):value;
   expect(';');
  }
  expect('}');if(parts[i]===';')next();
  if(children.length&&type!=='dialog'&&!dclGroups.has(type))throw Error('하위 타일을 포함할 수 없습니다: '+type);
  return {type,props,children};
 }
 while(i<parts.length){
  const id=next();if(!/^[a-z_][\w.-]*$/i.test(id)||dialogs.has(id)||prototypes.has(id))throw Error('잘못되었거나 중복된 DCL 이름');
  expect(':');const kind=next();if(parts[i]!=='{')throw Error('DCL 본문이 필요합니다.');
  if(kind!=='dialog'){
   if(!dclTiles.has(kind)||dclTiles.has(id)||id==='errtile')throw Error('미지원 DCL 타일 정의: '+kind);
   prototypes.set(id,tile(kind,0));continue;
  }
  const dialog=tile('dialog',0),fields=new Map();
  const collect=node=>{
   const {type,props}=node;
   if(type==='ok_cancel'||type==='ok_only'){
    collect({type:'button',props:{key:'accept'}});
    if(type==='ok_cancel')collect({type:'button',props:{key:'cancel'}});
   }else if(dclInputs.has(type)||type==='button'||type==='image'||(type==='text'||dclRadioGroups.has(type))&&props.key){
    if(!props.key||fields.has(props.key))throw Error('DCL 타일에는 고유한 key가 필요합니다.');
    fields.set(props.key,node);
   }
   node.children?.forEach(collect);
  };
  collect(dialog);dialog.fields=fields;dialog.radioGroups=new Map();
  const radios=(node,out)=>{for(const c of node.children??[]){if(c.type==='radio_button')out.push(c.props.key);else if(!dclRadioGroups.has(c.type))radios(c,out);}return out;};
  for(const [key,node] of fields)if(dclRadioGroups.has(node.type)){const members=radios(node,[]);if(!members.length)throw Error('DCL radio 그룹에 선택 항목이 없습니다.');dialog.radioGroups.set(key,members);}
  dialogs.set(id,dialog);
 }
 if(!dialogs.size)throw Error('DCL에서 대화상자를 찾지 못했습니다.');
 return dialogs;
}
// DCL images use bounded logical pixel coordinates and draw only local vectors.
function dclImageSize(props){
 const width=Number(props.width??30),height=Number(props.height??(props.aspect_ratio?width*8/(16*Number(props.aspect_ratio)):8));
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0||width>256||height>128)throw Error('DCL 이미지 크기 오류');
 return {width:Math.max(1,Math.round(width*8)),height:Math.max(1,Math.round(height*16))};
}
function dclImageColor(n,canvas){
 if(!Number.isInteger(n)||n< -18||n>255||n<0&& ![-2,-15,-16,-18].includes(n))throw Error('지원하지 않는 DCL 이미지 색상: '+n);
 const theme=canvas?getComputedStyle(canvas.closest('dialog')??canvas):null;
 if(n===-2)return '#10151b';
 if(n===-15)return theme?.backgroundColor||'#26313d';
 if(n===-16)return theme?.color||'#e7edf1';
 if(n===-18)return '#c1c8cf';
 const basic=['#000000','#ff0000','#ffff00','#00ff00','#00ffff','#0000ff','#ff00ff','#ffffff','#808080','#c0c0c0'];
 if(n<10)return basic[n];
 if(n>=250)return ['#333333','#505050','#696969','#828282','#bebebe','#ffffff'][n-250];
 const hue=Math.floor((n-10)/10)*15, shade=(n-10)%10;
 const value=[100,100,80,80,60,60,50,50,30,30][shade],sat=shade%2?50:100;
 // HSV to CSS RGB, preserving absolute ACI line color.
 const c=value/100*sat/100,x=c*(1-Math.abs((hue/60)%2-1)),m=value/100-c;
 const rgb=hue<60?[c,x,0]:hue<120?[x,c,0]:hue<180?[0,c,x]:hue<240?[0,x,c]:hue<300?[x,0,c]:[c,0,x];
 return 'rgb('+rgb.map(v=>Math.round((v+m)*255)).join(',')+')';
}
function drawDclImage(canvas,model,props){
 const ctx=canvas.getContext('2d');
 ctx.fillStyle=dclImageColor(Number(props.color??-15),canvas);
 ctx.fillRect(0,0,canvas.width,canvas.height);
 for(const op of model?.ops??[]){
  const [type,x,y,a,b,color]=op;
  if(type==='fill'){ctx.fillStyle=dclImageColor(color,canvas);ctx.fillRect(x,y,a,b);}
  else{ctx.strokeStyle=dclImageColor(color,canvas);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+.5,y+.5);ctx.lineTo(a+.5,b+.5);if(x===a&&y===b){ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(x,y,1,1);}else ctx.stroke();}
 }
}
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
function validateLispIni(data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('INI 저장 데이터가 올바르지 않습니다.');
 const pairs=Object.entries(data);
 if(pairs.length>48||pairs.some(([name,value])=>!lispIniName.test(name)||name.startsWith('.')||typeof value!=='string'||value.length>lispIniMax||value.includes('\0')))
  throw Error('INI는 최대 48개, 파일당 256KB 이내 텍스트를 지원합니다.');
 const result=Object.fromEntries(pairs.map(([name,value])=>[name.normalize('NFC').toLowerCase(),value]));
 if(Object.keys(result).length!==pairs.length||new TextEncoder().encode(JSON.stringify(result)).length>1048576)throw Error('INI 파일명 충돌 또는 합계 1MB 초과');
 return result;
}
function loadLispIniStore(){
 const raw=localStorage.getItem(lispIniKey);
 return raw==null?{}:validateLispIni(JSON.parse(raw));
}
function saveLispIniStore(data){
 const next=validateLispIni(data),before=localStorage.getItem(lispIniKey),after=JSON.stringify(next);
 if(before===after||before===null&&!Object.keys(next).length)return ()=>{};
 localStorage.setItem(lispIniKey,after);
 return ()=>before===null?localStorage.removeItem(lispIniKey):localStorage.setItem(lispIniKey,before);
}
const teamIniRoot='/draftops-team/';
const S=Symbol.for, name=v=>typeof v==='symbol'?Symbol.keyFor(v):null, T=S('T'), ok=v=>v==null||v===false?null:T, nil=v=>Array.isArray(v)&&!v.length?null:v, list=v=>v==null?[]:Array.isArray(v)?v:(()=>{throw Error("리스트 필요")})();
const isPair=v=>v&&typeof v==='object'&&Object.hasOwn(v,'d');
const car=v=>isPair(v)?v.a:list(v)[0]??null, cdr=v=>isPair(v)?v.d:nil(list(v).slice(1)), cons=(a,d)=>d==null||Array.isArray(d)?[a,...list(d)]:{a,d};
function eq(a,b,e=0){
 if(a===b)return true;
 if(typeof a==='number'&&typeof b==='number')return Math.abs(a-b)<=e;
 if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((x,i)=>eq(x,b[i],e));
 return !!(isPair(a)&&isPair(b)&&eq(a.a,b.a,e)&&eq(a.d,b.d,e));
}
function parse(src){
 const tokens=src.replace(/^\uFEFF/,'').match(/;[^\r\n]*|"(?:\\.|[^"\\])*"|'|[()]|[^\s()";']+/g)?.filter(x=>!x.startsWith(';'))||[]; let i=0;
 if(tokens.length>350000)throw Error('LSP 토큰 처리 한도 초과');
 function read(depth=0){
  if(depth>150)throw Error("식의 중첩 한도 초과");
  let t=tokens[i++]; if(t==null||t===')'||t==='.')throw Error("잘못된 LSP 식");
  if(t==="'")return [S('QUOTE'),read(depth+1)];
  if(t==='('){let a=[];while(tokens[i]!==')'){
   if(tokens[i]==='.') {i++;if(!a.length)throw Error("잘못된 점쌍");let d=read(depth+1);if(tokens[i++]!==')')throw Error("잘못된 점쌍");return a.reduceRight((r,x)=>cons(x,r),d);}
   a.push(read(depth+1));
  }i++;return nil(a);}
  if(t.startsWith('"'))return t.slice(1,-1).replace(/\\([nrt"\\])/g,(_,x)=>({n:'\n',r:'\r',t:'\t','"':'"','\\':'\\'}[x]));
  if(/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(t))return Number(t);
  return t.toUpperCase()==='NIL'?null:S(t.toUpperCase());
 }
 const out=[];while(i<tokens.length)out.push(read());return out;
}
function lispTranslate(from,to,value){
 if([from,to,value].some(v=>typeof v!=='string'))throw Error('VL-STRING-TRANSLATE: 문자열이 필요합니다.');
 const replacements=new Map(),dest=[...to];
 [...from].forEach((c,i)=>{if(!replacements.has(c)) replacements.set(c,dest[i]??'');});
 return [...value].map(c=>replacements.get(c)??c).join('');
}
function compileLispWildcard(pattern){
 if(typeof pattern!=='string')throw Error('WCMATCH: 문자열 패턴이 필요합니다.');
 const quote=String.fromCharCode(96),p=[...pattern].slice(0,500),clauses=[];
 let tokens=[],negated=false,first=true;
 const literal=c=>x=>x===c;
 const finish=()=>{clauses.push([negated,tokens]);tokens=[];negated=false;first=true;};
 for(let i=0;i<p.length;i++){
  const c=p[i];
  if(c===','){finish();continue;}
  if(first&&c==='~'){negated=true;first=false;continue;}
  first=false;
  if(c===quote){tokens.push(literal(p[i+1]??c));if(i+1<p.length)i++;continue;}
  if(c==='*'){if(tokens.at(-1)!=='*')tokens.push('*');continue;}
  if(c==='?'){tokens.push(()=>true);continue;}
  if(c==='#'){tokens.push(x=>/^[0-9]$/.test(x));continue;}
  if(c==='@'||c==='.'){tokens.push(c==='@'?x=>/^\p{L}$/u.test(x):x=>!/^[\p{L}\p{N}]$/u.test(x));continue;}
  if(c==='['){
   let j=i+1,deny=p[j]==='~';if(deny)j++;
   const chars=[];
   for(;j<p.length;j++){
    if(p[j]===quote&&j+1<p.length){chars.push([p[++j],true]);continue;}
    if(p[j]===']'&&chars.length)break;
    chars.push([p[j],false]);
   }
   if(j<p.length){
    const ranges=[];
    for(let k=0;k<chars.length;k++){
     const a=chars[k][0].codePointAt(0);
     if(chars[k+1]?.[0]==='-'&&!chars[k+1][1]&&chars[k+2]){
      ranges.push([a,chars[k+2][0].codePointAt(0)]);k+=2;
     }else ranges.push([a,a]);
    }
    tokens.push(x=>deny!==ranges.some(([a,b])=>{const n=x.codePointAt(0);return n>=a&&n<=b;}));
    i=j;continue;
   }
  }
  tokens.push(literal(c));
 }
 finish();
 return value=>{
  if(typeof value!=='string')throw Error('WCMATCH: 비교할 문자열이 필요합니다.');
  const input=[...value].slice(0,500);
  return clauses.some(([negated,tokens])=>{
   let i=0,j=0,star=-1,used=0;
   while(i<input.length){
    const token=tokens[j];
    if(token==='*'){star=j++;used=i;}
    else if(token&&token(input[i])){i++;j++;}
    else if(star>=0){i=++used;j=star+1;}
    else return negated;
   }
   while(tokens[j]==='*')j++;
   return negated!==(j===tokens.length);
  });
 };
}
const lispTempPrefix='/draftops-temp/';
class LispTempFiles{
 constructor(ini={},command='',team={}){
  this.files=new Map();this.handles=new WeakMap();this.sequence=0;this.ini=validateLispIni(ini);this.iniChanged=false;
  this.command=command;this.team=validateLispIni(team);this.virtualDirs=new Set([lispIniRoot.slice(0,-1),lispTempPrefix.slice(0,-1)]);
  if(Object.keys(this.team).length)this.virtualDirs.add(teamIniRoot.slice(0,-1));
 }
 
 
 
 directory(path){if(typeof path!=='string')return null;const p=path.replaceAll('\\','/').normalize('NFC').toLowerCase().replace(/\/$/,'');return p===lispIniRoot.slice(0,-1)||p===lispTempPrefix.slice(0,-1)?p:null;}
 makeDirectory(path){const dir=this.directory(path);if(!dir||dir===teamIniRoot.slice(0,-1))throw Error('VL-MKDIR: 브라우저 가상 폴더만 지원합니다.');
  if(this.virtualDirs.has(dir))return false;this.virtualDirs.add(dir);return true;
 }
 listDirectory(path,pattern,mode=0){const dir=this.directory(path);if(!dir||mode===-1)return [];const match=compileLispWildcard(String(pattern??'*').toLowerCase());return (dir===lispTempPrefix.slice(0,-1)?[...this.files.keys()].map(p=>p.split('/').at(-1)):Object.keys(this.ini)).filter(match).sort();}
 fileKey(path){const temp=this.key(path);if(temp)return [temp,false];if(typeof path!=='string')return [null,false];const full=path.replaceAll('\\','/').normalize('NFC').toLowerCase(),leaf=full.split('/').at(-1);return full===lispIniRoot+leaf&&lispIniName.test(leaf)&&!leaf.startsWith('.')?[leaf,true]:[null,false];}
 key(path){
  if(typeof path!=='string')throw Error('파일 경로 문자열이 필요합니다.');
  const normalized=path.replaceAll('\\','/').normalize('NFC').toLowerCase();
  if(!normalized.startsWith(lispTempPrefix))return null;
  const leaf=normalized.slice(lispTempPrefix.length);
  return /^[\p{L}\p{N} _.-]{1,180}\.(?:dcl|txt|ini)$/iu.test(leaf)&&!leaf.startsWith('.')?normalized:null;
 }
 temporary(pattern='draftops',directory=lispTempPrefix,extension='.txt'){
  if(directory==null)directory=lispTempPrefix;
  if(extension==null)extension='.txt';
  if(typeof directory!=='string'||(directory.replaceAll('\\','/').replace(/\/$/,'')+'/').toLowerCase()!==lispTempPrefix)
   throw Error('VL-FILENAME-MKTEMP: 브라우저 임시 폴더만 지원합니다.');
  const base=String(pattern??'draftops').split(/[\\/]/).at(-1).replace(/\.[^.]*$/,'').replace(/[^\p{L}\p{N} _.-]/gu,'_').replace(/^\.+/,'').slice(0,100)||'draftops';
  let path;
  do {if(++this.sequence>256)throw Error('임시 파일 이름 한도 초과');path=lispTempPrefix+base+this.sequence+extension;}
  while(this.has(path));
  if(!this.key(path))throw Error('임시 파일은 DCL·TXT·INI 텍스트만 지원합니다.');
  return path;
 }
 has(path){return this.text(path)!==undefined;}
 text(path){const [key,ini,team]=this.fileKey(path);return team?this.team[key]:ini?this.ini[key]:this.files.get(key);}
 remove(path){
  const [key,ini,team]=this.fileKey(path);
  if(ini||team)throw Error('INI 원본 보존을 위해 LISP 자동 삭제는 지원하지 않습니다.');
  return this.files.delete(key);
 }
 open(path,mode,encoding){
  if(typeof mode!=='string'||!/^[rwa]$/i.test(mode))throw Error('OPEN 모드는 r, w 또는 a입니다.');
  if(encoding!=null&&!/^utf8(?:-bom)?$/i.test(encoding))throw Error('이 임시 파일은 유니코드 텍스트만 지원합니다.');
  mode=mode.toLowerCase();const [key,ini,team]=this.fileKey(path);
  if(team&&mode!=='r')throw Error('연결한 팀 INI는 읽기 전용입니다. 개인 사본으로 변경하세요.');
  if(!key){if(mode==='r')return null;throw Error('OPEN: 브라우저 임시 DCL·TXT·INI만 쓸 수 있습니다. PC 파일은 변경하지 않았습니다.');}
  const old=team?this.team[key]:ini?this.ini[key]:this.files.get(key);
  if(mode==='r'&&old===undefined)return null;
  const fd=Object.freeze({});this.handles.set(fd,{key,ini,mode,text:mode==='w'?'':old??'',position:0});return fd;
 }
 state(fd){const f=this.handles.get(fd);if(!f)throw Error('유효한 파일 핸들이 필요합니다.');return f;}
 readLine(fd){
  const f=this.state(fd);if(f.mode!=='r')throw Error('읽기 모드 파일이 아닙니다.');
  if(f.position>=f.text.length)return null;
  const rest=f.text.slice(f.position),newline=rest.match(/\r\n|\n|\r/);
  if(!newline){f.position=f.text.length;return rest;}
  f.position+=newline.index+newline[0].length;return rest.slice(0,newline.index);
 }
 writeLine(value,fd){
  if(typeof value!=='string')throw Error('WRITE-LINE에는 문자열이 필요합니다.');
  const f=this.state(fd);if(f.mode==='r')throw Error('쓰기 모드 파일이 아닙니다.');
  if(f.text.length+value.length+1>262144)throw Error('임시 텍스트 파일 한도 초과');
  f.text+=value+'\n';return value;
 }
 close(fd){
  const f=this.state(fd);
  if(f.mode!=='r'&&f.ini){this.ini=validateLispIni({...this.ini,[f.key]:f.text});this.iniChanged=true;}
  else if(f.mode!=='r'){
   if(this.files.size>=32&&!this.files.has(f.key))throw Error('임시 파일은 명령당 32개까지 지원합니다.');
   this.files.set(f.key,f.text);
  }
  this.handles.delete(fd);return null;
 }
}
class Need extends Error{constructor(kind,prompt,keys){super(prompt);Object.assign(this,{kind,prompt,keys})}}
class LispExit extends Error{}
class LispMissingFunction extends Error{
 constructor(symbol){super('미지원 또는 미로드 LISP 함수: '+symbol+(symbol==='MSG'?' · MSG를 정의한 LSP도 APPLOAD에서 불러오세요.':''));this.symbol=symbol;}
}
class Lisp{
 constructor(bridge){
  this.frames=[];this.b=bridge;this.g=new Map([['PI',Math.PI],['T',T],[':VLAX-TRUE',-1],[':VLAX-FALSE',0],['PAUSE','\\']]);this.f=new Map();this.budget=14000000;
  this.loadingSources=new Set();this.loadedSources=new Map();this.picksets=new WeakSet();this.commandDefinitions=new Map();
  const cmp=f=>(...a)=>ok(a.every((x,i)=>!i||f(a[i-1],x)));
  const assoc=(k,a)=>list(a).find(x=>eq(car(x),k))??null;
  const dcl=this.dialogs=new LispDialogs(bridge.dialogs,this,parse);
  const ax=new LispCadObjects(bridge);
  this.base={
   '+':(...a)=>a.reduce((x,y)=>x+y,0),'-':(x,...a)=>a.length?a.reduce((v,y)=>v-y,x):-x,'*':(...a)=>a.reduce((x,y)=>x*y,1),'/':(x,...a)=>a.reduce((v,y)=>{if(y===0)throw Error('0으로 나눌 수 없습니다.');return v/y;},x),
   '1+':x=>x+1,'1-':x=>x-1,ABS:Math.abs,SQRT:Math.sqrt,SIN:Math.sin,COS:Math.cos,MIN:Math.min,MAX:Math.max,REM:(x,y)=>x%y,LOGAND:(x,y)=>x&y,
   '<':cmp((a,b)=>a<b),'>':cmp((a,b)=>a>b),'<=':cmp((a,b)=>a<=b),'>=':cmp((a,b)=>a>=b),'=':cmp((a,b)=>a===b),'/=':cmp((a,b)=>a!==b),
   EQ:(a,b)=>ok(a===b),EQUAL:(a,b,e=0)=>ok(eq(a,b,e)),NOT:a=>ok(a==null),'NULL':a=>ok(a==null),NUMBERP:a=>ok(typeof a==='number'),
   ATOM:a=>ok(!Array.isArray(a)&&!isPair(a)),LISTP:a=>ok(a==null||Array.isArray(a)||isPair(a)),
   BOUNDP:s=>{
    const key=name(s);
    if(s===null)return null;
    if(!key)throw Error('BOUNDP에는 인용한 심볼이 필요합니다.');
    const scope=this.variableScope(key);
    if(!scope){this.g.set(key,null);return null;}
    return ok(scope.get(key)!=null);
   },
   TYPE:x=>x==null?null:S(this.picksets.has(x)?'PICKSET':ax.has(x)?ax.type(x):bridge.files.handles.has(x)?'FILE':typeof x==='string'?'STR':typeof x==='number'?(Number.isInteger(x)?'INT':'REAL'):typeof x==='symbol'?'SYM':Array.isArray(x)||isPair(x)?'LIST':'UNKNOWN'),
   READ:s=>parse(s)[0]??null,'SYMBOL-NAME':s=>{if(s===null)return 'NIL';const key=name(s);if(!key)throw Error('심볼이 필요합니다.');return key;},
   'SYMBOL-VALUE':s=>this.get(name(s),this.g),
   SET:(s,v)=>this.set(name(s),v,this.frames.at(-1)??this.g),
   EVAL:s=>this.eval(s,this.frames.at(-1)??this.g),
   LOAD:(file,...fallback)=>this.loadSource(file,fallback),
   FINDFILE:file=>bridge.files.has(file)?file:
    this.b.sources.get(this.sourceKey(file))?.name??(bridge.dialogs.has(String(file).split(/[\\/]/).at(-1).toLowerCase())?file:null),
   OPEN:(...a)=>bridge.files.open(...a),CLOSE:fd=>bridge.files.close(fd),
   'READ-LINE':fd=>bridge.files.readLine(fd),'WRITE-LINE':(s,fd)=>fd==null?(bridge.logs.push(s+'\n'),s):bridge.files.writeLine(s,fd),
   'VL-FILENAME-EXTENSION':path=>{
    if(typeof path!=='string')throw Error('파일 경로 문자열이 필요합니다.');
    const leaf=path.split(/[\\/]/).at(-1),index=leaf.lastIndexOf('.');
    return index<0?null:leaf.slice(index);
   },
   'VL-FILENAME-BASE':path=>{
    if(typeof path!=='string')throw Error('파일 경로 문자열이 필요합니다.');
    const name=path.split(/[\\/]/).at(-1);return name.replace(/\.[^.]*$/,'');
   },
   'VL-FILE-DIRECTORY-P':path=>ok(bridge.files.virtualDirs.has(bridge.files.directory(path))),
   'VL-MKDIR':path=>ok(bridge.files.makeDirectory(path)),
   'VL-DIRECTORY-FILES':(...a)=>nil(bridge.files.listDirectory(...a)),
   'VL-FILENAME-DIRECTORY':path=>{
    if(typeof path!=='string')throw Error('파일 경로 문자열이 필요합니다.');
    const last=Math.max(path.lastIndexOf('/'),path.lastIndexOf('\\'));
    return last<=0?'':path.slice(0,last);
   },
   'VL-FILENAME-MKTEMP':(...a)=>bridge.files.temporary(...a),'VL-FILE-DELETE':p=>ok(bridge.files.remove(p)),
   CAR:car,CDR:cdr,CADR:v=>car(cdr(v)),CADDR:v=>car(cdr(cdr(v))),CADDDR:v=>car(cdr(cdr(cdr(v)))),CDDDR:v=>cdr(cdr(cdr(v))),CONS:cons,LIST:(...a)=>nil(a),LENGTH:v=>list(v).length,NTH:(i,v)=>list(v)[i]??null,LAST:v=>list(v).at(-1)??null,
   APPEND:(...a)=>nil(a.flatMap(list)),REVERSE:a=>nil([...list(a)].reverse()),ASSOC:assoc,SUBST:(v,o,a)=>nil(list(a).map(x=>eq(x,o)?v:x)),MEMBER:(v,a)=>{let i=list(a).findIndex(x=>eq(x,v));return i<0?null:list(a).slice(i)},
   'VL-REMOVE':(v,a)=>nil(list(a).filter(x=>!eq(x,v))),
   'VL-REMOVE-IF':(f,a)=>nil(list(a).filter(x=>this.call(f,[x])==null)),
   'VL-REMOVE-IF-NOT':(f,a)=>nil(list(a).filter(x=>this.call(f,[x])!=null)),
   'VL-EVERY':(f,...args)=>{
    if(!args.length)throw Error('VL-EVERY requires a list');
    const rows=args.map(list),end=Math.min(...rows.map(row=>row.length));
    for(let i=0;i<end;i++)if(this.call(f,rows.map(row=>row[i]))==null)return null;
    return ok(true);
   },
   'VL-SOME':(f,...args)=>{
    if(!args.length)throw Error('VL-SOME requires a list');
    const rows=args.map(list),end=Math.min(...rows.map(row=>row.length));
    for(let i=0;i<end;i++){const value=this.call(f,rows.map(row=>row[i]));if(value!=null)return value;}
    return null;
   },
   'VL-SORT-I':(a,f)=>{const values=list(a);return nil(this.sortLisp(values,f));},
   'VL-SORT':(a,f)=>{const values=list(a),indexes=this.sortLisp(values,f),out=[];for(const i of indexes){const v=values[i];if(!out.length||!eq(out.at(-1),v))out.push(v);}return nil(out);},
   ASCII:s=>s.codePointAt(0)??0,CHR:n=>String.fromCodePoint(n),
   ATAN:(y,x)=>x==null?Math.atan(y):Math.atan2(y,x),EXPT:Math.pow,
   'VL-SYMBOL-NAME':s=>name(s)??(s==null?'NIL':(()=>{throw Error('심볼이 필요합니다.');})()),
   // AutoLISP INTERS: default to bounded segments; explicit nil extends both lines.
   INTERS:(...args)=>{
    if(args.length<4||args.length>5)throw Error('INTERS: 점 4개와 선택 인수가 필요합니다.');
    const points=args.slice(0,4);
    if(!points.every(v=>Array.isArray(v)&&(v.length===2||v.length===3)&&v.every(Number.isFinite)))throw Error('INTERS: 2D 또는 3D 점이 필요합니다.');
    const is3D=points.every(v=>v.length===3), dim=is3D?3:2;
    const [p,q,r,s]=points.map(v=>v.slice(0,dim));
    const sub=(a,b)=>a.map((v,i)=>v-b[i]),u=sub(q,p),v=sub(s,r),w=sub(r,p);
    const lu=Math.hypot(...u),lv=Math.hypot(...v);
    if(!lu||!lv||![lu,lv,...w].every(Number.isFinite))return null;
    const a=u.map(n=>n/lu),b=v.map(n=>n/lv);
    const axes=is3D?[[0,1],[1,2],[2,0]]:[[0,1]];
    const cross=(a,b,i,j)=>a[i]*b[j]-a[j]*b[i];
    let denom=0,i=0,j=1;
    for(const [x,y] of axes){const d=cross(a,b,x,y);if(Math.abs(d)>Math.abs(denom)){denom=d;i=x;j=y;}}
    if(Math.abs(denom)<=32*Number.EPSILON)return null; // Parallel or coincident, no unique point.
    let t=cross(w,b,i,j)/denom,h=cross(w,a,i,j)/denom;
    if(!Number.isFinite(t)||!Number.isFinite(h))return null;
    if(args.length===4||args[4]!=null){
     const tol=64*Number.EPSILON*Math.max(lu,lv,Math.hypot(...w));
     if(t < -tol || t > lu+tol || h < -tol || h > lv+tol)return null;
     t=Math.min(lu,Math.max(0,t));h=Math.min(lv,Math.max(0,h));
    }
    if(is3D){
     const error=Math.hypot(...a.map((n,k)=>n*t-w[k]-b[k]*h));
     const tol=128*Number.EPSILON*Math.max(Math.hypot(...w),Math.abs(t),Math.abs(h),lu,lv);
     if(error>tol)return null;
    }
    const result=p.map((n,k)=>n+a[k]*t);
    return result.every(Number.isFinite)?result:null;
   },
   DISTANCE:(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],(a[2]??0)-(b[2]??0)),
   ANGLE:(a,b)=>ang(Math.atan2(b[1]-a[1],b[0]-a[0])),POLAR:(p,a,r)=>[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,p[2]??0],TRANS:p=>p,
   STRCAT:(...a)=>a.join(''),STRLEN:s=>s.length,STRCASE:(s,lower)=>lower?s.toLowerCase():s.toUpperCase(),
   SUBSTR:(s,start,n)=>s.slice(start-1,n==null?undefined:start-1+n),
   'VL-STRING->LIST':s=>{if(typeof s!=='string')throw Error('VL-STRING->LIST: 문자열이 필요합니다.');return nil(Array.from(s,c=>c.codePointAt(0)));},
   'VL-STRING-TRANSLATE':lispTranslate,WCMATCH:(s,p)=>ok(compileLispWildcard(p)(s)),
   'VL-PRINC-TO-STRING':v=>lispPrintable(v),
   'VL-STRING-SEARCH':(pattern,s,start=0)=>{const i=s.indexOf(pattern,start);return i<0?null:i;},
   ATOI:s=>parseInt(s,10)||0,FIX:Math.trunc,FLOAT:Number,ITOA:a=>String(a),ATOF:a=>parseFloat(a)||0,RTOS:(a,m,n=4)=>a.toFixed(n).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,''),
   DISTOF:(s,mode=2)=>{
    if(![1,2].includes(mode))throw Error('미지원 DISTOF 단위: '+mode);
    if(typeof s!=='string'||!(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:E[+-]?\d+)?$/i.test(s.trim())))return null;
    const value=Number(s);return Number.isFinite(value)?value:null;
   },
   CAAR:v=>car(car(v)),CDAR:v=>cdr(car(v)),CDDR:v=>cdr(cdr(v)),CAAAR:v=>car(car(car(v))),
   CAADR:v=>car(car(cdr(v))),CADAR:v=>car(cdr(car(v))),CDAAR:v=>cdr(car(car(v))),CDADR:v=>cdr(car(cdr(v))),
   CDDAR:v=>cdr(cdr(car(v))),CAAAAR:v=>car(car(car(car(v)))),CAAADR:v=>car(car(car(cdr(v)))),CAADAR:v=>car(car(cdr(car(v)))),
   CAADDR:v=>car(car(cdr(cdr(v)))),CADAAR:v=>car(cdr(car(car(v)))),CADADR:v=>car(cdr(car(cdr(v)))),CADDAR:v=>car(cdr(cdr(car(v)))),
   CDAAAR:v=>cdr(car(car(car(v)))),CDAADR:v=>cdr(car(car(cdr(v)))),CDADAR:v=>cdr(car(cdr(car(v)))),CDADDR:v=>cdr(car(cdr(cdr(v)))),
   CDDAAR:v=>cdr(cdr(car(car(v)))),CDDADR:v=>cdr(cdr(car(cdr(v)))),CDDDAR:v=>cdr(cdr(cdr(car(v)))),CDDDDR:v=>cdr(cdr(cdr(cdr(v)))),
   APPLY:(f,a)=>this.call(f,list(a)),MAPCAR:(f,...a)=>nil(Array.from({length:Math.min(...a.map(v=>list(v).length))},(_,i)=>this.call(f,a.map(x=>x[i])))),
   'VL-LOAD-COM':()=>null,
   'VL-CONSP':v=>ok(Array.isArray(v)?v.length>0:Boolean(isPair(v))),
   'VLAX-GET-ACAD-OBJECT':()=>ax.app,
   'VLA-GET-ACTIVEDOCUMENT':o=>ax.get(o,'ActiveDocument'),
   'VLA-STARTUNDOMARK':o=>{ax.require(o,'document');return bridge.undoMark(true);},
   'VLA-ENDUNDOMARK':o=>{ax.require(o,'document');return bridge.undoMark(false);},
   'VLA-GET-MODELSPACE':o=>ax.get(o,'ModelSpace'),
   'VLA-GET-LAYERS':o=>ax.get(o,'Layers'),
   'VLA-GET-BLOCKS':o=>ax.get(o,'Blocks'),
   'VLA-GET-TEXTSTYLES':o=>ax.get(o,'TextStyles'),
   'VLA-GET-SELECTIONSETS':o=>ax.get(o,'SelectionSets'),
   'VLA-GET-NAME':o=>ax.get(o,'Name'),
   'VLA-GET-LAYER':o=>ax.get(o,'Layer'),
   'VLA-GET-PLOTTABLE':o=>ax.get(o,'Plottable'),
   'VLA-GET-OBJECTNAME':o=>ax.get(o,'ObjectName'),
   'VLAX-SAFEARRAY->LIST':value=>ax.arrayValues(value),
   'VLAX-VARIANT-VALUE':value=>{ax.require(value,'variant');return ax.require(value).key;},
   'VLAX-INVOKE-METHOD':(o,k,...args)=>ax.invoke(o,k,args),
   'VLA-GETBOUNDINGBOX':(o,low,high)=>{
    const a=name(low),z=name(high);
    if(!a||!z||a===z||[a,z].some(n=>n==='PI'||n==='T'))throw Error('Expected distinct bounding box output symbols');
    const [min,max]=ax.boundingBox(o);
    this.set(a,ax.pointArray(min),this.frames.at(-1)??this.g);
    this.set(z,ax.pointArray(max),this.frames.at(-1)??this.g);
    return null;
   },   'VLA-GET-COUNT':o=>ax.get(o,'Count'),
   'VLA-ITEM':(o,k)=>ax.item(o,k),
   'VLA-ADD':(o,...args)=>ax.add(o,...args),
   'VLA-PUT-FONTFILE':(o,v)=>ax.putText(o,'font',v),
   'VLA-PUT-BIGFONTFILE':(o,v)=>ax.putText(o,'big',v),
   'VLA-PUT-HEIGHT':(o,v)=>ax.putText(o,'height',v),
   'VL-CMDF':(...args)=>{bridge.command(args);return T; },
   'VLAX-GET-PROPERTY':(o,k)=>ax.get(o,k),
   'VLAX-GET':(o,k)=>ax.get(o,k),
   'VLAX-METHOD-APPLICABLE-P':(o,k)=>{
    const ref=ax.require(o),method=(name(k)??String(k)).toUpperCase();
    if(ref.kind==='entity'&&['GETBOUNDINGBOX','EXPLODE'].includes(method)){
     const e=bridge.data.find(row=>row.id===ref.key);
     return ok(method==='EXPLODE'?e?.type==='LWPOLYLINE':ax.canBound(e));
    }
    if(ref.kind==='model'&&['ADDLINE','ADDCIRCLE'].includes(method))return T;
    if(['textStyles','layers','selectionSets'].includes(ref.kind)&&method==='ADD')return T;
    if(ref.kind==='selectionSet'&&ax.activeSelection(ref)&&['SELECT','DELETE'].includes(method))return T;
    if(ref.kind==='entity'&&method==='INTERSECTWITH')return ok(ax.intersectionEntity(bridge.data.find(e=>e.id===ref.key)));
    if(ref.kind==='entity'&&method==='UPDATE')return ok(bridge.data.some(row=>row.id===ref.key));
    if(ref.kind==='document'&&['REGEN','STARTUNDOMARK','ENDUNDOMARK'].includes(method))return T;
    return null;
   },
   'VLAX-PROPERTY-AVAILABLE-P':(o,k,writable)=>ok(writable==null?ax.available(o,k):ax.writable(o,k)),
   'VLAX-PUT-PROPERTY':(o,k,v)=>ax.put(o,k,v),
   'VLAX-PUT':(o,k,v)=>ax.put(o,k,v),
   'VLA-PUT-ACTIVETEXTSTYLE':(o,v)=>ax.put(o,'ActiveTextStyle',v),
   'VLA-PUT-STYLENAME':(o,v)=>ax.dimension(o,'style',v),
   'VLA-PUT-SCALEFACTOR':(o,v)=>ax.dimension(o,'scale',v),
   'VLA-UPDATE':o=>{ax.entityId(o);return null;},
   'VLA-REGEN':(o,n)=>{ax.require(o,'document');if(![0,1].includes(n))throw Error('Invalid view scope');return null;},
   'VLAX-ENAME->VLA-OBJECT':n=>ax.entity(n),
   'VLAX-ERASED-P':o=>ok(!bridge.data.some(e=>e.id===ax.require(o,'entity').key)),
   'VLA-DELETE':o=>ax.delete(o),
   'VLA-SELECT':(o,mode,...args)=>ax.select(o,mode,args),
   'VLA-EXPLODE':o=>ax.explode(o),
   'VLA-PUT-COLOR':(o,color)=>{
    const ref=ax.require(o);
    if(!Number.isInteger(color)||color<0||color>256)throw Error('유효한 ACI 색을 지정하세요.');
    if(ref.kind==='layer'){
     if(color===0||color===256)throw Error('레이어에는 1~255 사이 ACI 색을 사용하세요.');
     bridge.setLayer(ref.key,color);return null;
    }
    const entity=ax.editEntity(o);
    delete entity.rgb;
    if(color===256)delete entity.aci;else entity.aci=color;
    return null;
   },
   'VLA-PUT-LAYER':(o,layer)=>{
    const entity=ax.editEntity(o),row=bridge.tableSearch('LAYER',layer);
    if(!row)throw Error('Layer not found');
    entity.layer=cdr(row.find(x=>car(x)===2));return null;
   },
   'VLAX-VLA-OBJECT->ENAME':o=>ax.entityId(o),
   'VLAX-3D-POINT':(...p)=>ax.point(p.length===1?p[0]:p),
   'VLA-ADDLINE':(o,a,b)=>ax.addLine(o,a,b),
   'VLA-ADDCIRCLE':(o,a,r)=>ax.addCircle(o,a,r),
   'VLA-ADDARC':(o,a,r,start,end)=>ax.addPrimitive(o,{type:'ARC',a:ax.point(a),r,start,end}),
   'VLA-INSERTBLOCK':(o,a,n,sx,sy,sz,angle)=>ax.insertBlock(o,a,n,sx,sy,sz,angle),
   'VLA-PUT-LINETYPE':(o,v)=>ax.setEntityAppearance(o,'lineType',v),
   'VLA-PUT-LINETYPESCALE':(o,v)=>ax.setEntityAppearance(o,'entityLineScale',v),
   'VLA-PUT-LINEWEIGHT':(o,v)=>ax.setEntityAppearance(o,'lineWeight',v),
   'VLA-ADDDIMROTATED':(o,a,b,p,axis)=>ax.addDimRotated(o,a,b,p,axis),
   'VL-CATCH-ALL-APPLY':(f,a)=>{
    try{return this.call(f,list(a));}
    catch(error){if(error instanceof Need||error instanceof LispMissingFunction||error instanceof LispExit||this.budget<0)throw error;return error;}
   },
   'VL-CATCH-ALL-ERROR-P':e=>ok(e instanceof Error),
   'VL-CATCH-ALL-ERROR-MESSAGE':e=>{if(!(e instanceof Error))throw Error('AutoLISP 오류 객체가 필요합니다.');return e.message;},
   NAMEDOBJDICT:()=>bridge.localDictionary(),DICTSEARCH:(dict,key)=>bridge.lookupDictionary(dict,key),
   TBLSEARCH:(table,key,setNext)=>bridge.tableSearch(table,key,setNext),
   TBLNEXT:(table,rewind)=>bridge.tableNext(table,rewind),
   TBLOBJNAME:(table,key)=>bridge.tableObject(table,key),
   ENTUPD:id=>bridge.data.some(e=>e.id===id)?id:null,
   REGAPP:n=>bridge.registerApp(n),ENTGET:(id,apps)=>bridge.record(id,apps),ENTNEXT:id=>{if(id==null)return bridge.data[0]?.id??null;const i=bridge.data.findIndex(e=>e.id===id);return i<0?null:bridge.data[i+1]?.id??null;},ENTMAKE:d=>{bridge.make(d);return d;},ENTMAKEX:d=>bridge.make(d),ENTMOD:d=>bridge.modify(d),ENTDEL:id=>{bridge.data=bridge.data.filter(e=>e.id!==id);return id},
   'VLAX-CURVE-GETSTARTPOINT':o=>bridge.curveEndpoint(o,ax,false),
   'VLAX-CURVE-GETENDPOINT':o=>bridge.curveEndpoint(o,ax,true),
   'VLAX-CURVE-GETCLOSESTPOINTTO':(o,p,extend)=>{
    const id=Number.isInteger(o)?o:ax.entityId(o),e=bridge.data.find(row=>row.id===id),q=ax.point(p);
    if(!e)throw Error('CAD entity not found');
    if(e.type!=='LINE')throw new LispMissingFunction('VLAX-CURVE-GETCLOSESTPOINTTO:'+e.type);
    const v=e.b.map((n,i)=>n-e.a[i]),den=v.reduce((n,x)=>n+x*x,0);
    const t=den?v.reduce((n,x,i)=>n+x*(q[i]-e.a[i]),0)/den:0;
    const u=extend===null||extend===undefined?Math.min(1,Math.max(0,t)):t;
    return e.a.map((n,i)=>n+u*v[i]);
   },
   'VLAX-CURVE-ISCLOSED':o=>{
    const e=bridge.data.find(row=>row.id===(Number.isInteger(o)?o:ax.entityId(o)));
    if(!e)throw Error('CAD entity not found');
    if(!['LINE','ARC','CIRCLE','ELLIPSE','LWPOLYLINE'].includes(e.type))throw new LispMissingFunction('VLAX-CURVE-ISCLOSED:'+e.type);
    return ok(e.type==='CIRCLE'||e.type==='ELLIPSE'||e.type==='LWPOLYLINE'&&e.closed);
   },
   GETENV:k=>bridge.prefs[k]??(k==="USERNAME"?"DraftOps":k==="APPDATA"?lispIniRoot.slice(0,-1):k==="DRAFTOPS_TEAM"&&Object.keys(bridge.files.team).length?teamIniRoot.slice(0,-1):null),SETENV:(k,v)=>(bridge.prefs[k]=v),
   GETVAR:k=>bridge.variable(k),SETVAR:(k,v)=>bridge.setVariable(k,v),
   COMMAND:(...args)=>bridge.command(args),'COMMAND-S':(...args)=>bridge.command(args),
   ENTLAST:()=>bridge.data.at(-1)?.id??null,
   SSGET:(...args)=>{const values=bridge.selection(...args);if(values)this.picksets.add(values);return values;},
   SSGETFIRST:()=>[null,nil(bridge.pickset.slice())],
   SSSETFIRST:(_,pickset)=>bridge.setPickset(pickset),
   SSLENGTH:a=>list(a).length,SSNAME:(a,i)=>list(a)[i]??null,
   SSADD:(id,a)=>{const values=a??[];if(id!=null&&!values.includes(id))values.push(id);this.picksets.add(values);return values;},
   SSDEL:(id,a)=>{const i=list(a).indexOf(id);if(i<0)return null;a.splice(i,1);return a;},
   SSMEMB:(id,a)=>list(a).includes(id)?id:null,
   GETREAL:s=>bridge.input('real',s??'숫자를 입력하세요.'),
   GETDIST:s=>bridge.input('real',s??'거리를 입력하세요.'),
   GETINT:s=>bridge.input('integer',s??'정수를 입력하세요.'),
   GETSTRING:(space,s)=>bridge.input('string',typeof space==='string'?space:s??'문자를 입력하세요.'),
   GETKWORD:s=>bridge.input('keyword',s??'옵션을 선택하세요.'),
   EXIT:()=>{throw new LispExit('quit / exit abort');},
   QUIT:()=>{throw new LispExit('quit / exit abort');},
   'VL-STRING-RIGHT-TRIM':(chars,value)=>{if(typeof chars!=='string'||typeof value!=='string')throw Error('VL-STRING-RIGHT-TRIM: 문자열 필요');const skip=new Set([...chars]),a=[...value];while(a.length&&skip.has(a.at(-1)))a.pop();return a.join('');},
   'VL-STRING-LEFT-TRIM':(chars,value)=>{if(typeof chars!=='string'||typeof value!=='string')throw Error('VL-STRING-LEFT-TRIM: 문자열 필요');const skip=new Set([...chars]),a=[...value];let i=0;while(i<a.length&&skip.has(a[i]))i++;return a.slice(i).join('');},
   'VL-STRING-TRIM':(chars,value)=>{const skip=new Set([...chars]),a=[...value];let i=0,j=a.length;while(i<j&&skip.has(a[i]))i++;while(j>i&&skip.has(a[j-1]))j--;return a.slice(i,j).join('');},
   GETPOINT:(base,s)=>bridge.input('point',typeof base==='string'?base:s??'점을 지정하세요.'),
   GETCORNER:(base,s)=>{
    if(!Array.isArray(base)||![2,3].includes(base.length)||!base.every(Number.isFinite))throw Error('GETCORNER 기준점을 좌표로 지정해야 합니다.');
    const p=bridge.input('point',s??'반대쪽 모서리를 지정하세요.',{corner:base});
    if(p==null||typeof p==='string')return p;
    if(!Array.isArray(p)||![2,3].includes(p.length)||!p.every(Number.isFinite))throw Error('GETCORNER 입력은 좌표여야 합니다.');
    // Only zero-elevation model space is editable in the web adapter.
    return [p[0],p[1],0];
   },
   ENTSEL:s=>bridge.input('entity',s??'객체를 선택하세요.'),
   INITGET:(n,s)=>{bridge.keys=typeof n==='string'?n:s??'';bridge.inputFlags=typeof n==='number'?n:0;return null;},
   LOAD_DIALOG:path=>dcl.load(path),NEW_DIALOG:(...a)=>dcl.open(...a),START_DIALOG:()=>dcl.start(),
   DONE_DIALOG:status=>dcl.done(status),UNLOAD_DIALOG:id=>{dcl.loaded.delete(id);return null;},
   MODE_TILE:(key,mode)=>dcl.mode(key,mode),GET_TILE:key=>dcl.get(key),SET_TILE:(k,v)=>dcl.set(k,v),ACTION_TILE:(k,v)=>dcl.action(k,v),
   START_LIST:(k,op)=>dcl.startList(k,op),ADD_LIST:v=>dcl.addList(v),END_LIST:()=>dcl.endList(),
   DIMX_TILE:key=>dcl.image(key).width,DIMY_TILE:key=>dcl.image(key).height,
   START_IMAGE:key=>dcl.startImage(key),END_IMAGE:()=>dcl.endImage(),
   FILL_IMAGE:(x,y,w,h,color)=>dcl.imageOp('fill',x,y,w,h,color),
   VECTOR_IMAGE:(x,y,x2,y2,color)=>dcl.imageOp('vector',x,y,x2,y2,color),
   ALERT:s=>{if(typeof s!=='string')throw Error('ALERT에는 문자열이 필요합니다.');bridge.input('alert',s);return null;},
   PROMPT:s=>{bridge.logs.push(s);return null},PRINC:s=>{if(s!=null)bridge.logs.push(String(s));return s??null},
   GRREAD:(track=null,flags=0,cursor=0)=>{
    if(!Number.isInteger(flags)||flags<0||flags>15||cursor!==0)throw Error('Unsupported GRREAD input mode');
    const pointer=track!=null&&flags===15;
    const event=bridge.input('raw-key',pointer?'도면에서 위치를 지정하세요. Esc로 취소.':'후보 번호 입력 후 Enter로 전환 · Enter로 확정 · Esc로 취소',{pointer});
    if(Array.isArray(event)&&event.length===2){
     const [kind,value]=event;
     if(kind===2&&Number.isInteger(value)&&value>=0&&value<=127)return event;
     if(pointer&&[3,5].includes(kind)&&Array.isArray(value)&&value.length===3&&value.every(Number.isFinite))return event;
    }
    throw Error('지원하지 않는 GRREAD 입력입니다.');
   },
   GRDRAW:(a,b)=>{bridge.ghost.push([a,b]);return null},REDRAW:()=>{bridge.ghost=[];return null}
  };
 }
 sortLisp(values,f){return values.map((_,i)=>i).sort((a,b)=>{
  if(this.call(f,[values[a],values[b]])!=null)return -1;
  if(this.call(f,[values[b],values[a]])!=null)return 1;
  return a-b;
 });}
 run(a){return this.seq(a,this.g)}
 sourceKey(filename){
  const key=String(filename).split(/[\\/]/).at(-1).toLowerCase();
  return key.includes('.')?key:key+'.lsp';
 }
 loadSource(filename,fallback=[]){
  const key=this.sourceKey(filename),source=this.b.sources.get(key);
  if(!source){
   if(fallback.length)return fallback[0];
   throw Error('APPLOAD에서 함께 불러올 LISP 파일: '+filename);
  }
  if(this.loadingSources.has(key))throw Error('순환 LOAD: '+source.name);
  if(this.loadedSources.has(key))return this.loadedSources.get(key);
  this.loadingSources.add(key);
  try{
   const result=this.run(source.expressions);
   this.loadedSources.set(key,result);return result;
  }catch(error){
   if(error instanceof Need)throw Error(source.name+' · 로드 중 사용자 입력은 지원하지 않습니다.');
   throw Error(source.name+' · '+error.message,{cause:error});
  }finally{this.loadingSources.delete(key);}
 }
 seq(a,e){let r=null;for(const x of a)r=this.eval(x,e);return r}
 variableScope(k){return this.frames.findLast(f=>f.has(k))??(this.g.has(k)?this.g:null);}
 get(k,e){return e.has(k)?e.get(k):this.variableScope(k)?.get(k)??null;}
 set(k,v,e){if(!k||k==='T'||k==='PI')throw Error('예약된 변수');(e.has(k)?e:[...this.frames].reverse().find(f=>f.has(k))??this.g).set(k,v);return v}
 call(f,a){if(--this.budget<0)throw Error('실행 한도 초과. 객체를 줄여서 다시 시도하세요.');
  const k=name(f);
  if(k&&Object.hasOwn(this.base,k))return this.base[k](...a);
  const def=this.f.get(k)??(Array.isArray(f)&&name(f[0])==='LAMBDA'?f.slice(1):null);
  if(!def){
   const target=k?this.variableScope(k)?.get(k):null;
   if(target!==f&&(typeof target==='symbol'||Array.isArray(target)&&name(target[0])==='LAMBDA'))return this.call(target,a);
   throw new LispMissingFunction(k??'?');
  }
  const e=new Map();let i=0,local=false;
  for(const v of list(def[0])){if(name(v)==='/')local=true;else e.set(name(v),local?null:(a[i++]??null))}
  this.frames.push(e);try{return this.seq(def.slice(1),e)}finally{this.frames.pop()}
 }
 eval(x,e){
  if(--this.budget<0)throw Error('실행 한도 초과. 객체를 줄여서 다시 시도하세요.');
  if(typeof x==='symbol')return this.get(name(x),e);
  if(!Array.isArray(x))return x;
  const [f,...a]=x,k=name(f);let r=null;
  switch(k){
   case 'QUOTE':case 'FUNCTION':return a[0]??null;
   case 'LAMBDA':return x;
   case 'DEFUN':{
    const key=name(a[0]);
    this.f.set(key,a.slice(1));
    const owner=[...this.loadingSources].at(-1);
    if(owner&&key?.startsWith('C:')){
     const id=key.slice(2),definitions=this.commandDefinitions.get(id)??[];
     if(definitions.at(-1)!==owner)definitions.push(owner);
     this.commandDefinitions.set(id,definitions);
    }
    return a[0];
   }
   case 'SETQ':for(let i=0;i<a.length;i+=2)r=this.set(name(a[i]),this.eval(a[i+1],e),e);return r;
   case 'PROGN':return this.seq(a,e);
   case 'IF':return this.eval(this.eval(a[0],e)!=null?a[1]:a[2]??null,e);
   case 'AND':for(let x of a)if(this.eval(x,e)==null)return null;return T;
   case 'OR':for(let x of a)if(this.eval(x,e)!=null)return T;return null;
   case 'COND':for(let x of a){r=this.eval(x[0],e);if(r!=null)return x.length===1?r:this.seq(x.slice(1),e)}return null;
   case 'FOREACH':for(let x of list(this.eval(a[1],e))){this.set(name(a[0]),x,e);r=this.seq(a.slice(2),e)}return r;
   case 'WHILE':while(this.eval(a[0],e)!=null)r=this.seq(a.slice(1),e);return r;
   case 'REPEAT':for(let i=Math.floor(this.eval(a[0],e));i>0;i--){if(--this.budget<0)throw Error('실행 한도 초과');r=this.seq(a.slice(1),e)}return r;
   default:return this.call(f,a.map(x=>this.eval(x,e)));
  }
 }
}
function lispCalendarDate(now=new Date()){
 const pad=n=>String(n).padStart(2,'0');
 return Number(String(now.getFullYear())+pad(now.getMonth()+1)+pad(now.getDate())+'.'+pad(now.getHours())+pad(now.getMinutes())+pad(now.getSeconds()));
}
const lispVariableRanges={CMDECHO:[0,1],OSMODE:[0,32767],ORTHOMODE:[0,1],SNAPMODE:[0,1],GRIDMODE:[0,1],PICKBOX:[0,50],APERTURE:[1,50],BACKGROUNDPLOT:[0,0],HIGHLIGHT:[0,1],PDMODE:[0,100]};
function lispColor(value){
 if(typeof value!=='string')throw Error('CECOLOR에는 문자열이 필요합니다.');
 const text=value.trim().toUpperCase();
 if(text==='BYLAYER')return {};
 if(text==='BYBLOCK')return {aci:0};
 if(/^\d{1,3}$/.test(text)&&Number(text)>0&&Number(text)<256)return {aci:Number(text)};
 const names=['RED','YELLOW','GREEN','CYAN','BLUE','MAGENTA','WHITE'],index=names.indexOf(text);
 if(index>=0)return {aci:index+1};
 const rgb=/^RGB:(\d{1,3}),(\d{1,3}),(\d{1,3})$/.exec(text)?.slice(1).map(Number);
 if(rgb?.every(v=>v<=255))return {rgb:rgb[0]*65536+rgb[1]*256+rgb[2]};
 throw Error('CECOLOR는 ByLayer, ByBlock, ACI 또는 RGB 색을 지원합니다.');
}
function lispColorName(e){
 if(e.rgb!=null)return 'RGB:'+[(e.rgb>>16)&255,(e.rgb>>8)&255,e.rgb&255].join(',');
 return e.aci===0?'BYBLOCK':e.aci==null||e.aci===256?'BYLAYER':String(e.aci);
}
function lispPrintable(value){
 if(value==null)return 'nil';
 if(Array.isArray(value))return '('+value.map(lispPrintable).join(' ')+')';
 if(isPair(value))return '('+lispPrintable(value.a)+' . '+lispPrintable(value.d)+')';
 return name(value)??String(value);
}
const validLispStyleFont=v=>typeof v==='string'&&(!v||/^[a-z0-9][a-z0-9_. -]{0,79}$/i.test(v));
const validLispStyleHeight=v=>Number.isFinite(v)&&v>=0&&v<=100000;
const validLispTextStyle=(font,big,height)=>validLispStyleFont(font)&&validLispStyleFont(big)&&validLispStyleHeight(height);
class Bridge{
 constructor(data,prefs,args=[],variables={},dialogs=new Map(),pickset=[],sources=new Map(),ini={},command='',team={}){
  this.files=new LispTempFiles(ini,command,team);
  this.data=structuredClone(data);this.prefs={...prefs};this.dialogs=dialogs;this.sources=sources;this.args=args;this.pos=0;this.keys='';this.inputFlags=0;
  this.variables={UCSXDIR:[1,0,0],UCSYDIR:[0,1,0],TILEMODE:1,CVPORT:2,CTAB:'Model',UNDOCTL:1,
   ANGBASE:0,ANGDIR:0,AUNITS:0,ELEVATION:0,DATE:Date.now()/86400000+2440587.5,CMDECHO:1,CMDACTIVE:0,OSMODE:0,ORTHOMODE:0,SNAPMODE:0,GRIDMODE:1,PICKBOX:10,APERTURE:13,CLAYER:'0',ERRNO:0,DIMSTYLE:'Standard',BACKGROUNDPLOT:0,CDATE:lispCalendarDate(),DWGPREFIX:'',...variables,TEMPPREFIX:lispTempPrefix};
  this.styleState=variables.STYLELOCKED||variables.LISPSYMBOLTABLES&&!variables.STYLESTATE?null:structuredClone(variables.STYLESTATE??blankDrawingStyles());
  this.styleDirty=false;this.tableObjects=new Map();
  Object.assign(this.variables,{CECOLOR:variables.CECOLOR??'BYLAYER',CELTYPE:variables.CELTYPE??'BYLAYER',HIGHLIGHT:variables.HIGHLIGHT??1,PDMODE:variables.PDMODE??0,PDSIZE:variables.PDSIZE??0});
  this.variables.CELWEIGHT=variables.CELWEIGHT??-1;
  this.variables.CELTSCALE=variables.CELTSCALE??1;
  this.pickset=[...pickset];this.picksetChanged=false;this.tableCursors=new Map();
  this.changedVariables=new Set();this.ghost=[];this.logs=[];this.id=this.data.reduce((next,e)=>Math.max(next,e.id+1),1);
  this.viewActions=[];
 }
 // Browser LISP runs atomically; the mark is local to this replay.
 undoMark(open){
  const state=this.variables.UNDOCTL;
  this.variables.UNDOCTL=open?state|8:state&~8;return null;
 }
 input(kind,prompt,metadata={}){
  const keys=this.keys,flags=this.inputFlags;this.keys='';this.inputFlags=0;
  if(this.pos>=this.args.length){const need=new Need(kind,prompt,keys);need.flags=flags;Object.assign(need,metadata);throw need;}
  const answer=this.args[this.pos++];
  if(kind==='entity'&&answer?.typedEntityEnter===true){this.variables.ERRNO=0;return null;}
  if(kind==='entity'&&(answer===false||answer===null)){
   this.variables.ERRNO=answer===false?7:52;
   return null;
  }
  return answer;
 }
 tableRows(table){
  const key=String(table).toUpperCase();
  const imported=this.variables.LISPSYMBOLTABLES;
  const original=(t,n)=>imported?.[t]?.find(row=>row.some(([c,v])=>c===2&&String(v).toUpperCase()===n.toUpperCase()));
  const combine=(t,n,fields,remove=[])=>{
   const saved=original(t,n);
   const updated=new Map(fields);
   const result=(saved??[[0,t],[2,n],[70,0]]).filter(([c])=>!remove.includes(c)).map(([c,v])=>{
    if(!updated.has(c))return [c,v];
    const replacement=updated.get(c);updated.delete(c);return [c,replacement];
   });
   return [...result,...updated].map(([c,v])=>cons(c,v));
  };
  if(this.styleState&&key==='STYLE')return this.styleState.text.map(r=>combine(key,r.name,[[40,r.height],[3,r.font],[4,r.big]]));
  if(this.styleState&&key==='DIMSTYLE')return this.styleState.dim.map(r=>{
   const handle=original('STYLE',r.settings.DIMTXSTY)?.find(([c])=>c===5)?.[1];
   return combine(key,r.name,[...Object.entries(drawingDimFields).map(([k,v])=>[v[0],r.settings[k]]),...(handle?[[340,handle]]:[])],handle?[]:[340]);
  });
  if(['DIMSTYLE','STYLE','APPID'].includes(key)){
   const rows=this.variables.LISPSYMBOLTABLES?.[key]??[];
   const defaults={DIMSTYLE:[[0,'DIMSTYLE'],[2,'Standard'],[70,0]],
    STYLE:[[0,'STYLE'],[2,'Standard'],[70,0],[40,0],[41,1],[50,0],[71,0]],
    APPID:[[0,'APPID'],[2,'ACAD'],[70,0]]};
   const registered=key==='APPID'?(this.styleState?.appids??[]).map(n=>[[0,'APPID'],[2,n],[70,0]]):[];
   return [...(rows.length?rows:[defaults[key]]),...registered].map(row=>row.map(([code,value])=>cons(code,value)));
  }
  if(key==='LTYPE'){
   const rows=[...(imported?.LTYPE??[])],names=new Set(rows.map(r=>String(r.find(([c])=>c===2)?.[1]).toUpperCase()));
   const types=typeof LINETYPES==='undefined'?{}:LINETYPES;
   for(const n of ['BYLAYER','BYBLOCK',...Object.keys(types)])if(!names.has(n)){
    const pattern=types[n]??[];
    rows.push([[0,'LTYPE'],[2,n],[70,0],[73,pattern.length],[40,pattern.reduce((v,x)=>v+Math.abs(x),0)],...pattern.map(x=>[49,x])]);
   }
   return rows.map(row=>row.map(([c,v])=>cons(c,v)));
  }
  if(key!=='LAYER')throw Error('미지원 도면 테이블: '+key);
  return [...new Set(['0',this.variables.CLAYER,...Object.keys(this.styleState?.layers??{}),...Object.keys(this.variables.LAYERDATA??{}),...this.data.map(e=>e.layer)].filter(v=>typeof v==='string'))].map(layer=>{
   const style=this.styleState?.layers?.[layer]??this.variables.LAYERDATA?.[layer]??{};
   return [cons(0,'LAYER'),cons(2,layer),cons(70,style.layerFlags??0),cons(62,(style.aci??7)*(style.layerOn===false?-1:1)),cons(6,style.lineType??'CONTINUOUS'),cons(290,style.layerPlot===false?0:1)];
  });
 }
 tableSearch(table,entry,setNext){
  if(String(table).toUpperCase()==='BLOCK'){
   if(entry==null)return null;
   const key=String(entry).toUpperCase();
   const named=this.axBlocks?.get(key)?.name??this.data.find(e=>e.type==='INSERT'&&e.blockName.toUpperCase()===key)?.blockName??
    this.variables.LISPBLOCKNAMES?.find(n=>n.toUpperCase()===key);
   return named?[cons(0,'BLOCK'),cons(2,named),cons(70,0)]:null;
  }
  const key=String(table).toUpperCase(),rows=this.tableRows(key);
  const ix=rows.findIndex(r=>String(cdr(r.find(p=>car(p)===2))).toUpperCase()===String(entry).toUpperCase());
  if(ix>=0&&setNext)this.tableCursors.set(key,ix+1);
  return rows[ix]??null;
 }
 curveEndpoint(ref,ax,end){
  if(ref==null)return null;
  const id=Number.isInteger(ref)?ref:ax.entityId(ref),e=this.data.find(row=>row.id===id);
  if(!e)return null;
  if(e.type==='LINE')return (end?e.b:e.a).slice();
  if(e.type==='LWPOLYLINE')return e.vertices[end&&!e.closed?e.vertices.length-1:0].slice();
  if(e.type==='ARC'||e.type==='CIRCLE'){
   const t=e.type==='CIRCLE'?0:end?e.end:e.start;
   return [e.a[0]+e.r*Math.cos(t),e.a[1]+e.r*Math.sin(t),e.a[2]];
  }
  return null;
 }
 addCommandGeometry(entity){
  const {CLAYER,CECOLOR,CELTYPE,CELWEIGHT,CELTSCALE}=this.variables;
  const e=validate({id:this.id,layer:CLAYER,...lispColor(CECOLOR),...(CELTYPE==='BYLAYER'?{}:{lineType:CELTYPE}),
   ...(CELWEIGHT===-1?{}:{lineWeight:CELWEIGHT}),...(CELTSCALE===1?{}:{entityLineScale:CELTSCALE}),...bindDimensionStyle(entity,this.styleState)});
  this.id++;this.data.push(e);return e.id;
 }
 tableNext(table,rewind){
  const key=String(table).toUpperCase(),ix=rewind?0:this.tableCursors.get(key)??0,result=this.tableRows(key)[ix]??null;
  this.tableCursors.set(key,ix+1);return result;
 }
 tableObject(table,key){
  const row=this.tableSearch(table,key);if(!row)return null;
  const name=cdr(row.find(x=>car(x)===2)),t=String(table).toUpperCase(),id=[...this.tableObjects].find(([,r])=>r.t===t&&r.name===name)?.[0]??-(this.tableObjects.size+1);
  this.tableObjects.set(id,{t,name});return id;
 }
 variable(k){k=(name(k)??String(k)).toUpperCase();if(k==='PROGRAM')return 'LISPCRAFT_WEB';if(this.styleState&&(k==='DIMSTYLE'||k==='TEXTSTYLE'||Object.hasOwn(this.styleState.settings,k)))return k==='DIMSTYLE'?this.styleState.active:k==='TEXTSTYLE'?this.styleState.activeText:this.styleState.settings[k];if(!Object.hasOwn(this.variables,k))throw Error('미지원 시스템 변수: '+k);return this.variables[k];}
 setVariable(k,v){
  k=(name(k)??String(k)).toUpperCase();
  if(k==='DIMTXSTY'||Object.hasOwn(drawingDimFields,k)){
   const state=this.writableStyles();
   if(k==='DIMTXSTY'){
    const row=findDrawingStyle(state.text,v);if(!row)throw Error('Text style not found');v=row.name;
   }else{
    const [, ,min,max,integer]=drawingDimFields[k];
    if(!Number.isFinite(v)||v<min||v>max||integer&&!Number.isInteger(v))throw Error('Invalid dimension setting: '+k);
   }
   state.settings[k]=v;this.styleDirty=true;return v;
  }
  if(['ANGBASE','ANGDIR','AUNITS','ELEVATION'].includes(k)&&v===0)return 0;
  if(k==='CECOLOR'||k==='PDSIZE'){
   if(k==='CECOLOR'){lispColor(v);v=v.trim().toUpperCase();}
   else if(!Number.isFinite(v))throw Error('PDSIZE에는 유한한 숫자가 필요합니다.');
   this.variables[k]=v;this.changedVariables.add(k);return v;
  }
  if(k==='CELTYPE'){
   if(typeof v!=='string')throw Error('CELTYPE에는 선 종류 이름이 필요합니다.');
   const input=v.toUpperCase();
   const name=['BYLAYER','BYBLOCK','CONTINUOUS',...Object.keys(typeof LINETYPES==='undefined'?{}:LINETYPES),
    ...Object.keys(this.variables.LTYPEPATTERNS??{})].find(s=>s.toUpperCase()===input);
   if(!name)throw Error('도면에 없는 선 종류: '+v);
   this.variables.CELTYPE=name;this.changedVariables.add(k);return name;
  }
  if(k==='CELWEIGHT'){
   if(![-3,-2,-1,0,5,9,13,15,18,20,25,30,35,40,50,53,60,70,80,90,100,106,120,140,158,200,211].includes(v))
    throw Error('지원하지 않는 CELWEIGHT입니다.');
   this.variables[k]=v;this.changedVariables.add(k);return v;
  }
  if(k==='CELTSCALE'){
   if(!Number.isFinite(v)||v<=0)throw Error('CELTSCALE에는 양수가 필요합니다.');
   this.variables[k]=v;this.changedVariables.add(k);return v;
  }
  if(k==='PDMODE'&&(!Number.isInteger(v)||v%32>4))throw Error('지원하지 않는 PDMODE 기호입니다.');
  if(k==='CLAYER'){
   const row=this.tableSearch('LAYER',v);if(!row)throw Error('Layer not found');
   const name=cdr(row.find(x=>car(x)===2));this.variables.CLAYER=name;this.changedVariables.add(k);return name;
  }
  // Legacy callers clear the selection error before ENTSEL; do not allow writing error codes.
  if(k==='ERRNO'&&v===0){this.variables.ERRNO=0;return 0;}
  if(['ERRNO','TEMPPREFIX','CDATE','DIMSTYLE'].includes(k))throw Error(k+'는 읽기 전용 시스템 변수입니다.');
  if(!Object.hasOwn(lispVariableRanges,k))throw Error('미지원 시스템 변수: '+k);
  if(k==='BACKGROUNDPLOT'&&v!==0)throw Error('BACKGROUNDPLOT은 전경 출력(0)만 지원합니다.');
  const [min,max]=lispVariableRanges[k];
  if(!Number.isInteger(v)||v<min||v>max)throw Error(k+' 범위: '+min+'~'+max+' 정수');
  this.variables[k]=v;this.changedVariables.add(k);return v;
 }
 localDictionary(){
  return this.rootDictionary??=(Object.freeze(Object.create(null)));
 }
 lookupDictionary(root,key){
  if(root!==this.localDictionary()||typeof key!=='string')throw Error('Invalid drawing dictionary lookup');
  // MLeader style editing is not available in the web runtime. Let portable routines
  // that probe this optional capability fall back without modifying the DXF dictionaries.
  if(key.toUpperCase()==='ACAD_MLEADERSTYLE')return null;
  if(this.variables.LISPSYMBOLTABLES)throw Error('Imported drawing dictionaries are not exposed');
  return null;
 }
 writableStyles(){if(!this.styleState)throw Error('Imported drawing style tables are read-only');return this.styleState;}
 dimensionStyle(args){
  const [raw,key,confirm]=args;
  const action=String(raw).replace(/^_/,'').toUpperCase();
  const state=this.writableStyles(),old=findDrawingStyle(state.dim,key);
  // Restoring or overwriting an imported symbol is not the creation of a new name.
  const n=old?.name??validateDrawingStyleName(key);
  if((action==='R'||action==='RESTORE')&&args.length===2){
   if(!old)throw Error('Dimension style not found: '+n);
   state.active=old.name;state.settings={...old.settings};this.styleDirty=true;return null;
  }
  if(action==='S'||action==='SAVE'){
   const overwrite=typeof confirm==='string'&&/^_?Y(?:ES)?$/i.test(confirm);
   if(old?!overwrite||args.length!==3:args.length!==2)throw Error('Dimension style save requires explicit overwrite confirmation');
   if(!old&&state.dim.length>=128)throw Error('Dimension style limit');
   if(old)old.settings={...state.settings};else state.dim.push({name:n,settings:{...state.settings}});
   this.styleDirty=true;return null;
  }
  throw Error('Unsupported -DIMSTYLE action');
 }
 setLayer(name,aci=null,mode=null){
  const state=this.writableStyles(),current=typeof name==='string'?this.tableSearch('LAYER',name):null;
  const saved=cdr(current?.find(row=>car(row)===2))??validateDrawingStyleName(name);
  if(aci==null&&current&&!mode)return saved;
  if(mode&&!current)throw Error('Layer not found: '+n);
  const flags=cdr(current?.find(row=>car(row)===70))??0,color=cdr(current?.find(row=>car(row)===62))??7;
  const layerFlags=mode==='thaw'?flags&~1:mode==='unlock'?flags&~4:flags;
  const layerOn=mode==='on'||color>=0;
  if(mode&&layerFlags===flags&&layerOn===(color>=0))return saved;
  if(aci!=null&&(!Number.isInteger(aci)||aci<1||aci>255))throw Error('Layer color must be ACI 1-255');
  state.layers??=Object.create(null);
  if(!Object.hasOwn(state.layers,saved)&&Object.keys(state.layers).length>=128)throw Error('Layer table edit limit');
  Object.defineProperty(state.layers,saved,{value:{aci:aci??Math.abs(color),lineType:cdr(current?.find(row=>car(row)===6))??'CONTINUOUS',layerFlags,layerOn,layerPlot:cdr(current?.find(row=>car(row)===290))!==0},enumerable:true,writable:true,configurable:true});
  this.styleDirty=true;return saved;
 }
 command([raw,...args]){
  if(raw==null)return null;
  const cmd=String(raw).replace(/^[_.]+/,'').toUpperCase();
  if(this.variables.CMDECHO)this.logs.push('\n명령: '+raw+' '+args.join(' ')+'\n');
  if(cmd==='UNDO'&&args.length===1&&/^_?(begin|end)$/i.test(args[0]))return this.undoMark(/begin$/i.test(args[0]));
  if(cmd==='-LAYER'&&args.at(-1)===''){
   for(let i=0;i<args.length-1;){
    const op=String(args[i++]).replace(/^_/,'').toUpperCase();
    const v=args[i++];
    if(typeof v!=='string'||!v)throw Error('Expected layer name or color');
    if(['N','NEW','M','MAKE'].includes(op)){
     const found=this.setLayer(v);if(op==='MAKE'||op==='M')this.setVariable('CLAYER',found);
    }else if(['S','SET'].includes(op))this.setVariable('CLAYER',v);
    else if(['ON','T','THAW','U','UNLOCK'].includes(op))this.setLayer(v,null,op==='ON'?'on':op==='T'||op==='THAW'?'thaw':'unlock');
    else if(['C','COLOR'].includes(op)&&typeof args[i]==='string'&&/^\d+$/.test(v)&&this.tableSearch('LAYER',args[i]))this.setLayer(args[i++],Number(v));
    else throw Error('Unsupported -LAYER option: '+op);
   }
   return null;
  }
  if(cmd==='CHANGE'&&Array.isArray(args[0])&&args[1]===''&&/^_?P(?:ROPERTIES)?$/i.test(args[2])&&args.at(-1)===''&&(args.length-4)%2===0){
   const patch={};
   for(let i=3;i<args.length-1;i+=2){
    const k=String(args[i]).replace(/^_/,'').toUpperCase(),v=String(args[i+1]).replace(/^_/,'').toUpperCase();
    if(['LA','LAYER'].includes(k)){
     const row=this.tableSearch('LAYER',v);if(!row)throw Error('Layer not found');patch.layer=cdr(row.find(x=>car(x)===2));
    }else if(['LT','LINETYPE'].includes(k)&&(['BYLAYER','BYBLOCK'].includes(v)||this.tableSearch('LTYPE',v)))patch.lineType=v==='BYLAYER'?null:v;
    else if(['C','COLOR'].includes(k)&&(/^(?:[0-9]{1,3})$/.test(v)&&Number(v)<=256||['BYLAYER','BYBLOCK'].includes(v)))patch.aci=v==='BYLAYER'||v==='256'?null:v==='BYBLOCK'?0:Number(v);
    else if(['LW','LWEIGHT'].includes(k)&&v==='BYLAYER')patch.lineWeight=null;
    else if(['TR','TRANSPARENCY'].includes(k)&&v==='BYLAYER')patch.transparency=null;
    else throw Error('Unsupported CHANGE property: '+k+' '+v);
   }
   const ids=new Set(args[0]);
   this.data=this.data.map(e=>{
    if(!ids.has(e.id))return e;
    const out={...e};if(Object.hasOwn(patch,'aci'))delete out.rgb;
    for(const [k,v] of Object.entries(patch))if(v===null)delete out[k];else out[k]=v;
    return out;
   });
   return null;
  }
  if(cmd==='DIMSCALE'&&args.length===1){
   const v=typeof args[0]==='string'&&/^\d+(?:\.\d+)?$/.test(args[0])?Number(args[0]):args[0];
   return this.setVariable('DIMSCALE',v);
  }
  if(cmd==='OFFSET'){
   // Process a complete LISP invocation before mutating the drawing.
   const option=value=>typeof value==='string'?value.replace(/^_/,'').toUpperCase():'';
   let layer='source',erase=false,i=0;
   while(['E','ERASE','L','LAYER'].includes(option(args[i]))){
    const name=option(args[i++]),value=option(args[i++]);
    if(['E','ERASE'].includes(name)&&/^(Y(?:ES)?|N(?:O)?)$/.test(value))erase=value[0]==='Y';
    else if(['L','LAYER'].includes(name)&&/^(C(?:URRENT)?|S(?:OURCE)?)$/.test(value))layer=value[0]==='C'?'current':'source';
    else throw Error('지원하지 않는 OFFSET 옵션 값입니다.');
   }
   const value=args[i++];
   const distance=/^(T|THROUGH)$/.test(option(value))?'through':value;
   if(distance!=='through'&&(typeof distance!=='number'||!Number.isFinite(distance)||distance<=0))
    throw Error('OFFSET에 양수 간격 또는 통과점 옵션을 지정하세요.');
   if(args.at(-1)!==''||args.length-i<3||(args.length-i-1)%2!==0)
    throw Error('OFFSET에 객체와 방향 또는 통과점을 지정하고 Enter로 끝내세요.');
   const data=[...this.data];let next=this.id;
   for(;i<args.length-1;i+=2){
    const ref=args[i],id=Array.isArray(ref)?ref[0]:ref,p=args[i+1];
    const at=data.findIndex(e=>e.id===id),e=data[at];
    if(!e||!Array.isArray(p)||![2,3].includes(p.length)||!p.every(Number.isFinite))
     throw Error('OFFSET에 유효한 객체와 점을 지정하세요.');
    const out=offsetResult(e,distance,p,layer==='current'?this.variables.CLAYER:e.layer);
    if(erase)data.splice(at,1);
    data.push({...out,id:next++});
   }
   this.data=data;this.id=next;return null;
  }
  if(cmd==='LENGTHEN'&&args.length===5&&args.at(-1)===''){
   const mode=typeof args[0]==='string'?args[0].replace(/^_/,'').toUpperCase():'';
   const [,amount,ref,p]=args,at=this.data.findIndex(e=>e.id===(Array.isArray(ref)?ref[0]:ref));
   const total=/^(T|TOTAL)$/.test(mode);
   if(at<0||(!total&&!/^(DE|DELTA|IN|INCREMENT)$/.test(mode))||
      typeof amount!=='number'||!Number.isFinite(amount)||total&&amount<=0||
      !Array.isArray(p)||![2,3].includes(p.length)||!p.every(Number.isFinite))
    throw Error('LENGTHEN 옵션, 길이 및 선택 위치를 확인하세요.');
   this.data[at]=lengthenResult(this.data[at],p,total,amount);
   return null;
  }
  if(cmd==='REGEN'&&!args.length)return null; // Canvas redraw follows successful LISP completion.
  if(cmd==='ZOOM'){
   const corner=p=>Array.isArray(p)&&[2,3].includes(p.length)&&p.every(Number.isFinite);
   const [option,a,b]=args,scale=typeof option==='string'&&args.length===1?Number(option.match(/^(\d+(?:\.\d*)?|\.\d+)X$/i)?.[1]):NaN;
   if(this.viewActions.length>=64)throw Error('ZOOM 호출 한도를 넘었습니다.');
   if(args.length===3&&/^_?W(?:INDOW)?$/i.test(option)&&corner(a)&&corner(b)&&a[0]!==b[0]&&a[1]!==b[1])
    this.viewActions.push({corners:[a,b]});
   else if(Number.isFinite(scale)&&scale>0)this.viewActions.push({scale});
   else throw Error('지원하지 않는 ZOOM 옵션입니다.');
   return null;
  }
  if(cmd==='-OVERKILL'&&Array.isArray(args[0])&&args[1]===''){
   const ids=new Set(args[0]);
   const {remove,replace}=lispOverkillChanges(this.data.filter(e=>ids.has(e.id)),args.slice(2));
   const deleted=new Set(remove),replacements=new Map(replace.map(e=>[e.id,e]));
   this.data=this.data.filter(e=>!deleted.has(e.id)).map(e=>replacements.get(e.id)??e);
   return null;
  }
  if(cmd==='-PURGE'&&args.length===3&&/^_?A(?:LL)?$/i.test(args[0])&&args[1]==='*'&&/^_?N(?:O)?$/i.test(args[2]))
   return this.purgeUnusedDefinitions();
  if(cmd==='-DIMSTYLE')return this.dimensionStyle(args);
  if(cmd==='DIMOVERRIDE'&&args.length===3&&/^_?C(?:LEAR)?$/i.test(args[0])&&Array.isArray(args[1])&&args[2]===''){
   this.writableStyles();
   for(const id of args[1]){
    const e=this.data.find(x=>x.id===id);
    if(e?.type!=='DIMENSION')throw Error('Expected native dimension entity');
    delete e.dimScale;delete e.dimHeight;delete e.dimOverrides;
   }
   return null;
  }
  if(cmd==='SETVAR'&&args.length===2){this.setVariable(...args);return null;}
  const xy=p=>Array.isArray(p)&&[2,3].includes(p.length)?[p[0],p[1],p[2]??0]:p;
   if(cmd==='TXTEXP')throw Error('TXTEXP: 브라우저 LISP에서는 지원하지 않습니다.');
  if(cmd==='DIMBASELINE'){
   const supported=e=>e?.type==='DIMENSION'&&['DIMLINEAR','DIMALIGNED'].includes(e.kind);
   const picked=id=>this.data.find(e=>e.id===(Array.isArray(id)?id[0]:id));
   const ref=typeof args[0]==='string'&&/^_?S(?:elect)?$/i.test(args[0])?args[1]:null;
   let points=args.slice(ref==null?0:2);
   let base=ref==null?this.data.findLast(supported):picked(ref);
   if(!base&&!args.length)base=picked(this.input('entity','기준이 될 선형 또는 정렬 치수를 선택하세요.'));
   if(!base&&!args.length)return null;
   if(!supported(base))throw Error('DIMBASELINE에는 편집 가능한 선형 또는 정렬 치수가 필요합니다.');
   const angle=base.kind==='DIMALIGNED'?Math.atan2(base.b[1]-base.a[1],base.b[0]-base.a[0]):base.axis;
   const u=[Math.cos(angle),Math.sin(angle)],n=[-u[1],u[0]];
   const project=(p,o,v)=>(p[0]-o[0])*v[0]+(p[1]-o[1])*v[1];
   const side=Math.sign(project(base.p,base.a,n))||1;
   const settings=dimensionStyleSettings(base,this.styleState);
   const gap=this.variable('DIMDLI')*(settings?.DIMSCALE??1);
   let band=Math.abs(project(base.p,base.a,n));
   const interactive=!points.length,used=[];
   while(used.length<128){
    const item=interactive?this.input('point','다음 치수보조선 원점을 지정하세요. Enter로 종료.'):points.shift();
    if(item==null||item==='')break;
    const p=xy(item==='\\'?this.input('point','다음 치수보조선 원점을 지정하세요.'):item);
    if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)||Math.abs(p[2])>1e-8)throw Error('기준선 치수 점은 XY 평면 좌표여야 합니다.');
    const at=project(p,base.a,u);
    if(Math.abs(at)<1e-8||used.some(x=>Math.abs(at-x)<1e-8))continue;
    used.push(at);
    band=Math.max(band+gap,side*project(p,base.a,n)+gap);
    const offset=band*side,position=[base.a[0]+n[0]*offset,base.a[1]+n[1]*offset,0];
    this.addCommandGeometry({type:'DIMENSION',kind:base.kind,a:base.a,b:p,p:position,axis:angle,dimStyle:base.dimStyle??this.styleState?.active});
   }
   if(points.length)throw Error('DIMBASELINE 입력 한도를 초과했습니다.');
   return null;
  }
  const add=e=>{this.addCommandGeometry(e);return null;};
  if(cmd==='CIRCLE'&&args.length===2)return add({type:'CIRCLE',a:xy(args[0]),r:args[1]});
  // The PAUSE binding is the AutoLISP backslash. Only the verified
  // dimension placement prompt consumes it; other forms remain explicit.
  const dimLocation=value=>value==='\\'?this.input('point','치수 배치 위치를 지정하세요.',{flags:1}):value;
  const dimArgs=()=>args.filter(v=>typeof v!=='string'||!/^_?NON$/i.test(v));
  if(['DIMDIAMETER','DIMRADIUS'].includes(cmd)){
   const clean=dimArgs(),[ref,value]=clean;
   const id=Array.isArray(ref)?ref[0]:ref,e=this.data.find(row=>row.id===id);
   if(clean.length===2&&Number.isInteger(id)&&e&&['ARC','CIRCLE'].includes(e.type)){
    const p=xy(dimLocation(value));
    if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)||Math.abs(p[2])>1e-8)
     throw Error('치수 배치 위치는 XY 평면에서 지정하세요.');
    let angle=ang(Math.atan2(p[1]-e.a[1],p[0]-e.a[0]));
    if(e.type==='ARC'&&ang(angle-e.start)>ang(e.end-e.start)+1e-9){
     const distance=t=>Math.hypot(e.a[0]+e.r*Math.cos(t)-p[0],e.a[1]+e.r*Math.sin(t)-p[1]);
     angle=distance(e.start)<=distance(e.end)?e.start:e.end;
    }
    const b=[e.a[0]+e.r*Math.cos(angle),e.a[1]+e.r*Math.sin(angle),0];
    return add({type:'DIMENSION',kind:cmd,a:e.a,b,p});
   }
  }
  if(['DIMLINEAR','DIMALIGNED'].includes(cmd)){
   const clean=dimArgs();
   const [a,b,mode,p]=clean,hv=typeof mode==='string'&&/^_?[HV]$/i.test(mode),loc=hv?p:mode;
   if((clean.length===3||cmd==='DIMLINEAR'&&clean.length===4&&hv)&&[a,b].every(Array.isArray)&&(Array.isArray(loc)||loc==='\\')){
    const position=dimLocation(loc),axis=hv?(/V$/i.test(mode)?Math.PI/2:0):
     Math.abs(position[1]-(a[1]+b[1])/2)>=Math.abs(position[0]-(a[0]+b[0])/2)?0:Math.PI/2;
    return add({type:'DIMENSION',kind:cmd,a:xy(a),b:xy(b),p:xy(position),axis});
   }
  }
  if(cmd==='POINT'&&args.length===1)return add({type:'POINT',a:xy(args[0])});
  if(cmd==='RECTANG'&&args.length===2&&args.every(p=>Array.isArray(p)&&[2,3].includes(p.length)&&p.every(Number.isFinite)&&(p[2]??0)===0)){
   const [[x,y],[u,v]]=args;
   return add({type:'LWPOLYLINE',closed:true,vertices:[[x,y,0],[u,y,0],[u,v,0],[x,v,0]]});
  }
  if(cmd==='LINE'&&args.at(-1)===''&&args.length>=3&&args.slice(0,-1).every(Array.isArray)){
   for(let i=1;i<args.length-1;i++)add({type:'LINE',a:xy(args[i-1]),b:xy(args[i])});
   return null;
  }
  throw Error('미지원 CAD 명령 또는 인수: '+raw);
 }
 purgeUnusedDefinitions(){
  if(this.variables.LISPSYMBOLTABLES)throw Error('가져온 도면은 블록·배치 참조를 확인할 수 없어 -PURGE를 중단했습니다.');
  const state=this.writableStyles(),name=v=>v.toUpperCase();
  const layers=new Set(['0','DEFPOINTS',name(this.variables.CLAYER),...this.data.map(e=>name(e.layer))]);
  const appids=new Set(this.data.flatMap(e=>(e.xdata??[]).map(([app])=>name(app))));
  const dim=new Set(['STANDARD',name(state.active),...this.data.filter(e=>e.dimStyle).map(e=>name(e.dimStyle))]);
  let removed=0;
  for(const layer of Object.keys(state.layers??{}))if(!layers.has(name(layer))){delete state.layers[layer];removed++;}
  const keep=(list,used,key)=>{
   const retained=list.filter(item=>used.has(name(key(item))));
   removed+=list.length-retained.length;return retained;
  };
  state.dim=keep(state.dim,dim,r=>r.name);
  const text=new Set(['STANDARD',name(state.activeText),name(state.settings.DIMTXSTY),
   ...state.dim.map(r=>name(r.settings.DIMTXSTY)),...this.data.filter(e=>e.textStyle).map(e=>name(e.textStyle))]);
  state.text=keep(state.text,text,r=>r.name);
  if(state.appids)state.appids=keep(state.appids,appids,r=>r);
  if(removed)this.styleDirty=true;
  this.logs.push('\n-PURGE · 사용하지 않는 레이어·스타일·APPID '+removed+'개 정리\n');
  return null;
 }
 selection(mode,filter,corner2,crossingFilter){
  const global=typeof mode==='string'&&/^_?X$/i.test(mode);
  const implied=typeof mode==='string'&&/^_?I$/i.test(mode);
  const crossing=typeof mode==='string'&&/^_?C$/i.test(mode);
  let region=null;
  if(crossing){
   const points=[filter,corner2];
   if(points.some(p=>!Array.isArray(p)||![2,3].includes(p.length)||!p.every(Number.isFinite)||(p[2]??0)!==0))throw Error('SSGET crossing requires two XY corners');
   // The crossing geometry is independent of the optional filter.
   region=[0,1].map(i=>[Math.min(points[0][i],points[1][i]),Math.max(points[0][i],points[1][i])]);
   filter=crossingFilter;
  }
  if(typeof mode==='string'&&!global&&!implied&&!crossing)throw Error('미지원 SSGET 모드: '+mode);
  const match=list(typeof mode==='string'||mode==null?filter:mode).map(row=>{
   const code=car(row),value=cdr(row);
   if(![0,6,8,62,410].includes(code))throw Error('미지원 SSGET 필터: '+code);
   if(code===62)return e=>(e.aci??256)===value;
   const matchValue=compileLispWildcard(String(value).toUpperCase());
   return e=>matchValue(String(code===0?(e.type==='TEXT'?e.sourceTextType??'MTEXT':e.type):code===8?e.layer:code===410?'MODEL':e.lineType??'BYLAYER').toUpperCase());
  });
  const hits=e=>{
   if(!region)return true;
   if(e.type==='INSERT')return archivedInsertParts(e).some(hits);
   if(e.type==='DIMENSION')return dimensionParts(e,this.styleState).some(hits);
   if(e.type==='LWPOLYLINE')return polySegments(e).some(hits);
   if(e.type==='POINT')return region.every(([lo,hi],i)=>e.a[i]>=lo&&e.a[i]<=hi);
   if(e.type==='TEXT'){
    const points=[[e.a[0]-e.text.length*e.h,e.a[1]-e.h],[e.a[0]+e.text.length*e.h,e.a[1]+e.h*(1+e.text.split('\n').length)]];
    return points.length>0&&region.every(([lo,hi],i)=>points.some(p=>p[i]>=lo)&&points.some(p=>p[i]<=hi));
   }
   if(e.type==='ARC'||e.type==='CIRCLE'){
    const [[x0,x1],[y0,y1]]=region,[x,y]=e.a,r=e.r,start=e.start??0,sweep=e.type==='CIRCLE'?tau:ang(e.end-e.start);
    const delta=(v,c)=>(v-c)/r,tol=1e-9;
    const angles=[start,start+sweep];
    for(const a of [x0,x1].map(v=>delta(v,x)))if(Math.abs(a)<=1){const t=Math.acos(a);angles.push(t,-t);}
    for(const a of [y0,y1].map(v=>delta(v,y)))if(Math.abs(a)<=1){const t=Math.asin(a);angles.push(t,Math.PI-t);}
    return angles.some(t=>{
     const u=x+r*Math.cos(t),v=y+r*Math.sin(t);
     return ang(t-start)<=sweep+tol&&u>=x0-tol&&u<=x1+tol&&v>=y0-tol&&v<=y1+tol;
    });
   }
   if(e.type!=='LINE')return false;
   let lo=0,hi=1;
   for(let i=0;i<2;i++){
    const [min,max]=region[i],delta=e.b[i]-e.a[i];
    if(delta===0){if(e.a[i]<min||e.a[i]>max)return false;continue;}
    const p=(min-e.a[i])/delta,q=(max-e.a[i])/delta;
    lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));
    if(lo>hi)return false;
   }
   return true;
  };
  const ids=global||crossing?null:new Set(implied?this.pickset:list(this.input('selection','객체를 선택하고 Enter를 누르세요.')));
  return nil(this.data.filter(e=>(!ids||ids.has(e.id))&&match.every(test=>test(e))&&hits(e)).map(e=>e.id));
 }
 setPickset(pickset){
  const ids=new Set(this.data.map(e=>e.id)),items=list(pickset);
  if(items.some(id=>!ids.has(id)))throw Error('SSSETFIRST 선택 집합에 없는 객체가 포함됐습니다.');
  this.pickset=[...new Set(items)];this.picksetChanged=true;
  return [null,nil(this.pickset.slice())];
 }
 registerApp(name){
  if(typeof name!=='string'||!/^[A-Z0-9_$-]{1,31}$/i.test(name)||this.tableSearch('APPID',name))return null;
  const state=this.writableStyles(),apps=state.appids??=[];
  if(apps.length>=128)throw Error('APPID 등록 한도를 넘었습니다.');
  apps.push(name);this.styleDirty=true;return name;
 }
 xdataChanges(d,e={}){
  const rows=list(d).filter(x=>car(x)===-3);
  if(!rows.length)return e;
  const groups=new Map((e.xdata??[]).map(g=>[g[0].toUpperCase(),g]));
  for(const row of rows)for(const group of list(cdr(row))){
   const [name,...payload]=list(group),key=String(name).toUpperCase();
   if(typeof name!=='string'||!this.tableSearch('APPID',name))throw Error('등록되지 않은 XData 앱: '+name);
   if(e.unhandledXdata?.includes(key))throw Error('원본 XData 그룹을 안전하게 편집할 수 없습니다: '+name);
   const strings=payload.map(pair=>{
    const value=cdr(pair);
    if(car(pair)===1040&&typeof value==='number'&&Number.isFinite(value))return value;
    if(car(pair)!==1000||typeof value!=='string'||/[\x00-\x1f]/.test(value)||new TextEncoder().encode(value).length>255)
     throw Error('XData는 255바이트 이하의 1000 문자열과 유한한 1040 실수를 지원합니다.');
    return value;
   });
   if(strings.length)groups.set(key,[groups.get(key)?.[0]??name,strings]);else groups.delete(key);
  }
  const total=[...groups.values()].reduce((n,[name,strings])=>n+name.length+strings.reduce((size,s)=>size+(typeof s==='number'?8:new TextEncoder().encode(s).length)+3,0),0);
  if(total>15000)throw Error('객체 XData 용량 한도를 넘었습니다.');
  const result={...e};if(groups.size)result.xdata=[...groups.values()];else delete result.xdata;
  return result;
 }
 record(id,apps=null){
  const symbol=this.tableObjects.get(id);
  if(symbol)return [cons(-1,id),...this.tableSearch(symbol.t,symbol.name)];
  let e=this.data.find(x=>x.id===id);if(!e)return null;
  if(!['LINE','ARC','CIRCLE','LWPOLYLINE','POINT','TEXT','DIMENSION','INSERT'].includes(e.type))throw Error('ENTGET 미지원 객체: '+e.type);
  let a=[cons(-1,id),cons(0,e.type==='TEXT'?e.sourceTextType??'MTEXT':e.type),cons(8,e.layer),cons(10,e.a)];
  if(typeof stylePairs==='function')a.push(...stylePairs(e).map(([k,v])=>cons(k,v)));
  if(e.type==='LINE')a.push(cons(11,e.b));
  if(e.type==='INSERT')a.push(cons(2,e.blockName),cons(41,1),cons(42,1),cons(43,1),cons(50,0));
  if(e.type==='DIMENSION'){
   const label=dimensionParts(e,this.styleState).find(part=>part.type==='TEXT');
   a.push(cons(3,e.dimStyle??'Standard'),cons(11,label.a),cons(13,e.a),cons(14,e.b),
    cons(42,e.kind==='DIMLINEAR'?Math.abs(dot2(vv(e.a,e.b),[Math.cos(e.axis),Math.sin(e.axis)])):norm2(vv(e.a,e.b))));
  }
  if(e.type==='ARC'||e.type==='CIRCLE')a.push(cons(40,e.r));
  if(e.type==='ARC')a.push(cons(50,e.start),cons(51,e.end));
  if(e.type==='TEXT'){
   a.push(cons(1,e.text),cons(40,e.h),cons(50,e.angle),cons(7,e.textStyle??'Standard'));
   if(e.sourceTextType==='TEXT')a.push(cons(11,e.a),cons(72,e.hJust??0),cons(73,e.vJust??0));
   else a.push(cons(71,e.mtext?1:7));
  }
  if(e.type==='LWPOLYLINE'){
   a=a.filter(row=>car(row)!==10);
   a.push(cons(90,e.vertices.length),cons(70,e.closed?1:0));
   e.vertices.forEach((p,i)=>a.push(cons(10,p.slice(0,2)),cons(42,e.bulges?.[i]??0)));
  }
  if(apps!=null){
   const patterns=list(apps).map(p=>compileLispWildcard(String(p).toUpperCase()));
   const match=n=>patterns.some(test=>test(n.toUpperCase()));
   if(e.unhandledXdata?.some(match))throw Error('이 객체에 지원하지 않는 XData 그룹이 있습니다.');
   const groups=(e.xdata??[]).filter(([name])=>match(name)).map(([name,strings])=>[name,...strings.map(s=>cons(typeof s==='number'?1040:1000,s))]);
   if(groups.length)a.push([-3,...groups]);
  }
  return a;
 }
 entity(d,id){
  const field=k=>cdr(list(d).find(x=>car(x)===k));
  const type=field(0);
  if(!['LINE','ARC','CIRCLE','POINT','LWPOLYLINE','TEXT','MTEXT'].includes(type))throw Error('APPLOAD에서 선·원·호만 작성할 수 있습니다.');
  const e={id,type,a:field(10)?.length===2?[...field(10),0]:field(10),layer:field(8)??'0',...(typeof styleFromPairs==='function'?styleFromPairs([6,48,62,370,420,440].map(k=>[k,field(k)==null?undefined:String(field(k))])):{})};
  if(['TEXT','MTEXT'].includes(type)){
   const hJust=field(72)??0,vJust=field(73)??0,attach=field(71)??1;
   if(type==='TEXT'&&(![0,1,2].includes(hJust)||![0,1,2,3].includes(vJust)||(field(41)??1)!==1||(field(51)??0)!==0||(field(71)??0)!==0)||
    type==='MTEXT'&&![1,7].includes(attach))throw Error('Unsupported annotation alignment or formatting');
   const src=field(1);
   if(typeof src!=='string'||(type==='TEXT'?/[\r\n]/.test(src):/\\(?!P)/.test(src)))throw Error('Unsupported annotation control codes');
   const style=String(field(7)??this.styleState?.activeText??'Standard');
   if(!this.tableSearch('STYLE',style))throw Error('Text style not found: '+style);
   const alignment=type==='TEXT'&&(hJust||vJust)?field(11):e.a;
   return validate({...e,type:'TEXT',sourceTextType:type,text:type==='MTEXT'?src.replace(/\\P/g,'\n'):src,h:field(40),angle:field(50)??0,
    a:alignment?.length===2?[...alignment,0]:alignment,textStyle:style,mtext:type==='MTEXT'&&attach===1,...(type==='TEXT'?{hJust,vJust}:{})});
  }
  if(e.type==='LWPOLYLINE'){
   const flags=field(70)??0;
   if(![0,1].includes(flags)||(field(38)??0)!==0||list(d).some(x=>[40,41,42,43].includes(car(x))&&cdr(x)!==0))throw Error('Unsupported polyline flags, width or arc segment');
   const vertices=list(d).filter(x=>car(x)===10).map(x=>{const p=cdr(x);return p?.length===2?[...p,0]:p;});
   if(field(90)!==vertices.length)throw Error('Polyline vertex count mismatch');
   return validate({...e,vertices,closed:Boolean(flags)});
  }
  if(e.type==='POINT')return validate(e);
  if(e.type==='LINE'){const p=field(11);e.b=p?.length===2?[...p,0]:p;}else{e.r=field(40);if(e.type==='ARC'){e.start=field(50);e.end=field(51);}}
  return validate(e);
 }
 make(d){
  const get=k=>cdr(list(d).find(x=>car(x)===k)),type=get(0);
  if(type==='STYLE'){
   if((get(70)??0)!==0||(get(41)??1)!==1||(get(50)??0)!==0||(get(71)??0)!==0)throw Error('Unsupported STYLE fields');
   const state=this.writableStyles(),key=get(2);
   if(findDrawingStyle(state.text,key))return null;
   const n=validateDrawingStyleName(key);
   const font=get(3)??'txt',big=get(4)??'',height=get(40)??0;
   if(state.text.length>=128||!validLispTextStyle(font,big,height))throw Error('Invalid STYLE definition');
   state.text.push({name:n,font,big,height});this.styleDirty=true;return null;
  }
  if(type==='LAYER'){
   if((get(70)??0)!==0||String(get(6)??'CONTINUOUS').toUpperCase()!=='CONTINUOUS')throw Error('Unsupported LAYER flags/linetype');
   this.setLayer(get(2),get(62)??7);return null;
  }
  const e=this.xdataChanges(d,this.entity(d,this.id++));this.data.push(e);return e.id;
 }
 modify(d){
 const id=cdr(list(d).find(x=>car(x)===-1)),symbol=this.tableObjects.get(id);
 if(symbol){
  const old=this.record(id),get=(r,k)=>cdr(list(r).find(x=>car(x)===k));
  const stable=editable=>r=>list(r).filter(v=>!editable.has(car(v)));
  if(symbol.t==='LAYER'&&eq(stable(new Set([62]))(old),stable(new Set([62]))(d))){
   this.setLayer(symbol.name,get(d,62));return d;
  }
  if(symbol.t==='STYLE'){
   const editable=new Set([3,4,40]),unchanged=stable(editable);
   if(eq(unchanged(old),unchanged(d))&&[...editable].every(k=>list(d).filter(v=>car(v)===k).length===1)){
    const font=get(d,3),big=get(d,4),height=get(d,40);
    if(!validLispTextStyle(font,big,height))throw Error('Invalid STYLE definition');
    const row=findDrawingStyle(this.writableStyles().text,symbol.name);
    if(!row)throw Error('Text style not found');
    Object.assign(row,{font,big,height});this.styleDirty=true;return d;
   }
  }
  throw Error('Unsupported symbol table update');
 }
 const i=this.data.findIndex(e=>e.id===id);
 if(i<0)throw Error('객체 수정 실패');
 if(this.data[i].afReadOnlySource)throw Error('참조 전용 원본 형상은 수정할 수 없습니다.');
 const old=this.data[i],regular=list(d).filter(x=>car(x)!==-3);
 const record=this.record(id);
 let modified=old;
 if(!eq(record,regular)){
  if(old.type==='DIMENSION'){
   const writable=new Set([8,13,14]),readOnly=rows=>rows.filter(v=>!writable.has(car(v)));
   const get=k=>cdr(regular.find(x=>car(x)===k)),layer=get(8);
   if(!eq(readOnly(record),readOnly(regular))||!this.tableSearch('LAYER',layer))throw Error('지원하지 않는 DIMENSION 수정입니다.');
   modified=validate({...old,layer,a:get(13),b:get(14)});
  }else modified={...this.entity(regular,id),...(old.xdata?{xdata:old.xdata}:{}),...(old.unhandledXdata?{unhandledXdata:old.unhandledXdata}:{})};
 }
 this.data[i]=this.xdataChanges(d,modified);return d}
}
class LispCadObjects{
 constructor(bridge){
  this.b=bridge;this.refs=new WeakMap();this.cached=new Map();
  this.app=this.ref('application');this.doc=this.ref('document');
  this.model=this.ref('model');this.layers=this.ref('layers');this.textStyles=this.ref('textStyles');
  this.blocks=this.ref('blocks');bridge.axBlocks=new Map();
  this.selectionSets=this.ref('selectionSets');this.sets=new Map();
 }
 ref(kind,key){
  const id=kind+':'+(key??'');
  if(!this.cached.has(id)){
   const handle=Object.freeze(Object.create(null));
   this.refs.set(handle,{kind,key});this.cached.set(id,handle);
  }
  return this.cached.get(id);
 }
 has(handle){return this.refs.has(handle)}
 type(o){const kind=this.require(o).kind;return kind==='variant'?'VARIANT':kind==='pointArray'?'SAFEARRAY':'VLA-OBJECT';}
 intersectionEntity(e){return e&&['LINE','ARC','CIRCLE','LWPOLYLINE'].includes(e.type);}
 invoke(o,k,args){
  const method=this.key(k);
  if(method==='EXPLODE'&&!args.length)return this.explode(o);
  if(method==='SELECT'&&args.length)return this.select(o,args[0],args.slice(1));
  if(method==='DELETE'&&!args.length)return this.delete(o);
  if(method!=='INTERSECTWITH')throw new LispMissingFunction('VLAX-INVOKE-METHOD:'+method);
  if(args.length!==2||args[1]!==0)throw Error('IntersectWith supports only acExtendNone (0)');
  const a=this.b.data.find(e=>e.id===this.entityId(o)),b=this.b.data.find(e=>e.id===this.entityId(args[0]));
  if(!this.intersectionEntity(a)||!this.intersectionEntity(b))throw new LispMissingFunction('INTERSECTWITH:'+a.type+'/'+b.type);
  const intersect=typeof module==='undefined'?intersects:require('./snap').intersects;
  const pts=[];
  for(const p of intersect(a,b)){
   if(!p.every(Number.isFinite))throw Error('Invalid intersection result');
   if(!pts.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<=1e-8))pts.push(p);
  }
  return this.variant(pts.length?this.pointArray(pts.flat()):null);
 }
 require(handle,kind){
  const ref=this.refs.get(handle);
  if(!ref||kind&&ref.kind!==kind)throw Error('Invalid CAD object');
  return ref;
 }
 entity(n){
  if(!Number.isInteger(n)||!this.b.data.some(e=>e.id===n))throw Error('CAD entity not found');
  return this.ref('entity',n);
 }
 entityId(o){
  const {key}=this.require(o,'entity');
  if(!this.b.data.some(e=>e.id===key))throw Error('CAD entity was erased');
  return key;
 }
 point(a){
  if(!Array.isArray(a)||![2,3].includes(a.length)||!a.every(Number.isFinite))throw Error('Expected a two- or three-coordinate point');
  return [a[0],a[1],a[2]??0];
 }
 value(kind,key){const o=Object.freeze(Object.create(null));this.refs.set(o,{kind,key});return o;}
 pointArray(value){return this.value('pointArray',value);}
 variant(value){return this.value('variant',value);}
 arrayValues(o){return this.require(o,'pointArray').key.slice();}
 segments(e){return (typeof module==='undefined'?polySegments:require('./geometry').polySegments)(e);}
 textBounds(e){
  const render=this.b.dxtTextReview??(typeof dxtReviewTextPoints==='function'?dxtReviewTextPoints:null);
  if(render)return render(e);
  // Headless runtime fallback. Browser uses its rendered annotation footprint.
  const lines=e.text.split('\n'),span=e.h*(1+(lines.length-1)*1.3),attachment=(e.mtextAttachment??1)-1;
  const top=e.mtext?Math.floor(attachment/3)*span/2:([e.h,e.h,e.h/2,0][e.vJust??0]??e.h);
  const align=e.mtext?attachment%3:e.hJust??0,c=Math.cos(e.angle??0),s=Math.sin(e.angle??0);
  return lines.flatMap((line,i)=>{
   if(!line.trim())return [];
   const w=Array.from(line).reduce((n,ch)=>n+(ch.codePointAt(0)>255?1:.56)*e.h,0);
   const left=align===1?-w/2:align===2?-w:0,y=top-i*e.h*1.3;
   return [[left,y],[left+w,y],[left+w,y-e.h],[left,y-e.h]].map(([u,v])=>[e.a[0]+u*c-v*s,e.a[1]+u*s+v*c,e.a[2]??0]);
  });
 }
 canBound(e){return Boolean(e&&['LINE','POINT','TEXT','CIRCLE','LWPOLYLINE','ARC'].includes(e.type));}
 boundPoints(e){
  if(e.type==='LINE')return [e.a,e.b];
  if(e.type==='POINT')return [e.a];
  if(e.type==='TEXT')return this.textBounds(e);
  if(e.type==='CIRCLE')return [[e.a[0]-e.r,e.a[1]-e.r,e.a[2]],[e.a[0]+e.r,e.a[1]+e.r,e.a[2]]];
  if(e.type==='LWPOLYLINE')return e.bulges?.some(Boolean)?this.segments(e).flatMap(part=>this.boundPoints(part)):e.vertices;
  if(e.type==='ARC'){
   const sweep=ang(e.end-e.start);
   const angles=[e.start,e.end,...[0,Math.PI/2,Math.PI,3*Math.PI/2].filter(a=>ang(a-e.start)<=sweep+1e-10)];
   return angles.map(a=>[e.a[0]+e.r*Math.cos(a),e.a[1]+e.r*Math.sin(a),e.a[2]]);
  }
  throw new LispMissingFunction('VLA-GETBOUNDINGBOX:'+e.type);
 }
 limits(points){
  if(!points?.length||points.some(p=>!p?.every(Number.isFinite)))throw Error('Invalid bounding box geometry');
  return [Math.min,Math.max].map(fn=>[0,1,2].map(i=>points.reduce((v,p)=>fn(v,p[i]??0),points[0][i]??0)));
 }
 boundingBox(o){return this.limits(this.boundPoints(this.b.data.find(e=>e.id===this.entityId(o))));}
 activeSelection(ref){return ref.kind==='selectionSet'&&this.sets.get(ref.key.name)===ref.key;}
 selectionMembers(o){
  const ref=this.require(o,'selectionSet');
  if(!this.activeSelection(ref))throw Error('CAD selection set was deleted');
  const existing=new Set(this.b.data.map(e=>e.id));
  return ref.key.members.filter(id=>existing.has(id));
 }
 select(o,mode,args){
  const ref=this.require(o,'selectionSet');
  if(!this.activeSelection(ref))throw Error('CAD selection set was deleted');
  if(mode===5&&!args.length){ref.key.members=this.b.data.map(e=>e.id);return null;}
  if(![0,1].includes(mode)||args.length!==2)throw Error('Supported selection modes: Window, Crossing, or unfiltered All');
  const a=this.point(args[0]),b=this.point(args[1]),lo=a.map((n,i)=>Math.min(n,b[i])),hi=a.map((n,i)=>Math.max(n,b[i]));
  if(lo[0]===hi[0]||lo[1]===hi[1])throw Error('Selection window has no area');
  const intersectsEdge=typeof module==='undefined'?intersects:require('./snap').intersects;
  const polygon=[[lo[0],lo[1],0],[hi[0],lo[1],0],[hi[0],hi[1],0],[lo[0],hi[1],0]];
  const edges=polygon.map((p,i)=>({type:'LINE',a:p,b:polygon[(i+1)%4]}));
  const within=p=>[0,1,2].every(i=>p[i]>=lo[i]-1e-9&&p[i]<=hi[i]+1e-9);
  const hits=e=>{
   if(!this.canBound(e))return false;
   const points=this.boundPoints(e);
   if(!points.length)return false;
   if(mode===0)return points.every(within);
   const [min,max]=this.limits(points);
   if([0,1,2].some(i=>max[i]<lo[i]-1e-9||min[i]>hi[i]+1e-9))return false;
   if(points.some(within)||e.type==='TEXT')return true;
   if(e.type==='POINT')return false;
   return (e.type==='LWPOLYLINE'?this.segments(e):[e]).some(g=>edges.some(edge=>intersectsEdge(g,edge).length));
  };
  ref.key.members=this.b.data.filter(hits).map(e=>e.id);return null;
 }
 delete(o){
  const ref=this.require(o);
  if(ref.kind==='selectionSet'){
   if(!this.activeSelection(ref))throw Error('CAD selection set was deleted');
   this.sets.delete(ref.key.name);return null;
  }
  if(ref.kind==='block'){
   if(ref.key.sealed)throw Error('참조가 있는 블록 정의는 삭제할 수 없습니다.');
   this.b.axBlocks.delete(ref.key.name.toUpperCase());return null;
  }
  const id=this.entityId(o);this.b.data=this.b.data.filter(e=>e.id!==id);return null;
 }
 explode(o){
  const e=this.b.data.find(row=>row.id===this.entityId(o));
  if(e.type!=='LWPOLYLINE')throw Error('VLA-EXPLODE supports planar lightweight polylines only');
  const {layer,aci,rgb,lineType,lineWeight,entityLineScale,transparency}=e;
  const start=this.b.id;
  const pieces=this.segments(e).map((part,i)=>validate({...part,id:start+i,layer,aci,rgb,lineType,lineWeight,entityLineScale,transparency}));
  this.b.data.push(...pieces);this.b.id+=pieces.length;
  // ActiveX Explode does not erase the original; the caller decides whether to erase it.
  return this.variant(this.pointArray(pieces.map(part=>this.entity(part.id))));
 }
 props(o){
  const {kind,key}=this.require(o);
  switch(kind){
   case 'application':return {ACTIVEDOCUMENT:this.doc};
   case 'document':return {NAME:this.b.variables.DWGNAME??'Drawing1.dxf',MODELSPACE:this.model,LAYERS:this.layers,BLOCKS:this.blocks,TEXTSTYLES:this.textStyles,SELECTIONSETS:this.selectionSets,ACTIVETEXTSTYLE:this.ref('textStyle',this.b.styleState?.activeText??'Standard')};
   case 'model':return {COUNT:this.b.data.length,NAME:'*Model_Space'};
   case 'blocks':return {COUNT:this.b.axBlocks.size};
   case 'block':return {COUNT:key.parts.length,NAME:key.name};
   case 'selectionSets':return {COUNT:this.sets.size};
   case 'selectionSet':return {COUNT:this.selectionMembers(o).length,NAME:key.displayName};
   case 'layers':return {COUNT:this.b.tableRows('LAYER').length};
   case 'layer':return {NAME:key,PLOTTABLE:cdr(this.b.tableSearch('LAYER',key)?.find(p=>car(p)===290))===0?0:-1};
   case 'textStyles':return {COUNT:this.b.tableRows('STYLE').length};
   case 'textStyle':{
    const row=this.b.tableSearch('STYLE',key),field=n=>cdr(row.find(p=>car(p)===n));
    return {NAME:key,FONTFILE:field(3)??'',BIGFONTFILE:field(4)??'',HEIGHT:field(40)??0};
   }
   case 'entity':{
    const e=this.b.data.find(e=>e.id===this.entityId(o)),type={LINE:'AcDbLine',ARC:'AcDbArc',CIRCLE:'AcDbCircle',POINT:'AcDbPoint',INSERT:'AcDbBlockReference',TEXT:e.sourceTextType==='TEXT'?'AcDbText':'AcDbMText',LWPOLYLINE:'AcDbPolyline',DIMENSION:'AcDbDimension'}[e.type];
    if(!type)throw Error('Unsupported CAD object type');
    return {OBJECTNAME:type,LAYER:e.layer};
   }
  }
 }
 key(p){
  if(typeof p!=='string'&&typeof p!=='symbol')throw Error('Expected a CAD property name');
  return String(name(p)??p).toUpperCase();
 }
 available(o,p){return Object.hasOwn(this.props(o),this.key(p))}
 writable(o,p){
  const {kind}=this.require(o),k=this.key(p);
  return Boolean(this.b.styleState)&&(kind==='textStyle'&&['FONTFILE','BIGFONTFILE','HEIGHT'].includes(k)||kind==='document'&&k==='ACTIVETEXTSTYLE');
 }
 put(o,p,v){
  const {kind}=this.require(o),k=this.key(p);
  if(!this.writable(o,k))throw Error('Unsupported writable CAD property: '+k);
  if(kind==='textStyle')return this.putText(o,{FONTFILE:'font',BIGFONTFILE:'big',HEIGHT:'height'}[k],v);
  const {key}=this.require(v,'textStyle'),state=this.b.writableStyles();
  if(!findDrawingStyle(state.text,key))throw Error('Text style not found');
  state.activeText=key;this.b.styleDirty=true;return null;
 }
 get(o,p){
  const fields=this.props(o),key=this.key(p);
  if(!Object.hasOwn(fields,key))throw new LispMissingFunction('VLA-GET-'+key);
  return fields[key];
 }
 add(o,n,blockName){
  const {kind}=this.require(o);
  if(kind==='blocks'){
   this.b.writableStyles();
   if(typeof blockName!=='string'||!/^[A-Za-z0-9_$-]{1,64}$/.test(blockName)||this.b.tableSearch('BLOCK',blockName)||this.b.axBlocks.size>=128)
    throw Error('블록 이름이 이미 있거나 지원 범위를 벗어났습니다.');
   const base=this.point(n);
   if(Math.abs(base[2])>1e-8)throw Error('블록 기준점은 XY 평면에 있어야 합니다.');
   const row={name:blockName,base,parts:[],sealed:false};
   this.b.axBlocks.set(blockName.toUpperCase(),row);return this.value('block',row);
  }
  if(kind==='selectionSets'){
   if(typeof n!=='string'||!n.trim()||n.length>255||/[\x00-\x1f]/.test(n))throw Error('Invalid CAD selection set name');
   const name=n.toUpperCase();
   if(this.sets.has(name)||this.sets.size>=128)throw Error('CAD selection set already exists or limit exceeded');
   const entry={name,displayName:n,members:[]};
   entry.ref=this.value('selectionSet',entry);this.sets.set(name,entry);return entry.ref;
  }
  if(kind==='layers')return this.ref('layer',this.b.setLayer(n));
  if(kind!=='textStyles')throw new LispMissingFunction('VLA-ADD:'+kind);
  const state=this.b.writableStyles(),old=findDrawingStyle(state.text,n);
  if(old)return this.ref('textStyle',old.name);
  const identifier=validateDrawingStyleName(n);
  if(state.text.length>=128)throw Error('Text style limit');
  state.text.push({name:identifier,font:'txt',big:'',height:0});this.b.styleDirty=true;
  return this.ref('textStyle',identifier);
 }
 putText(o,k,v){
  const {key}=this.require(o,'textStyle'),state=this.b.writableStyles(),r=findDrawingStyle(state.text,key);
  if(!r)throw Error('Text style not found');
  if(k==='height'?!validLispStyleHeight(v):!validLispStyleFont(v))throw Error('Invalid text style property');
  r[k]=v;this.b.styleDirty=true;return null;
 }
 item(o,i){
  const {kind}=this.require(o);
  if(kind==='model'&&Number.isInteger(i)&&i>=0&&i<this.b.data.length)return this.entity(this.b.data[i].id);
  if(kind==='selectionSets'){
   const entry=Number.isInteger(i)?[...this.sets.values()][i]:typeof i==='string'?this.sets.get(i.toUpperCase()):null;
   if(entry)return entry.ref;
  }
  if(kind==='selectionSet'){
   const id=Number.isInteger(i)?this.selectionMembers(o)[i]:null;
   if(id!=null)return this.entity(id);
  }
  if(kind==='layers'){
   const rows=this.b.tableRows('LAYER');
   const row=Number.isInteger(i)?rows[i]:typeof i==='string'?this.b.tableSearch('LAYER',i):null;
   if(row)return this.ref('layer',cdr(row.find(p=>car(p)===2)));
  }
  if(kind==='textStyles'){
   const rows=this.b.tableRows('STYLE');
   const row=Number.isInteger(i)?rows[i]:typeof i==='string'?this.b.tableSearch('STYLE',i):null;
   if(row)return this.ref('textStyle',cdr(row.find(p=>car(p)===2)));
  }
  throw Error('CAD collection item not found');
 }
 dimension(o,operation,v){
  const id=this.entityId(o),e=this.b.data.find(x=>x.id===id),state=this.b.writableStyles();
  if(e.type!=='DIMENSION')throw Error('Expected native dimension entity');
  const style=findDrawingStyle(state.dim,operation==='style'?v:e.dimStyle??'Standard');
  if(!style)throw Error('Dimension style not found');
  if(operation==='scale'){
   if(!validDimOverride('DIMSCALE',v))throw Error('Invalid dimension scale');
   e.dimScale=v;
  }
  e.dimStyle=style.name;return null;
 }
 addLine(o,a,b){
  return this.addPrimitive(o,{type:'LINE',a:this.point(a),b:this.point(b)});
 }
 addDimRotated(o,a,b,p,axis){
  this.require(o,'model');
  return this.entity(this.b.addCommandGeometry({type:'DIMENSION',kind:'DIMLINEAR',a:this.point(a),b:this.point(b),p:this.point(p),axis}));
 }
 addCircle(o,a,r){
  return this.addPrimitive(o,{type:'CIRCLE',a:this.point(a),r});
 }
 addPrimitive(o,entity){
  const ref=this.require(o);
  if(ref.kind==='model'){
   if(entity.type==='LINE')return this.entity(this.b.make([cons(0,'LINE'),cons(8,this.b.variables.CLAYER),cons(10,entity.a),cons(11,entity.b)]));
   if(entity.type==='CIRCLE')return this.entity(this.b.make([cons(0,'CIRCLE'),cons(8,this.b.variables.CLAYER),cons(10,entity.a),cons(40,entity.r)]));
   return this.entity(this.b.addCommandGeometry(entity));
  }
  if(ref.kind!=='block')throw Error('Invalid CAD object');
  if(ref.key.sealed||ref.key.parts.length>=256)
   throw Error('새 2D 블록에만 형상을 추가할 수 있습니다.');
  const e=validate({...entity,layer:'0'});
  ref.key.parts.push(e);return this.value('blockEntity',{owner:ref.key,e});
 }
 insertBlock(o,p,n,sx,sy,sz,angle){
  this.require(o,'model');
  const def=typeof n==='string'?this.b.axBlocks.get(n.toUpperCase()):null;
  if(!def||!def.parts.length||sx!==1||sy!==1||sz!==1||angle!==0)
   throw Error('이 드로잉에서 준비한 2D 블록의 무회전·단위 축척 삽입만 지원합니다.');
  const id=this.b.addCommandGeometry({type:'INSERT',a:this.point(p),blockName:def.name,blockBase:def.base,blockParts:structuredClone(def.parts)});
  def.sealed=true;return this.entity(id);
 }
 editEntity(o){
  const ref=this.require(o);
  if(ref.kind==='blockEntity'){
   if(ref.key.owner.sealed)throw Error('삽입된 블록의 정의는 편집할 수 없습니다.');
   return ref.key.e;
  }
  return this.b.data.find(e=>e.id===this.entityId(o));
 }
 setEntityAppearance(o,key,value){
  if(key==='lineType'&&(typeof value!=='string'||!value||(!/^(BYLAYER|BYBLOCK)$/i.test(value)&&!this.b.tableSearch('LTYPE',value))))
   throw Error('유효한 선종류가 필요합니다.');
  if(key==='entityLineScale'&&(!Number.isFinite(value)||value<=0))throw Error('유효한 선종류 축척이 필요합니다.');
  if(key==='lineWeight'&&(!Number.isInteger(value)||value< -3||value>211))throw Error('유효한 선가중치가 필요합니다.');
  this.editEntity(o)[key]=value;return null;
 }
}
function execute(forms,command,data,prefs,args,variables,dialogs,pickset,sources,ini={},team={}){
 const b=new Bridge(data,prefs,args,variables,dialogs,pickset,sources,ini,command,team),vm=new Lisp(b);
 try{
  if(sources)for(const key of sources.keys())vm.loadSource(key);
  else vm.run(forms);
  b.logs=[];vm.call(S('C:'+command),[]);return {b};
 }catch(e){
  if(e instanceof LispExit){
   const unchanged=new Bridge(data,prefs,args,variables,dialogs,pickset,sources,ini,command,team);
   unchanged.logs=[...b.logs,'\n명령이 취소되었습니다.'];
   return {b:unchanged};
  }
  if(e instanceof Need)return {b,need:e};
  throw e;
 }
}
function loadLspSources(records){
 if(!Array.isArray(records)||records.length>lspCountLimit)throw Error('활성 LSP/DCL은 최대 '+lspCountLimit+'개까지 불러올 수 있습니다.');
 let total=0;
 const parsed=[],library=new Map(),dialogs=new Map();
 for(const file of records){
  if(!file||typeof file.name!=='string'||typeof file.text!=='string')throw Error('시작 파일 목록 형식이 잘못됐습니다.');
  const size=lspBytes(file.text);
  if(size>lspFileLimit)throw Error('파일당 UTF-8 환산 4 MB까지 지원합니다.');
  total+=size;
  if(total>lspTotalLimit)throw Error('LSP/DCL 합계는 UTF-8 환산 12 MB까지 지원합니다.');
  try{
   if(library.has(sourceKey(file))||dialogs.has(sourceKey(file)))throw Error('이름이 같은 LSP/DCL이 있습니다.');
   if(/\.dcl$/i.test(file.name))dialogs.set(sourceKey(file),parseDcl(file.text));
   else if(/\.lsp$/i.test(file.name)){
    const expressions=parse(file.text);library.set(sourceKey(file),{name:file.name,expressions});
    for(const expression of expressions)parsed.push(expression);
   }
   else throw Error('텍스트 .lsp와 .dcl을 사용할 수 있습니다. FAS/VLX/DES는 실행할 수 없습니다.');
  }catch(error){throw Error(file.name+' · '+error.message);}
 }
 const bridge=new Bridge(model,prefs,[],readLispVariables(),dialogs,[],library),vm=new Lisp(bridge);
 vm.budget=500000;
 for(const file of library.keys())vm.loadSource(file);
 if(JSON.stringify(bridge.data)!==JSON.stringify(model))throw Error('로드 시 도면을 바꾸는 LSP는 실행할 수 없습니다.');
 forms=parsed;lspSources=records;lspDialogs=dialogs;lspLibrary=library;
 lspCommands=new Set([...vm.f.keys()].filter(k=>k?.startsWith('C:')).map(k=>k.slice(2)));
 lspOwners=vm.commandDefinitions;
 sourceName=records.at(-1)?.name??'로드된 리습 없음';
 if(records.length>1)sourceName+=' 외 '+(records.length-1)+'개';
 return [...lspCommands];
}
async function readLspFile(file){
 if(!/\.(lsp|dcl)$/i.test(file.name))throw Error('텍스트 .lsp 또는 .dcl 파일을 선택하세요. FAS/VLX/DES 실행은 지원하지 않습니다.');
 if(file.size>lspFileLimit)throw Error('원본 파일은 파일당 4 MB까지 지원합니다.');
 const bytes=await file.arrayBuffer();
 let content;
 try{content=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}
 catch{content=new TextDecoder('euc-kr',{fatal:true}).decode(bytes);}
 return {name:file.name,text:content};
}
const lspFileLimit=4000000,lspTotalLimit=12000000,lspCountLimit=128,lspBytes=s=>new TextEncoder().encode(s).length;
let lspSources=[],lspCommands=new Set(),lspDialogs=new Map(),lspLibrary=new Map(),lspOwners=new Map(),lspBusy=false;
const sourceKey=f=>f.name.normalize('NFC').toLowerCase();
const personalLspKey='lispcraft-personal-lsp-local-v1';
function apploadStatus(text){$('appload-result').textContent=text;}
function refreshPersonalAppload(){
 const list=$('appload-list');
 list.replaceChildren(...lspSources.map(f=>{const row=document.createElement('li');row.textContent=f.name+' · '+lspBytes(f.text).toLocaleString()+' bytes';return row;}));
 $('appload-commands').textContent=[...lspCommands].sort().join(', ')||'등록한 명령 없음';
 $('appload-add').disabled=lspBusy;$('appload-remember').disabled=lspBusy||!lspSources.length;
 let saved=null,readable=true;try{saved=localStorage.getItem(personalLspKey);}catch{readable=false;}
 $('appload-startup-status').textContent=!readable?'자동 로드 저장소에 접근할 수 없습니다.':saved===null?'자동 로드: 꺼짐':saved===JSON.stringify(lspSources)?'자동 로드: 켜짐 · 현재 등록 사본 저장됨':'자동 로드: 켜짐 · 이전 사본 저장됨 (다시 저장하면 갱신)';
 $('appload-forget').disabled=lspBusy||!readable||saved===null;
 $('appload-clear').disabled=lspBusy||(!lspSources.length&&saved===null);
 if(layoutDraft)refreshLayoutCommandOptions();refreshCommandEditor();renderCommandWorkspace();
}
function openAppload(){if(job||session){err('진행 중인 명령을 먼저 종료하세요.');return;}refreshPersonalAppload();$('appload-dialog').showModal();}
function unloadAllLsp(){
 if(job||session||lspBusy){err('진행 중인 명령을 먼저 종료하세요.');return;}
 try{localStorage.removeItem(personalLspKey);}catch(e){err('브라우저 저장 사본을 지울 수 없습니다: '+e.message);return;}
 loadLspSources([]);refreshPersonalAppload();apploadStatus('등록한 LSP/DCL과 이 사이트에 저장된 시작 파일을 해제했습니다. 다른 CAD 설정은 보존합니다.');render();
}
function initPersonalAppload(){
 $('load').onclick=openAppload;$('appload-close').onclick=()=>$('appload-dialog').close();
 $('appload-add').onclick=()=>$('lsp').click();
 $('lsp').onchange=async ev=>{
  const files=[...ev.target.files];ev.target.value='';
  if(job||session||lspBusy||!files.length)return;
  if(files.length>lspCountLimit||files.some(f=>f.size>lspFileLimit)||files.reduce((n,f)=>n+f.size,0)>lspTotalLimit){apploadStatus('파일 수 또는 용량 한도를 넘었습니다. 이전 등록은 유지합니다.');return;}
  lspBusy=true;refreshPersonalAppload();
  try{
   const next=new Map(lspSources.map(f=>[sourceKey(f),f]));
   for(const f of files){const r=await readLspFile(f);next.set(sourceKey(r),r);}
   loadLspSources([...next.values()]);apploadStatus(files.length+'개 파일 읽기 완료. 등록 명령 '+lspCommands.size+'개. 다음 접속 때 복구하려면 자동 로드 저장을 누르세요.');
  }catch(e){apploadStatus(e.message+' · 이전 등록은 유지합니다.');}
  finally{lspBusy=false;refreshPersonalAppload();render();}
 };
 $('appload-remember').onclick=()=>{
  try{localStorage.setItem(personalLspKey,JSON.stringify(lspSources));refreshPersonalAppload();apploadStatus('현재 사본을 이 브라우저에 저장했습니다. 다음 접속 때 자동 등록합니다.');}
  catch{apploadStatus('브라우저 로컬 저장 용량이 부족합니다. 현재 메모리 등록은 유지됩니다.');}
 };
 $('appload-forget').onclick=()=>{try{localStorage.removeItem(personalLspKey);refreshPersonalAppload();apploadStatus('다음 접속 시 자동 로드를 해제했습니다. 현재 등록은 유지합니다.');}catch{apploadStatus('브라우저 저장 사본을 제거하지 못했습니다.');}};
 $('appload-clear').onclick=unloadAllLsp;
 try{const saved=localStorage.getItem(personalLspKey);if(saved!==null){loadLspSources(JSON.parse(saved));apploadStatus('이 기기의 저장한 LSP/DCL 사본을 복구했습니다.');}}
 catch(e){apploadStatus('저장 사본을 불러오지 못했습니다. '+e.message);}
 refreshPersonalAppload();
}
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



