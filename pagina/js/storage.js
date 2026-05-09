/**
 * Storage Adapter para la aplicación.
 * Utiliza LocalStorage para metadata y IndexedDB (via abstracción manual) para las fotos en base64,
 * para evitar los límites de cuota de LocalStorage (usualmente ~5MB).
 * Diseñado para ser fácilmente reemplazable por Firebase/Supabase en el futuro.
 */

const STORAGE_KEY = 'moms_memories_data';
const DB_NAME = 'MomsMemoriesDB';
const STORE_NAME = 'photos';

const defaultData = {
  memories: [],
  achievements: [], // IDs de logros desbloqueados
  createdAt: new Date().toISOString()
};

const StorageAdapter = {
  db: null,

  // Inicializar IndexedDB para fotos
  initDB: function() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      
      request.onerror = (event) => {
        console.error("Error IndexedDB:", event);
        reject("Error inicializando BD");
      };
      
      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
    });
  },

  // Obtener todos los datos metadata (sin fotos)
  getData: function() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : { ...defaultData };
  },

  // Guardar metadata
  saveData: function(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  // Guardar una foto (base64) en IndexedDB y retorna el ID
  savePhoto: function(photoBase64, id) {
    return new Promise((resolve, reject) => {
      if (!this.db || !photoBase64) {
        resolve(null);
        return;
      }
      const transaction = this.db.transaction([STORE_NAME], "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(photoBase64, id);
      
      request.onsuccess = () => resolve(id);
      request.onerror = () => reject("Error guardando foto");
    });
  },

  // Obtener una foto por ID
  getPhoto: function(id) {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        resolve(null);
        return;
      }
      const transaction = this.db.transaction([STORE_NAME], "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject("Error obteniendo foto");
    });
  },

  // Eliminar una foto
  deletePhoto: function(id) {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        resolve();
        return;
      }
      const transaction = this.db.transaction([STORE_NAME], "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject("Error eliminando foto");
    });
  },

  // ==========================================
  // API Principal para la App
  // ==========================================

  // Obtener todos los recuerdos (con metadata pero sin cargar las fotos pesadas)
  getMemories: function() {
    return this.getData().memories;
  },

  // Guardar o actualizar un recuerdo
  saveMemory: async function(memory, photoBase64 = null) {
    const data = this.getData();
    let isNew = false;
    
    // Si no tiene ID, es nuevo
    if (!memory.id) {
      memory.id = 'mem_' + Date.now().toString();
      memory.createdAt = new Date().toISOString();
      isNew = true;
    }

    // Si hay foto nueva, guardarla en IndexedDB
    if (photoBase64) {
      await this.savePhoto(photoBase64, memory.id);
      memory.hasPhoto = true;
    }

    if (isNew) {
      data.memories.push(memory);
    } else {
      const index = data.memories.findIndex(m => m.id === memory.id);
      if (index !== -1) {
        // Mantener propiedades antiguas que no se sobreescriben (ej: createdAt, hasPhoto)
        data.memories[index] = { ...data.memories[index], ...memory };
      }
    }

    // Ordenar por fecha descendente
    data.memories.sort((a, b) => new Date(b.date) - new Date(a.date));
    this.saveData(data);
    
    return memory;
  },

  // Eliminar un recuerdo
  deleteMemory: async function(id) {
    const data = this.getData();
    data.memories = data.memories.filter(m => m.id !== id);
    this.saveData(data);
    await this.deletePhoto(id);
  },

  // Obtener logros desbloqueados
  getUnlockedAchievements: function() {
    return this.getData().achievements || [];
  },

  // Desbloquear un logro
  unlockAchievement: function(achievementId) {
    const data = this.getData();
    if (!data.achievements) data.achievements = [];
    
    if (!data.achievements.includes(achievementId)) {
      data.achievements.push(achievementId);
      this.saveData(data);
      return true; // Se desbloqueó nuevo
    }
    return false; // Ya estaba desbloqueado
  }
};
