"use strict";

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
