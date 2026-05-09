/**
 * Sistema de Logros y Progreso
 */

const ALL_ACHIEVEMENTS = [
  { id: 'first_mem', title: 'Primer Recuerdo', desc: 'Has guardado tu primer recuerdo ❤️', icon: '🌱' },
  { id: 'seven_mem', title: 'Una semana de amor', desc: '7 recuerdos guardados', icon: '🌸' },
  { id: 'thirty_mem', title: 'Un mes de historia', desc: '30 recuerdos guardados', icon: '📅' },
  { id: 'hundred_mem', title: 'Cien momentos', desc: '100 recuerdos guardados', icon: '💯' },
  { id: 'first_xmas', title: 'Navidad guardada', desc: 'Primera foto de Navidad', icon: '🎄' },
  { id: 'first_bday', title: 'Cumpleaños registrado', desc: 'Primera foto de Cumpleaños', icon: '🎂' },
  { id: 'first_letter', title: 'Primera carta escrita', desc: 'Primer recuerdo con carta', icon: '💌' },
  { id: 'first_family', title: 'Recuerdo familiar', desc: 'Primera foto de Familia', icon: '👨‍👩‍👧' },
  { id: 'first_grad', title: 'Graduación recordada', desc: 'Primera Graduación guardada', icon: '🎓' },
  { id: 'album_complete', title: 'Álbum Completo', desc: '¡365 recuerdos guardados!', icon: '🏆' }
];

const AchievementsSystem = {
  // Evalúa si se cumplió algún logro basado en la base de datos actual
  checkAchievements: function(memories) {
    if (!memories || memories.length === 0) return [];
    
    let unlockedNow = [];
    
    // Logros por cantidad
    if (memories.length >= 1) this.tryUnlock('first_mem', unlockedNow);
    if (memories.length >= 7) this.tryUnlock('seven_mem', unlockedNow);
    if (memories.length >= 30) this.tryUnlock('thirty_mem', unlockedNow);
    if (memories.length >= 100) this.tryUnlock('hundred_mem', unlockedNow);
    if (memories.length >= 365) this.tryUnlock('album_complete', unlockedNow);
    
    // Logros por categoría
    if (memories.some(m => m.category === 'navidad')) this.tryUnlock('first_xmas', unlockedNow);
    if (memories.some(m => m.category === 'cumpleanos')) this.tryUnlock('first_bday', unlockedNow);
    if (memories.some(m => m.category === 'familia')) this.tryUnlock('first_family', unlockedNow);
    if (memories.some(m => m.category === 'graduaciones')) this.tryUnlock('first_grad', unlockedNow);
    
    // Logros por contenido
    if (memories.some(m => m.letter && m.letter.trim() !== '')) this.tryUnlock('first_letter', unlockedNow);
    
    return unlockedNow;
  },
  
  // Intenta desbloquear y si es nuevo, lo agrega a la lista de desbloqueados ahora
  tryUnlock: function(id, list) {
    if (StorageAdapter.unlockAchievement(id)) {
      const ach = ALL_ACHIEVEMENTS.find(a => a.id === id);
      if (ach) list.push(ach);
    }
  },
  
  // Renderiza la vista de logros
  renderProgress: function(memories) {
    const total = 365;
    const current = memories.length;
    
    // 1. Update Strip Progress
    const psCount = document.getElementById('ps-count');
    const psBar = document.getElementById('ps-bar');
    if (psCount) psCount.textContent = `${current} de ${total} recuerdos guardados`;
    if (psBar) {
      const percent = Math.min((current / total) * 100, 100);
      psBar.style.width = `${percent}%`;
    }
    
    // 2. Update Circle Progress
    const pcNum = document.getElementById('pc-number');
    const pcFill = document.getElementById('pc-fill');
    if (pcNum) pcNum.textContent = current;
    if (pcFill) {
      // 502 is circumference (2 * pi * 80)
      const offset = 502 - (502 * Math.min(current/total, 1));
      pcFill.style.strokeDashoffset = offset;
    }
    
    // 3. Update Stats
    const unlockedIds = StorageAdapter.getUnlockedAchievements();
    const photosCount = memories.filter(m => m.hasPhoto).length;
    const uniqueCats = new Set(memories.map(m => m.category)).size;
    
    document.getElementById('stat-photos').textContent = photosCount;
    document.getElementById('stat-cats').textContent = uniqueCats;
    document.getElementById('stat-achievements').textContent = unlockedIds.length;
    
    // 4. Render Grid
    const grid = document.getElementById('achievements-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    ALL_ACHIEVEMENTS.forEach(ach => {
      const isUnlocked = unlockedIds.includes(ach.id);
      const el = document.createElement('div');
      el.className = `ach-card ${isUnlocked ? 'unlocked' : 'locked'}`;
      
      el.innerHTML = `
        <div class="ach-icon">${ach.icon}</div>
        <div class="ach-title">${ach.title}</div>
        <div class="ach-desc">${ach.desc}</div>
      `;
      
      grid.appendChild(el);
    });
  },
  
  // Muestra el popup de logro desbloqueado
  showPopup: function(achievement) {
    const popup = document.getElementById('achievement-popup');
    document.getElementById('ap-icon').textContent = achievement.icon;
    document.getElementById('ap-title').textContent = achievement.title;
    document.getElementById('ap-desc').textContent = achievement.desc;
    
    popup.classList.add('show');
    this.fireConfetti();
    
    // Reproducir sonido simple
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 1);
    } catch(e) { console.log('Audio no soportado'); }
    
    setTimeout(() => {
      popup.classList.remove('show');
    }, 4000);
  },
  
  fireConfetti: function() {
    // Simple confetti using canvas
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    
    const particles = [];
    const colors = ['#e88fb1', '#d4af37', '#800020', '#ffffff', '#ffb6c1'];
    
    for(let i=0; i<100; i++) {
      particles.push({
        x: canvas.width / 2,
        y: canvas.height - 100,
        r: Math.random() * 6 + 2,
        dx: Math.random() * 20 - 10,
        dy: Math.random() * -20 - 10,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    
    let frame = 0;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let active = false;
      
      particles.forEach(p => {
        p.x += p.dx;
        p.y += p.dy;
        p.dy += 0.5; // gravity
        
        if (p.y < canvas.height) {
          active = true;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        }
      });
      
      if (active && frame < 200) {
        frame++;
        requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    draw();
  }
};
