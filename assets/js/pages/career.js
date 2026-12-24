/* 경력: 요약 수치 · 직무 영역 필터 · 타임라인(담당 업무 · 주요 성과) · 교육/프로젝트 */
(function () {
  'use strict';
  const { $, $$, esc, icon, toast } = App;
  const P = window.PROFILE;

  $('#cSummary').innerHTML = [
    [P.totalCareer, '총 경력'],
    [P.careers.length + '곳', '경력 기관'],
    ['과장 · 부점장', '관리 직책 경험'],
    [P.certs.filter(c => c.status === '취득').length + '개', '취득 자격']
  ].map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('');

  /* '인사행정: 설명' 형식이면 앞부분을 굵게 */
  const duty = d => { const i = d.indexOf(':'); return i > 0 && i < 16 ? `<b>${esc(d.slice(0, i))}</b>${esc(d.slice(i))}` : esc(d); };

  $('#timeline').innerHTML = P.careers.map((c, i) => {
    const minor = !c.featured && c.type === '임시직';
    return `
    <article class="tl-item${minor ? ' minor collapsed' : ''}" data-area="${c.area.join(' ')}" data-reveal style="--i:${Math.min(i, 3)}">
      <div class="tl-when"><b>${c.start} – ${c.end}</b><span>${esc(c.duration)}</span></div>
      <div class="card tl-card">
        <div class="tl-head">
          <div>
            <h3 class="tl-org">${esc(c.org)}</h3>
            <p class="tl-role">${esc(c.dept)} · ${esc(c.title)} · ${esc(c.job)}${c.orgSub ? ` <span class="muted">(${esc(c.orgSub)})</span>` : ''}</p>
          </div>
          <span class="badge ${c.type === '정규' ? '' : 'badge-quiet'}">${esc(c.type)}</span>
        </div>
        <p class="tl-sum">${esc(c.summary)}</p>
        <ul class="tl-duties">${c.duties.map(d => `<li>${duty(d)}</li>`).join('')}</ul>
        ${c.highlights.length ? `<div class="tl-hl">${c.highlights.map(h => `<div class="hl"><b>${icon('check')}${esc(h.title)}</b><p>${esc(h.text)}</p></div>`).join('')}</div>` : ''}
        <div class="tl-foot">
          <div class="chips" style="gap:6px">${c.skills.map(s => `<span class="tag">${esc(s)}</span>`).join('')}</div>
          ${minor ? `<button class="btn btn-ghost btn-sm tl-more" type="button" aria-expanded="false">자세히 ${icon('chevD', 'ico-sm')}</button>` : ''}
        </div>
      </div>
    </article>`;
  }).join('');

  $('#timeline').addEventListener('click', e => {
    const b = e.target.closest('.tl-more');
    if (!b) return;
    const item = b.closest('.tl-item');
    const open = item.classList.toggle('collapsed') === false;
    b.setAttribute('aria-expanded', open);
    b.innerHTML = (open ? '접기 ' : '자세히 ') + icon(open ? 'chevD' : 'chevD', 'ico-sm');
    b.querySelector('svg').style.transform = open ? 'rotate(180deg)' : '';
  });

  /* 직무 영역 필터 */
  let area = new URLSearchParams(location.search).get('area') || 'all';
  if (!P.areas.some(a => a.id === area)) area = 'all';
  function paintFilters() {
    $('#filters').innerHTML = P.areas.map(a => {
      const n = a.id === 'all' ? P.careers.length : P.careers.filter(c => c.area.includes(a.id)).length;
      return `<button class="chip" type="button" data-area="${a.id}" aria-pressed="${a.id === area}">${esc(a.name)} <span style="opacity:.7">${n}</span></button>`;
    }).join('');
    let shown = 0;
    $$('.tl-item').forEach(el => {
      const ok = area === 'all' || el.dataset.area.split(' ').includes(area);
      el.hidden = !ok;
      if (ok) { shown++; el.classList.add('in'); }
    });
    $('#tlEmpty').hidden = shown > 0;
  }
  $('#filters').addEventListener('click', e => {
    const b = e.target.closest('[data-area]');
    if (!b) return;
    area = b.dataset.area;
    const u = new URL(location.href);
    area === 'all' ? u.searchParams.delete('area') : u.searchParams.set('area', area);
    history.replaceState(null, '', u);
    paintFilters();
  });
  paintFilters();

  /* 교육 · 프로젝트 */
  $('#pjSub').textContent = P.training.map(t => t.name).join(' · ');
  $('#pjFeature').innerHTML = P.projects.filter(p => p.featured).map(App.projectFeature).join('');
  $('#projects').innerHTML = P.projects.filter(p => !p.featured).map((p, i) => `
    <article class="card proj-card card-hover" data-reveal style="--i:${i % 2}">
      <h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
      <div class="chips">${p.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
    </article>`).join('');

  /* 브라우저 인쇄(Ctrl+P) 때는 접힌 항목까지 모두 펼쳐서 */
  let collapsed = [];
  window.addEventListener('beforeprint', () => { collapsed = $$('.tl-item.collapsed'); collapsed.forEach(el => el.classList.remove('collapsed')); $$('[data-reveal]').forEach(el => el.classList.add('in')); });
  window.addEventListener('afterprint', () => collapsed.forEach(el => el.classList.add('collapsed')));
  $('#pdfBtn').addEventListener('click', () => toast('PDF 이력서를 내려받아요', 'success', 1600));
  App.reveal();
})();
