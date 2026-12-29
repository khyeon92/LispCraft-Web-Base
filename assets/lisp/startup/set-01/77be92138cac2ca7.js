"use strict";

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
