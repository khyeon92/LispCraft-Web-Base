"use strict";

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

function lispCalendarDate(now=new Date()){
 const pad=n=>String(n).padStart(2,'0');
 return Number(String(now.getFullYear())+pad(now.getMonth()+1)+pad(now.getDate())+'.'+pad(now.getHours())+pad(now.getMinutes())+pad(now.getSeconds()));
}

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
