/**
 * Archivo principal que orquesta la aplicación
 * Version corregida - sin escapes de backtick
 */

document.addEventListener('DOMContentLoaded', async () => {
  // ==========================================
  // Inicializar Base de Datos
  // ==========================================
  try {
    await StorageAdapter.initDB();
  } catch (e) {
    console.warn("IndexedDB no disponible, las fotos pueden no guardarse.", e);
  }

  const memories = StorageAdapter.getMemories();

  // ==========================================
  // Partículas de fondo (Pétalos / Corazones)
  // ==========================================
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');
  const numParticles = window.innerWidth < 768 ? 15 : 30;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class Particle {
    constructor(randomY) {
      this.reset();
      if (randomY) this.y = Math.random() * canvas.height;
    }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = canvas.height + Math.random() * 100;
      this.size = Math.random() * 8 + 3;
      this.speed = Math.random() * 1 + 0.5;
      this.opacity = Math.random() * 0.5 + 0.2;
      this.color = Math.random() > 0.5 ? '232, 143, 177' : '255, 182, 193';
      this.sway = Math.random() * 2;
      this.swaySpeed = Math.random() * 0.02;
      this.angle = Math.random() * Math.PI * 2;
    }
    update() {
      this.y -= this.speed;
      this.angle += this.swaySpeed;
      this.x += Math.sin(this.angle) * this.sway;
      if (this.y < -50) this.reset();
    }
    draw() {
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + this.color + ', ' + this.opacity + ')';
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(' + this.color + ', ' + this.opacity + ')';
      ctx.fill();
      ctx.restore();
    }
  }

  const particles = [];
  for (let i = 0; i < numParticles; i++) {
    particles.push(new Particle(true));
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  // ==========================================
  // Transición y lógica del GATE (puerta bloqueada)
  // ==========================================
  const btnOpenGift  = document.getElementById('btn-open-gift');
  const welcomeScreen = document.getElementById('welcome-screen');
  const gateScreen   = document.getElementById('gate-screen');
  const appScreen    = document.getElementById('app-screen');

  // Fecha objetivo: 10 de Mayo 2026, medianoche local
  const TARGET = new Date('2026-05-10T00:00:00').getTime();

  function isUnlocked() {
    return Date.now() >= TARGET;
  }

  // Muestra la app (se llama cuando el contador llega a 0 o si ya pasó la fecha)
  function enterApp() {
    // Ocultar gate con animación
    gateScreen.classList.add('gate-unlocking');
    setTimeout(() => {
      gateScreen.classList.remove('visible');
      gateScreen.classList.remove('gate-unlocking');
      appScreen.style.opacity = '1';
      appScreen.style.pointerEvents = 'auto';
      // Confeti de celebración al entrar
      AchievementsSystem.fireConfetti();
    }, 1300);
  }

  // Al hacer clic en "Abrir regalo"
  btnOpenGift.addEventListener('click', () => {
    // Fade out pantalla de bienvenida
    welcomeScreen.style.opacity = '0';
    welcomeScreen.style.pointerEvents = 'none';

    setTimeout(() => {
      welcomeScreen.style.display = 'none';

      if (isUnlocked()) {
        // Ya pasó la fecha → entrar directo a la app
        appScreen.style.opacity = '1';
        appScreen.style.pointerEvents = 'auto';
      } else {
        // Todavía no → mostrar el gate con contador
        gateScreen.classList.add('visible');
        startGateCountdown();
      }
    }, 600);
  });

  // Contador del gate — se actualiza cada segundo
  function startGateCountdown() {
    const dEl = document.getElementById('gate-days');
    const hEl = document.getElementById('gate-hours');
    const mEl = document.getElementById('gate-mins');
    const sEl = document.getElementById('gate-secs');

    function tick() {
      const diff = TARGET - Date.now();

      if (diff <= 0) {
        // ¡Llegó la hora! Desbloquear
        dEl.textContent = '00';
        hEl.textContent = '00';
        mEl.textContent = '00';
        sEl.textContent = '00';
        // Cambiar el candado a desbloqueado con pequeño delay dramático
        const lock = document.getElementById('gate-lock');
        if (lock) {
          setTimeout(() => {
            lock.textContent = '🔓';
          }, 300);
        }
        setTimeout(enterApp, 1000);
        return; // Detener el loop
      }

      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);

      dEl.textContent = String(d).padStart(2, '0');
      hEl.textContent = String(h).padStart(2, '0');
      mEl.textContent = String(m).padStart(2, '0');
      sEl.textContent = String(s).padStart(2, '0');

      setTimeout(tick, 1000);
    }

    tick(); // Ejecutar inmediatamente
  }


  const navBtns = document.querySelectorAll('.nav-btn');
  const sections = document.querySelectorAll('.app-section');

  navBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      // Usar 'this' en vez de e.target para evitar capturar el span hijo
      navBtns.forEach(b => b.classList.remove('active'));
      sections.forEach(s => s.classList.remove('active-section'));
      this.classList.add('active');
      const sectionId = this.dataset.section;
      const target = document.getElementById(sectionId);
      if (target) target.classList.add('active-section');
      if (sectionId === 'gallery-section') GallerySystem.render();
      if (sectionId === 'progress-section') AchievementsSystem.renderProgress(StorageAdapter.getMemories());
    });
  });

  // Botones de modales
  document.getElementById('btn-add-memory').onclick = () => GallerySystem.openModal();
  document.getElementById('btn-open-form').onclick = () => GallerySystem.openModal();
  document.getElementById('btn-close-modal').onclick = () => GallerySystem.closeModal();
  document.getElementById('btn-close-view').onclick = () => {
    document.getElementById('view-modal').classList.add('hidden');
  };

  // ==========================================
  // Inicializar Módulos
  // ==========================================
  LettersSystem.renderGrid();
  await GallerySystem.init();
  AchievementsSystem.renderProgress(memories);

  // ==========================================
  // Contador Regresivo — 10 de Mayo 2026
  // ==========================================
  const targetDate = new Date('2026-05-10T00:00:00').getTime();

  const daysEl   = document.querySelector('#cd-days .cd-number');
  const hoursEl  = document.querySelector('#cd-hours .cd-number');
  const minsEl   = document.querySelector('#cd-mins .cd-number');
  const secsEl   = document.querySelector('#cd-secs .cd-number');
  const cdDisplay  = document.getElementById('countdown-display');
  const cdFinished = document.getElementById('countdown-finished');

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance <= 0) {
      // Mostrar mensaje de llegó el momento
      if (cdDisplay && !cdDisplay.classList.contains('hidden')) {
        cdDisplay.classList.add('hidden');
        if (cdFinished) cdFinished.classList.remove('hidden');
        AchievementsSystem.fireConfetti();
      }
      return;
    }

    const d = Math.floor(distance / 86400000);
    const h = Math.floor((distance % 86400000) / 3600000);
    const m = Math.floor((distance % 3600000) / 60000);
    const s = Math.floor((distance % 60000) / 1000);

    if (daysEl)  daysEl.textContent  = String(d).padStart(2, '0');
    if (hoursEl) hoursEl.textContent = String(h).padStart(2, '0');
    if (minsEl)  minsEl.textContent  = String(m).padStart(2, '0');
    if (secsEl)  secsEl.textContent  = String(s).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ==========================================
  // Música generativa (Web Audio API)
  // ==========================================
  let isMusicPlaying = false;
  let audioCtx = null;
  const btnMusic = document.getElementById('btn-music');

  function playMusicBox() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (isMusicPlaying) return;
    isMusicPlaying = true;

    const notes = [
      261.63, 329.63, 392.00, 523.25, 659.25,
      349.23, 440.00, 523.25, 698.46,
      392.00, 493.88, 587.33, 783.99
    ];

    function playNote() {
      if (!isMusicPlaying) return;
      const time = audioCtx.currentTime;
      const osc  = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(notes[Math.floor(Math.random() * notes.length)], time);
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.05, time + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 2.5);
      osc.start(time);
      osc.stop(time + 3);
      setTimeout(playNote, Math.random() * 800 + 400);
    }
    playNote();
  }

  if (btnMusic) {
    btnMusic.addEventListener('click', () => {
      if (!isMusicPlaying) {
        playMusicBox();
        btnMusic.textContent = '🔊';
      } else {
        isMusicPlaying = false;
        btnMusic.textContent = '🎵';
      }
    });
  }
});
