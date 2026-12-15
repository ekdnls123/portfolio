/* =====================================================================
   공통 테마(라이트/다크) — index · memo · calendar 가 같은 설정을 씀
   <head> 에서 바로 불러와 화면이 그려지기 전에 테마를 적용 (깜빡임 방지)
   저장 키: ncal-theme (JSON 문자열 "dark" / "light")
   예전 index.html 이 쓰던 'theme' 키는 처음 한 번 옮겨 옴
   ===================================================================== */
(function () {
  'use strict';
  var KEY = 'ncal-theme';
  var listeners = [];

  function valid(t) { return t === 'dark' || t === 'light'; }
  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var v = JSON.parse(raw);
        if (valid(v)) return v;
      }
      var old = localStorage.getItem('theme');          // 예전 index.html 설정
      if (valid(old)) {
        localStorage.setItem(KEY, JSON.stringify(old));
        return old;
      }
    } catch (e) {}
    return 'dark';                                      // 처음 방문: 밤하늘(다크)
  }
  function paintButton(t) {
    var b = document.getElementById('gnbTheme');
    if (!b) return;
    b.textContent = t === 'dark' ? '☀' : '☾';
    var label = t === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환';
    b.setAttribute('aria-label', label);
    b.title = label;
  }
  function apply(t) {
    if (!valid(t)) return;
    document.documentElement.setAttribute('data-theme', t);
    paintButton(t);
    for (var i = 0; i < listeners.length; i++) { try { listeners[i](t); } catch (e) {} }
  }

  apply(read());

  window.SiteTheme = {
    get: function () { return document.documentElement.getAttribute('data-theme'); },
    set: function (t) {
      if (!valid(t)) return;
      apply(t);
      try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) {}
    },
    toggle: function () { this.set(this.get() === 'dark' ? 'light' : 'dark'); },
    onChange: function (fn) { listeners.push(fn); }
  };

  document.addEventListener('DOMContentLoaded', function () {
    paintButton(window.SiteTheme.get());
    var b = document.getElementById('gnbTheme');
    if (b) b.addEventListener('click', function () { window.SiteTheme.toggle(); });
  });
  // 다른 탭/페이지에서 테마를 바꾸면 여기도 따라 바뀜
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY || !e.newValue) return;
    try { apply(JSON.parse(e.newValue)); } catch (err) {}
  });
})();
