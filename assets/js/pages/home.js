/* 홈(대시보드): 인사말 히어로 · 달력(날짜 고르면 그날 일정) · 일정 타임라인 · 요약 카드 · 메모 · 할 일 · 날씨 · 주요 경력 · 다가오는 일정 */
(function () {
  'use strict';
  const { $, esc, icon, ymd, parseYmd, fmtDay, fmtSpan, relTime, DOW, Notes, Tasks, Events, Weather, Settings, toast } = App;
  const P = window.PROFILE;
  let now = new Date(), todayK = ymd(now);
  let selK = todayK;

  /* 인사말 · 소개 · 태그 */
  function greet() {
    const h = new Date().getHours();
    $('#greeting').textContent = (h < 5 ? '편안한 밤 보내세요' : h < 11 ? '좋은 아침이에요' : h < 17 ? '좋은 오후예요' : h < 22 ? '좋은 저녁이에요' : '편안한 밤 보내세요') + ' · ' + App.fmtFull(new Date());
  }
  greet();
  $('#heroDesc').textContent = '병원 인증평가 준비 경험과 인사·총무·회계 실무로 조직 운영을 꼼꼼하게 뒷받침합니다.';
  const TAGS = [['인증평가', 'audit'], ['인사행정', 'hr'], ['총무', 'admin'], ['회계', 'finance']];
  $('#heroTags').innerHTML = TAGS.map(([t, a]) => `<a class="tag-pill" href="career.html?area=${a}" title="${t} 관련 경력 보기">#${t}</a>`).join('');

  /* 요약 카드 (이력서 기준) */
  const certs = P.certs.filter(c => c.status === '취득');
  $('#sCareer').textContent = P.totalCareer;
  $('#sCareerSub').textContent = `${P.careers.length}곳의 조직에서 쌓은 실무 경험`;
  $('#sCert').textContent = certs.length + '개';
  $('#sCertSub').textContent = `최근 취득 · ${certs[0].name}`;

  /* 병원 인증평가 강조 */
  const A = P.accreditation;
  $('#accr').innerHTML = `
    <div class="ac-head"><p class="ac-kind">${esc(A.kind)}</p><h2 id="acTitle">${esc(A.title)}</h2><p>${esc(A.desc)}</p>
      <a class="btn btn-primary" href="career.html?area=audit">경력에서 자세히 보기</a></div>
    <ul class="ac-list">${A.points.map(p => `<li><span class="ibox">${icon(p.icon)}</span><div><b>${esc(p.title)}</b><p>${esc(p.text)}</p></div></li>`).join('')}</ul>`;

  /* 대표 프로젝트 */
  $('#project').innerHTML = P.projects.filter(p => p.featured).map(App.projectFeature).join('');

  /* 달력 */
  let cur = new Date(now.getFullYear(), now.getMonth(), 1);
  function renderMonth() {
    const y = cur.getFullYear(), m = cur.getMonth();
    $('#mTitle').textContent = `${y}년 ${m + 1}월`;
    const start = new Date(y, m, 1 - cur.getDay());
    const rows = Math.ceil((cur.getDay() + new Date(y, m + 1, 0).getDate()) / 7);
    const evs = Events.all();
    let html = DOW.map((d, i) => `<span class="dw${i === 0 ? ' sun' : i === 6 ? ' sat' : ''}">${d}</span>`).join('');
    for (let i = 0; i < rows * 7; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const k = ymd(d), hol = window.holidayOf(d);
      const has = evs.some(e => Events.occurs(e, k));
      const cls = [d.getMonth() !== m ? 'other' : '', d.getDay() === 0 ? 'sun' : d.getDay() === 6 ? 'sat' : '', hol ? 'hol' : '', k === todayK ? 'today' : '', k === selK && k !== todayK ? 'sel' : ''].filter(Boolean).join(' ');
      html += `<button type="button" class="${cls}" data-k="${k}" title="${fmtDay(d)}${hol ? ' · ' + hol : ''}" aria-label="${fmtDay(d)}${hol ? ' ' + hol : ''}${has ? ', 일정 있음' : ''}" aria-pressed="${k === selK}">${d.getDate()}${has ? '<i></i>' : ''}</button>`;
    }
    $('#mcal').innerHTML = html;
  }
  $('#mPrev').addEventListener('click', () => { cur = new Date(cur.getFullYear(), cur.getMonth() - 1, 1); renderMonth(); });
  $('#mNext').addEventListener('click', () => { cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1); renderMonth(); });
  $('#mcal').addEventListener('click', e => {
    const b = e.target.closest('button[data-k]');
    if (!b) return;
    if (selK === b.dataset.k) { location.href = 'calendar.html?date=' + selK; return; }   // 같은 날짜를 다시 누르면 캘린더로
    selK = b.dataset.k;
    renderMonth(); renderDay();
  });
  $('#mcal').addEventListener('dblclick', e => { const b = e.target.closest('button[data-k]'); if (b) location.href = 'calendar.html?date=' + b.dataset.k; });

  /* 지난 일정: 최신순 (일정이 없는 카드를 비워 두지 않고 채울 때 사용) */
  const pastEvents = all => all.filter(e => !e.repeat && (e.end || e.start) < todayK).sort((a, b) => b.start.localeCompare(a.start) || (b.time || '').localeCompare(a.time || ''));
  const isLesson = e => /^sc-boot-\d/.test(String(e.id));   // 매주 있던 부트캠프 수업
  const recentEvents = all => pastEvents(all).slice(0, 3);

  /* 고른 날짜의 일정 (기본: 오늘) */
  function renderDay() {
    const d = parseYmd(selK), isToday = selK === todayK;
    $('#todayTitle').textContent = isToday ? '오늘의 일정' : `${d.getMonth() + 1}월 ${d.getDate()}일 (${DOW[d.getDay()]}) 일정`;
    $('#todayMore').href = 'calendar.html?date=' + selK;
    const all = Events.all(), evs = Events.on(selK, all);
    const recent = isToday && !evs.length ? recentEvents(all) : [];
    if (recent.length) $('#todayTitle').textContent = '최근 일정';
    $('#todayEvents').innerHTML = recent.length
      ? recent.map(e => `<li style="--c:${Events.cat(e.cal).c}"><a href="calendar.html?date=${e.start}"><small>${fmtDay(parseYmd(e.start))}${e.time ? ' · ' + fmtSpan(e) : ''}</small><b>${esc(e.title)}</b></a></li>`).join('')
      : evs.length
      ? evs.slice(0, 4).map(e => `<li style="--c:${Events.cat(e.cal).c}"><a href="calendar.html?date=${selK}"><small>${fmtSpan(e)}${e.repeat ? ' · ' + Events.repeatName(e.repeat) : ''}</small><b>${esc(e.title)}</b></a></li>`).join('') +
        (evs.length > 4 ? `<li style="--c:var(--text-3)"><a href="calendar.html?date=${selK}"><small>그 밖에</small><b>${evs.length - 4}개 더 보기</b></a></li>` : '')
      : `<li class="tl-empty" style="padding-left:0">${isToday ? '오늘' : '이 날'} 일정이 없어요<br><a class="btn btn-secondary btn-sm" href="calendar.html?new=1&date=${selK}">${icon('plus', 'ico-sm')}일정 추가</a></li>`;
    const box = $('#nextUp');
    const next = isToday ? Events.upcoming(ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)), 7, all)[0] : null;
    box.hidden = !next;
    if (next) box.innerHTML = `${icon('arrowRight', 'ico-sm')}<span>다음 · <b>${esc(next.e.title)}</b> ${fmtDay(parseYmd(next.k))}</span>`;
  }

  /* 다가오는 일정 (7일) */
  function renderUpcoming() {
    const list = Events.upcoming(todayK, 8).slice(0, 4);
    const all = Events.all(), shown = Events.on(todayK, all).length ? [] : recentEvents(all).map(e => e.id);
    const past = list.length ? [] : pastEvents(all).filter(e => !isLesson(e) && !shown.includes(e.id)).slice(0, 4);
    $('#upTitleText').textContent = past.length ? '지난 주요 일정' : '다가오는 일정';
    if (past.length) {
      $('#upList').innerHTML = past.map(e => { const d = parseYmd(e.start); return `<a class="up-row" href="calendar.html?date=${e.start}" style="--c:${Events.cat(e.cal).c}"><span class="up-date"><b>${d.getDate()}</b><small>${d.getMonth() + 1}월</small></span><span class="t"><b>${esc(e.title)}</b><small>${esc(e.memo || fmtSpan(e))}</small></span><i class="bar"></i></a>`; }).join('');
      return;
    }
    $('#upList').innerHTML = list.length
      ? list.map(({ e, k }) => { const d = parseYmd(k); return `<a class="up-row" href="calendar.html?date=${k}" style="--c:${Events.cat(e.cal).c}"><span class="up-date"><b>${d.getDate()}</b><small>${k === todayK ? '오늘' : DOW[d.getDay()]}</small></span><span class="t"><b>${esc(e.title)}</b><small>${fmtSpan(e)} · ${esc(Events.cat(e.cal).name)}${e.repeat ? ' · ' + Events.repeatName(e.repeat) : ''}</small></span><i class="bar"></i></a>`; }).join('')
      : `<p class="mini-empty">앞으로 일주일 동안 일정이 없어요.</p>`;
  }

  /* 할 일 */
  function renderTasks() {
    const list = Tasks.read(todayK);
    const ordered = list.filter(t => !t.done).concat(list.filter(t => t.done)).slice(0, 4);
    $('#taskList').innerHTML = ordered.length
      ? ordered.map(t => `<li class="task-row${t.done ? ' done' : ''}" data-id="${esc(t.id)}"><label class="check"><input type="checkbox" ${t.done ? 'checked' : ''} aria-label="완료: ${esc(t.text)}"><span></span></label><span class="txt">${t.img ? '📷 ' : ''}${esc(t.text)}</span></li>`).join('') +
        (list.length > 4 ? `<li class="task-row"><a class="card-link" href="tasks.html">+ ${list.length - 4}개 더 보기</a></li>` : '')
      : `<li class="mini-empty">오늘 할 일이 없어요. 아래에 바로 적어 보세요.</li>`;
    App.updateCounts();
  }
  $('#taskList').addEventListener('change', e => {
    if (e.target.type !== 'checkbox') return;
    const id = e.target.closest('[data-id]').dataset.id, list = Tasks.read(todayK), t = list.find(x => String(x.id) === id);
    if (!t) return;
    t.done = e.target.checked;
    if (Tasks.write(todayK, list)) { renderTasks(); if (t.done) toast('완료했어요', 'success', 1400); }
  });
  $('#taskForm').addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('#taskInput'), text = inp.value.trim();
    if (!text) { inp.focus(); return; }
    const list = Tasks.read(todayK);
    list.push({ id: App.uid(), text: text.slice(0, 200), done: false });
    if (Tasks.write(todayK, list)) { inp.value = ''; renderTasks(); toast('할 일을 추가했어요', 'success', 1400); }
  });

  /* 최근 메모 */
  function renderNotes() {
    const notes = Notes.sort(Notes.all());
    const [top, ...rest] = notes;
    $('#noteList').innerHTML = top
      ? `<a class="note-top" href="memo.html?id=${encodeURIComponent(top.id)}"><b>${top.pinned ? icon('pin') : ''}${esc(Notes.titleOf(top))}</b><p>${esc(Notes.preview(top)) || '내용 없음'}</p><small>${esc(Notes.cat(top.cat).name)} · ${relTime(top.updated)}</small></a>` +
        (rest.length ? `<div class="note-more">${rest.slice(0, 2).map(n => `<a href="memo.html?id=${encodeURIComponent(n.id)}">· ${esc(Notes.titleOf(n))}</a>`).join('')}</div>` : '')
      : `<div class="mini-empty">아직 메모가 없어요.<br><button class="btn btn-secondary btn-sm" type="button" data-new-note>${icon('plus', 'ico-sm')}새 메모</button></div>`;
  }

  /* 주요 경력 */
  $('#careerMini').innerHTML = P.careers.filter(c => c.featured).map(c =>
    `<div class="cm-item"><b>${esc(c.org)}</b><span>${esc(c.dept)} · ${esc(c.title)}</span><small>${c.start} – ${c.end} · ${c.duration}</small></div>`).join('');

  /* 날씨 */
  const wSel = $('#wRegion');
  function fillRegions() {
    const id = Settings.get().weatherRegion;
    wSel.innerHTML = (id === 'here' ? '<option value="here">현재 위치</option>' : '') + Weather.REGIONS.map(r => `<option value="${r.id}">${r.name}</option>`).join('');
    wSel.value = Weather.region().id;
  }
  function renderWeather(w) {
    const body = $('#wBody');
    if (!w) { body.innerHTML = '<div class="w-skel" aria-label="날씨를 불러오는 중"></div>'; return; }
    const c = w.cur, d = w.daily;
    const days = d.time.slice(1, 5).map((t, i) => {
      const dd = parseYmd(t), j = i + 1;
      return `<div class="w-day"><span>${j === 1 ? '내일' : DOW[dd.getDay()] + '요일'}</span>${Weather.iconOf(d.weather_code[j])}<b>${Math.round(d.temperature_2m_max[j])}°</b> <em>${Math.round(d.temperature_2m_min[j])}°</em>${d.precipitation_probability_max && d.precipitation_probability_max[j] != null ? `<span class="pp">☂ ${d.precipitation_probability_max[j]}%</span>` : ''}</div>`;
    }).join('');
    body.innerHTML = `
      <div class="w-now">
        <span class="w-ic">${Weather.iconOf(c.weather_code, c.is_day)}</span>
        <div><div class="w-temp">${Math.round(c.temperature_2m)}<sup>°C</sup></div><div class="w-desc">${esc(Weather.desc(c.weather_code))}<small>최고 ${Math.round(d.temperature_2m_max[0])}° · 최저 ${Math.round(d.temperature_2m_min[0])}°</small></div></div>
      </div>
      <div class="w-meta">
        <div>${icon('thermo')}체감 <b>${Math.round(c.apparent_temperature)}°</b></div>
        <div>${icon('droplet')}습도 <b>${c.relative_humidity_2m}%</b></div>
        <div>${icon('wind')}바람 <b>${(c.wind_speed_10m / 3.6).toFixed(1)}m/s</b></div>
      </div>
      <div class="w-days">${days}</div>
      <div class="w-foot"><span>${esc(w.name)} · ${w.stale ? '연결이 안 돼 저장된 정보예요 · ' : ''}${relTime(w.at)} 업데이트</span><a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></div>`;
  }
  function showWeatherError() {
    $('#wBody').innerHTML = `<div class="w-err">날씨 정보를 불러오지 못했어요.<br>인터넷 연결을 확인해 주세요.<br><button class="btn btn-secondary btn-sm" type="button" id="wRetry">${icon('refresh', 'ico-sm')}다시 시도</button></div>`;
    $('#wRetry').addEventListener('click', () => loadWeather(true));
  }
  function loadWeather(force) {
    const c = Weather.cached();
    renderWeather(c);
    return Weather.load(force).then(renderWeather).catch(() => { if (!c) showWeatherError(); else toast('날씨를 새로 받지 못해 저장된 정보를 보여 드려요', 'error', 2500); });
  }
  fillRegions();
  loadWeather(false);
  wSel.addEventListener('change', () => { $('#wBody').innerHTML = '<div class="w-skel"></div>'; Weather.setRegion(wSel.value).then(w => { renderWeather(w); fillRegions(); }).catch(showWeatherError); });
  $('#wRefresh').addEventListener('click', () => { loadWeather(true).then(() => toast('날씨를 새로 받았어요', 'success', 1200)); });
  $('#wLocate').addEventListener('click', () => {
    $('#wBody').innerHTML = '<div class="w-skel"></div>';
    Weather.locate().then(w => { fillRegions(); renderWeather(w); toast('현재 위치의 날씨로 바꿨어요', 'success', 1600); })
      .catch(err => { toast(err.message, 'error', 3500); loadWeather(false); });
  });
  if (location.hash === '#weather') setTimeout(() => $('#weather').scrollIntoView({ block: 'center' }), 200);

  /* 새 메모 버튼 */
  document.addEventListener('click', e => { if (e.target.closest('[data-new-note]')) App.newNote(); });

  function renderAll() { renderDay(); renderUpcoming(); renderTasks(); renderNotes(); renderMonth(); }
  renderAll();
  // 자정이 지나면 오늘 날짜 갱신
  document.addEventListener('minute', () => {
    const k = ymd(new Date());
    greet();
    if (k !== todayK) { if (selK === todayK) selK = k; now = new Date(); todayK = k; cur = new Date(now.getFullYear(), now.getMonth(), 1); renderAll(); }
    else renderDay();
  });
  window.addEventListener('storage', e => { if (e.key && (e.key.startsWith('memo:') || e.key === 'notes:v1' || e.key === 'ncal-events')) renderAll(); });
  window.addEventListener('pageshow', e => { if (e.persisted) renderAll(); });
})();
