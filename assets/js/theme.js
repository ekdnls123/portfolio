/* <head> 에서 가장 먼저 실행: 화면이 그려지기 전에 테마·모션 설정을 적용 (깜빡임 방지)
   저장 키 ncal-theme: "light" | "dark" | "system" (예전 index.html 의 'theme' 키는 한 번 옮겨 옴) */
(function () {
  var d = document.documentElement, mode = 'system';
  try {
    var raw = localStorage.getItem('ncal-theme');
    if (raw) {
      var v = JSON.parse(raw);
      if (v === 'light' || v === 'dark' || v === 'system') mode = v;
    } else {
      var old = localStorage.getItem('theme');
      if (old === 'light' || old === 'dark') { mode = old; localStorage.setItem('ncal-theme', JSON.stringify(old)); }
    }
    var s = JSON.parse(localStorage.getItem('app-settings') || '{}');
    if (s && s.reduceMotion) d.classList.add('reduce-motion');
  } catch (e) {}
  var dark = mode === 'dark' || (mode === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  d.setAttribute('data-theme', dark ? 'dark' : 'light');
  d.setAttribute('data-theme-mode', mode);
})();
