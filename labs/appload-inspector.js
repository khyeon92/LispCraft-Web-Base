'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const cap = 1024 * 1024;
  // Data only: no eval, interpreter, storage, network or page markup insertion.
  Object.defineProperty(window,'lspSources',{value:Object.freeze([]),configurable:true});
  let generation = 0;
  function definitions(text) {
    // Ignore semicolon comments and quoted strings; identify DEFUN / DEFUN-Q forms.
    const tokens=/"(?:\\[\s\S]|[^"\\])*"|;[^\r\n]*|[()]|[^\s();"']+|'/g;
    const names=new Set();let state=0;
    for(const m of text.matchAll(tokens)){
      const token=m[0];
      if(token.startsWith(';'))continue;
      if(state===2 && !/^[();"']/.test(token))names.add(token.toUpperCase());
      if(names.size===500)break;
      state=token==='('?1:state===1&&/^defun(?:-q)?$/i.test(token)?2:0;
    }
    return Object.freeze([...names]);
  }
  function show(record, message) {
    Object.defineProperty(window,'lspSources',{value:Object.freeze(record?[Object.freeze(record)]:[]),configurable:true});
    $('status').textContent=message;
    $('functions').replaceChildren(...(record?.functions??[]).map(name=>{
      const e=document.createElement('li');e.textContent=name;return e;
    }));
  }
  function put(name,text,encoding){
    const functions=definitions(text);
    show({name,text,encoding,functions},name+' · '+encoding+' · 함수 이름 '+functions.length+'개 확인 (실행 안 함)');
  }
  $('load').onclick=()=>$('file').click();
  $('clear').onclick=()=>{generation++;$('file').value='';show(null,'로드 해제했습니다.');};
  $('sample').onclick=()=>{
    generation++;$('file').value='';
    put('LispCraft_AP_Load_Sample.lsp','; 읽기 확인용 합성 예제\n(defun LC-HELPER (n) (+ n 2))\n(defun C:LCDEMO () (princ (LC-HELPER 3)) (princ))\n','UTF-8');
  };
  $('file').onchange=async()=>{
    const file=$('file').files[0];
    if(!file)return;
    const current=++generation,encoding=$('enc').value;
    $('file').value='';
    if(!/\.lsp$/i.test(file.name)||file.size===0||file.size>cap){
      show(null,'1 MiB 이하의 비어 있지 않은 .lsp 파일만 읽을 수 있습니다.');return;
    }
    try{
      const bytes=await file.arrayBuffer();
      if(current!==generation)return;
      let enc=encoding==='auto'?'utf-8':encoding,text;
      try{text=new TextDecoder(enc,{fatal:true}).decode(bytes);}
      catch(err){
        if(encoding!=='auto')throw err;
        enc='euc-kr';text=new TextDecoder(enc,{fatal:true}).decode(bytes);
      }
      put(file.name,text,enc==='euc-kr'?'CP949':'UTF-8');
    }catch{if(current===generation)show(null,'파일을 읽지 못했습니다. 인코딩을 바꿔 다시 선택해 보세요.');}
  };
})();
