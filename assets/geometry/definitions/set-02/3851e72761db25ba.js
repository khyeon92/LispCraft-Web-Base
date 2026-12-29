"use strict";

function patchImportedDrawingStyles(head,env,state,next){
 const old=importedDrawingStyles(env);
 const fields=['text','dim','active','activeText','settings'];
 if(!old||!state||fields.every(key=>JSON.stringify(old[key])===JSON.stringify(state[key])))return false;
 const handles=new Map(),rawNames=new Map(),nameKey=s=>s.toUpperCase();
 const value=(r,k)=>r.find(([c])=>c===k)?.[1]?.trim();
 const named=(table,items,original,handleCode,subclass,changes)=>{
  const start=head.findIndex(([k,v],i)=>k===0&&v.trim()==='TABLE'&&head[i+1]?.[0]===2&&head[i+1][1].trim()===table);
  const end=head.findIndex(([k,v],i)=>i>start&&k===0&&v.trim()==='ENDTAB');
  if(start<0||end<0)throw Error('Missing imported '+table+' table');
  const key=v=>String(v??'').trim().toUpperCase();
  const byHandle=new Map();
  for(const [i,row] of env.lispSymbolTables[table].entries()){
   const id=key(value(row,handleCode)),base=original[i],item=findDrawingStyle(items,base.name);
   if(!item)throw Error('Style deletion is not supported on imported files');
   if(!id||byHandle.has(id))throw Error('Could not identify imported '+table+' records');
   byHandle.set(id,{base,item});
  }
  const positions=[];
  for(let i=start+2;i<end;i++)if(head[i][0]===0)positions.push(i);
  const first=positions[0]??end,records=[];
  let recordCount=0;
  for(const [i,at] of positions.entries()){
   if(head[at][1].trim()!==table)continue;
   recordCount++;
   const stop=positions[i+1]??end,r=head.slice(at,stop);
   const h=value(r,handleCode),pair=byHandle.get(key(h));
   // Shape-font STYLE entries have no name; there may also be other opaque records.
   // Do not bind either to an editable record by position or overwrite their data.
   if(!pair||!value(r,2))continue;
   if(pair.matched)throw Error('Duplicate imported '+table+' record handle');
   pair.matched=true;
   const {item,base}=pair;
   if(table==='STYLE'){handles.set(nameKey(item.name),h);rawNames.set('T:'+nameKey(item.name),value(r,2));}
   else rawNames.set('D:'+nameKey(item.name),value(r,2));
   const edits=changes(item,base);
   if(edits.length)records.push({at,stop,data:patchRecord(r,edits)});
  }
  if([...byHandle.values()].some(row=>!row.matched))throw Error('Could not match imported '+table+' records');
  const fresh=items.filter(r=>!findDrawingStyle(original,r.name));
  if(fresh.length){
   const owner=value(head.slice(start+2,first),5);
   if(!owner)throw Error('Missing imported '+table+' table handle');
   for(let i=start+2;i<first;i++)if(head[i][0]===70||table==='DIMSTYLE'&&head[i][0]===71)head[i]=[head[i][0],recordCount+fresh.length,head[i][2]];
   const added=[];
   for(const item of fresh){
    const h=next();
    if(table==='STYLE')handles.set(nameKey(item.name),h);
    rawNames.set((table==='STYLE'?'T:':'D:')+nameKey(item.name),item.name);
    added.push([0,table],[handleCode,h],[330,owner],[100,'AcDbSymbolTableRecord'],
     [100,subclass],[2,item.name],[70,0],...(table==='STYLE'?[[41,1],[50,0],[71,0],[42,2.5]]:[]),...changes(item,null));
   }
   head.splice(end,0,...added);
  }
  for(const {at,stop,data} of records.reverse())head.splice(at,stop-at,...data);
 };
 function patchRecord(r,changes){
  for(const [code,v] of changes){
   const i=r.findIndex(([c])=>c===code);
   if(i<0){
    const ext=r.findIndex(([c])=>c>=1000);
    // Native XData/extension payloads must stay untouched.
    r.splice(ext<0?r.length:ext,0,[code,v]);
   }else r[i]=[code,v,r[i][2]];
  }
  return r;
 }
 named('STYLE',state.text,old.text,5,'AcDbTextStyleTableRecord',(item,base)=>[[3,'font'],[4,'big'],[40,'height']].filter(([,k])=>!base||item[k]!==base[k]).map(([c,k])=>[c,item[k]]));
 named('DIMSTYLE',state.dim,old.dim,105,'AcDbDimStyleTableRecord',(item,base)=>{
  const a=Object.entries(drawingDimFields).filter(([k])=>dimFieldSupported(k,env.version)&&(!base||item.settings[k]!==base.settings[k])).map(([k,[code]])=>[code,item.settings[k]]);
  if(!base||item.settings.DIMTXSTY!==base.settings.DIMTXSTY){
   const h=handles.get(nameKey(item.settings.DIMTXSTY));
   if(!h)throw Error('Missing referenced text style');a.push([340,h]);
  }
  return a;
 });
 const put=(name,code,v)=>{
  const idx=head.findIndex(([k,s])=>k===9&&s.trim()===name);
  if(idx>=0){if(head[idx+1]?.[0]!==code)throw Error('Unexpected DXF header field '+name);head[idx+1]=[code,v,head[idx+1][2]];}
  else{
   const start=head.findIndex(([k,s],i)=>k===0&&s.trim()==='SECTION'&&head[i+1]?.[1]?.trim()==='HEADER');
   const end=head.findIndex(([k,s],i)=>i>start&&k===0&&s.trim()==='ENDSEC');
   if(start<0||end<0)throw Error('Missing DXF header');head.splice(end,0,[9,name],[code,v]);
  }
 };
 if(state.active!==old.active)put('$DIMSTYLE',2,rawNames.get('D:'+nameKey(state.active)));
 if(state.activeText!==old.activeText)put('$TEXTSTYLE',7,rawNames.get('T:'+nameKey(state.activeText)));
 for(const [k,[,,, ,integer]] of Object.entries(drawingDimFields)){
  if(!dimFieldSupported(k,env.version)||state.settings[k]===old.settings[k])continue;
  // DIMDSEP is stored using a short as well; supported switch/group fields are shorts.
  const at=head.findIndex(([c,s])=>c===9&&s.trim()==='$'+k);
  const code=at>=0?head[at+1][0]:integer?70:40;
  if(code!==70&&code!==40)throw Error('Unsupported header encoding '+k);
  put('$'+k,code,state.settings[k]);
 }
 if(state.settings.DIMTXSTY!==old.settings.DIMTXSTY)put('$DIMTXSTY',7,rawNames.get('T:'+nameKey(state.settings.DIMTXSTY)));
 return true;
}
