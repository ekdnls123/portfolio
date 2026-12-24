/* =====================================================================
   기본 일정 · 할 일: 누가 어느 기기에서 열어도 보이는 내용
   - 항목마다 기기에 한 번만 넣습니다. 넣은 뒤에는 화면에서 고치거나 지워도 되돌아오지 않습니다.
   - 새 항목을 더할 때는 겹치지 않는 id 를 쓰세요 ('sc-' 로 시작).
   - events: { id, title, start, end, time, timeEnd, cal, memo, repeat?, until?, skip? }
   - tasks : { 'YYYY-MM-DD': [{ id, text, done }] }
   ===================================================================== */
(function () {
  /* 청년도약부트캠프: 실제로 수업한 날만 (휴강·공휴일 제외). 목 18:30–21:30, 금·토 10:00–17:00 */
  const CLASS_DAYS = {
    '2026-09': [10, 11, 17, 18, 19],
    '2026-10': [2, 8, 15, 16, 17, 23, 24, 29, 30, 31],
    '2026-11': [5, 6, 7, 12, 13, 14, 27, 28],
    '2026-12': [3, 4, 5, 10, 11, 12, 17, 18, 19]
  };
  /* 비교과 과정: [날짜, 시작, 종료] */
  const EXTRA_DAYS = [
    ['2026-10-01', '18:30', '21:30'], ['2026-11-09', '10:00', '17:00'],
    ['2026-11-20', '10:00', '17:00'], ['2026-11-21', '10:00', '17:00'], ['2026-11-22', '10:00', '17:00']
  ];
  const lesson = (day, time, timeEnd, title) => ({ id: 'sc-boot-' + day, title, start: day, end: day, time, timeEnd, cal: 'study', memo: '국립순천대학교' });
  const lessons = Object.entries(CLASS_DAYS).flatMap(([ym, days]) => days.map(d => {
    const day = ym + '-' + String(d).padStart(2, '0'), thu = new Date(day + 'T00:00:00').getDay() === 4;
    return lesson(day, thu ? '18:30' : '10:00', thu ? '21:30' : '17:00', '청년도약부트캠프 수업');
  })).concat(EXTRA_DAYS.map(([day, a, b]) => lesson(day, a, b, '청년도약부트캠프 비교과')));

window.SCHEDULE = {
  events: [
    ...lessons,
    { id: 'sc-safety-written', title: '산업안전기사 필기시험', start: '2026-08-15', end: '2026-08-15', time: '', timeEnd: '', cal: 'study', memo: '필기 합격' },
    { id: 'sc-azure-ai', title: 'Azure AI Fundamentals 시험 · 취득', start: '2026-11-22', end: '2026-11-22', time: '', timeEnd: '', cal: 'study', memo: 'Microsoft 자격증' },
    { id: 'sc-boot-complete', title: '청년도약부트캠프 수료', start: '2026-12-19', end: '2026-12-19', time: '', timeEnd: '', cal: 'study', memo: '네이버클라우드 아카데미 AI Advanced 과정 이수' },
    { id: 'sc-khistory-79', title: '한국사능력검정시험 (제79회)', start: '2026-08-09', end: '2026-08-09', time: '10:00', timeEnd: '11:50', cal: 'study', memo: '심화 응시 · 1급 취득' },
    { id: 'sc-khistory-79-result', title: '한국사능력검정시험 합격 발표 · 1급', start: '2026-08-21', end: '2026-08-21', time: '10:00', timeEnd: '', cal: 'study', memo: '' },
    { id: 'sc-naver-tour', title: '네이버 사옥 투어', start: '2026-12-23', end: '2026-12-23', time: '08:00', timeEnd: '20:00', cal: 'study', memo: '' }
  ],
  tasks: {
    '2026-08-09': [{ id: 'sc-t-khistory-79', text: '한국사능력검정시험 응시', done: true }],
    '2026-08-15': [{ id: 'sc-t-safety-written', text: '산업안전기사 필기시험 응시', done: true }],
    '2026-11-22': [{ id: 'sc-t-azure-ai', text: 'Azure AI Fundamentals 시험 응시', done: true }],
    '2026-12-23': [{ id: 'sc-t-naver-tour', text: '네이버 사옥 투어 다녀오기', done: true }]
  }
};
})();
