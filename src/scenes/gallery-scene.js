export async function renderGalleryScene({ app, nextSlide, endProject, isCurrent = () => true }) {
  app.innerHTML = `
    <div class="memory-orbit-scene" aria-labelledby="memoryOrbitTitle">
      <div class="memory-orbit-header">
        <p class="memory-orbit-eyebrow">ابدئي من أول محطة واضغطي على أي ذكرى لتكتشفي رسالتها</p>
        <h1 id="memoryOrbitTitle">معرض الصور</h1>
        <p class="memory-orbit-instruction" aria-live="polite"></p>
      </div>
      <div class="memory-orbit-loading" role="status" aria-live="polite">
        <span class="memory-orbit-spinner" aria-hidden="true"></span>
        <span>نحمّل ذكرياتنا...</span>
      </div>
    </div>
  `;

  try {
    const response = await fetch('src/data/memories.json');
    if (!response.ok) throw new Error('Failed to fetch memories.json');
    const memories = await response.json();
    if (!isCurrent()) return () => {};
    return mountMemoryOrbit(memories);
  } catch (error) {
    console.error('Error in gallery:', error);
    const scene = app.querySelector('.memory-orbit-scene');
    if (scene) {
      scene.innerHTML = `
        <div class="memory-orbit-error" role="alert">
          <h1>تعذر تحميل الذكريات</h1>
          <p>حاولي العودة وإعادة فتح المعرض مرة أخرى.</p>
          <button class="orbit-action orbit-action-primary" type="button">إنهاء العرض</button>
        </div>
      `;
      scene.querySelector('button')?.addEventListener('click', endProject, { once: true });
    }
    return () => {};
  }

  function mountMemoryOrbit(rawMemories) {
    const memories = rawMemories
      .filter((item) => item && typeof item.image === 'string' && item.image.trim())
      .map((item) => ({
        ...item,
        caption: typeof item.caption === 'string' ? item.caption : '',
        message: typeof item.message === 'string' ? item.message : (item.caption || ''),
        imageDescription: typeof item.imageDescription === 'string' ? item.imageDescription : '',
      }));
    const scene = app.querySelector('.memory-orbit-scene');

    if (!memories.length) {
      scene.innerHTML = `
        <div class="memory-orbit-error" role="alert">
          <h1>لا توجد ذكريات لعرضها</h1>
          <button class="orbit-action orbit-action-primary" type="button">إنهاء العرض</button>
        </div>
      `;
      scene.querySelector('button')?.addEventListener('click', endProject, { once: true });
      return () => {};
    }

    scene.innerHTML = `
      <style>
        .memory-orbit-scene {
          --orbit-pink: #ff72b6;
          --orbit-pink-bright: #ffafd7;
          --orbit-purple: #9c74e8;
          --orbit-ink: #180d2c;
          --orbit-panel: rgba(36, 17, 59, .72);
          position: relative;
          isolation: isolate;
          display: grid;
          grid-template-rows: auto minmax(0, 1fr) auto;
          width: 100%;
          box-sizing: border-box;
          height: 100dvh;
          min-height: 100dvh;
          overflow: hidden;
          padding: clamp(1.15rem, 3vw, 2.5rem) clamp(1rem, 5vw, 4rem) calc(1rem + env(safe-area-inset-bottom, 0px));
          color: #fff8fd;
          background:
            radial-gradient(circle at 50% 43%, rgba(188, 99, 209, .18), transparent 28rem),
            radial-gradient(circle at 14% 78%, rgba(255, 91, 169, .12), transparent 20rem),
            linear-gradient(145deg, #11091f 0%, #1b0d30 52%, #0b0717 100%);
          animation: memoryOrbitSceneIn .7s ease both;
        }

        .memory-orbit-scene::before,
        .memory-orbit-scene::after {
          position: absolute;
          z-index: -1;
          width: clamp(12rem, 28vw, 26rem);
          height: clamp(12rem, 28vw, 26rem);
          border: 1px solid rgba(255, 174, 218, .1);
          border-radius: 50%;
          content: '';
          pointer-events: none;
        }

        .memory-orbit-scene::before { top: 12%; left: -8rem; box-shadow: 0 0 4rem rgba(255, 90, 178, .1); }
        .memory-orbit-scene::after { right: -8rem; bottom: 4%; box-shadow: 0 0 4rem rgba(156, 116, 232, .12); }

        .memory-orbit-header { position: relative; z-index: 4; text-align: center; }
        .memory-orbit-eyebrow {
          margin: 0 0 .35rem;
          color: var(--orbit-pink-bright);
          font-size: clamp(.72rem, 1.4vw, .9rem);
          letter-spacing: .16em;
        }
        .memory-orbit-header h1 {
          margin: 0;
          color: #fff;
          font-size: clamp(1.35rem, 3.5vw, 2.6rem);
          font-weight: 700;
          text-shadow: 0 0 1.8rem rgba(255, 124, 191, .3);
        }
        .memory-orbit-instruction { margin: .45rem 0 0; color: rgba(255, 242, 252, .68); font-size: clamp(.78rem, 1.7vw, 1rem); }

        .memory-orbit-scene:not(.is-orbit-mode) { grid-template-rows: auto auto auto; overflow-x: hidden; overflow-y: auto; }
        .memory-gallery-view { position: relative; display: block; }
        .memory-gallery-view[hidden], .memory-orbit-view[hidden] { display: none; }
        .memory-gallery-stage { position: relative; width: min(100%, 70rem); min-height: var(--gallery-stage-height, min(68dvh, 44rem)); margin: 0 auto; overflow: visible; }
        .memory-gallery-stage::before { position: absolute; z-index: 0; top: 3%; right: 7%; bottom: 3%; left: 7%; border-right: 1px dashed rgba(255, 174, 218, .35); border-left: 1px dashed rgba(255, 174, 218, .35); content: ''; box-shadow: 0 0 1.8rem rgba(255, 101, 180, .22); pointer-events: none; }
        .memory-gallery-stage::after { position: absolute; z-index: 0; top: 3%; right: 6.7%; bottom: 3%; left: 6.7%; border-radius: 999px; content: ''; background: linear-gradient(90deg, rgba(255, 121, 190, .18), transparent 2%, transparent 98%, rgba(255, 121, 190, .18)); filter: blur(.65rem); pointer-events: none; }
        .memory-gallery-journey { position: absolute; inset: 3% 2%; }
        .memory-gallery-card { position: absolute; top: var(--journey-y); left: var(--journey-x); width: clamp(4rem, calc(6.3rem * var(--gallery-card-scale, 1)), 6.3rem); aspect-ratio: .76; padding: 0; border: 0; border-radius: 1rem; color: inherit; background: transparent; cursor: pointer; pointer-events: auto; touch-action: manipulation; transform: translate(-50%, -50%) rotate(var(--journey-tilt)) scale(var(--journey-scale)); transition: top .45s cubic-bezier(.2, .75, .25, 1), left .45s cubic-bezier(.2, .75, .25, 1), width .45s cubic-bezier(.2, .75, .25, 1), transform .45s cubic-bezier(.2, .75, .25, 1), filter .4s ease, opacity .4s ease; }
        .memory-gallery-step { position: absolute; z-index: 3; top: 50%; display: grid; place-items: center; width: 2.4rem; height: 2.2rem; filter: drop-shadow(0 0 .55rem rgba(255, 111, 191, .45)); transform: translateY(-50%); pointer-events: none; }
        .memory-gallery-step::before,
        .memory-gallery-step::after { position: absolute; top: .35rem; width: 1.25rem; height: 1.7rem; border-radius: 1rem 1rem 0 0; content: ''; background: linear-gradient(135deg, #ff72b6, #9567dc); }
        .memory-gallery-step::before { left: .55rem; transform: rotate(45deg); transform-origin: 0 100%; }
        .memory-gallery-step::after { left: .6rem; transform: rotate(-45deg); transform-origin: 100% 100%; }
        .memory-gallery-step-number { position: absolute; z-index: 1; top: .72rem; left: 0; width: 100%; color: #fff7fc; font-size: .72rem; font-weight: 700; text-align: center; text-shadow: 0 1px 2px rgba(24, 13, 44, .35); }
        .memory-gallery-card.is-left-column .memory-gallery-step { right: calc(100% + 7rem); }
        .memory-gallery-card.is-right-column .memory-gallery-step { left: calc(100% + 7rem); }
        .memory-gallery-card.is-mobile-column .memory-gallery-step { left: calc(100% + 4rem); }
        .memory-gallery-card:hover, .memory-gallery-card:focus-visible { transform: translate(-50%, -50%) rotate(var(--journey-tilt)) scale(calc(var(--journey-scale) + .08)); }
        .memory-gallery-card.is-active { top: 50%; left: 50%; z-index: 1000 !important; width: min(38vw, 28rem); transform: translate(-50%, -50%) rotate(0deg) scale(1); filter: drop-shadow(0 1rem 1.8rem rgba(255, 77, 167, .3)); }
        .memory-gallery-card.is-active::before { display: none; }
        .memory-gallery-view.is-focused .memory-gallery-card:not(.is-active) { opacity: .22; filter: blur(6px) brightness(.48); pointer-events: auto; }
        .memory-gallery-card.is-active .memory-card-back { padding: clamp(1rem, 2.6vw, 1.8rem); }
        .memory-gallery-card.is-active .memory-card-message { max-height: none; overflow: visible; font-size: clamp(.92rem, 2.2vw, 1.18rem); line-height: 1.65; white-space: normal; }
        .memory-gallery-note { position: relative; z-index: 2; max-width: 24rem; margin: -1.5rem auto 0; color: rgba(255, 242, 252, .55); font-size: .8rem; text-align: center; }
        .memory-orbit-scene:not(.is-orbit-mode) .memory-orbit-stage, .memory-orbit-scene:not(.is-orbit-mode) .memory-orbit-controls, .memory-orbit-scene:not(.is-orbit-mode) .memory-orbit-hint { display: none; }
        .memory-orbit-scene.is-orbit-mode .memory-gallery-view, .memory-orbit-scene.is-orbit-mode .memory-gallery-controls { display: none; }
        .memory-orbit-view { position: relative; }
        .memory-orbit-stage {
          position: relative;
          width: min(100%, 70rem);
          min-height: min(68dvh, 42rem);
          margin: 0 auto;
          perspective: 1200px;
          perspective-origin: 50% 47%;
          touch-action: none;
          user-select: none;
          cursor: grab;
        }
        .memory-orbit-stage.is-dragging { cursor: grabbing; }
        .memory-orbit-stage.is-detail { cursor: default; }
        .memory-orbit-stage.is-detail ~ .memory-orbit-controls .orbit-close { display: inline-flex; align-items: center; justify-content: center; }
        .memory-orbit-stage::before {
          position: absolute;
          top: 50%;
          left: 50%;
          width: min(70vw, 42rem);
          aspect-ratio: 1;
          border: 1px solid rgba(255, 165, 214, .15);
          border-radius: 50%;
          box-shadow: 0 0 3rem rgba(255, 101, 180, .09), inset 0 0 3rem rgba(145, 91, 216, .08);
          content: '';
          transform: translate(-50%, -50%) rotateX(68deg);
          pointer-events: none;
        }
        .memory-orbit-ring {
          position: absolute;
          inset: 0;
          transform-style: preserve-3d;
          -webkit-transform-style: preserve-3d;
        }
        .memory-orbit-card {
          position: absolute;
          top: 50%;
          left: 50%;
          width: clamp(7rem, 16vw, 11.5rem);
          aspect-ratio: .76;
          padding: 0;
          border: 0;
          border-radius: 1rem;
          color: inherit;
          background: transparent;
          cursor: pointer;
          transform: translate(-50%, -50%);
          transform-style: preserve-3d;
          -webkit-transform-style: preserve-3d;
          touch-action: manipulation;
          transition: transform .72s cubic-bezier(.2, .75, .25, 1), opacity .55s ease, filter .55s ease;
        }
        .memory-orbit-card:focus-visible { outline: 2px solid var(--orbit-pink-bright); outline-offset: .45rem; }
        .memory-orbit-card[aria-hidden="true"] { pointer-events: none; }
        .memory-orbit-stage.is-detail .memory-orbit-card:not(.is-selected) {
          opacity: 0 !important;
          pointer-events: none;
        }
        .memory-card-inner {
          position: relative;
          display: block;
          width: 100%;
          height: 100%;
          border: 1px solid rgba(255, 230, 246, .32);
          border-radius: inherit;
          transform-style: preserve-3d;
          -webkit-transform-style: preserve-3d;
          transform-origin: center;
          transition: transform .72s cubic-bezier(.2, .75, .25, 1);
          box-shadow: 0 1.1rem 2.6rem rgba(0, 0, 0, .34), 0 0 .9rem rgba(255, 107, 180, .18);
        }
        .memory-orbit-card.is-flipped .memory-card-inner, .memory-gallery-card.is-flipped .memory-card-inner { transform: rotateY(180deg); }
        .memory-card-face {
          position: absolute;
          display: flex;
          inset: 0;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          border-radius: inherit;
          transform-origin: center;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
        .memory-card-front { padding: .55rem; background: linear-gradient(145deg, #f9b1d3, #9d5a9d 70%, #55356f); }
        .memory-card-front img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: .7rem;
          filter: saturate(.93) contrast(1.02);
        }
        .memory-card-front.is-image-error {
          background: linear-gradient(145deg, #f9b1d3, #9d5a9d 70%, #55356f);
        }
        .memory-card-front.is-image-error::before {
          content: 'تعذر تحميل الصورة';
          position: absolute;
          z-index: 1;
          inset: 0;
          display: grid;
          place-items: center;
          padding: 1rem;
          color: #fff;
          font-size: .9rem;
          text-align: center;
          text-shadow: 0 1px 3px rgba(24, 13, 44, .8);
        }
        .memory-card-front::after {
          position: absolute;
          inset: .55rem;
          border: 1px solid rgba(255, 255, 255, .35);
          border-radius: .7rem;
          content: '';
          pointer-events: none;
        }
        .memory-card-back {
          padding: clamp(.75rem, 2vw, 1.3rem);
          color: #4c2144;
          text-align: center;
          background: radial-gradient(circle at 50% 8%, #fff9fb, transparent 45%), linear-gradient(145deg, #fff3f8, #f5cde5 58%, #d9b7ee);
          transform: rotateY(180deg);
        }
        .memory-card-back::before { content: '✦'; margin-bottom: .45rem; color: #b45c9a; font-size: 1.2rem; }
        .memory-card-message { max-height: 75%; overflow: auto; font-size: clamp(.8rem, 1.8vw, 1.08rem); line-height: 1.7; overflow-wrap: anywhere; }
        .memory-card-description-label, .memory-card-image-description { display: none; }
        .memory-gallery-card.is-active .memory-card-description-label, .memory-orbit-card.is-selected .memory-card-description-label,
        .memory-gallery-card.is-active .memory-card-image-description, .memory-orbit-card.is-selected .memory-card-image-description { display: block; }
        .memory-card-description-label { margin-top: .55rem; color: #8e4b7f; font-size: .7rem; font-weight: 700; }
        .memory-card-image-description { width: 100%; max-height: 28%; overflow: auto; font-size: clamp(.68rem, 1.65vw, .9rem); line-height: 1.5; overflow-wrap: anywhere; }
        .memory-gallery-card.is-active .memory-card-image-description, .memory-orbit-card.is-selected .memory-card-image-description { max-height: none; overflow: visible; }
        .memory-card-date { margin-top: .7rem; color: #8e4b7f; font-size: .72rem; }
        .memory-orbit-card.is-selected {
          z-index: 1000 !important;
          opacity: 1 !important;
          filter: none !important;
          width: var(--selected-card-width, min(34vw, 24rem));
          height: var(--selected-card-height, auto);
          aspect-ratio: .76;
          transform: translate(-50%, -50%) translateZ(14rem) scale(1) !important;
          transition-duration: .65s;
        }
        .memory-orbit-card.is-selected .memory-card-message { max-height: none; overflow: visible; white-space: normal; }
        .memory-orbit-card.is-selected .memory-card-back { padding: clamp(1rem, 2.6vw, 1.8rem); }
        .memory-orbit-card.is-selected .memory-card-inner { box-shadow: 0 1.5rem 3.5rem rgba(0, 0, 0, .42), 0 0 2.5rem rgba(255, 111, 191, .52); }
        .memory-orbit-card.is-selected .memory-card-front img { filter: saturate(1.06) contrast(1.04); }

        .memory-orbit-controls {
          position: relative;
          z-index: 4;
          display: grid;
          justify-items: center;
          gap: .45rem;
          width: min(100%, 34rem);
          margin: -.45rem auto 0;
        }
        .memory-orbit-control-row { display: flex; align-items: center; justify-content: center; gap: .75rem; }
        .memory-orbit-stage.is-detail ~ .memory-orbit-controls .orbit-prev,
        .memory-orbit-stage.is-detail ~ .memory-orbit-controls .orbit-next,
        .memory-orbit-stage.is-detail ~ .memory-orbit-controls .memory-orbit-counter { display: none; }
        .memory-orbit-stage.is-detail ~ .memory-orbit-controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: .55rem; }
        .memory-orbit-stage.is-detail ~ .memory-orbit-controls .memory-orbit-control-row { display: contents; }
        .memory-orbit-stage.is-detail ~ .memory-orbit-controls .orbit-close,
        .memory-orbit-stage.is-detail ~ .memory-orbit-controls .orbit-back-to-gallery { display: inline-flex; align-items: center; justify-content: center; width: min(13rem, calc(50% - .3rem)); min-width: 0; }
        .orbit-action {
          min-width: 3rem;
          min-height: 3rem;
          padding: .7rem 1.05rem;
          border: 1px solid rgba(255, 218, 242, .24);
          border-radius: 999px;
          color: #fff;
          background: rgba(255, 255, 255, .09);
          box-shadow: 0 .6rem 1.5rem rgba(0, 0, 0, .18);
          backdrop-filter: blur(10px);
          cursor: pointer;
          font: inherit;
          transition: transform .25s ease, background .25s ease, box-shadow .25s ease;
        }
        .orbit-action:hover { transform: translateY(-2px); background: rgba(255, 111, 191, .2); box-shadow: 0 .8rem 1.7rem rgba(255, 111, 191, .16); }
        .orbit-action:focus-visible { outline: 2px solid var(--orbit-pink-bright); outline-offset: 3px; }
        .orbit-action-primary { border-color: transparent; background: linear-gradient(135deg, #ff72b6, #9567dc); }
        .orbit-finish { width: 100%; justify-content: center; }
        .orbit-close { display: none; }
        .memory-gallery-controls { position: relative; z-index: 4; display: grid; justify-items: center; gap: .55rem; width: min(100%, 38rem); margin: -.1rem auto 0; }
        .memory-gallery-controls .orbit-finish { width: 100%; }
        .memory-gallery-mode-button { width: min(100%, 22rem); }
        .memory-orbit-counter { min-width: 5rem; color: rgba(255, 242, 252, .72); text-align: center; font-size: .82rem; }
        .memory-orbit-hint { margin: .65rem 0 0; color: rgba(255, 242, 252, .45); font-size: .75rem; text-align: center; }
        .memory-orbit-loading, .memory-orbit-error { display: grid; place-content: center; justify-items: center; gap: .9rem; min-height: 50dvh; color: rgba(255, 242, 252, .75); text-align: center; }
        .memory-orbit-error h1 { margin: 0; color: #fff; font-size: 1.35rem; }
        .memory-orbit-error p { margin: 0 0 .5rem; }
        .memory-orbit-spinner { width: 2rem; height: 2rem; border: 2px solid rgba(255, 174, 218, .25); border-top-color: var(--orbit-pink); border-radius: 50%; animation: memoryOrbitSpin .8s linear infinite; }

        @keyframes memoryOrbitSceneIn { from { opacity: 0; transform: translateY(1rem); } to { opacity: 1; transform: translateY(0); } }
        @keyframes memoryOrbitSpin { to { transform: rotate(360deg); } }
        @media (max-width: 700px) {
          .memory-orbit-scene { grid-template-rows: auto minmax(0, 1fr) auto; padding-top: 1rem; padding-inline: 1rem; }
          .memory-gallery-view { width: calc(100% + 2rem); margin-inline: -1rem; }
          .memory-gallery-stage { min-height: var(--gallery-stage-height, min(64dvh, 34rem)); }
          .memory-gallery-stage::before { right: 8%; left: auto; width: 0; border-right: 1px dashed rgba(255, 174, 218, .35); border-left: 0; }
          .memory-gallery-stage::after { right: calc(8% - .35rem); left: auto; width: .7rem; background: linear-gradient(180deg, rgba(255, 121, 190, .18), rgba(150, 105, 223, .06)); }
          .memory-gallery-journey { inset: 3% 0; }
          .memory-gallery-card { width: min(72vw, 17rem); }
          .memory-gallery-card .memory-card-front img { object-fit: contain; }
          .memory-gallery-card.is-mobile-column .memory-gallery-step { top: 50%; right: auto; left: calc(100% + .35rem); transform: translateY(-50%); }
          .memory-gallery-card.is-active { top: var(--gallery-focus-y, 50%); }
          .memory-gallery-card.is-active { width: min(72vw, 17rem); }
          .memory-gallery-card.is-active .memory-card-message { font-size: clamp(.9rem, 3.8vw, 1.08rem); }
          .memory-orbit-stage { min-height: min(64dvh, 34rem); }
          .memory-orbit-stage::before { width: min(88vw, 27rem); }
          .memory-orbit-card { width: clamp(5.8rem, 24vw, 8rem); }
          .memory-orbit-card.is-selected { width: var(--selected-card-width, min(76vw, 18rem)); transform: translate(-50%, -50%) translateZ(8rem) scale(1) !important; }
          .memory-orbit-hint, .memory-gallery-note { display: none; }
          .orbit-action { min-height: 2.8rem; padding-inline: .85rem; }
        }
        @media (prefers-reduced-motion: reduce) {
          .memory-orbit-scene, .memory-orbit-spinner { animation: none; }
          .memory-orbit-card, .memory-card-inner, .orbit-action { transition-duration: .01ms !important; }
        }
      </style>
      <div class="memory-orbit-header">
        <p class="memory-orbit-eyebrow">ابدئي من أول محطة واضغطي على أي ذكرى لتكتشفي رسالتها</p>
        <h1 id="memoryOrbitTitle">معرض الصور</h1>
        <p class="memory-orbit-instruction" aria-live="polite"></p>
      </div>
      <div class="memory-gallery-view" role="region" aria-label="مسار رحلة الذكريات">
        <div class="memory-gallery-stage"><div class="memory-gallery-journey"></div></div>
      </div>
      <div class="memory-gallery-controls">
        <button class="orbit-action orbit-action-primary memory-gallery-mode-button" type="button">استكشاف المعرض ثلاثي الأبعاد</button>
        <button class="orbit-action orbit-action-primary orbit-finish" type="button">إنهاء العرض</button>
      </div>
      <div class="memory-orbit-stage" role="region" aria-label="مدار الذكريات ثلاثي الأبعاد">
        <div class="memory-orbit-ring"></div>
      </div>
      <div class="memory-orbit-controls">
        <div class="memory-orbit-control-row">
          <button class="orbit-action orbit-prev" type="button" aria-label="تدوير الذكريات إلى اليسار">‹</button>
          <span class="memory-orbit-counter" aria-live="polite"></span>
          <button class="orbit-action orbit-next" type="button" aria-label="تدوير الذكريات إلى اليمين">›</button>
          <button class="orbit-action orbit-close" type="button" aria-label="إغلاق الرسالة والعودة إلى المدار">العودة للمدار</button>
        </div>
        <button class="orbit-action orbit-action-primary orbit-back-to-gallery" type="button">العودة للمعرض</button>
        <button class="orbit-action orbit-action-primary orbit-finish" type="button">إنهاء العرض</button>
      </div>
      <p class="memory-orbit-hint">اسحبي يميناً أو يساراً للتدوير · اضغطي على البطاقة لقلبها</p>
    `;

    const galleryView = scene.querySelector('.memory-gallery-view');
    const galleryHeart = scene.querySelector('.memory-gallery-journey');
    const galleryModeButton = scene.querySelector('.memory-gallery-mode-button');
    const instruction = scene.querySelector('.memory-orbit-instruction');
    const backToGalleryButton = scene.querySelector('.orbit-back-to-gallery');
    const galleryFinishButton = scene.querySelector('.memory-gallery-controls .orbit-finish');
    const stage = scene.querySelector('.memory-orbit-stage');
    const ring = scene.querySelector('.memory-orbit-ring');
    const counter = scene.querySelector('.memory-orbit-counter');
    const previousButton = scene.querySelector('.orbit-prev');
    const nextButton = scene.querySelector('.orbit-next');
    const closeButton = scene.querySelector('.orbit-close');
    const finishButton = scene.querySelector('.memory-orbit-controls .orbit-finish');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cards = [];
    const galleryCards = [];
    const cardCleanups = [];
    let orbitStep = 360 / memories.length;
    let rotation = 0;
    let selectedIndex = -1;
    let radius = 260;
    let dragState = null;
    let galleryFocusFrame = null;
    let resizeFrame = null;
    let revealTimer = null;
    let orbitFrame = null;
    let geometryDirty = true;
    let activeGalleryIndex = -1;
    let isOrbitMode = false;

    const positionGalleryFocus = () => {
      if (window.innerWidth >= 700) return;
      const journeyRect = galleryHeart.getBoundingClientRect();
      // The scene is the mobile scroll container. Use its visible box rather
      // than mixing visualViewport offsets with getBoundingClientRect(),
      // which can double-count the browser toolbar offset on some phones.
      const sceneRect = scene.getBoundingClientRect();
      const visibleCenter = sceneRect.top + sceneRect.height / 2;
      const relativeCenter = ((visibleCenter - journeyRect.top) / journeyRect.height) * 100;
      const focusY = Math.max(0, Math.min(100, relativeCenter));
      scene.style.setProperty('--gallery-focus-y', `${focusY}%`);
    };

    const scheduleGalleryFocus = () => {
      if (galleryFocusFrame || activeGalleryIndex < 0) return;
      galleryFocusFrame = requestAnimationFrame(() => {
        galleryFocusFrame = null;
        if (activeGalleryIndex >= 0) positionGalleryFocus();
      });
    };

    memories.forEach((memory, index) => {
      const card = document.createElement('button');
      card.className = 'memory-orbit-card';
      card.type = 'button';
      card.dataset.index = String(index);
      card.setAttribute('aria-label', `فتح ذكرى ${index + 1}`);
      card.innerHTML = `
        <span class="memory-card-inner">
          <span class="memory-card-face memory-card-front">
            <img src="${escapeAttribute(memory.image)}" alt="${escapeAttribute(memory.imageDescription || memory.message || `ذكرى ${index + 1}`)}" loading="eager" decoding="async" draggable="false">
          </span>
          <span class="memory-card-face memory-card-back">
            <span class="memory-card-message"></span>
            <span class="memory-card-description-label">وصف الصورة</span>
            <span class="memory-card-image-description"></span>
            ${memory.date ? `<span class="memory-card-date"></span>` : ''}
          </span>
        </span>
      `;
      card.querySelector('.memory-card-message').textContent = memory.message || '💗';
      card.querySelector('.memory-card-image-description').textContent = memory.imageDescription;
      if (memory.date) card.querySelector('.memory-card-date').textContent = memory.date;
      const image = card.querySelector('img');
      const frontFace = card.querySelector('.memory-card-front');
      image.addEventListener('error', () => frontFace.classList.add('is-image-error'), { once: true });
      ring.appendChild(card);
      cards.push(card);
      card.querySelector('img').loading = 'lazy';
      const galleryCard = card.cloneNode(true);
      galleryCard.className = 'memory-gallery-card';
      const galleryStep = document.createElement('span');
      galleryStep.className = 'memory-gallery-step';
      galleryStep.dataset.step = String(index + 1);
      galleryStep.setAttribute('aria-hidden', 'true');
      galleryStep.innerHTML = `<span class="memory-gallery-step-number">${index + 1}</span>`;
      galleryCard.appendChild(galleryStep);
      galleryHeart.appendChild(galleryCard);
      galleryCards.push(galleryCard);
      const galleryImage = galleryCard.querySelector('img');
      const galleryFront = galleryCard.querySelector('.memory-card-front');
      galleryImage.addEventListener('error', () => galleryFront.classList.add('is-image-error'), { once: true });

      const handleGalleryClick = () => {
        if (activeGalleryIndex >= 0 && activeGalleryIndex !== index) {
          galleryCards[activeGalleryIndex].classList.remove('is-active', 'is-flipped');
          galleryCards[activeGalleryIndex].setAttribute('aria-pressed', 'false');
        }
        if (activeGalleryIndex === index) {
          galleryCard.classList.toggle('is-flipped');
        } else {
          activeGalleryIndex = index;
          galleryCard.classList.add('is-active', 'is-flipped');
        }
        galleryView.classList.add('is-focused');
        galleryCard.setAttribute('aria-pressed', String(galleryCard.classList.contains('is-flipped')));
        positionGalleryFocus();
        scheduleGalleryFocus();
      };
      galleryCard.setAttribute('aria-pressed', 'false');
      galleryCard.addEventListener('click', handleGalleryClick);

      const handleCardClick = () => {
        if (dragState?.moved) return;
        if (selectedIndex === index) {
          card.classList.toggle('is-flipped');
          return;
        }
        selectCard(index);
      };
      const stopCardPointerDown = (event) => event.stopPropagation();
      card.addEventListener('pointerdown', stopCardPointerDown);
      card.addEventListener('click', handleCardClick);
      cardCleanups.push(() => {
        galleryCard.removeEventListener('click', handleGalleryClick);
        card.removeEventListener('pointerdown', stopCardPointerDown);
        card.removeEventListener('click', handleCardClick);
      });
    });

    function positionMemoryJourney() {
      const count = galleryCards.length;
      const isSmall = window.innerWidth < 700;
      const scale = Math.max(.62, Math.min(1, Math.sqrt(15 / count)));
      const rowCount = isSmall ? count : Math.ceil(count / 2);
      const rowHeight = isSmall ? 24.5 : 10.5;
      const stageHeight = Math.max(isSmall ? 42 : 40, rowCount * rowHeight + 2.5);
      scene.style.setProperty('--gallery-card-scale', String(scale));
      scene.style.setProperty('--gallery-stage-height', `${stageHeight}rem`);
      galleryCards.forEach((card, index) => {
        const column = isSmall ? 0 : index % 2;
        const row = isSmall ? index : Math.floor(index / 2);
        const progress = rowCount === 1 ? .5 : row / (rowCount - 1);
        const x = isSmall ? 50 : (column === 0 ? 22 : 78);
        const y = isSmall ? ((row + .5) / rowCount) * 100 : 8 + progress * 84;
        card.dataset.step = String(index + 1);
        card.style.setProperty('--journey-x', `${x}%`);
        card.style.setProperty('--journey-y', `${y}%`);
        card.style.setProperty('--journey-tilt', `${isSmall ? 0 : (column === 0 ? -1.5 : 1.5)}deg`);
        card.style.setProperty('--journey-scale', String(.94 + ((index % 3) * .025)));
        card.classList.toggle('is-mobile-column', isSmall);
        card.classList.toggle('is-left-column', !isSmall && column === 0);
        card.classList.toggle('is-right-column', !isSmall && column === 1);
        card.style.zIndex = String(100 + index);
      });
    }

    function resetGalleryFocus() {
      if (activeGalleryIndex < 0) return;
      galleryCards[activeGalleryIndex].classList.remove('is-active', 'is-flipped');
      galleryCards[activeGalleryIndex].setAttribute('aria-pressed', 'false');
      activeGalleryIndex = -1;
      galleryView.classList.remove('is-focused');
    }

    const handleGalleryBackgroundClick = (event) => {
      if (activeGalleryIndex < 0 || event.target.closest('.memory-gallery-card, button')) return;
      resetGalleryFocus();
    };

    function updateOrbitGeometry() {
      const count = memories.length;
      const width = stage.clientWidth || window.innerWidth;
      const isSmall = width < 700;
      const densityScale = Math.max(.58, Math.min(1, Math.sqrt(15 / count)));
      const cardWidth = Math.max(isSmall ? 76 : 104, Math.min(width * (isSmall ? .24 : .16), isSmall ? 128 : 184) * densityScale);
      const spacingRadius = (cardWidth * (count > 15 ? 1.08 : 1.18)) / (2 * Math.sin(Math.PI / count));
      const baseRadius = width * (isSmall ? .52 : .34);
      radius = Math.max(145, Math.min(isSmall ? 370 : 540, Math.max(baseRadius, spacingRadius)));
      orbitStep = 360 / count;
      stage.style.setProperty('--orbit-card-width', `${cardWidth}px`);
      geometryDirty = false;
    }

    function renderOrbit() {
      if (geometryDirty) updateOrbitGeometry();
      cards.forEach((card, index) => {
        if (index === selectedIndex) return;
        const angle = index * orbitStep + rotation;
        const radians = angle * Math.PI / 180;
        const depth = (Math.cos(radians) + 1) / 2;
        const scale = .68 + depth * .32;
        const opacity = .3 + depth * .7;
        card.style.transform = `translate(-50%, -50%) rotateY(${angle}deg) translateZ(${radius}px) scale(${scale})`;
        card.style.opacity = String(opacity);
        card.style.filter = `brightness(${.66 + depth * .34})`;
        card.style.zIndex = String(Math.round(depth * 100));
      });
      counter.textContent = selectedIndex < 0 ? `${memories.length} ذكريات` : `${selectedIndex + 1} / ${memories.length}`;
    }

    function scheduleOrbitRender() {
      if (orbitFrame) return;
      orbitFrame = requestAnimationFrame(() => { orbitFrame = null; if (isOrbitMode) renderOrbit(); });
    }

    function fitSelectedOrbitCard(card) {
      if (!card) return;
      const isSmallViewport = window.matchMedia('(max-width: 700px)').matches;
      const baseWidth = isSmallViewport
        ? Math.min(stage.clientWidth * .76, 288)
        : Math.min(stage.clientWidth * .34, 384);
      const maxWidth = Math.max(baseWidth, stage.clientWidth - 20);
      let width = baseWidth;
      let height = width / .76;
      const back = card.querySelector('.memory-card-back');

      card.style.setProperty('--selected-card-width', `${width}px`);
      card.style.setProperty('--selected-card-height', `${height}px`);
      for (let attempt = 0; attempt < 4; attempt += 1) {
        const requiredHeight = back.scrollHeight + 12;
        if (back.scrollHeight <= back.clientHeight + 1) break;
        height = requiredHeight;
        card.style.setProperty('--selected-card-height', `${height}px`);
        if (back.scrollHeight <= back.clientHeight + 1) break;
        width = Math.min(maxWidth, Math.max(width, back.scrollWidth + 8));
        height = Math.max(height, width / .76);
        card.style.setProperty('--selected-card-width', `${width}px`);
        card.style.setProperty('--selected-card-height', `${height}px`);
      }
    }

    function selectCard(index) {
      clearTimeout(revealTimer);
      selectedIndex = index;
      stage.classList.add('is-detail');
      cards.forEach((card, cardIndex) => {
        const isSelected = cardIndex === index;
        card.classList.toggle('is-selected', isSelected);
        card.setAttribute('aria-hidden', String(!isSelected));
        card.tabIndex = isSelected ? 0 : -1;
      });
      renderOrbit();
      const selectedCard = cards[index];
      const isSmallViewport = window.matchMedia('(max-width: 700px)').matches;
      const selectedDepth = isSmallViewport ? '8rem' : '14rem';
      const selectedScale = isSmallViewport ? '1.22' : '1.32';
      selectedCard.style.setProperty(
        'transform',
        `translate(-50%, -50%) translateZ(${selectedDepth}) scale(${selectedScale})`,
        'important',
      );
      selectedCard.focus({ preventScroll: true });
      revealTimer = setTimeout(() => {
        if (selectedIndex === index) {
          selectedCard.classList.add('is-flipped');
          fitSelectedOrbitCard(selectedCard);
        }
      }, reducedMotion ? 0 : 620);
    }

    function closeCard() {
      clearTimeout(revealTimer);
      const previousCard = selectedIndex >= 0 ? cards[selectedIndex] : null;
      if (previousCard) {
        previousCard.classList.remove('is-flipped', 'is-selected');
        previousCard.style.removeProperty('transform');
        previousCard.style.removeProperty('--selected-card-width');
        previousCard.style.removeProperty('--selected-card-height');
        previousCard.setAttribute('aria-hidden', 'false');
        previousCard.tabIndex = 0;
      }
      selectedIndex = -1;
      stage.classList.remove('is-detail');
      cards.forEach((card) => {
        card.setAttribute('aria-hidden', 'false');
        card.tabIndex = 0;
      });
      renderOrbit();
      previousCard?.focus({ preventScroll: true });
    }

    function rotateBy(amount) {
      if (selectedIndex >= 0) return;
      rotation += amount * orbitStep;
      renderOrbit();
    }

    const handlePointerDown = (event) => {
      if (selectedIndex >= 0) return;
      if (event.target.closest('.memory-orbit-card')) return;
      dragState = { pointerId: event.pointerId, startX: event.clientX, lastX: event.clientX, moved: false };
      stage.classList.add('is-dragging');
      stage.setPointerCapture?.(event.pointerId);
    };
    const handlePointerMove = (event) => {
      if (!dragState || dragState.pointerId !== event.pointerId || selectedIndex >= 0) return;
      const delta = event.clientX - dragState.lastX;
      if (Math.abs(event.clientX - dragState.startX) > 6) dragState.moved = true;
      rotation += delta * .42;
      dragState.lastX = event.clientX;
      scheduleOrbitRender();
    };
    const handlePointerEnd = (event) => {
      if (!dragState || dragState.pointerId !== event.pointerId) return;
      stage.classList.remove('is-dragging');
      stage.releasePointerCapture?.(event.pointerId);
      window.setTimeout(() => { dragState = null; }, 0);
    };
    const handleResize = () => {
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = null;
        positionMemoryJourney();
        if (activeGalleryIndex >= 0) scheduleGalleryFocus();
        geometryDirty = true;
        if (isOrbitMode) {
          renderOrbit();
          if (selectedIndex >= 0) fitSelectedOrbitCard(cards[selectedIndex]);
        }
      });
    };
    const handleGalleryViewportChange = () => scheduleGalleryFocus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && selectedIndex >= 0) closeCard();
      else if (event.key === 'Escape' && isOrbitMode) showGalleryMode();
      else if (event.key === 'ArrowLeft' && isOrbitMode) rotateBy(1);
      else if (event.key === 'ArrowRight' && isOrbitMode) rotateBy(-1);
    };
    const showOrbitMode = () => {
      isOrbitMode = true;
      cards.forEach((card) => { card.tabIndex = 0; });
      scene.classList.add('is-orbit-mode');
      geometryDirty = true;
      renderOrbit();
      instruction.textContent = 'اسحبي الحلقة أو اختاري صورة لاكتشاف رسالتها';
      stage.focus({ preventScroll: true });
    };
    const showGalleryMode = () => {
      isOrbitMode = false;
      closeCard();
      resetGalleryFocus();
      cards.forEach((card) => { card.tabIndex = -1; });
      scene.classList.remove('is-orbit-mode');
      instruction.textContent = '';
      galleryCards[activeGalleryIndex >= 0 ? activeGalleryIndex : 0]?.focus({ preventScroll: true });
    };

    galleryModeButton.addEventListener('click', showOrbitMode);
    scene.addEventListener('click', handleGalleryBackgroundClick);
    scene.addEventListener('scroll', handleGalleryViewportChange, { passive: true });
    backToGalleryButton.addEventListener('click', showGalleryMode);
    galleryFinishButton.addEventListener('click', endProject);
    stage.addEventListener('pointerdown', handlePointerDown);
    stage.addEventListener('pointermove', handlePointerMove);
    stage.addEventListener('pointerup', handlePointerEnd);
    stage.addEventListener('pointercancel', handlePointerEnd);
    previousButton.addEventListener('click', () => rotateBy(1));
    nextButton.addEventListener('click', () => rotateBy(-1));
    closeButton.addEventListener('click', closeCard);
    finishButton.addEventListener('click', endProject);
    window.addEventListener('resize', handleResize, { passive: true });
    window.visualViewport?.addEventListener('resize', handleGalleryViewportChange, { passive: true });
    window.visualViewport?.addEventListener('scroll', handleGalleryViewportChange, { passive: true });
    document.addEventListener('keydown', handleKeyDown);
    cards.forEach((card) => { card.tabIndex = -1; });
    galleryCards.forEach((card) => { card.tabIndex = 0; });
    positionMemoryJourney();
    renderOrbit();

    return () => {
      clearTimeout(revealTimer);
      if (galleryFocusFrame) cancelAnimationFrame(galleryFocusFrame);
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      if (orbitFrame) cancelAnimationFrame(orbitFrame);
      stage.removeEventListener('pointerdown', handlePointerDown);
      stage.removeEventListener('pointermove', handlePointerMove);
      stage.removeEventListener('pointerup', handlePointerEnd);
      stage.removeEventListener('pointercancel', handlePointerEnd);
      scene.removeEventListener('click', handleGalleryBackgroundClick);
      scene.removeEventListener('scroll', handleGalleryViewportChange);
      window.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('resize', handleGalleryViewportChange);
      window.visualViewport?.removeEventListener('scroll', handleGalleryViewportChange);
      document.removeEventListener('keydown', handleKeyDown);
      cardCleanups.forEach((cleanup) => cleanup());
    };
  }

  function escapeAttribute(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[character]));
  }
}
