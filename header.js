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
      var h=box.querySelector('header');
      /* 2026-12-04 版本戳：讓瀏覽器／我能一眼確認跑的是新版（顯示在 console） */
      try{ console.log('[U4 header] v2026-12-04i headpad-align'); }catch(e){}
      /* 2026-12-04 孝瓏「沒有置頂」：頁面若還有別的 CSS 把頁眉往下推（body padding / 上方留白），
         fixed 只認 top:0 → 這裡再保險寫一次，並把 body 上方留白全部歸零 */
      document.documentElement.style.setProperty('padding-top','0','important');
      document.documentElement.style.setProperty('margin-top','0','important');

      if(h){
        /* 2026-12-04：sticky 在真實瀏覽器仍不穩 → 改 position:fixed（絕對凍結，不依賴祖先容器） */
        /* 2026-12-04：style.css 有 !important 把 .site-head 壓回 sticky → 一律用 setProperty important */
        h.style.setProperty('position','fixed','important');
        h.style.setProperty('top','0','important');
        h.style.setProperty('left','0','important');
        h.style.setProperty('right','0','important');
        h.style.setProperty('z-index','9999','important');
        h.style.setProperty('box-sizing','border-box','important');
        h.style.setProperty('margin','0','important');
        h.style.background='#fff';
        /* 2026-12-04 孝瓏「右邊少了一塊」：fixed 時 width:100% 在窄視窗被內容撐開，
           改用 right:0 + width:auto，並讓內層 wrap 吃滿（外面對齊音樂圖書館左右各留白） */
        h.style.setProperty('width','auto','important');
        var wr=h.querySelector('.head-row')||h.querySelector('.wrap');
        /* 2026-12-04 孝瓏：首頁頁眉左右留白要跟音樂圖書館一致（頁眉內容置中 1420px、左右各 24px） */
        if(wr){
          /* 完全照音樂圖書館的 .site-head>.wrap：max-width 1420、padding 0 24px，
             但在 861px+ 有 nav 補償 → 實際左 0 / 右 10。這裡直接對齊實測值（左 0、右 10） */
          wr.style.setProperty('max-width','1420px','important');
          wr.style.setProperty('padding-left','0','important');
          wr.style.setProperty('padding-right','10px','important');
          wr.style.setProperty('margin-left','auto','important');
          wr.style.setProperty('margin-right','auto','important');
        }
        var hh=(h.getBoundingClientRect().height||84);
        /* 2026-12-04：header 留在 #u4h 內會讓 sticky 失效（實測 top 跟著捲走），
           搬到 body 最前面 → sticky 正常（實測 top=0） */
        h.setAttribute('data-u4ver','2026-12-04i');
        document.body.insertBefore(h, document.body.firstChild);
      }
      document.body.style.setProperty('padding-top',(hh||84)+'px','important');
      window.addEventListener('resize',function(){
        var el=document.querySelector('.site-head');
        if(el) document.body.style.paddingTop=(el.getBoundingClientRect().height||84)+'px';
      });
    }).catch(function(){});
})();

/* ===== 2026-12-04 孝瓏：登入狀態同步 —— 已登入時把「登入｜註冊」換成「名字 ▾」 =====
   做法與音樂圖書館 app.js 一致：讀 Supabase 存在 localStorage 的 sb-*-auth-token */
(function(){
  var SB='https://lgsijyfahyoceicqehwf.supabase.co';
  var KEY='sb_publishable_O_se8emP48TwCIZ3e79Hrw_0e6Y0s4D';
  var ROOT='https://greensquare5168-debug.github.io/music-library/';
  function session(){
    try{
      for(var i=0;i<localStorage.length;i++){
        var k=localStorage.key(i)||'';
        if(k.indexOf('sb-')===0 && /-auth-token/.test(k)){
          var o=JSON.parse(localStorage.getItem(k)||'null');
          var cand=[o]; if(o){['currentSession','session','data'].forEach(function(x){ if(o[x]) cand.push(o[x]); });}
          for(var j=0;j<cand.length;j++){
            var t=cand[j];
            if(t&&t.user&&t.user.email) return t;
          }
        }
      }
    }catch(e){}
    return null;
  }
  function apply(){
    var hdr=document.querySelector('header .ml-head, header.site-head, header');
    if(!hdr) return;
    var grp=hdr.querySelector('.navgrp')||hdr.querySelector('.topnav');
    if(!grp) return;
    var s=session();
    var haveChip=hdr.querySelector('.authchip.user');
    if(!s){
      if(haveChip) haveChip.remove();
      return;
    }
    if(haveChip) return;
    /* 藏掉原本的 登入｜註冊 */
    hdr.querySelectorAll('a[href*="login.html"]').forEach(function(x){ x.style.display='none'; });
    hdr.querySelectorAll('.navsep').forEach(function(x){ x.style.display='none'; });
    var meta=s.user.user_metadata||{};
    var name=(meta.name||meta.full_name||meta.display_name||'').trim()||(s.user.email||'').split('@')[0]||'我的帳號';
    var wrap=document.createElement('div');
    wrap.className='authchip user';
    wrap.style.cssText='position:relative;display:inline-flex;align-items:center';
    wrap.innerHTML='<button type="button" class="navbtn userbtn" style="display:inline-flex;align-items:center;gap:6px">'
      +'<span class="uname"></span><span class="ucaret">▾</span></button>'
      +'<div class="usermenu" style="display:none;position:absolute;right:0;top:100%;margin-top:6px;background:#fff;'
      +'border:1px solid #e3e8ee;border-radius:10px;box-shadow:0 6px 20px rgba(16,24,40,.12);min-width:130px;padding:6px;z-index:10000">'
      +'<a href="'+ROOT+'member.html" style="display:block;padding:8px 10px;border-radius:8px;color:#1f2733">個人資料</a>'
      +'<a href="#" class="ulogout" style="display:block;padding:8px 10px;border-radius:8px;color:#1f2733">登出</a></div>';
    wrap.querySelector('.uname').textContent=name;
    var menu=wrap.querySelector('.usermenu');
    wrap.querySelector('.userbtn').addEventListener('click',function(e){
      e.stopPropagation(); menu.style.display=(menu.style.display==='none'?'block':'none');
    });
    document.addEventListener('click',function(e){ if(!wrap.contains(e.target)) menu.style.display='none'; });
    wrap.querySelector('.ulogout').addEventListener('click',function(e){
      e.preventDefault();
      try{ for(var i=localStorage.length-1;i>=0;i--){var k=localStorage.key(i)||''; if(k.indexOf('sb-')===0) localStorage.removeItem(k);} }catch(err){}
      fetch(SB+'/auth/v1/logout',{method:'POST',headers:{'apikey':KEY,'Authorization':'Bearer '+(s.access_token||'')}})
        .catch(function(){}).then(function(){ location.href=ROOT+'login.html'; });
    });
    grp.appendChild(wrap);
  }
  function boot(){ apply(); [300,1200,2500].forEach(function(t){ setTimeout(apply,t); }); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) apply(); });
})();
