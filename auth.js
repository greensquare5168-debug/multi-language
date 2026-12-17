/* 語言對照表（multi-language）頁首登入狀態
   2026-12-03 孝瓏：「登入、註冊的地方，如果已經登入，要變成名字」
   做法：讀 Supabase 存在 localStorage 的登入態（與主站同一套）
        → 已登入：藏掉「登入 | 註冊」，換成「名字 ▾」（點開：個人資料 / 登出）
        → 未登入：維持原本的「登入 | 註冊」 */
(function () {
  var MAIN = 'https://greensquare5168-debug.github.io/Knowledge-platform.com/';

  function u4SessionFrom(o) {
    if (!o || typeof o !== 'object') return null;
    var out = [o];
    ['currentSession', 'session', 'data'].forEach(function (k) { if (o && o[k]) out.push(o[k]); });
    for (var i = 0; i < out.length; i++) {
      var t = out[i];
      if (t && t.user && t.user.email) return t;
    }
    return null;
  }
  function sbSession() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || '';
        if (k.indexOf('sb-') === 0 && /-auth-token/.test(k)) {
          var s = u4SessionFrom(JSON.parse(localStorage.getItem(k) || 'null'));
          if (s) return s;
        }
      }
    } catch (e) {}
    return null;
  }
  function clearCachedSession() {
    try {
      for (var i = localStorage.length - 1; i >= 0; i--) {
        var k = localStorage.key(i) || '';
        if (k.indexOf('sb-') === 0) localStorage.removeItem(k);
      }
    } catch (e) {}
  }

  function run() {
    var header = document.querySelector('.site-head');
    var nav = document.querySelector('.site-head .navgrp');
    if (!header || !nav) return;

    var loginLinks = Array.prototype.slice.call(nav.querySelectorAll('a')).filter(function (a) {
      return /login\.html/.test(a.getAttribute('href') || '');
    });

    var s = sbSession();
    var row = document.querySelector('.site-head .head-row');
    if (row) row.classList.toggle('is-loggedin', !!s);

    /* 已存在的「名字 ▾」先移除，避免重複 */
    var olds = nav.querySelectorAll('.authchip.user');
    Array.prototype.forEach.call(olds, function (o) { if (o.parentNode) o.parentNode.removeChild(o); });

    if (!s) {
      /* 未登入：把靜態按鈕還原 */
      loginLinks.forEach(function (a) { a.style.display = ''; a.style.visibility = ''; a.removeAttribute('data-u4-hidden'); });
      var sep = nav.querySelector('.navsep');
      if (sep) sep.style.display = '';
      return;
    }

    /* 已登入：藏掉登入/註冊與中間直線（visibility 一起關，避免被 inline-flex 規則蓋回來） */
    loginLinks.forEach(function (a) { a.style.display = 'none'; a.style.visibility = 'hidden'; a.setAttribute('data-u4-hidden','1'); });
    var allLinks = Array.prototype.slice.call(nav.querySelectorAll('a')).filter(function (a) { return !/member\.html|login\.html/.test(a.getAttribute('href') || ''); });
    var sep2 = nav.querySelector('.navsep');
    if (sep2) sep2.style.display = 'none';

    var meta = s.user.user_metadata || {};
    var name = String(meta.name || meta.full_name || meta.display_name || '').trim();
    if (!name) name = String(s.user.email || '').split('@')[0];
    if (!name) name = '我的帳號';

    var box = document.createElement('div');
    box.className = 'authchip user';
    box.style.cssText = 'position:relative;display:inline-flex;align-items:center;';
    box.innerHTML =
      '<button type="button" class="navbtn userbtn" aria-haspopup="true" aria-expanded="false">'
      + '<span class="uname"></span><span class="ucaret" aria-hidden="true">▾</span></button>'
      + '<div class="usermenu">'
      + '<a href="' + MAIN + 'member.html">個人資料</a>'
      + '<a href="#" class="ulogout">登出</a>'
      + '</div>';
    var trig = box.querySelector('.userbtn');
    trig.querySelector('.uname').textContent = name;
    trig.title = '已登入：' + (s.user.email || name);
    nav.appendChild(box);

    trig.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = box.classList.toggle('open');
      trig.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) box.classList.remove('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') box.classList.remove('open'); });

    box.querySelector('.ulogout').addEventListener('click', function (e) {
      e.preventDefault();
      var SB = (window.SUPABASE_URL || '').replace(/\/$/, '');
      var KEY = window.SUPABASE_ANON_KEY || '';
      clearCachedSession();
      if (SB && KEY) {
        fetch(SB + '/auth/v1/logout', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + (s.access_token || '') } })
          .catch(function () {}).then(function () { location.href = MAIN + 'login.html'; });
      } else {
        location.href = MAIN + 'login.html';
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  [300, 1200].forEach(function (t) { setTimeout(run, t); });
  window.addEventListener('focus', run);
})();
