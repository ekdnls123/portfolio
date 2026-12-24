/* 프로필: 자기소개 · 핵심 역량 · 실무 강점 · 경력 요약 · 자격증 · 기본 이력(학력은 간략히) · 연락 */
(function () {
  'use strict';
  const { $, esc, icon, toast } = App;
  const P = window.PROFILE;

  $('#aRole').textContent = P.role;
  $('#aMeta').innerHTML = [
    `<span>${icon('mapPin', 'ico-sm')}${esc(P.location)}</span>`,
    `<a href="mailto:${esc(P.email)}">${icon('mail', 'ico-sm')}${esc(P.email)}</a>`,
    `<a href="${esc(P.github)}" target="_blank" rel="noopener">${icon('github', 'ico-sm')}github.com/ekdnls123</a>`,
    `<span>${icon('briefcase', 'ico-sm')}총 경력 ${esc(P.totalCareer)}</span>`
  ].join('');
  $('#aIntro').innerHTML = `<p class="in-lead">${esc(P.intro.lead)}</p><dl class="in-points">${P.intro.points.map(p => `<div><dt>${esc(p.title)}</dt><dd>${esc(p.text)}</dd></div>`).join('')}</dl><p>${esc(P.intro.closing)}</p>`;

  $('#compGrid').innerHTML = P.competencies.map((c, i) => `
    <article class="card comp-card card-hover${c.wide ? ' comp-wide' : ''}" data-reveal style="--i:${i % 2}">
      <span class="ibox">${icon(c.icon)}</span>
      <h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p>
      <div class="chips">${c.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
    </article>`).join('');

  $('#strGrid').innerHTML = P.strengths.map((s, i) => `
    <article class="card strength" data-reveal style="--i:${i % 2}">
      <span class="ibox">${icon(s.icon)}</span>
      <div><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p></div>
    </article>`).join('');

  $('#carBrief').innerHTML = P.careers.filter(c => c.type !== '임시직').map(c => `
    <div class="cb-row">
      <span class="period">${c.start} – ${c.end}</span>
      <div><b>${esc(c.org)}</b><span>${esc(c.dept)} · ${esc(c.title)} — ${esc(c.summary)}</span></div>
      <span class="badge badge-quiet">${esc(c.duration)}</span>
    </div>`).join('');

  $('#certBody').innerHTML = P.certs.map(c => `
    <tr><td><b style="font-weight:600">${esc(c.name)}</b></td><td class="org">${esc(c.org)}</td>
    <td style="width:90px">${c.status === '취득' ? '<span class="badge">취득</span>' : `<span class="badge badge-quiet">${esc(c.status)}</span>`}</td><td class="date">${c.date}</td></tr>`).join('');
  $('#trainBox').innerHTML = P.training.map(t => `
    <div style="display:flex;gap:14px;align-items:center"><span class="ibox">${icon('book')}</span>
    <div style="flex:1"><b style="font-weight:600">${esc(t.name)}</b><div class="muted" style="font-size:13.5px">${esc(t.desc)}</div></div><span class="badge">${esc(t.period)}</span></div>`).join('');

  $('#basicInfo').innerHTML = `
    <dt>이름</dt><dd>${esc(P.name)} <small>${esc(P.nameEn)}</small></dd>
    <dt>지역</dt><dd>${esc(P.location)}</dd>
    <dt>이메일</dt><dd><a href="mailto:${esc(P.email)}">${esc(P.email)}</a></dd>
    <dt>학력</dt><dd>${P.education.map(e => `<div class="edu-line">${esc(e.school)} ${esc(e.major)} <small>${esc(e.degree)} · ${e.period}</small></div>`).join('')}</dd>`;

  /* 연락하기: 메일 앱 열기 */
  $('#contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#cName').value.trim(), from = $('#cMail').value.trim(), msg = $('#cMsg').value.trim();
    const subject = `[포트폴리오 문의] ${name}님의 메시지`;
    const body = `${msg}\n\n---\n보낸 사람: ${name}\n회신 이메일: ${from}`;
    location.href = `mailto:${P.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    toast('메일 앱을 여는 중이에요. 열리지 않으면 이메일 주소를 복사해 주세요.', 'info', 4000);
  });
  $('#copyMail').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(P.email); toast('이메일 주소를 복사했어요', 'success'); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = P.email; document.body.append(ta); ta.select();
      try { document.execCommand('copy'); toast('이메일 주소를 복사했어요', 'success'); } catch (_) { toast('복사하지 못했어요: ' + P.email, 'error'); }
      ta.remove();
    }
  });
  App.reveal();
})();
