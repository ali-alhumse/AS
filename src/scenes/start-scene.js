export function renderStartScene({ app, onReady }) {
  const SYRIA_TIME_ZONE = 'Asia/Damascus';
  const SYRIA_UTC_OFFSET_HOURS = 3;
  // 00:00 on 30 Dec 2026 in Damascus is 21:00 UTC on 29 Dec 2026.
  const TARGET = new Date('2026-12-29T21:00:00.000Z');
  const syriaDateFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: SYRIA_TIME_ZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });
  let timer = null;
  let startButton = null;
  let isActive = true;

  function pad(n) { return String(n).padStart(2, '0'); }

  function getCountdown() {
    const now = new Date();
    const diff = TARGET - now;
    if (diff <= 0) return null;

    const syriaParts = Object.fromEntries(
      syriaDateFormatter.formatToParts(now)
        .filter(({ type }) => type !== 'literal')
        .map(({ type, value }) => [type, Number(value)])
    );

    // Days remaining, calculated from the calendar date in Damascus.
    const nowMidnight = Date.UTC(syriaParts.year, syriaParts.month - 1, syriaParts.day);
    const targetMidnight = Date.UTC(2026, 11, 30);
    const daysLeft = Math.ceil((targetMidnight - nowMidnight) / 86400000);

    // Time left until the next Damascus midnight (or the target on the last day).
    const isLastDay = syriaParts.year === 2026
      && syriaParts.month === 12
      && syriaParts.day === 30;
    const endOfPeriod = isLastDay
      ? TARGET
      : new Date(Date.UTC(
        syriaParts.year,
        syriaParts.month - 1,
        syriaParts.day + 1,
        -SYRIA_UTC_OFFSET_HOURS
      ));

    const s = Math.floor((endOfPeriod - now) / 1000);
    return {
      days: daysLeft,
      h: pad(Math.floor(s / 3600)),
      m: pad(Math.floor((s % 3600) / 60)),
      s: pad(s % 60)
    };
  }

  app.innerHTML = `
    <div class="start-slide">
      <div class="start-bg"></div>
      <div class="start-card">
        <h1 class="start-title">Birthday Surprise</h1>

        <div id="countdownWrap">
          <div id="daysBox" style="
            font-weight: 900;
            line-height: 1;
            background: linear-gradient(160deg, #f0d080, #c8a84b);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            text-align: center;
          ">17</div>
          <div class="countdown-label" style="text-align:center; color:rgba(255,255,255,0.6); letter-spacing:3px; margin-bottom:20px;">
            يوماً متبقياً
          </div>
          <div id="clockBox" style="
            display: flex;
            gap: 6px;
            justify-content: center;
            align-items: center;
            font-weight: 900;
            color: white;
          ">
            <span id="ckH">00</span>
            <span style="opacity:0.4; animation: blink 1s infinite;">:</span>
            <span id="ckM">00</span>
            <span style="opacity:0.4; animation: blink 1s infinite;">:</span>
            <span id="ckS">00</span>
          </div>
          <div class="countdown-note" style="text-align:center; color:rgba(255,255,255,0.3); letter-spacing:2px; margin-top:8px;">
            الوقت المتبقي في اليوم الحالي
          </div>
        </div>

        <button class="start-btn" id="startBtn" style="display:none;">
          Start
        </button>
      </div>
    </div>
  ;`

  // inject blink keyframe once
  if (!document.getElementById('cdStyle')) {
    const st = document.createElement('style');
    st.id = 'cdStyle';
    st.textContent = '@keyframes blink { 0%, 100%{opacity:0.4} 50%{opacity:0.1} }';
    document.head.appendChild(st);
  }

  function stopTimer() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  }

  function handleReady() {
    if (!isActive) return;
    cleanup();
    onReady();
  }

  function showStartButton() {
    // Time is up — show start button, hide countdown
    stopTimer();
    document.getElementById('countdownWrap').style.display = 'none';
    startButton = document.getElementById('startBtn');
    if (startButton) {
      startButton.style.display = 'block';
      startButton.addEventListener('click', handleReady);
    }
  }

  function updateCountdown() {
    const cd = getCountdown();

    if (!cd) {
      showStartButton();
      return;
    }

    const daysEl = document.getElementById('daysBox');
    if (daysEl) daysEl.textContent = cd.days;
    const h = document.getElementById('ckH');
    const m = document.getElementById('ckM');
    const s = document.getElementById('ckS');
    if (h) h.textContent = cd.h;
    if (m) m.textContent = cd.m;
    if (s) s.textContent = cd.s;
  }

  timer = setInterval(updateCountdown, 1000);

  // run once immediately to populate values
  updateCountdown();

  function cleanup() {
    if (!isActive) return;
    isActive = false;
    stopTimer();
    if (startButton) {
      startButton.removeEventListener('click', handleReady);
      startButton = null;
    }
  }

  return cleanup;
}
