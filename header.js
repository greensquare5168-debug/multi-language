/* 2026-12-04 全站共用頁眉：只維護 header.html 這一份（改它，全站同步） */
(function(){
  var box=document.getElementById('u4h');
  if(!box) return;
  var base=(document.currentScript&&document.currentScript.src||'').replace(/header\.js.*$/,'');
  fetch(base+'header.html',{cache:"reload"}).then(function(r){return r.ok?r.text():'';})
    .then(function(t){
      if(!t) return;
      box.innerHTML=t;
      /* inline <link>/<style>/<script> 不會自動執行 → 手動搬執行 */
      var tmp=document.createElement('div'); tmp.innerHTML=t;
      Array.prototype.slice.call(tmp.children).forEach(function(node){
        if(node.tagName==='LINK'){
          var l=document.createElement('link');
          l.rel='stylesheet'; l.href=node.getAttribute('href');
          document.head.appendChild(l);
        } else if(node.tagName==='STYLE'){
          var st=document.createElement('style');
          st.textContent=node.textContent;
          document.head.appendChild(st);
        } else if(node.tagName==='SCRIPT'){
          var sc=document.createElement('script');
          if(node.src) sc.src=node.src; else sc.textContent=node.textContent;
          document.body.appendChild(sc);
        }
      });
      /* 保險：sticky 直接寫進 element style（inline 一定生效） */
      var h=box.querySelector('header');
      if(h){
        /* 2026-12-04：sticky 在真實瀏覽器仍不穩 → 改 position:fixed（絕對凍結，不依賴祖先容器） */
        h.style.position='fixed'; h.style.top='0'; h.style.left='0'; h.style.right='0';
        h.style.zIndex='9999'; h.style.width='100%'; h.style.boxSizing='border-box';
        h.style.background='#fff';
        var hh=(h.getBoundingClientRect().height||84);
        /* 2026-12-04：header 留在 #u4h 內會讓 sticky 失效（實測 top 跟著捲走），
           搬到 body 最前面 → sticky 正常（實測 top=0） */
        document.body.insertBefore(h, document.body.firstChild);
      }
      document.body.style.setProperty('padding-top',(hh||84)+'px','important');
      window.addEventListener('resize',function(){
        var el=document.querySelector('.site-head');
        if(el) document.body.style.paddingTop=(el.getBoundingClientRect().height||84)+'px';
      });
    }).catch(function(){});
})();
