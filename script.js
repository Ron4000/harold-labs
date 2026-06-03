/* ================================================================
   HAROLD'S PERSONAL SITE — script.js
   Handles: Custom cursor · Particles · Reveal · Interactions
   ================================================================ */

'use strict';

// ── YEAR STAMP ─────────────────────────────────────────────────
const yearEl = document.getElementById('footYear');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ── CUSTOM CURSOR ───────────────────────────────────────────────
const cursorCat  = document.getElementById('cursorCat');
const cursorCatFollow = document.getElementById('cursorCatFollow');

if (cursorCat && cursorCatFollow) {
  let catX = 0, catY = 0, mouseX = 0, mouseY = 0, isHovering = false;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorCat.style.left = `${mouseX}px`;
    cursorCat.style.top  = `${mouseY}px`;
  });

  // Smooth cat lag
  const animateCat = () => {
    catX += (mouseX - catX) * 0.12;
    catY += (mouseY - catY) * 0.12;
    cursorCatFollow.style.left = `${catX}px`;
    cursorCatFollow.style.top  = `${catY}px`;
    requestAnimationFrame(animateCat);
  };
  animateCat();

  // Click interaction - cat jumps and looks at click
  document.addEventListener('click', (e) => {
    // Make cat jump
    cursorCatFollow.classList.remove('jump');
    void cursorCatFollow.offsetWidth; // Trigger reflow
    cursorCatFollow.classList.add('jump');

    // Make mouse look at click position
    const clickX = e.clientX;
    const clickY = e.clientY;
    
    // Determine direction and flip mouse accordingly
    const distX = clickX - mouseX;
    if (distX < 0) {
      cursorCat.classList.remove('look');
      void cursorCat.offsetWidth;
      cursorCat.classList.add('look');
    }

    // Remove classes after animation
    setTimeout(() => {
      cursorCatFollow.classList.remove('jump');
      cursorCat.classList.remove('look');
    }, 600);
  });

  // Hover expansion
  const hoverTargets = document.querySelectorAll('a, button, [data-tilt], .nav-btn, .tl-card, .hobby-card, .qst-card, .avatar-upload-btn, [contenteditable]');
  hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-hover');
      isHovering = true;
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-hover');
      isHovering = false;
    });
  });
}

// ── PARTICLE CANVAS ─────────────────────────────────────────────
const canvas = document.getElementById('particleCanvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  // Get accent color from CSS var
  const getAccent = () => {
    const style = getComputedStyle(document.body);
    return style.getPropertyValue('--clr-accent').trim() || '#f4a261';
  };

  const resize = () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x     = Math.random() * W;
      this.y     = Math.random() * H;
      this.size  = Math.random() * 1.8 + 0.3;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3 - 0.15;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.life  = Math.random() * 200 + 100;
      this.age   = 0;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.age++;
      if (this.age > this.life) this.reset();
    }
    draw(color) {
      const progress = this.age / this.life;
      const opacity  = this.alpha * (1 - progress);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,220,160,${opacity})`;
      ctx.fill();
    }
  }

  // Init particles
  const PARTICLE_COUNT = 80;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = new Particle();
    p.age = Math.random() * p.life; // stagger
    particles.push(p);
  }

  const loop = () => {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  };
  loop();
}

// ── SCROLL REVEAL ──────────────────────────────────────────────
const revealEls = document.querySelectorAll('.reveal');

if (revealEls.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || 0);
        setTimeout(() => entry.target.classList.add('visible'), delay);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0 });

  revealEls.forEach(el => {
    // Immediately reveal if already in viewport
    if (el.getBoundingClientRect().top < window.innerHeight) {
      el.classList.add('visible');
    } else {
      io.observe(el);
    }
  });
}

// ── PROFILE PHOTO UPLOAD ────────────────────────────────────────
const photoInput = document.getElementById('photoInput');
const profileImg  = document.getElementById('profileImg');

if (photoInput && profileImg) {
  photoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      profileImg.style.animation = 'none';
      profileImg.style.opacity = '0';
      profileImg.style.transform = 'scale(0.8)';
      setTimeout(() => {
        profileImg.src = ev.target.result;
        profileImg.style.transition = 'opacity 0.4s ease, transform 0.4s var(--ease-spring)';
        profileImg.style.opacity = '1';
        profileImg.style.transform = 'scale(1)';
      }, 200);
    };
    reader.readAsDataURL(file);
  });
}

// ── BLOB PARALLAX (homepage only) ──────────────────────────────
const blobs = document.querySelectorAll('.blob');
if (blobs.length) {
  document.addEventListener('mousemove', (e) => {
    const { innerWidth: W, innerHeight: H } = window;
    const cx = (e.clientX / W - 0.5);
    const cy = (e.clientY / H - 0.5);
    blobs.forEach((blob, i) => {
      const depth = (i + 1) * 28;
      blob.style.transition = 'transform 1.5s ease';
      blob.style.transform  = `translate(${cx * depth}px, ${cy * depth}px)`;
    });
  });
}

// ── RIPPLE CLICK EFFECT (nav buttons & cards) ──────────────────
const rippleTargets = document.querySelectorAll('.nav-btn, .tl-card, .hobby-card');

rippleTargets.forEach(el => {
  el.addEventListener('click', function (e) {
    const rect   = el.getBoundingClientRect();
    const size   = Math.max(rect.width, rect.height) * 1.8;
    const x      = e.clientX - rect.left - size / 2;
    const y      = e.clientY - rect.top  - size / 2;
    const ripple = document.createElement('span');

    Object.assign(ripple.style, {
      position:     'absolute',
      left:         `${x}px`,
      top:          `${y}px`,
      width:        `${size}px`,
      height:       `${size}px`,
      borderRadius: '50%',
      background:   'rgba(255,255,255,0.12)',
      transform:    'scale(0)',
      pointerEvents:'none',
      zIndex:       '20',
    });

    el.style.overflow = 'hidden';
    el.appendChild(ripple);

    ripple.animate(
      [{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }],
      { duration: 700, easing: 'ease-out', fill: 'forwards' }
    ).onfinish = () => ripple.remove();
  });
});

// ── CARD 3D TILT ────────────────────────────────────────────────
const tiltCards = document.querySelectorAll('.glass-card, [data-tilt]');

tiltCards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const cx   = (e.clientX - rect.left) / rect.width  - 0.5; // -0.5 to 0.5
    const cy   = (e.clientY - rect.top)  / rect.height - 0.5;

    card.style.transform  = `perspective(800px) rotateY(${cx * 8}deg) rotateX(${-cy * 8}deg) translateY(-4px)`;
    card.style.transition = 'transform 0.08s ease';
  });

  card.addEventListener('mouseleave', () => {
    card.style.transition = 'transform 0.5s var(--ease-spring)';
    card.style.transform  = '';
  });
});

// ── TYPEWRITER (home page name field) ──────────────────────────
const nameField = document.querySelector('#field-name-type');
if (nameField) {
  const text = nameField.dataset.text || 'Harold';
  nameField.textContent = '';
  let i = 0;
  const type = () => {
    if (i < text.length) {
      nameField.textContent += text[i++];
      setTimeout(type, 80);
    }
  };
  setTimeout(type, 600);
}

// ── PAGE TRANSITION OUT ─────────────────────────────────────────
document.querySelectorAll('a[href]').forEach(link => {
  const href = link.getAttribute('href');
  // Only intercept local .html links
  if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto')) return;

  link.addEventListener('click', (e) => {
    e.preventDefault();
    window.location.href = href;
  });
});

// When the Hobbies nav button is clicked from another page, set a flag
// so the hobbies page will attempt to autoplay its background audio on load.
document.querySelectorAll('.btn-hob').forEach(el => {
  el.addEventListener('click', () => {
    try { localStorage.setItem('hobbiesAudioPlaying', '1'); } catch (e) {}
  });
});

// Home ask button: set a flag so questions page opens the modal on load
document.querySelectorAll('#askBtn').forEach(el => {
  el.addEventListener('click', () => {
    try { localStorage.setItem('openVisitorModal', '1'); } catch (e) {}
    window.location.href = 'visitor_questions.html';
  });
});

// Page entrance - keep everything visible
document.body.style.opacity = '1';
document.body.style.transition = 'opacity 0.5s ease';

console.log('%c✦ Harold\'s personal site · built with curiosity', 'color:#f4a261;font-size:13px;font-weight:bold;');

/* ── HOBBIES PAGE AUDIO CONTROL ───────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  if (!document.body.classList.contains('page-hob')) return;
  const audio = document.getElementById('audiomusic');
  const btn = document.getElementById('audioToggle');
  const status = document.getElementById('audioStatus');

  if (audio && btn && status) {
    audio.loop = true;
    audio.preload = 'auto';

    const updateUI = () => {
      const playing = !audio.paused && !audio.ended;
      btn.textContent = playing ? 'Pause' : 'Play';
      btn.setAttribute('aria-pressed', String(playing));
      status.textContent = playing ? 'Playing' : 'Paused';
    };

    const tryPlay = async () => {
      try {
        await audio.play();
        updateUI();
      } catch (err) {
        updateUI();
      }
    };

    btn.addEventListener('click', async () => {
      try {
        if (audio.paused) await audio.play(); else audio.pause();
      } catch (e) {}
      updateUI();
      try { localStorage.setItem('hobbiesAudioPlaying', audio && !audio.paused ? '1' : '0'); } catch (e) {}
    });

    audio.addEventListener('play', updateUI);
    audio.addEventListener('pause', updateUI);

    setTimeout(() => {
      try {
        const pref = localStorage.getItem('hobbiesAudioPlaying');
        if (pref === '1') tryPlay(); else updateUI();
      } catch (e) { tryPlay(); }
    }, 300);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) audio.pause(); else {
        try { const pref = localStorage.getItem('hobbiesAudioPlaying'); if (pref === '1') tryPlay(); } catch (e) {}
      }
    });

    window.addEventListener('pagehide', () => audio.pause());

    ['click', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, tryPlay, { once: true }));
  }
});

/* ── QUESTIONS: Add visitor-submitted questions (requires name) ───────────────── */
document.addEventListener('DOMContentLoaded', () => {
  if (!document.body.classList.contains('page-qst')) return;

  const modal = document.getElementById('qstModal');
  const modalBackdrop = document.getElementById('qstModalBackdrop');
  const modalClose = document.getElementById('qstModalClose');
  const addCard = document.querySelector('.qst-card--add');
  const submitBtn = document.getElementById('qstSubmit');
  const cancelBtn = document.getElementById('qstCancel');
  const nameInput = document.getElementById('qstName');
  const textInput = document.getElementById('qstText');
  const errorEl = document.getElementById('qstError');
  const grid = document.querySelector('.qst-grid');

  const STORAGE_KEY = 'customQuestions';

  const openModal = () => { modal.setAttribute('aria-hidden', 'false'); nameInput.focus(); };
  const closeModal = () => { modal.setAttribute('aria-hidden', 'true'); errorEl.textContent = ''; nameInput.value = ''; textInput.value = ''; };

  if (addCard) addCard.addEventListener('click', openModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (cancelBtn) cancelBtn.addEventListener('click', (e) => { e.preventDefault(); closeModal(); });

  const formatNum = (n) => String(n).padStart(2, '0');

  const makeCardNode = (name, question, reflection) => {
    const card = document.createElement('div');
    card.className = 'qst-card glass-card reveal';
    card.innerHTML = `
      <span class="qst-mark">"</span>
      <p class="qst-question">${escapeHtml(question)}</p>
      <div class="qst-author">— ${escapeHtml(name)}</div>
      <div class="qst-reflection"><p>${escapeHtml(reflection || '')}</p></div>
      <span class="qst-num"></span>
    `;
    return card;
  };

  const escapeHtml = (s) => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const appendQuestion = (name, question, reflection) => {
    const existing = grid.querySelectorAll('.qst-card:not(.qst-card--add)');
    const num = existing.length + 1;
    const card = makeCardNode(name, question, reflection);
    const numEl = card.querySelector('.qst-num');
    numEl.textContent = formatNum(num);
    // Insert before the add-card so add remains last
    if (addCard && addCard.parentNode) addCard.parentNode.insertBefore(card, addCard);
    else grid.appendChild(card);
    card.classList.add('visible');
  };

  const loadSaved = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return;
      arr.forEach(item => appendQuestion(item.name, item.question, item.reflection));
    } catch (e) {}
  };

  const saveQuestion = (obj) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      arr.push(obj);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    } catch (e) {}
  };

    submitBtn.addEventListener('click', (e) => {
    e.preventDefault();
    let name = (nameInput.value || '').trim();
    const question = (textInput.value || '').trim();
    if (!question) { errorEl.textContent = 'Please enter a question.'; textInput.focus(); return; }
    if (!name) name = 'Anonymous';
    appendQuestion(name, question, '');
    saveQuestion({ name, question, reflection: '' });
    closeModal();
  });

  // initialize
  loadSaved();
  // If navigated from home CTA, open modal once
  try {
    const flag = localStorage.getItem('openQuestionModal');
    if (flag === '1') { openModal(); localStorage.removeItem('openQuestionModal'); }
  } catch (e) {}
});

/* ── VISITOR QUESTIONS (anonymous, public-local) ───────────────── */
document.addEventListener('DOMContentLoaded', () => {
  if (!document.body.classList.contains('page-visitor')) return;

  const modal = document.getElementById('visitorModal');
  const modalBackdrop = document.getElementById('visitorModalBackdrop');
  const modalClose = document.getElementById('visitorModalClose');
  const addCard = document.querySelector('.qst-card--add');
  const submitBtn = document.getElementById('visitorSubmit');
  const cancelBtn = document.getElementById('visitorCancel');
  const textInput = document.getElementById('visitorQText');
  const errorEl = document.getElementById('visitorError');
  const grid = document.querySelector('.qst-grid');

  const STORAGE_KEY = 'visitorQuestions';

  const openModal = () => { modal.setAttribute('aria-hidden', 'false'); textInput.focus(); };
  const closeModal = () => { modal.setAttribute('aria-hidden', 'true'); errorEl.textContent = ''; textInput.value = ''; };

  if (addCard) addCard.addEventListener('click', openModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (cancelBtn) cancelBtn.addEventListener('click', (e) => { e.preventDefault(); closeModal(); });

  const formatNum = (n) => String(n).padStart(2, '0');
  const escapeHtml = (s) => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const makeCardNode = (question) => {
    const card = document.createElement('div');
    card.className = 'qst-card glass-card reveal';
    card.innerHTML = `
      <span class="qst-mark">"</span>
      <p class="qst-question">${escapeHtml(question)}</p>
      <div class="qst-author">— Anonymous</div>
      <span class="qst-num"></span>
    `;
    return card;
  };

  const appendQuestion = (question) => {
    const existing = grid.querySelectorAll('.qst-card:not(.qst-card--add)');
    const num = existing.length + 1;
    const card = makeCardNode(question);
    const numEl = card.querySelector('.qst-num');
    numEl.textContent = formatNum(num);
    if (addCard && addCard.parentNode) addCard.parentNode.insertBefore(card, addCard);
    else grid.appendChild(card);
    card.classList.add('visible');
  };

  const loadSaved = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return;
      arr.forEach(item => appendQuestion(item.question));
    } catch (e) {}
  };

  const saveQuestion = (obj) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      arr.push(obj);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    } catch (e) {}
  };

  submitBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const question = (textInput.value || '').trim();
    if (!question) { errorEl.textContent = 'Please enter a question.'; textInput.focus(); return; }
    appendQuestion(question);
    saveQuestion({ question, ts: Date.now() });
    closeModal();
  });

  loadSaved();
  try {
    const flag = localStorage.getItem('openVisitorModal');
    if (flag === '1') { openModal(); localStorage.removeItem('openVisitorModal'); }
  } catch (e) {}
});
