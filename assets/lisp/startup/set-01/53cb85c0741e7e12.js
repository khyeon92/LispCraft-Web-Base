"use strict";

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
