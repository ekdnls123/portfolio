/* 홈: 인사말 · 숫자 요약 · 핵심 업무 · 병원 인증평가 · 주요 경력 · 대표 프로젝트 · 연락처 (내용은 profile.js) */
(function () {
  'use strict';
  const { $, esc, icon } = App;
  const P = window.PROFILE;

  $('#heroRole').textContent = P.role;
  $('#heroDesc').textContent = '규정 정비부터 외부 심사 대응까지, 조직 운영을 꼼꼼하게 뒷받침합니다.';
  $('#heroStats').innerHTML = P.stats.map(s => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`).join('');

  /* 핵심 업무 */
  $('#works').innerHTML = P.works.map(w => `<li><span class="ibox">${icon(w.icon)}</span><b>${esc(w.title)}</b><p>${esc(w.text)}</p></li>`).join('');

  /* 병원 인증평가 강조 */
  const A = P.accreditation;
  $('#accr').innerHTML = `
    <div class="ac-head"><p class="ac-kind">${esc(A.kind)}</p><h2 id="acTitle">${esc(A.title)}</h2><p>${esc(A.desc)}</p>
      <a class="btn btn-primary" href="career.html?area=audit">경력에서 자세히 보기</a></div>
    <ul class="ac-list">${A.points.map(p => `<li><span class="ibox">${icon(p.icon)}</span><div><b>${esc(p.title)}</b><p>${esc(p.text)}</p></div></li>`).join('')}</ul>
    <p class="ac-apply">${esc(A.apply)}</p>`;

  /* 주요 경력 */
  $('#homeCareer').innerHTML = P.careers.filter(c => c.featured).map(c => `
    <a class="cb-row" href="career.html">
      <span class="period">${c.start} – ${c.end}</span>
      <div><b>${esc(c.org)}</b><span>${esc(c.dept)} · ${esc(c.title)}</span><span>${esc(c.summary)}</span></div>
      <span class="cb-end"><span class="badge badge-quiet">${esc(c.duration)}</span>${icon('arrowRight', 'ico-sm')}</span>
    </a>`).join('');

  /* 대표 프로젝트 */
  $('#project').innerHTML = P.projects.filter(p => p.featured).map(App.projectFeature).join('');

  /* 연락처 */
  $('#homeMail').textContent = P.email;
  $('#homeMail').href = 'mailto:' + P.email;
})();
