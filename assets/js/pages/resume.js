/* 이력서(공개용, A4): profile.js 내용으로 그림. 휴대폰·생년·상세 주소·연봉·학점은 싣지 않음 */
(function () {
  'use strict';
  const P = window.PROFILE;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const certs = P.certs.filter(c => c.status === '취득'), partial = P.certs.filter(c => c.status !== '취득');
  const main = P.careers.filter(c => c.type !== '임시직'), temp = P.careers.filter(c => c.type === '임시직');

  document.getElementById('paper').innerHTML = `
    <header class="rs-head">
      <div>
        <p class="rs-kicker">RESUME</p>
        <h1>${esc(P.name)} <span>${esc(P.nameEn)}</span></h1>
        <p class="rs-role">${esc(P.role)}</p>
      </div>
      <ul class="rs-contact">
        <li><b>이메일</b>${esc(P.email)}</li>
        <li><b>GitHub</b>${esc(P.github.replace('https://', ''))}</li>
        <li><b>지역</b>${esc(P.location)}</li>
        <li><b>총 경력</b>${esc(P.totalCareer)}</li>
      </ul>
    </header>

    <section class="rs-sec">
      <h2>자기소개</h2>
      <p class="rs-p rs-lead">${esc(P.intro.lead)}</p>
      <dl class="rs-in">${P.intro.points.map(p => `<div><dt>${esc(p.title)}</dt><dd>${esc(p.text)}</dd></div>`).join('')}</dl>
      <p class="rs-p">${esc(P.intro.closing)}</p>
    </section>

    <section class="rs-sec">
      <h2>핵심 직무 역량</h2>
      <div class="rs-comp">${P.competencies.map(c => `<div${c.wide ? ' class="wide"' : ''}><b>${esc(c.title)}</b><span>${esc(c.desc)}</span></div>`).join('')}</div>
    </section>

    <section class="rs-sec">
      <h2>경력 <small>${esc(P.totalCareer)}</small></h2>
      ${main.map(c => `
        <article class="rs-job${c.duties.length <= 2 ? ' short' : ''}">
          <div class="rs-keep"><div class="rs-job-h">
            <div><b>${esc(c.org)}</b><span>${c.org.endsWith(c.dept) ? '' : esc(c.dept) + ' · '}${esc(c.title)}</span></div>
            <time>${c.start} – ${c.end}<small>${esc(c.duration)}</small></time>
          </div>
          <ul class="rs-duty">${c.duties.map(d => `<li>${esc(d)}</li>`).join('')}</ul></div>
          ${c.highlights.length ? `<div class="rs-hl">${c.highlights.map(h => `<p><b>${esc(h.title)}</b> ${esc(h.text)}</p>`).join('')}</div>` : ''}
        </article>`).join('')}
      ${temp.length ? `<div class="rs-temp"><b>단기 근무</b>${temp.map(c => `<span>${esc(c.org)} · ${esc(c.title)} (${c.start} – ${c.end}, ${esc(c.duration)}) — ${esc(c.summary)}</span>`).join('')}</div>` : ''}
    </section>

    <section class="rs-sec rs-proj">
      <h2>프로젝트</h2>
      ${P.projects.filter(p => p.featured).map(p => `<p class="rs-p"><b>${esc(p.title)}</b> · ${esc(p.kind)}<br>${esc(p.desc)}. ${esc(p.role)}<br>${p.facts.map(([v, l]) => `${esc(l)} ${esc(v)}`).join(' · ')}<br><a href="${esc(p.site)}">${esc(p.site.replace('https://', ''))}</a></p>`).join('')}
    </section>

    <div class="rs-cols">
      <section class="rs-sec">
        <h2>자격증</h2>
        <table class="rs-table"><tbody>${certs.map(c => `<tr><td>${esc(c.name)}</td><td>${esc(c.org)}</td><td>${c.date}</td></tr>`).join('')}
        ${partial.map(c => `<tr class="muted"><td>${esc(c.name)} <em>${esc(c.status)}</em></td><td>${esc(c.org)}</td><td>${c.date}</td></tr>`).join('')}</tbody></table>
      </section>
      <section class="rs-sec">
        <h2>교육 · 학력</h2>
        <table class="rs-table"><tbody>
          ${P.training.map(t => `<tr><td>${esc(t.name)}<br><small>${esc(t.desc)}</small></td><td colspan="2">${esc(t.period)}</td></tr>`).join('')}
          ${P.education.map(e => `<tr><td>${esc(e.school)}<br><small>${esc(e.major)} · ${esc(e.degree)}</small></td><td colspan="2">${esc(e.period)}</td></tr>`).join('')}
        </tbody></table>
      </section>
    </div>

    <footer class="rs-foot">이 문서는 공개용 이력서로 연락처는 이메일만 적었습니다 · ekdnls123.github.io/portfolio</footer>`;

  document.getElementById('printBtn').addEventListener('click', () => window.print());
})();
