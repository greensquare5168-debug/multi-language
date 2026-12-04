/* 2026-12-04 全站共用頁眉：只維護 header.html 這一份（改它，全站同步） */
(function(){
  var box=document.getElementById('u4h');
  if(!box) return;
  var base=(document.currentScript&&document.currentScript.src||'').replace(/header\.js.*$/,'');
  fetch(base+'header.html',{cache:'no-cache'}).then(function(r){return r.ok?r.text():'';})
    .then(function(t){ if(t) box.innerHTML=t; }).catch(function(){});
})();
