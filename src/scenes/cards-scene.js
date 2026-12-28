export async function renderCardsScene({ app, nextSlide, isCurrent = () => true }) {
  let response;
  let data;

  try {
    response = await fetch("src/data/cards.json");
    if (!response.ok) throw new Error(`cards.json failed with ${response.status}`);
    data = await response.json();
  } catch (error) {
    console.error("Cards scene data failed:", error);
    return () => {};
  }

  if (!isCurrent()) return () => {};

  const cards = data.cards;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sceneId = `cards-scene-${Date.now()}`;

  app.innerHTML = `
    <section class="gift-scene" id="${sceneId}" data-view="gift" aria-label="تجربة صندوق الهدية">
      <div class="gift-backdrop" aria-hidden="true">
        <span class="backdrop-orb orb-one"></span>
        <span class="backdrop-orb orb-two"></span>
        <span class="backdrop-star star-one">✦</span>
        <span class="backdrop-star star-two">𓆩𝘼𓆪</span>
        <span class="backdrop-star star-three">✦</span>
        <span class="backdrop-copy copy-one">ღ</span>
        <span class="backdrop-copy copy-two">𓆩𝘼𓆪</span>
        <span class="backdrop-copy copy-three">Asma</span>
        <span class="backdrop-copy copy-four">my love</span>
        <span class="backdrop-copy copy-five">lidya</span>
        <span class="backdrop-heart heart-one">♥</span>
        <span class="backdrop-heart heart-two">♥</span>
        <span class="backdrop-heart heart-three">♥</span>
        <span class="backdrop-heart heart-four">♥</span>
        <span class="backdrop-heart heart-five">♥</span>
        <span class="backdrop-heart heart-six">♥</span>
        <span class="backdrop-heart heart-seven">♥</span>
        <span class="backdrop-heart heart-eight">♥</span>
      </div>

      <div class="gift-intro" data-view="gift">
        <h1>عندي إلك هدية صغيرة<br><span>يا أجمل هدايا حياتي 💗</span></h1>
        <p class="gift-hint">اضغطي على الصندوق لفتح الهدية</p>

        <button class="gift-box-button" type="button" aria-label="فتح صندوق الهدية">
          <span class="gift-glow" aria-hidden="true"></span>
          <span class="gift-box" aria-hidden="true">
            <span class="gift-lid">
              <span class="gift-lid-top"></span>
              <span class="gift-ribbon lid-ribbon"></span>
            </span>
            <span class="gift-body">
              <span class="gift-ribbon body-ribbon"></span>
              <span class="gift-front-highlight"></span>
            </span>
            <span class="gift-bow bow-left"></span>
            <span class="gift-bow bow-right"></span>
            <span class="gift-bow-knot"></span>
          </span>
        </button>
      </div>

      <div class="envelope-view" data-view="envelopes" hidden>
        <h2>كل ظرف فيه الك رسالة من قلبي يا حبيبة قلبي 🫠🩷 </h2>
        <p class="envelope-hint">افتحي الرسالة الاولى، ثم عودي لاختيار الرسالة الأخرى</p>
        <div class="envelope-list" role="list"></div>
        <button class="envelope-next" type="button"> التالي</button>
      </div>

      <div class="message-view" data-view="message" hidden>
        <article class="message-paper" aria-live="polite">
          <div class="paper-flower flower-left" aria-hidden="true">✦</div>
          <div class="paper-flower flower-right" aria-hidden="true">ღ</div>
          <p class="paper-label"></p>
          <h2 class="paper-title"></h2>
          <div class="paper-rule" aria-hidden="true"></div>
          <div class="paper-text"></div>
          <p class="paper-signature"></p>
        </article>
        <div class="message-actions">
          <button class="message-back" type="button">العودة إلى الأظرف</button>
          <button class="message-next" type="button" hidden>Next Slide</button>
        </div>
      </div>
    </section>
  `;

  document.getElementById("gift-scene-style")?.remove();
  const style = document.createElement("style");
  style.id = "gift-scene-style";
  style.textContent = `
    .gift-scene {
      position: relative;
      isolation: isolate;
      width: 100%;
      height: 100dvh;
      min-height: 100svh;
      overflow: hidden;
      display: grid;
      place-items: center;
      padding: calc(1.25rem + var(--safe-top)) calc(1rem + var(--safe-right)) calc(1.25rem + var(--safe-bottom));
      color: #fff;
      text-align: center;
      -webkit-user-select: none;
      user-select: none;
      -webkit-touch-callout: none;
      background:
        radial-gradient(circle at 50% 32%, rgba(255, 128, 190, .2), transparent 24%),
        linear-gradient(145deg, #180b2b 0%, #2e1248 52%, #10091f 100%);
    }

    .gift-backdrop,
    .gift-backdrop::before,
    .gift-backdrop::after {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }

    .gift-backdrop { z-index: -1; overflow: hidden; }
    .gift-backdrop::before,
    .gift-backdrop::after {
      content: "";
      width: 18rem;
      height: 18rem;
      inset: auto;
      border: 1px solid rgba(255, 182, 213, .12);
      border-radius: 50%;
    }
    .gift-backdrop::before { top: -7rem; left: -6rem; }
    .gift-backdrop::after { right: -7rem; bottom: -8rem; }

    .backdrop-orb {
      position: absolute;
      width: clamp(9rem, 35vw, 20rem);
      aspect-ratio: 1;
      border-radius: 50%;
      filter: blur(45px);
      opacity: .2;
    }
    .orb-one { background: #ec4899; top: 8%; left: 10%; }
    .orb-two { background: #8b5cf6; right: 8%; bottom: 12%; }
    .backdrop-star {
      position: absolute;
      color: rgba(255, 226, 242, .7);
      font-size: clamp(.8rem, 3vw, 1.4rem);
      animation: giftTwinkle 3.5s ease-in-out infinite;
    }
    .star-one { top: 19%; left: 17%; }
    .star-two { top: 27%; right: 15%; animation-delay: 1s; }
    .star-three { bottom: 23%; left: 21%; animation-delay: 1.8s; }
    .backdrop-copy {
      position: absolute;
      color: rgba(255, 220, 239, .76);
      font-family: Georgia, "Times New Roman", serif;
      font-size: clamp(.85rem, 3.5vw, 1.4rem);
      line-height: 1;
      text-shadow: 0 0 .9rem rgba(255, 105, 180, .32);
      opacity: var(--copy-opacity, .3);
      transform: rotate(var(--copy-tilt, 0deg));
      animation: giftCopyFloat var(--copy-duration, 12s) ease-in-out var(--copy-delay, 0s) infinite alternate;
      transition: opacity .55s ease, visibility .55s ease;
    }
    .copy-one { top: 16%; left: 8%; --copy-tilt: -12deg; --copy-opacity: .38; --copy-duration: 13s; }
    .copy-two { top: 24%; right: 7%; --copy-tilt: 10deg; --copy-opacity: .32; --copy-duration: 15s; --copy-delay: -5s; }
    .copy-three { top: 43%; left: 5%; font-style: italic; --copy-tilt: -8deg; --copy-opacity: .36; --copy-duration: 14s; --copy-delay: -7s; }
    .copy-four { right: 5%; bottom: 29%; font-style: italic; --copy-tilt: 8deg; --copy-opacity: .31; --copy-duration: 16s; --copy-delay: -3s; }
    .copy-five { left: 15%; bottom: 16%; font-style: italic; --copy-tilt: -9deg; --copy-opacity: .37; --copy-duration: 12s; --copy-delay: -6s; }
    .gift-scene:not([data-view="gift"]) .backdrop-copy,
    .gift-scene.gift-opening .backdrop-copy {
      visibility: hidden;
      opacity: 0;
      animation-play-state: paused;
    }
    .backdrop-heart {
      position: absolute;
      bottom: -1.5rem;
      left: var(--heart-left);
      color: rgba(255, 151, 202, .78);
      font-size: var(--heart-size);
      line-height: 1;
      opacity: 0;
      text-shadow: 0 0 .8rem rgba(255, 105, 180, .5);
      animation: giftHeartRise var(--heart-duration) linear var(--heart-delay) infinite;
    }
    .heart-one { --heart-left: 8%; --heart-size: 1rem; --heart-duration: 17s; --heart-delay: -8s; --heart-drift: 1.2rem; }
    .heart-two { --heart-left: 19%; --heart-size: .7rem; --heart-duration: 20s; --heart-delay: -14s; --heart-drift: -.8rem; }
    .heart-three { --heart-left: 31%; --heart-size: .9rem; --heart-duration: 16s; --heart-delay: -4s; --heart-drift: 1.5rem; }
    .heart-four { --heart-left: 43%; --heart-size: .65rem; --heart-duration: 21s; --heart-delay: -17s; --heart-drift: -1rem; }
    .heart-five { --heart-left: 56%; --heart-size: 1.05rem; --heart-duration: 18s; --heart-delay: -10s; --heart-drift: .8rem; }
    .heart-six { --heart-left: 68%; --heart-size: .75rem; --heart-duration: 22s; --heart-delay: -6s; --heart-drift: -1.4rem; }
    .heart-seven { --heart-left: 81%; --heart-size: .95rem; --heart-duration: 19s; --heart-delay: -13s; --heart-drift: 1rem; }
    .heart-eight { --heart-left: 93%; --heart-size: .65rem; --heart-duration: 16s; --heart-delay: -2s; --heart-drift: -.7rem; }
    .gift-scene:not([data-view="envelopes"]):not([data-view="message"]) .backdrop-heart {
      visibility: hidden;
      animation-play-state: paused;
    }

    .gift-intro,
    .envelope-view,
    .message-view {
      position: relative;
      z-index: 2;
      width: min(100%, 46rem);
    }
    .gift-intro { display: grid; justify-items: center; gap: .75rem; }
    .gift-kicker {
      color: #ffc1df;
      font-size: clamp(.75rem, 3vw, .95rem);
      letter-spacing: .16em;
      text-transform: uppercase;
    }
    .gift-intro h1,
    .envelope-view h2 {
      margin: 0;
      line-height: 1.35;
      font-size: clamp(1.45rem, 7vw, 2.5rem);
      text-shadow: 0 0 1.5rem rgba(255, 105, 180, .3);
    }
    .gift-intro h1 span { color: #ffd2e7; font-size: .78em; }
    .gift-hint,
    .envelope-hint {
      color: rgba(255, 255, 255, .7);
      font-size: clamp(.82rem, 3.5vw, 1rem);
    }

    .gift-box-button {
      position: relative;
      width: min(78vw, 21rem);
      height: min(58vw, 16rem);
      margin: .5rem 0 .25rem;
      border: 0;
      padding: 0;
      background: transparent;
      cursor: pointer;
      touch-action: manipulation;
      filter: drop-shadow(0 1.5rem 1.4rem rgba(0,0,0,.32));
    }
    .gift-box-button:focus-visible,
    .envelope-card:focus-visible,
    .message-actions button:focus-visible {
      outline: 2px solid #ffd166;
      outline-offset: 5px;
    }
    .gift-box { position: absolute; inset: 18% 8% 8%; transform-style: preserve-3d; }
    .gift-body {
      position: absolute;
      inset: 22% 0 0;
      border-radius: .6rem .6rem 1.1rem 1.1rem;
      background: linear-gradient(135deg, #f06aa8, #b83e8b 55%, #7a2d78);
      box-shadow: inset 0 1rem 2rem rgba(255,255,255,.14), inset 0 -.8rem 1.2rem rgba(39,5,47,.25);
      transform: perspective(500px) rotateX(-3deg);
    }
    .gift-body::after {
      content: "";
      position: absolute;
      inset: auto 6% 7%;
      height: 1rem;
      border-radius: 50%;
      background: rgba(42, 7, 46, .22);
      filter: blur(8px);
    }
    .gift-lid {
      position: absolute;
      z-index: 3;
      inset: 9% -3% auto;
      height: 31%;
      border-radius: .55rem;
      background: linear-gradient(135deg, #ff8fbe, #d958a4 58%, #983a87);
      box-shadow: inset 0 .6rem 1rem rgba(255,255,255,.2), 0 .35rem .6rem rgba(53, 5, 58, .3);
      transform-origin: 12% 100%;
      transition: transform .8s cubic-bezier(.2,.75,.2,1), top .8s cubic-bezier(.2,.75,.2,1);
    }
    .gift-ribbon {
      position: absolute;
      background: linear-gradient(90deg, #ffd166, #fff0ae, #d99a2b);
      box-shadow: 0 0 .7rem rgba(255, 209, 102, .35);
    }
    .lid-ribbon { inset: 0 43%; }
    .body-ribbon { inset: 0 43%; z-index: 2; }
    .gift-front-highlight { position: absolute; inset: 0 0 0 50%; background: rgba(255,255,255,.06); }
    .gift-bow { position: absolute; z-index: 5; top: -1%; width: 25%; height: 25%; border: .8rem solid #ffd166; filter: drop-shadow(0 .25rem .25rem rgba(0,0,0,.2)); }
    .bow-left { left: 33%; border-radius: 80% 20% 60% 30%; transform: rotate(-28deg); }
    .bow-right { right: 33%; border-radius: 20% 80% 30% 60%; transform: rotate(28deg); }
    .gift-bow-knot { position: absolute; z-index: 6; top: 8%; left: 47%; width: 8%; aspect-ratio: 1; border-radius: 50%; background: #e5ab38; }
    .gift-glow { position: absolute; inset: 9% 14%; border-radius: 50%; background: #ffacd4; opacity: .18; filter: blur(2.2rem); transition: opacity .6s; }

    .gift-opening .gift-lid { top: -17%; transform: rotate(-17deg) translate(-3%, -8%); }
    .gift-opening .gift-glow { opacity: .55; animation: giftPulse 1.2s ease-in-out infinite alternate; }
    .gift-opening .gift-bow { transition: transform .8s cubic-bezier(.2,.75,.2,1); }
    .gift-opening .bow-left { transform: rotate(-43deg) translate(-.5rem, -.6rem); }
    .gift-opening .bow-right { transform: rotate(43deg) translate(.5rem, -.6rem); }

    .envelope-view { text-align: center; }
    .envelope-view h2 { font-size: clamp(1.4rem, 6vw, 2.2rem); margin: .35rem 0; }
    .envelope-list { display: flex; justify-content: center; gap: clamp(1rem, 6vw, 3rem); margin: clamp(1.3rem, 5vh, 2.5rem) auto; }
    .envelope-card {
      position: relative;
      width: min(39vw, 14rem);
      min-height: 12rem;
      border: 0;
      padding: 0;
      background: transparent;
      color: white;
      cursor: pointer;
      transition: transform .35s ease;
      perspective: 900px;
      transform-style: preserve-3d;
    }
    .envelope-card:hover { transform: translateY(-.55rem) rotate(-1deg); }
    .envelope-2:hover { transform: translateY(-.55rem) rotate(1deg); }
    .envelope-shadow { position: absolute; left: 8%; right: 8%; bottom: 1.7rem; height: 1.1rem; border-radius: 50%; background: rgba(0,0,0,.4); filter: blur(.65rem); transition: transform .55s ease, opacity .55s ease; }
    .envelope-body { position: absolute; left: 0; right: 0; top: 1rem; height: 8.5rem; overflow: visible; border: 1px solid rgba(255,248,235,.82); border-radius: .35rem; background: linear-gradient(145deg, #fffef9 0%, #faf5ec 58%, #eaded5 100%); box-shadow: inset 0 .12rem .25rem rgba(255,255,255,.95), inset 0 -.15rem .35rem rgba(135,94,96,.12), .3rem .45rem 0 rgba(67,31,73,.34), 0 .9rem 1.4rem rgba(13,2,24,.38); transform: perspective(650px) rotateX(3deg) rotateY(-2deg) rotateZ(-2deg); transform-style: preserve-3d; transition: transform .6s cubic-bezier(.2,.75,.2,1), box-shadow .6s ease; }
    .envelope-2 .envelope-body { background: linear-gradient(145deg, #fffefa 0%, #fbf3eb 56%, #eadbd5 100%); transform: perspective(650px) rotateX(3deg) rotateY(2deg) rotateZ(2deg); }
    .envelope-body::before { content: ""; position: absolute; z-index: 0; inset: 0; border-radius: inherit; background: linear-gradient(145deg, rgba(255,255,255,.52), transparent 42%, rgba(174,132,125,.08)); pointer-events: none; }
    .envelope-body::after { content: ""; position: absolute; z-index: 0; inset: 0; border-radius: inherit; border: 1px solid rgba(255,255,255,.64); box-shadow: inset 0 .3rem .65rem rgba(255,255,255,.42), inset 0 -.35rem .55rem rgba(133,91,94,.09); pointer-events: none; }
    .envelope-fold { position: absolute; inset: 0; pointer-events: none; filter: drop-shadow(0 1px 1px rgba(130,95,91,.2)); }
    .fold-left { z-index: 1; clip-path: polygon(0 0, 50% 52%, 0 100%); background: linear-gradient(115deg, rgba(255,255,255,.96), rgba(229,216,207,.72)); }
    .fold-right { z-index: 1; clip-path: polygon(100% 0, 50% 52%, 100% 100%); background: linear-gradient(245deg, rgba(255,255,255,.88), rgba(219,201,194,.62)); }
    .fold-bottom { z-index: 2; clip-path: polygon(0 100%, 50% 48%, 100% 100%); background: linear-gradient(180deg, #f5eee5, #e8d9d1); }
    .envelope-flap { position: absolute; z-index: 4; left: 0; right: 0; top: -.3rem; height: 5rem; clip-path: polygon(0 0, 100% 0, 50% 100%); background: linear-gradient(145deg, #fffef9 0%, #f6eee5 65%, #e8dad2 100%); filter: drop-shadow(0 1px 1px rgba(127,91,88,.2)); transform-origin: top; backface-visibility: hidden; transition: transform .6s cubic-bezier(.2,.75,.2,1), filter .6s ease; }
    .envelope-card:hover .envelope-flap { transform: rotateX(18deg); }
    .envelope-card:hover .envelope-body { transform: perspective(650px) rotateX(6deg) rotateY(-3deg) rotateZ(0deg) translateY(-.2rem); }
    .envelope-card.envelope-opening { cursor: wait; transform: translateY(-.35rem) scale(1.03); }
    .envelope-card.envelope-opening .envelope-body { transform: perspective(650px) rotateX(8deg) rotateY(0deg) rotateZ(0deg) translateY(-.25rem); box-shadow: inset 0 0 1rem rgba(255,255,255,.82), .2rem .3rem 0 rgba(67,31,73,.3), 0 1rem 1.5rem rgba(13,2,24,.42); }
    .envelope-card.envelope-opening .envelope-flap { transform: rotateX(-155deg); filter: brightness(1.12); }
    .envelope-card.envelope-opening .envelope-shadow { transform: scale(.88); opacity: .7; }
    .envelope-seal { position: absolute; z-index: 5; top: 3.05rem; left: 50%; display: grid; place-items: center; width: 3rem; aspect-ratio: 1; transform: translateX(-50%) translateZ(1.5rem) rotate(-5deg); color: transparent; background: linear-gradient(145deg, #fff4bd 8%, #f6d66f 28%, #c98520 52%, #fff0a0 70%, #b96f13 92%); background-clip: text; -webkit-background-clip: text; -webkit-text-fill-color: transparent; filter: drop-shadow(0 1px 0 rgba(255,247,195,.95)) drop-shadow(1px 3px 0 rgba(151,90,15,.85)) drop-shadow(0 6px 7px rgba(58,26,57,.35)); font-size: 3rem; line-height: 1; }
    .envelope-2 .envelope-seal { transform: translateX(-50%) translateZ(1.5rem) rotate(5deg); }
    .envelope-card-line { position: absolute; z-index: 3; inset: 0; background: linear-gradient(151deg, transparent calc(50% - .04rem), rgba(155,126,116,.48) 50%, transparent calc(50% + .04rem)), linear-gradient(209deg, transparent calc(50% - .04rem), rgba(255,255,255,.9) 50%, transparent calc(50% + .04rem)); opacity: .55; pointer-events: none; }
    .envelope-next { min-height: 44px; margin: .2rem auto 0; padding: .7rem 1.4rem; border: 1px solid rgba(255,255,255,.24); border-radius: 999px; color: #fff; background: linear-gradient(135deg, #ff5fa2, #9b5de5); box-shadow: 0 .5rem 1.2rem rgba(255,105,180,.25); cursor: pointer; font: inherit; transition: transform .25s ease, box-shadow .25s ease; }
    .envelope-next:hover { transform: translateY(-.2rem); box-shadow: 0 .7rem 1.5rem rgba(255,105,180,.35); }

    .message-view { display: grid; justify-items: center; gap: 1rem; max-height: 100%; overflow: auto; padding: .5rem; }
    .message-paper { position: relative; width: min(100%, 40rem); max-height: min(68dvh, 38rem); overflow: auto; padding: clamp(1.4rem, 5vw, 2.6rem) clamp(1.1rem, 6vw, 3rem); color: #4e2440; text-align: center; border-radius: .35rem; background: linear-gradient(135deg, #fffaf0, #ffeaf3); box-shadow: 0 1.2rem 3rem rgba(0,0,0,.3), inset 0 0 0 1px rgba(177,73,123,.2); transform: rotate(-.6deg); }
    .paper-label { margin-bottom: .45rem; color: #a34a77; font-size: .72rem; letter-spacing: .16em; }
    .paper-title { color: #87345f; font-size: clamp(1.35rem, 6vw, 2rem); }
    .paper-rule { width: 4rem; height: 2px; margin: .8rem auto 1.1rem; background: #d98ab3; }
    .paper-text { font-size: clamp(.95rem, 3.6vw, 1.15rem); line-height: 1.85; }
    .paper-text p { margin: 0; }
    .paper-text span { display: block; height: .55rem; }
    .paper-signature { margin-top: 1.2rem; color: #a13c70; font-size: 1.05rem; font-weight: 700; }
    .paper-flower { position: absolute; color: #d373a3; opacity: .65; font-size: 1.3rem; }
    .flower-left { top: 1rem; left: 1rem; }
    .flower-right { right: 1rem; bottom: 1rem; }
    .message-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: .7rem; }
    .message-actions button { min-height: 44px; padding: .7rem 1.25rem; border: 1px solid rgba(255,255,255,.24); border-radius: 999px; color: #fff; background: linear-gradient(135deg, #ff5fa2, #9b5de5); cursor: pointer; font: inherit; }
    .message-actions .message-back { background: rgba(255,255,255,.12); }

    [hidden] { display: none !important; }
    .envelopes-enter { animation: envelopeEnter .65s ease both; }
    .message-enter .message-paper { animation: paperEnter .55s ease both; }
    @keyframes envelopeEnter { from { opacity: 0; transform: translateY(1rem) scale(.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
    @keyframes paperEnter { from { opacity: 0; transform: translateY(1rem) rotate(-3deg) scale(.96); } to { opacity: 1; transform: translateY(0) rotate(-.6deg) scale(1); } }
    @keyframes giftPulse { from { transform: scale(.9); opacity: .35; } to { transform: scale(1.1); opacity: .65; } }
    @keyframes giftTwinkle { 0%, 100% { opacity: .3; transform: scale(.8); } 50% { opacity: 1; transform: scale(1.15); } }
    @keyframes giftCopyFloat { from { translate: 0 0; } to { translate: 0 -.8rem; } }
    @keyframes giftHeartRise {
      0% { opacity: 0; transform: translate3d(0, 0, 0) rotate(-8deg) scale(.75); }
      14% { opacity: .48; }
      82% { opacity: .36; }
      100% { opacity: 0; transform: translate3d(var(--heart-drift), -108dvh, 0) rotate(22deg) scale(1.08); }
    }

    @media (max-width: 480px) {
      .gift-scene { padding-inline: .75rem; }
      .gift-box-button { width: min(84vw, 19rem); height: min(61vw, 14rem); }
      .envelope-list { gap: .65rem; }
      .envelope-card { width: 44vw; min-height: 11rem; }
      .envelope-body { height: 7.5rem; }
      .message-paper { max-height: 65dvh; }
    }

    @media (prefers-reduced-motion: reduce) {
      .gift-lid, .gift-bow, .gift-glow, .envelope-flap, .envelope-card, .envelopes-enter, .message-enter .message-paper, .backdrop-star, .backdrop-heart { animation: none !important; transition: none !important; }
      .gift-scene[data-view="envelopes"] .backdrop-heart,
      .gift-scene[data-view="message"] .backdrop-heart { opacity: .32; }
    }
  `;
  document.head.appendChild(style);

  const scene = document.getElementById(sceneId);
  const giftIntro = scene.querySelector('[data-view="gift"]');
  const envelopeView = scene.querySelector('[data-view="envelopes"]');
  const messageView = scene.querySelector('[data-view="message"]');
  const giftButton = scene.querySelector(".gift-box-button");
  const envelopeList = scene.querySelector(".envelope-list");
  const messageLabel = scene.querySelector(".paper-label");
  const messageTitle = scene.querySelector(".paper-title");
  const messageText = scene.querySelector(".paper-text");
  const messageSignature = scene.querySelector(".paper-signature");
  const backButton = scene.querySelector(".message-back");
  const nextButton = scene.querySelector(".message-next");
  const envelopeNextButton = scene.querySelector(".envelope-next");
  const timers = new Set();
  let activeCardIndex = null;
  let isOpen = false;
  let isEnvelopeOpening = false;
  let isCleaned = false;

  const schedule = (callback, delay) => {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      if (!isCleaned) callback();
    }, delay);
    timers.add(timer);
  };

  const showView = (view) => {
    giftIntro.hidden = view !== "gift";
    envelopeView.hidden = view !== "envelopes";
    messageView.hidden = view !== "message";
    scene.dataset.view = view;
  };

  const createEnvelope = (card, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `envelope-card envelope-${index + 1}`;
    button.dataset.cardIndex = String(index);
    button.setAttribute("aria-label", `فتح ${card.title}`);
    button.innerHTML = `
      <span class="envelope-shadow" aria-hidden="true"></span>
      <span class="envelope-body" aria-hidden="true">
        <span class="envelope-fold fold-left"></span>
        <span class="envelope-fold fold-right"></span>
        <span class="envelope-fold fold-bottom"></span>
        <span class="envelope-flap"></span>
        <span class="envelope-seal">♥</span>
        <span class="envelope-card-line"></span>
      </span>
    `;
    return button;
  };

  cards.forEach((card, index) => envelopeList.appendChild(createEnvelope(card, index)));

  const renderMessage = (index) => {
    const card = cards[index];
    activeCardIndex = index;
    messageLabel.textContent = card.label;
    messageTitle.textContent = card.title;
    messageSignature.textContent = card.signature;
    messageText.replaceChildren();

    card.text.forEach((line, lineIndex) => {
      if (line === "") {
        messageText.appendChild(document.createElement("br"));
      } else {
        const paragraph = document.createElement("p");
        paragraph.textContent = line;
        messageText.appendChild(paragraph);
      }
      if (lineIndex < card.text.length - 1 && card.text[lineIndex + 1] === "") {
        messageText.appendChild(document.createElement("span"));
      }
    });

    nextButton.hidden = index !== cards.length - 1;
    showView("message");
    if (!reducedMotion) {
      messageView.classList.remove("message-enter");
      requestAnimationFrame(() => messageView.classList.add("message-enter"));
    }
  };

  const handleGiftOpen = () => {
    if (isOpen || isCleaned) return;
    isOpen = true;
    scene.classList.add("gift-opening");
    giftButton.setAttribute("aria-label", "صندوق الهدية مفتوح");

    schedule(() => {
      showView("envelopes");
      envelopeView.classList.add("envelopes-enter");
      envelopeView.querySelector("button")?.focus({ preventScroll: true });
    }, reducedMotion ? 0 : 850);
  };

  const handleEnvelopeClick = (event) => {
    const button = event.target.closest("button[data-card-index]");
    if (!button || isEnvelopeOpening) return;
    isEnvelopeOpening = true;
    button.disabled = true;
    button.classList.add("envelope-opening");
    schedule(() => {
      renderMessage(Number(button.dataset.cardIndex));
      isEnvelopeOpening = false;
    }, reducedMotion ? 0 : 620);
  };

  const handleBack = () => {
    isEnvelopeOpening = false;
    envelopeList.querySelectorAll(".envelope-card").forEach((button) => {
      button.disabled = false;
      button.classList.remove("envelope-opening");
    });
    showView("envelopes");
    envelopeView.querySelectorAll(".envelope-card")[activeCardIndex || 0]?.focus({ preventScroll: true });
  };

  const handleNext = () => nextSlide();

  giftButton.addEventListener("click", handleGiftOpen);
  envelopeList.addEventListener("click", handleEnvelopeClick);
  backButton.addEventListener("click", handleBack);
  nextButton.addEventListener("click", handleNext);
  envelopeNextButton.addEventListener("click", handleNext);

  return () => {
    if (isCleaned) return;
    isCleaned = true;
    timers.forEach((timer) => clearTimeout(timer));
    timers.clear();
    giftButton.removeEventListener("click", handleGiftOpen);
    envelopeList.removeEventListener("click", handleEnvelopeClick);
    backButton.removeEventListener("click", handleBack);
    nextButton.removeEventListener("click", handleNext);
    envelopeNextButton.removeEventListener("click", handleNext);
    style.remove();
  };
}
