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
    <section class="start-slide" aria-labelledby="startTitle">
      <div class="start-bg"></div>
      <div class="start-hearts" aria-hidden="true">
        <span class="start-heart start-heart-one">♡</span>
        <span class="start-heart start-heart-two">♥</span>
        <span class="start-heart start-heart-three">ღ</span>
        <span class="start-heart start-heart-four">❥</span>
        <span class="start-heart start-heart-five">❣</span>
        <span class="start-heart start-heart-six">♡</span>
        <span class="start-heart start-heart-seven">♥</span>
        <span class="start-heart start-heart-eight">ღ</span>
      </div>
      <div class="start-card">
        <p class="start-kicker">A little celebration is waiting</p>
        <h1 class="start-title" id="startTitle">Birthday Surprise</h1>

        <div id="countdownWrap" aria-live="polite" aria-atomic="true">
          <div id="daysBox" class="countdown-days">--</div>
          <div class="countdown-label">
            يوماً متبقياً
          </div>
          <div id="clockBox" class="countdown-clock" dir="ltr" aria-label="الوقت المتبقي">
            <span id="ckH">00</span>
            <span class="countdown-separator" aria-hidden="true">:</span>
            <span id="ckM">00</span>
            <span class="countdown-separator" aria-hidden="true">:</span>
            <span id="ckS">00</span>
          </div>
          <div class="countdown-note">
            الوقت المتبقي في اليوم الحالي
          </div>
        </div>

        <button class="start-btn" id="startBtn" type="button" hidden>
          Start
        </button>
      </div>
    </section>
  `;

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
    const countdown = document.getElementById('countdownWrap');
    if (countdown) countdown.hidden = true;
    startButton = document.getElementById('startBtn');
    if (startButton) {
      startButton.hidden = false;
      startButton.addEventListener('click', handleReady);
      startButton.focus({ preventScroll: true });
    }
  }

  function updateCountdown() {
    const cd = getCountdown();

    if (!cd) {
      showStartButton();
      return;
    }

    const daysEl = document.getElementById('daysBox');
    if (daysEl) daysEl.textContent = String(cd.days).padStart(2, '0');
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
