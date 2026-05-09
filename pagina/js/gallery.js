/**
 * Lógica de la Galería y Formulario de Recuerdos
 */

const GallerySystem = {
  currentFilter: 'all',
  searchQuery: '',
  memories: [],
  
  init: async function() {
    this.memories = StorageAdapter.getMemories();
    this.setupForm();
    this.setupFilters();
    this.render();
  },

  // ==========================================
  // Formulario y subida de fotos
  // ==========================================
  setupForm: function() {
    const form = document.getElementById('memory-form');
    const photoInput = document.getElementById('photo-input');
    const uploadArea = document.getElementById('photo-upload-area');
    
    // Abrir selector de archivos al hacer clic en el área
    uploadArea.addEventListener('click', () => {
      photoInput.click();
    });

    // Previsualización de la foto
    photoInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const preview = document.getElementById('photo-preview');
          preview.src = e.target.result;
          preview.classList.remove('hidden');
          document.getElementById('pu-placeholder').classList.add('hidden');
          
          // Guardar base64 temporalmente en un data attribute del form para usarlo al guardar
          form.dataset.tempPhoto = e.target.result;
        };
        reader.readAsDataURL(file);
      }
    });

    // Guardar recuerdo
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const title = document.getElementById('mem-title').value;
      const date = document.getElementById('mem-date').value;
      const category = document.getElementById('mem-category').value;
      
      if (!title || !date || !category) {
        this.showToast('Por favor completa los campos obligatorios.', true);
        return;
      }
      
      const btn = form.querySelector('.btn-save-memory');
      const originalText = btn.innerHTML;
      btn.innerHTML = 'Guardando...';
      btn.disabled = true;

      const emotionInput = document.querySelector('input[name="emotion"]:checked');
      
      const memoryData = {
        id: document.getElementById('mem-edit-id').value || null,
        title,
        date,
        category,
        desc: document.getElementById('mem-desc').value,
        letter: document.getElementById('mem-letter').value,
        emotion: emotionInput ? emotionInput.value : null
      };

      const photoBase64 = form.dataset.tempPhoto || null;
      
      try {
        await StorageAdapter.saveMemory(memoryData, photoBase64);
        
        // Actualizar estado local
        this.memories = StorageAdapter.getMemories();
        
        // Revisar logros
        const unlockedNow = AchievementsSystem.checkAchievements(this.memories);
        
        this.showToast('¡Recuerdo guardado con éxito!');
        this.closeModal();
        this.render();
        AchievementsSystem.renderProgress(this.memories);
        
        // Mostrar popup si hubo logro nuevo
        if (unlockedNow.length > 0) {
          setTimeout(() => {
            AchievementsSystem.showPopup(unlockedNow[0]);
          }, 500);
        }
        
      } catch (err) {
        console.error(err);
        this.showToast('Error al guardar el recuerdo.', true);
      } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
      }
    });
  },

  openModal: function(memory = null) {
    const modal = document.getElementById('memory-modal');
    const form = document.getElementById('memory-form');
    form.reset();
    form.dataset.tempPhoto = '';
    
    document.getElementById('photo-preview').classList.add('hidden');
    document.getElementById('photo-preview').src = '';
    document.getElementById('pu-placeholder').classList.remove('hidden');
    
    if (memory) {
      document.getElementById('mem-edit-id').value = memory.id;
      document.getElementById('mem-title').value = memory.title;
      document.getElementById('mem-date').value = memory.date;
      document.getElementById('mem-category').value = memory.category;
      document.getElementById('mem-desc').value = memory.desc || '';
      document.getElementById('mem-letter').value = memory.letter || '';
      
      if (memory.emotion) {
        const radio = document.querySelector(`input[name="emotion"][value="${memory.emotion}"]`);
        if (radio) radio.checked = true;
      }
      
      if (memory.hasPhoto) {
        StorageAdapter.getPhoto(memory.id).then(photo => {
          if (photo) {
            document.getElementById('photo-preview').src = photo;
            document.getElementById('photo-preview').classList.remove('hidden');
            document.getElementById('pu-placeholder').classList.add('hidden');
          }
        });
      }
    } else {
      document.getElementById('mem-edit-id').value = '';
    }
    
    modal.classList.remove('hidden');
  },

  closeModal: function() {
    document.getElementById('memory-modal').classList.add('hidden');
  },

  // ==========================================
  // Renderizado y Filtros
  // ==========================================
  setupFilters: function() {
    const tabs = document.querySelectorAll('.filter-tab');
    const searchInput = document.getElementById('search-input');
    
    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        tabs.forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        this.currentFilter = e.target.dataset.cat;
        this.render();
      });
    });
    
    searchInput.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase();
      this.render();
    });
  },

  getCategoryLabel: function(val) {
    const select = document.getElementById('mem-category');
    const option = select ? select.querySelector(`option[value="${val}"]`) : null;
    return option ? option.textContent : val;
  },

  getEmotionIcon: function(val) {
    const map = {
      alegria: '😊', amor: '❤️', nostalgia: '🥹',
      orgullo: '🌟', paz: '🕊', gratitud: '🙏'
    };
    return map[val] || '';
  },

  render: function() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    let filtered = this.memories;
    
    // Filter by Category
    if (this.currentFilter !== 'all') {
      filtered = filtered.filter(m => m.category === this.currentFilter);
    }
    
    // Filter by Search
    if (this.searchQuery) {
      filtered = filtered.filter(m => 
        m.title.toLowerCase().includes(this.searchQuery) ||
        (m.desc && m.desc.toLowerCase().includes(this.searchQuery))
      );
    }

    // Render Filled Memories
    filtered.forEach(memory => {
      const el = document.createElement('div');
      el.className = 'mem-card anim-fade-in theme-' + memory.category;
      
      const dateStr = new Date(memory.date).toLocaleDateString('es-ES', {
        year: 'numeric', month: 'long', day: 'numeric'
      });
      
      el.innerHTML = `
        <div class="mem-img-wrap">
          <img class="mem-img" src="" alt="Recuerdo" id="img-${memory.id}" />
        </div>
        <div class="mem-content">
          <div class="mem-date">${dateStr}</div>
          <div class="mem-title">${memory.title}</div>
          <div class="mem-footer">
            <span class="mem-cat">${this.getCategoryLabel(memory.category)}</span>
            <div class="mem-actions">
              <button class="mem-btn-icon edit" title="Editar" data-id="${memory.id}">✏️</button>
              <button class="mem-btn-icon delete" title="Eliminar" data-id="${memory.id}">🗑️</button>
            </div>
          </div>
        </div>
      `;
      
      // Evento de ver detalle
      el.querySelector('.mem-img-wrap').onclick = () => this.viewMemory(memory);
      el.querySelector('.mem-title').onclick = () => this.viewMemory(memory);
      
      // Eventos de acciones
      el.querySelector('.edit').onclick = (e) => {
        e.stopPropagation();
        this.openModal(memory);
      };
      
      el.querySelector('.delete').onclick = async (e) => {
        e.stopPropagation();
        if (confirm('¿Estás seguro de que quieres eliminar este recuerdo?')) {
          await StorageAdapter.deleteMemory(memory.id);
          this.memories = StorageAdapter.getMemories();
          this.render();
          AchievementsSystem.renderProgress(this.memories);
          this.showToast('Recuerdo eliminado');
        }
      };
      
      grid.appendChild(el);
      
      // Cargar la foto asincrónicamente
      if (memory.hasPhoto) {
        StorageAdapter.getPhoto(memory.id).then(photo => {
          const imgEl = document.getElementById(`img-${memory.id}`);
          if (imgEl && photo) {
            imgEl.src = photo;
          } else if (imgEl) {
            imgEl.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%23ccc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>';
          }
        });
      } else {
        const imgEl = document.getElementById(`img-${memory.id}`);
        if(imgEl) {
            imgEl.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%23ccc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>';
        }
      }
    });

    // Render Empty Slots if no search/filter active and total is less than 365
    if (this.currentFilter === 'all' && !this.searchQuery) {
      const emptySlots = 365 - this.memories.length;
      const displayEmpty = Math.min(emptySlots, 10); // Mostrar solo unos pocos para no saturar el DOM
      
      for(let i=0; i<displayEmpty; i++) {
        const el = document.createElement('div');
        el.className = 'mem-card-empty anim-fade-in';
        el.onclick = () => this.openModal();
        el.innerHTML = `
          <div class="mce-icon">+</div>
          <div>Agregar Recuerdo</div>
        `;
        grid.appendChild(el);
      }
    }
    
    // Actualizar cuenta global
    const psCount = document.getElementById('ps-count');
    if (psCount && this.currentFilter === 'all' && !this.searchQuery) {
      psCount.textContent = `${this.memories.length} de 365 recuerdos guardados`;
    }
  },

  // ==========================================
  // Vista Detalle
  // ==========================================
  viewMemory: async function(memory) {
    const modal = document.getElementById('view-modal');
    const content = document.getElementById('view-content');
    
    const dateStr = new Date(memory.date).toLocaleDateString('es-ES', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    
    let photoHtml = '';
    if (memory.hasPhoto) {
      const photo = await StorageAdapter.getPhoto(memory.id);
      if (photo) {
        photoHtml = `
          <div class="vm-img-wrap">
            <img class="vm-img" src="${photo}" alt="Recuerdo" />
          </div>
        `;
      }
    }
    
    let letterHtml = '';
    if (memory.letter) {
      letterHtml = `
        <div style="margin-bottom: 1rem; color: var(--color-text-light); font-style: italic;">Carta para ti:</div>
        <div class="vm-letter">${memory.letter.replace(/\n/g, '<br>')}</div>
      `;
    }
    
    content.innerHTML = `
      <div class="theme-${memory.category}">
        ${photoHtml}
        <div class="vm-content">
          <div class="vm-header">
            <div>
              <h2 class="vm-title">${memory.title}</h2>
              <div class="vm-meta">
                <span>📅 ${dateStr}</span>
                <span>🏷 ${this.getCategoryLabel(memory.category)}</span>
              </div>
            </div>
            ${memory.emotion ? `<div class="vm-emotion">${this.getEmotionIcon(memory.emotion)}</div>` : ''}
          </div>
          
          ${memory.desc ? `<div class="vm-desc">${memory.desc.replace(/\n/g, '<br>')}</div>` : ''}
          ${letterHtml}
        </div>
      </div>
    `;
    
    modal.classList.remove('hidden');
  },

  // ==========================================
  // Utils
  // ==========================================
  showToast: function(message, isError = false) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.style.background = isError ? '#ff4d4f' : 'var(--color-primary-dark)';
    
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
};
