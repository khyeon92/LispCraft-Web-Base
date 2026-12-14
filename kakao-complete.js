(() => {
 'use strict';
 const raw=location.hash.slice(1);
 history.replaceState(null,'',location.pathname);
 const status=document.getElementById('status');
 document.getElementById('close').onclick=()=>window.close();
 const valid=/^([A-Za-z0-9_-]{43})\.([A-Za-z0-9_-]{43})$/.exec(raw);
 if(!valid||!('BroadcastChannel' in window)){status.textContent='로그인 연결이 만료됐어요. 웹캐드에서 다시 시작해 주세요.';return;}
 const channel=new BroadcastChannel('lispcraft-pages-v1:'+valid[1]);
 channel.postMessage({kind:'complete',receipt:valid[2]});
 setTimeout(()=>{channel.close();status.textContent='웹캐드 창에서 로그인 상태를 확인해 주세요.';window.close();},1000);
})();
