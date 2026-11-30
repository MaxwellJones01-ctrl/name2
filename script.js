/**
 * MAXWELL JONES — THE CRIMSON OSSUARY INTERACTION SCRIPT
 * Palette: Pure Deep Black & Dark Red
 * Motifs: Medieval Gothic Cathedral, Embers, Bone-Ash & Vertebral Spine
 */

document.addEventListener('DOMContentLoaded', () => {
  initEmberCanvas();
  initOssuaryMechanics();
  initSanctumAudio();
  initNavbarAndMenu();
  initSpineTelemetry();
  initRelicModal();
});

/* ==========================================================================
   1. CRIMSON EMBER & BONE-ASH PARTICLE CANVAS
   ========================================================================== */
let spawnEmberBurst = () => {};

function initEmberCanvas() {
  const canvas = document.getElementById('ember-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const baseCount = reducedMotion ? 16 : 55;

  function createParticle(isBurst = false, originX = width / 2, originY = height / 3) {
    const isBoneAsh = Math.random() < 0.25;
    const color = isBoneAsh
      ? '214, 200, 188'
      : Math.random() > 0.35
        ? '184, 20, 27'
        : '122, 9, 13';

    return {
      x: isBurst ? originX + (Math.random() - 0.5) * 40 : Math.random() * width,
      y: isBurst ? originY + (Math.random() - 0.5) * 40 : Math.random() * height,
      radius: isBurst ? Math.random() * 2.6 + 1 : Math.random() * 2.2 + 0.6,
      alpha: isBurst ? 0.85 : Math.random() * 0.48 + 0.12,
      speedY: isBurst ? -(Math.random() * 2.2 + 0.6) : -(Math.random() * 0.45 + 0.12),
      speedX: isBurst ? (Math.random() - 0.5) * 2.4 : (Math.random() - 0.5) * 0.3,
      flickerSpeed: Math.random() * 0.03 + 0.008,
      phase: Math.random() * Math.PI * 2,
      color,
      isBurst,
      life: isBurst ? 75 : Infinity
    };
  }

  for (let i = 0; i < baseCount; i++) {
    particles.push(createParticle(false));
  }

  spawnEmberBurst = (x, y) => {
    if (reducedMotion) return;
    for (let i = 0; i < 18; i++) {
      particles.push(createParticle(true, x, y));
    }
  };

  function render() {
    ctx.clearRect(0, 0, width, height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(p.phase) * 0.12;
      p.phase += p.flickerSpeed;

      if (p.isBurst) {
        p.life -= 1;
        p.alpha *= 0.97;
        if (p.life <= 0 || p.alpha < 0.03) {
          particles.splice(i, 1);
          continue;
        }
      } else {
        if (p.y < -12) p.y = height + 12;
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;
      }

      const flicker = p.isBurst ? p.alpha : Math.max(0.05, Math.min(0.7, p.alpha + Math.sin(p.phase) * 0.18));

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, ${flicker})`;
      ctx.shadowBlur = p.color === '214, 200, 188' ? 4 : 12;
      ctx.shadowColor = `rgba(${p.color}, 0.75)`;
      ctx.fill();
    }

    if (!reducedMotion) {
      requestAnimationFrame(render);
    }
  }

  render();
}

/* ==========================================================================
   2. OSSUARY CREST INTERACTION & SANCTUM CADENCE
   ========================================================================== */
let currentBpm = 60;
let targetBpm = 60;
let audioEnabled = false;
let audioContext = null;
let nextPulseTimeout = null;

function initOssuaryMechanics() {
  const crestTarget = document.getElementById('hero-crest-target');
  const bpmHero = document.getElementById('current-bpm-val');
  const bpmLedger = document.getElementById('ledger-bpm');
  const wrapper = document.querySelector('.ossuary-image-wrapper');
  const halo = document.querySelector('.crimson-candle-halo');

  if (!crestTarget || !bpmHero) return;

  function applyBpm(bpm) {
    currentBpm = bpm;
    const rounded = Math.round(currentBpm);
    bpmHero.textContent = rounded;
    if (bpmLedger) bpmLedger.textContent = rounded;

    const beatDuration = (60 / currentBpm).toFixed(2);
    if (wrapper) wrapper.style.animationDuration = `${beatDuration}s`;
    if (halo) halo.style.animationDuration = `${(beatDuration * 1.4).toFixed(2)}s`;
  }

  crestTarget.addEventListener('click', () => {
    targetBpm = Math.min(136, targetBpm + 24);
    const rect = crestTarget.getBoundingClientRect();
    spawnEmberBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);

    ensureAudioContext();
    playSanctumPulse(true);

    crestTarget.classList.remove('shudder');
    void crestTarget.offsetWidth;
    crestTarget.classList.add('shudder');
    setTimeout(() => crestTarget.classList.remove('shudder'), 450);
  });

  crestTarget.addEventListener('mouseenter', () => {
    targetBpm = Math.max(targetBpm, 84);
  });

  crestTarget.addEventListener('mouseleave', () => {
    targetBpm = 60;
  });

  setInterval(() => {
    if (Math.abs(currentBpm - targetBpm) > 0.4) {
      applyBpm(currentBpm + (targetBpm - currentBpm) * 0.08);
    } else {
      applyBpm(targetBpm);
      if (targetBpm > 60) targetBpm -= 1;
    }
  }, 110);
}

/* ==========================================================================
   3. WEB AUDIO CATHEDRAL PULSE & BONE CHIME SYNTHESIS
   ========================================================================== */
function ensureAudioContext() {
  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      audioContext = new AudioCtx();
    }
  }
  if (audioContext && audioContext.state === 'suspended') {
    audioContext.resume();
  }
}

function initSanctumAudio() {
  const audioBtn = document.getElementById('toggle-audio-btn');
  const indicator = document.querySelector('.blood-drop-indicator');
  const audioText = document.getElementById('audio-btn-text');

  if (!audioBtn) return;

  audioBtn.addEventListener('click', () => {
    ensureAudioContext();
    audioEnabled = !audioEnabled;
    audioBtn.setAttribute('aria-pressed', String(audioEnabled));

    if (audioEnabled) {
      if (indicator) indicator.classList.add('active');
      if (audioText) audioText.textContent = 'Silence Pulse';
      scheduleNextPulse();
    } else {
      if (indicator) indicator.classList.remove('active');
      if (audioText) audioText.textContent = 'Awaken Pulse';
      if (nextPulseTimeout) clearTimeout(nextPulseTimeout);
    }
  });
}

function playSanctumPulse(withBellStrike = false) {
  if (!audioContext) return;
  const now = audioContext.currentTime;

  // Subterranean double thud
  synthThud(now, 52, 0.15, 0.42);
  synthThud(now + 0.16, 68, 0.11, 0.3);

  // Subtle dark iron bell harmonic when user strikes the ossuary crest
  if (withBellStrike) {
    synthCathedralBell(now, 146.83, 1.4, 0.12);
    synthCathedralBell(now, 220.0, 1.1, 0.06);
  }
}

function synthThud(time, startFreq, duration, level) {
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(startFreq, time);
  osc.frequency.exponentialRampToValueAtTime(28, time + duration);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(130, time);

  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(level, time + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);

  osc.start(time);
  osc.stop(time + duration);
}

function synthCathedralBell(time, freq, duration, level) {
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, time);

  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(level, time + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(gain);
  gain.connect(audioContext.destination);

  osc.start(time);
  osc.stop(time + duration);
}

function scheduleNextPulse() {
  if (!audioEnabled) return;
  playSanctumPulse(false);
  const intervalMs = (60 / currentBpm) * 1000;
  nextPulseTimeout = setTimeout(scheduleNextPulse, intervalMs);
}

/* ==========================================================================
   4. NAVBAR SCROLL & MOBILE MENU TOGGLE
   ========================================================================== */
function initNavbarAndMenu() {
  const navbar = document.getElementById('navbar');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('nav-links');

  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    });
  }

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* ==========================================================================
   5. VERTEBRAL SPINE SCROLL TELEMETRY
   ========================================================================== */
function initSpineTelemetry() {
  const vertebrae = Array.from(document.querySelectorAll('.vertebra'));
  if (!vertebrae.length) return;

  const sections = vertebrae
    .map((v) => document.getElementById(v.dataset.target))
    .filter(Boolean);

  vertebrae.forEach((v) => {
    v.addEventListener('click', () => {
      const targetEl = document.getElementById(v.dataset.target);
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
    });
  });

  function updateActiveVertebra() {
    const scrollMarker = window.scrollY + window.innerHeight * 0.35;
    let activeId = sections[0]?.id;

    for (const sec of sections) {
      if (sec.offsetTop <= scrollMarker) {
        activeId = sec.id;
      }
    }

    vertebrae.forEach((v) => {
      v.classList.toggle('active', v.dataset.target === activeId);
    });
  }

  window.addEventListener('scroll', updateActiveVertebra, { passive: true });
  updateActiveVertebra();
}

/* ==========================================================================
   6. RELIC INSPECTION MODAL
   ========================================================================== */
function initRelicModal() {
  const modal = document.getElementById('relic-modal');
  const backdrop = document.getElementById('modal-backdrop');
  const closeBtn = document.getElementById('modal-close-btn');
  const modalCode = document.getElementById('modal-code');
  const modalTitle = document.getElementById('modal-title');
  const modalImg = document.getElementById('modal-img');
  const modalDesc = document.getElementById('modal-desc');

  if (!modal) return;

  function openModal(btn) {
    modalCode.textContent = btn.dataset.code || 'FOLIO';
    modalTitle.textContent = btn.dataset.title || 'Relic';
    modalDesc.textContent = btn.dataset.desc || '';
    modalImg.src = btn.dataset.src || '';
    modalImg.alt = btn.dataset.title || 'Relic preview';
    modalImg.style.display = 'block';
    modal.hidden = false;
  }

  function closeModal() {
    modal.hidden = true;
    modalImg.src = '';
  }

  modalImg.addEventListener('error', () => {
    modalImg.style.display = 'none';
  });

  document.querySelectorAll('.inspect-relic-btn').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn));
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
}
