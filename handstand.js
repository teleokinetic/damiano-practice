/* Damiano — Handstand play.
   An instructional page, not a log: nothing here is saved and the stored
   state (damiano-state-v1) is never read or written.

   Kept in its own file so it sits on top of the app with three small
   hooks in app.js (the route, the Home door, the update guard).

   The crawl timer IS a sound file: sounds/crawl-timer.mp3, 2:05 of silence
   with a bell at 0:30, 1:00, 1:30 and two at 2:00. A bell made from sine
   waves, no voice. Playing it is what keeps time, so the bells ring on
   the beat with the phone locked or the app in the background, the same
   way the running audio keeps playing. The clock on screen reads the
   track's position. The file is fetched once into memory (a blob), so it
   also plays offline once the app has cached it.

   With the bell off, or if the file can't be had, the clock runs on
   wall-clock time instead and is silent: cues show on screen only. Leaving
   the page or tapping Reset stops everything. */

const HandstandPlay = (() => {
  const VIDEO_ID = 'L78d2nFBWlw';
  const VIDEO_TITLE = 'Preparing the Monkey - Part 3 - Crawling Exploration';
  const VIDEO_LEN = '5:16';
  const TRACK = 'sounds/crawl-timer.mp3';
  const LENGTH = 120;            // seconds
  const CUES = [
    { t: 30, text: 'Feel that slow, massage-like movement through your joints.' },
    { t: 60, text: 'How is your weight distributed between your hands and feet?' },
    { t: 90, text: 'How is it distributed between right and left?' },
  ];
  const END_TEXT = 'Two minutes. Keep going, or move to the wall when you’re ready.';

  // Timer state lives here, not in the page, so a repaint of the page
  // (theme change, update) shows the same moment.
  // clock: 'track' (the bell file keeps time) or 'wall' (silent, Date.now).
  const T = { gen: 0, acc: 0, t0: 0, running: false, fired: {}, ended: false, iv: null, clock: 'wall' };
  let bellOn = true;             // the bell is on unless he turns it off
  let videoOn = false;
  let audio = null;              // one <audio> element, reused
  let blobUrl = null;            // the track, in memory
  let loading = null;

  const now = () => Date.now();
  const elapsed = () => {
    if (T.clock === 'track' && audio) return Math.min(LENGTH * 1000, (audio.currentTime || 0) * 1000);
    return Math.min(LENGTH * 1000, T.acc + (T.running ? now() - T.t0 : 0));
  };
  const phase = () => (T.ended ? 'done' : T.running ? 'run' : elapsed() > 0 ? 'paused' : 'idle');
  const mmss = (ms) => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const here = () => /^#\/handstand(\/|$)/.test(location.hash || '');
  const el = (s) => document.querySelector(s);

  /* ---- the bell track ---- */
  // Fetched as a whole into memory: iPhone asks for media in ranges, which
  // a cached file can't answer, but a blob it can, online or off.
  function prepare() {
    if (blobUrl || loading) return loading;
    loading = fetch(TRACK)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then((b) => { blobUrl = URL.createObjectURL(b); return blobUrl; })
      .catch(() => { loading = null; return null; });
    return loading;
  }
  function getAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');
    // Pausing or playing from the lock screen, a phone call, or the end of
    // the track: the page follows the sound, never the other way round.
    audio.addEventListener('pause', () => {
      if (T.clock !== 'track' || !T.running || !audio.paused) return;   // stale event after a restart
      T.running = false; clearInterval(T.iv);
      if (audio.currentTime * 1000 >= LENGTH * 1000) T.ended = true;
      paint();
    });
    audio.addEventListener('play', () => {
      if (T.clock !== 'track' || T.running || T.ended || !here() || audio.paused) return;
      T.running = true; T.gen++; loop();
    });
    audio.addEventListener('ended', () => { if (T.clock === 'track') { T.running = false; T.ended = true; clearInterval(T.iv); paint(); } });
    return audio;
  }
  function stopTrack() {
    if (!audio) return;
    try { audio.pause(); audio.currentTime = 0; } catch (e) {}
  }
  function mediaSession(on) {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    const set = (k, fn) => { try { ms.setActionHandler(k, fn); } catch (e) {} };
    if (on) {
      try {
        if (typeof MediaMetadata !== 'undefined') ms.metadata = new MediaMetadata({
          title: 'Crawl timer', artist: 'Handstand play', album: 'Damiano’s Practice',
          artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }],
        });
      } catch (e) {}
      set('play', () => resume());
      set('pause', () => pause());
      set('seekto', null); set('seekforward', null); set('seekbackward', null);
    } else {
      set('play', null); set('pause', null);
    }
  }

  /* ---- timer ---- */
  function loop() {
    clearInterval(T.iv);
    const gen = T.gen;
    T.iv = setInterval(() => tick(gen), 200);
    tick(gen);
  }
  function tick(gen) {
    if (gen !== T.gen || !T.running) return;
    if (!here()) { reset(); return; }          // belt and braces: never a sound off the page
    const e = elapsed();
    for (const c of CUES) if (!T.fired[c.t] && e >= c.t * 1000) T.fired[c.t] = true;
    if (e >= LENGTH * 1000) {
      T.ended = true;
      if (T.clock === 'wall') { T.acc = LENGTH * 1000; T.running = false; clearInterval(T.iv); }
      // the track rings its last bell out, then stops by itself
      else { T.running = false; clearInterval(T.iv); }
    }
    paint();
  }
  // Must run inside the tap: iPhone only lets a page start sound from a tap.
  function start() {
    reset(true);
    T.gen++;
    unloadVideo();                              // never the demo and the timer at once
    if (typeof runAudio !== 'undefined' && runAudio && !runAudio.paused) runAudio.pause();
    T.running = true;
    // iPhone (iOS 17+): sound plays even with the ring/silent switch on silent
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (bellOn && blobUrl) {
      T.clock = 'track';
      const a = getAudio();
      if (a.src !== blobUrl) a.src = blobUrl;
      try { a.currentTime = 0; a.playbackRate = 1; } catch (e) {}
      const p = a.play();
      mediaSession(true);
      if (p && p.catch) p.catch(() => { if (T.clock === 'track' && here()) { toast('Couldn’t start the bell, so the timer is silent'); toWall(); } });
    } else {
      if (bellOn && typeof toast === 'function') toast('Bell not loaded yet, so the timer is silent');
      T.clock = 'wall'; T.t0 = now();
    }
    loop();
  }
  // The bell failed to start: carry on silently from the same moment.
  function toWall() {
    const e = audio ? (audio.currentTime || 0) * 1000 : 0;
    T.clock = 'wall'; T.acc = e; T.t0 = now(); T.running = true; T.gen++;
    mediaSession(false); loop();
  }
  function pause() {
    if (!T.running) return;
    if (T.clock === 'track') { T.running = false; clearInterval(T.iv); try { audio.pause(); } catch (e) {} }
    else { T.acc = elapsed(); T.running = false; clearInterval(T.iv); }
    paint();
  }
  function resume() {
    if (T.running || T.ended || !elapsed()) return;
    T.gen++;
    unloadVideo();
    T.running = true;
    if (T.clock === 'track') {
      const p = audio.play();
      if (p && p.catch) p.catch(() => { if (here()) toWall(); });
    } else T.t0 = now();
    loop();
  }
  function reset(quiet) {
    T.gen++;
    clearInterval(T.iv); T.iv = null;
    stopTrack();
    T.acc = 0; T.t0 = 0; T.running = false; T.ended = false; T.fired = {}; T.clock = 'wall';
    mediaSession(false);
    if (!quiet) paint();
  }

  // Back from a locked phone or another app: the track kept time; just repaint.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && T.running) tick(T.gen); });

  /* ---- video: loads only when asked ---- */
  function facadeHTML() {
    return `
      <button class="hs-facade" data-hs="video" aria-label="Watch the crawl demo, ${VIDEO_LEN}, loads from YouTube">
        <span class="hs-playdot" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>
        <span class="hs-facade-t">Watch the crawl demo</span>
        <span class="hs-facade-s">${VIDEO_LEN} · loads from YouTube</span>
      </button>`;
  }
  function loadVideo() {
    const box = el('#hs-video');
    if (!box) return;
    if (T.running) pause();                     // the demo pauses the timer, never plays over it
    if (typeof runAudio !== 'undefined' && runAudio && !runAudio.paused) runAudio.pause();
    box.innerHTML = `<iframe class="hs-iframe" src="https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&playsinline=1&rel=0" title="${VIDEO_TITLE}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    videoOn = true;
  }
  function unloadVideo() {
    if (!videoOn) return;
    videoOn = false;
    const box = el('#hs-video');
    if (box) box.innerHTML = facadeHTML();
  }

  /* ---- the page ---- */
  function timerHTML() {
    const ticks = CUES.map((c) => `<i style="left:${(c.t / LENGTH) * 100}%"></i>`).join('');
    const cues = CUES.map((c) => `
          <li data-t="${c.t}"><span class="hs-ct">${mmss(c.t * 1000)}</span><span class="hs-cx">${c.text}</span></li>`).join('');
    return `
      <div class="hs-timer" id="hs-timer" data-phase="idle">
        <div class="hs-clock" aria-hidden="true"><span class="hs-el">0:00</span><span class="hs-of">/ ${mmss(LENGTH * 1000)}</span></div>
        <div class="hs-bar" aria-hidden="true"><span class="hs-fill"></span>${ticks}</div>
        <p class="hs-now" role="status" aria-live="polite"></p>
        <div class="hs-btns">
          <button class="finishbtn solid hs-go" data-hs="start">Start 2-minute timer</button>
          <button class="finishbtn hs-pause" data-hs="pause">Pause</button>
          <button class="finishbtn solid hs-resume" data-hs="resume">Resume</button>
          <button class="finishbtn hs-reset" data-hs="reset">Reset</button>
        </div>
        <ol class="hs-cues" aria-label="Cues">${cues}
        </ol>
        <div class="hs-voice">
          <span id="hs-bell-l">Bell at each cue</span>
          <div class="segwrap" role="group" aria-labelledby="hs-bell-l">
            <button class="seg" data-hs="bell" data-v="on" aria-pressed="true">On</button>
            <button class="seg" data-hs="bell" data-v="off" aria-pressed="false">Off</button>
          </div>
        </div>
      </div>`;
  }

  function view() {
    if (typeof runAudio !== 'undefined' && runAudio && !runAudio.paused) runAudio.pause();
    videoOn = false;
    const back = typeof topbar === 'function' ? topbar('#/', 'Home') : '';
    return `
    ${back}
    <article class="hs-page">
      <header class="pagehead">
        <h1 class="title">Handstand play: crawl + wall exits</h1>
        <span class="title-sub">3 days a week · optional fourth day · start while you’re fresh</span>
      </header>

      <section class="hs-sec" aria-labelledby="hs-h1">
        <h2 class="hs-h" id="hs-h1"><span class="hs-n">1</span><span>Bear-to-crab crawl</span></h2>
        <p class="hs-dose">2–3 minutes</p>
        <p class="hs-p">Move on four limbs: forward, sideways, backward. Go really slowly. Start with that <em>slow, massage-like feeling through your joints</em> as you move between positions. Then notice how your weight is distributed between your feet and hands, and between right and left.</p>
        <p class="hs-p">This is your chance to <em>warm up that sense of play</em>. See what makes it silly or fun. You can do it entirely self-guided, or use the cues to give yourself something else to pay attention to.</p>
        <div class="hs-video" id="hs-video">${facadeHTML()}</div>
        <a class="lesson-link hs-yt" href="https://www.youtube.com/watch?v=${VIDEO_ID}" target="_blank" rel="noopener noreferrer">Open in YouTube${typeof icon === 'function' ? icon('out', 2) : ''}</a>
        ${timerHTML()}
      </section>

      <section class="hs-sec" aria-labelledby="hs-h2">
        <h2 class="hs-h" id="hs-h2"><span class="hs-n">2</span><span>Chest-to-wall exits</span></h2>
        <p class="hs-dose">3 rounds of about 1 minute</p>
        <p class="hs-p"><em>This is all about the exit.</em> Start with your legs just a little bit up the wall, then come down. You don’t need to get vertical. Keep your <em>whole hand</em> in contact with the ground, not just your fingers.</p>
        <p class="hs-p">Play with different ways of coming down. The one thing to add: <em>can you land lightly enough that the downstairs neighbors wouldn’t hear you?</em> Follow your energy and curiosity. Come down, take a second, and rest as much as you need to feel fresh for the next try.</p>
      </section>

      <section class="hs-sec" aria-labelledby="hs-h3">
        <h2 class="hs-h" id="hs-h3"><span>Optional: one hold at the end</span></h2>
        <p class="hs-p">If you finish the third round and still feel fresh, you can get a little closer to the wall and spend some time in the position. You’re already getting time upside down from the exits, so it’s fine to skip this.</p>
      </section>
    </article>`;
  }

  function paint() {
    const box = el('#hs-timer');
    if (!box) return;
    const e = elapsed(), p = phase();
    box.setAttribute('data-phase', p);
    box.querySelector('.hs-el').textContent = mmss(e);
    box.querySelector('.hs-fill').style.transform = `scaleX(${e / (LENGTH * 1000)})`;
    let cur = null;
    for (const c of CUES) if (T.fired[c.t]) cur = c;
    box.querySelectorAll('.hs-cues li').forEach((li) => {
      const t = +li.getAttribute('data-t');
      li.classList.toggle('on', !!cur && cur.t === t && !T.ended);
      li.classList.toggle('past', !!T.fired[t] && !(cur && cur.t === t && !T.ended));
    });
    const line = box.querySelector('.hs-now');
    const want = T.ended ? END_TEXT : p === 'paused' ? (cur ? `Paused · ${cur.text}` : 'Paused') : cur ? cur.text : '';
    if (line.textContent !== want) line.textContent = want;
    box.querySelectorAll('[data-hs="bell"]').forEach((b) => {
      const on = (b.getAttribute('data-v') === 'on') === bellOn;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function wire() { prepare(); paint(); if (T.running) loop(); }

  // Called at the top of every render. Leaving the page stops everything;
  // a repaint of this same page keeps the moment.
  function leave(nextView) {
    if (nextView === 'handstand') { clearInterval(T.iv); return; }
    if (T.running || elapsed() || T.ended) reset(true);
    videoOn = false;
  }

  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-hs]');
    if (!t || !here()) return;
    const a = t.getAttribute('data-hs');
    if (a === 'start') start();
    else if (a === 'pause') pause();
    else if (a === 'resume') resume();
    else if (a === 'reset') reset();
    else if (a === 'video') loadVideo();
    else if (a === 'bell') setBell(t.getAttribute('data-v') === 'on');
  });

  // Bell on or off mid-crawl carries on from the same moment. Turning it on
  // runs inside the tap, so iPhone allows the sound to start.
  function setBell(on) {
    bellOn = on;
    if (T.ended || !elapsed() && !T.running) { paint(); return; }
    const e = elapsed(), wasRunning = T.running;
    if (!on && T.clock === 'track') {
      T.gen++; clearInterval(T.iv);
      try { audio.pause(); } catch (err) {}
      T.clock = 'wall'; T.acc = e; T.t0 = now(); T.running = wasRunning;
      mediaSession(false);
      if (wasRunning) loop();
    } else if (on && T.clock === 'wall' && blobUrl) {
      T.gen++; clearInterval(T.iv);
      const a = getAudio();
      if (a.src !== blobUrl) a.src = blobUrl;
      T.clock = 'track';
      try { a.currentTime = e / 1000; } catch (err) {}
      mediaSession(true);
      if (wasRunning) {
        T.running = true;
        const p = a.play();
        if (p && p.catch) p.catch(() => { if (here()) toWall(); });
        loop();
      }
    }
    paint();
  }

  // True while the crawl is under way or the demo is open: an app update
  // waits rather than reloading the page out from under him.
  const busy = () => here() && (T.running || (elapsed() > 0 && !T.ended) || videoOn);

  return { view, wire, leave, busy, _t: { T, CUES, LENGTH, elapsed, audio: () => audio, ready: () => !!blobUrl } };
})();
