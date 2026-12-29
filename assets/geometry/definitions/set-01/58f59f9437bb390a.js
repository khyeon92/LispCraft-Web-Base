"use strict";

function checkDrawingInputSize(bytes,format){
 const limit=drawingFileLimits[format];
 if(bytes>limit)throw Error(format.toUpperCase()+' 파일 '+(bytes/drawingMiB).toFixed(1)+' MiB가 열기 한도 '+(limit/drawingMiB)+' MiB를 초과합니다. 도면의 필요한 부분을 별도 파일로 저장한 뒤 다시 열어 주세요.');
}

function parsedDrawingGroups(raw){
 const body=raw.replace(/^\uFEFF/,'').replaceAll('\r','');
 let end=body.length;while(end&&body[end-1]==='\n')end--;
 const groups=[];
 for(let start=0;start<end;){
  const separator=body.indexOf('\n',start);
  if(separator<0||separator>=end)throw Error('불완전한 DXF 그룹');
  const code=body.slice(start,separator);
  if(!/^\d{1,4}$/.test(code.trim()))throw Error('잘못된 DXF 그룹');
  if(groups.length===importedGroupMax)throw Error('DXF 데이터 그룹 1,500,000개 한도를 초과했습니다. 도면을 나눠서 열어 주세요.');
  const next=body.indexOf('\n',separator+1);
  const stop=next<0?end:Math.min(end,next);
  groups.push([Number(code),body.slice(separator+1,stop),code]);
  start=stop+1;
 }
 return groups;
}

// A readable fallback, never a rewrite of imported MTEXT control codes.
function visiblePreservedMtext(text){
 return text.replace(/\\(?:[Uu]\+[\da-fA-F]{4}|[pAaCcFfHhQqTtWw][^;\\]{0,200};|S[^;\\]{0,200};|[P~LlOoKk\\{}])|[{}]|\u0000/g,value=>{
  if(value==='\\P')return '\n';
  if(value==='\\~')return '\u00a0';
  if(/^\\u\+/i.test(value))return decEsc(value);
  if(value.length===2&&'\\{}'.includes(value[1]))return value[1];
  if(/^\\S/i.test(value))return value.slice(2,-1).replace(/[\^#]/g,'/');
  return '';
 }).replace(/%%([dpc%])/gi,(_,key)=>({d:'°',p:'±',c:'⌀','%':'%'}[key.toLowerCase()]));
}

async function readDwg(input,{allowUnitPreview=false,allowInchEdit=false,signal}={}){
 const signature=new TextDecoder().decode(input.slice(0,6));
 if(!/^AC(?:1015|1018|1021|1024|1027|1032)$/.test(signature)||input.byteLength<64)throw Error('올바른 DWG 파일이 필요합니다. 지원 버전은 2000~2018 DWG입니다.');
 checkDrawingInputSize(input.byteLength,'dwg');
 const retry=input.byteLength<=alternateDwgMax?input.slice(0):null;
 let drawing;
 try{({drawing}=await convertDwg(input,false,{signal}));}
 catch(error){
  if(signal?.aborted||!retry||error.message!==alternateDwgGuard)throw error;
  try{({drawing}=await runDwgWorker(retry,false,new URL('./acadsharp/fallback-worker.js?v=fd1eeee4b1bc',document.baseURI),{signal,module:true}));}
  catch(e){if(signal?.aborted)throw e;throw error;}
 }
 return readEnvelope(drawing,{selectPreservedText:true,allowUnitPreview,allowInchEdit});
}

function convertDwg(input,write,{signal}={}){
 if(!write)checkDrawingInputSize(input.byteLength,'dwg');
 else if(input.byteLength>drawingInterchangeMax)throw Error('DWG 저장을 위한 중간 DXF가 64 MiB를 초과합니다. 도면을 나눠서 저장해 주세요.');
 return runDwgWorker(input,write,new URL('./dwg-worker.080893c3408c.js',document.baseURI),{signal});
}

function runDwgWorker(input,write,script,{signal,module=false}={}){
 return new Promise((resolve,reject)=>{
  let worker,timer,settled=false;
  function finish(){
   if(settled)return false;
   settled=true;
   if(timer)clearTimeout(timer);
   signal?.removeEventListener('abort',cancel);
   worker?.terminate();
   return true;
  }
  function cancel(){if(finish())reject(new DOMException('도면 열기가 취소되었습니다.','AbortError'));}
  if(signal?.aborted){cancel();return;}
  try{
   worker=module?new Worker(script,{type:'module'}):new Worker(script);
   signal?.addEventListener('abort',cancel,{once:true});
   timer=setTimeout(()=>{if(finish())reject(Error('DWG 변환이 120초 안에 끝나지 않았습니다.'));},120000);
   worker.onmessage=({data})=>{
    if(!finish())return;
    if(data?.error){reject(Error(data.error));return;}
    if(!(data?.drawing instanceof ArrayBuffer)){reject(Error('DWG 변환 결과가 올바르지 않습니다.'));return;}
    resolve(data);
   };
   worker.onerror=()=>{if(finish())reject(Error('브라우저에서 DWG 변환 엔진을 실행할 수 없습니다.'));};
   worker.postMessage({input,write},[input]);
  }catch(error){if(finish())reject(error);}
 });
}

// Compare explicit units against model-space linear dimension geometry.
function inchDimensionEvidence(entries,isModel){
 const mm=new Set(),inch=new Set();let metricScaled=false,conflict=false;
 const near=(a,b,tol)=>Math.abs(a-b)<=Math.min(tol,Math.abs(b)*.02)+1e-8;
 for(const {r} of entries){
  if(r[0][1].trim()!=='DIMENSION'||!isModel(r))continue;
  const get=k=>r.find(([c])=>c===k)?.[1].trim();
  const kind=Number(get(70))&7;
  if(get(70)==null||![0,1].includes(kind))continue;
  const a=[Number(get(13)),Number(get(23)),Number(get(33)??0)],b=[Number(get(14)),Number(get(24)),Number(get(34)??0)];
  const angle=Number(get(50)??0)*Math.PI/180;
  if(![...a,...b,angle].every(Number.isFinite)||Math.abs(a[2]-b[2])>1e-8||
    Number(get(210)??0)!==0||Number(get(220)??0)!==0||Number(get(230)??1)!==1)continue;
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const length=kind===0?Math.abs(dx*Math.cos(angle)+dy*Math.sin(angle)):Math.hypot(dx,dy);
  const token=/^([0-9]{1,9}(?:[.,][0-9]{1,8})?)\s*(mm|㎜|밀리미터|in|inch|inches|"|″)$/iu.exec(get(1)??'');
  if(!token||length<=1e-8)continue;
  const label=Number(token[1].replace(',','.'));
  if(!Number.isFinite(label)||label<=0)continue;
  const tol=.5*10**(-(token[1].split(/[.,]/)[1]?.length??0));
  const key=JSON.stringify([a,b].sort());
  if(/^(?:mm|㎜|밀리미터)$/iu.test(token[2])){
   if(near(length,label,tol))mm.add(key);
   else if(near(length*25.4,label,tol))metricScaled=true;
   else conflict=true;
  }else if(near(length,label,tol))inch.add(key);
  else conflict=true;
 }
 if(!conflict&&!mm.size&&(inch.size||metricScaled))return 'inch';
 if(!conflict&&!inch.size&&!metricScaled&&mm.size>=2)return 'mm';
 return 'unknown';
}

// Preserve the private anonymous drawing for an existing linear dimension.
function dimRefCandidates(head,entries,visible,isModel){
 const out=new Map(),blocks=new Map(),refs=new Map(),textTypes=new Set(['TEXT','MTEXT','ATTRIB','ATTDEF']);
 const type=r=>r[0][1].trim();
 const uniq=(r,k)=>{const rows=r.filter(([c])=>c===k);return rows.length===1?rows[0]:null;};
 const get=(r,k)=>uniq(r,k)?.[1]?.trim()??'';
 const addRef=r=>{
  if(!['INSERT','DIMENSION','ARC_DIMENSION'].includes(type(r)))return;
  for(const [k,v] of r)if(k===2){const name=v.trim().toUpperCase();refs.set(name,(refs.get(name)??0)+1);}
 };
 let inside=false,b=null;
 for(let i=0;i<head.length;){
  let j=i+1;while(j<head.length&&head[j][0]!==0)j++;
  const r=head.slice(i,j);i=j;
  const t=type(r);
  if(t==='SECTION')inside=get(r,2)==='BLOCKS';
  if(t==='ENDSEC'){inside=false;b=null;}
  if(!inside)continue;
  if(t==='BLOCK'){
   const key=get(r,2).toUpperCase();
   if(blocks.has(key)){blocks.set(key,null);b=null;continue;}
   const f=get(r,70);b=/^[01]$/.test(f)?{labels:[],closed:false}:null;
   blocks.set(key,b);
  }else if(t==='ENDBLK'){if(b)b.closed=true;b=null;}
  else if(b&&textTypes.has(t)&&b.labels.length<2)b.labels.push(r);
  addRef(r);
 }
 for(const {r} of entries)addRef(r);
 for(const {r,original} of entries){
  if(original||type(r)!=='DIMENSION'||!isModel(r))continue;
  const flag=get(r,70),handle=get(r,5).toUpperCase(),name=get(r,2).toUpperCase();
  const value=uniq(r,1),style=get(r,3),b=blocks.get(name);
  if(!/^[0-9A-F]+$/.test(handle)||!flag||!/^\d+$/.test(flag)||!['0','1'].includes(String(Number(flag)&7))||
   !(Number(flag)&32)||!/^\*D\d+$/.test(name)||refs.get(name)!==1||!b?.closed||b.labels.length!==1||!value||!style||
   !['<>','<> REF'].includes(value[1]))continue;
  const cache=b.labels[0],label=uniq(cache,1),mt=type(cache)==='MTEXT';
  if(!['TEXT','MTEXT'].includes(type(cache))||!label||mt&&cache.some(([k])=>k===3))continue;
  const parsed=/^(\\A[0-2];)?([+-]?\d+(?:[.,]\d+)?)( REF)?$/.exec(label[1]);
  if(!parsed||Boolean(parsed[3])!==(value[1]==='<> REF'))continue;
  out.set(handle,{handle,text:parsed[2],prefix:parsed[1]??'',hasNote:Boolean(parsed[3]),style:visible(style),value,label});
 }
 return out;
}
