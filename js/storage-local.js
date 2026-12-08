/**
 * Quick Sketch Pro (Public Local Edition) - Storage & Local Folder Sync Module
 * - IndexedDB QuickSketchProjectDB v2 (FolderHandles)
 * - File System Access API (showDirectoryPicker) local folder sync
 * - Manual save / load only (beforeunload dirty guard)
 * - Zero external network requests (local_folder / local_draft only)
 */
(function (global) {
  'use strict';

  const DB_NAME = 'QuickSketchProjectDB';
  const DB_VERSION = 2;
  const STORE_HANDLES = 'FolderHandles';
  const STORE_DRAFTS = 'ProjectDrafts';
  const HANDLE_KEY_LAST_DIR = 'lastProjectDir';

  const LS_ACTIVE_SOURCE = 'qs_active_source';

  let dbPromise = null;
  let lifecycleBound = false;

  let localDirHandle = null;
  let localFileHandle = null;

  const listeners = new Set();

  const callbacks = {
    getCurrentMeta: null,
    onStatusChange: null
  };

  function normalizeSourceType(val) {
    return val === 'local_folder' ? 'local_folder' : 'local_draft';
  }

  const state = {
    activeSource: normalizeSourceType(readLocalStorage(LS_ACTIVE_SOURCE)),
    currentFileName: null,
    isDirty: false,
    lastError: null
  };

  // --- Safe Storage Helpers ---
  function readLocalStorage(key) {
    try {
      return global.localStorage ? global.localStorage.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function writeLocalStorage(key, value) {
    try {
      if (!global.localStorage) return;
      if (value === null || value === undefined || value === '') {
        global.localStorage.removeItem(key);
      } else {
        global.localStorage.setItem(key, String(value));
      }
    } catch (_) {}
  }

  // --- Environment & Status ---
  function isOnline() {
    return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  }

  function isLocalFolderSupported() {
    return typeof global.showDirectoryPicker === 'function';
  }

  function computeMode() {
    if (state.activeSource === 'local_folder' && localDirHandle) {
      return 'local_folder';
    }
    return 'local_draft';
  }

  function getStatus() {
    return {
      mode: computeMode(),
      online: isOnline(),
      localFolderSupported: isLocalFolderSupported(),
      localFolderName: localDirHandle ? localDirHandle.name : null,
      activeSource: state.activeSource,
      currentFileName: state.currentFileName,
      isDirty: Boolean(state.isDirty),
      lastError: state.lastError
    };
  }

  function emitStatus() {
    const snapshot = getStatus();
    if (typeof callbacks.onStatusChange === 'function') {
      try { callbacks.onStatusChange(snapshot); } catch (err) { console.warn('[QSStorage] onStatusChange error:', err); }
    }
    listeners.forEach((fn) => {
      try { fn(snapshot); } catch (err) { console.warn('[QSStorage] subscriber error:', err); }
    });
    try {
      global.dispatchEvent(new CustomEvent('qs:storage-status', { detail: snapshot }));
    } catch (_) {}
  }

  function subscribe(listener) {
    if (typeof listener !== 'function') return function () {};
    listeners.add(listener);
    return function () { listeners.delete(listener); };
  }

  function setActiveSource(sourceType) {
    if (sourceType === 'local_folder' || sourceType === 'local_draft') {
      state.activeSource = sourceType;
      writeLocalStorage(LS_ACTIVE_SOURCE, sourceType);
      emitStatus();
    }
  }

  function setCurrentFileMeta(meta) {
    if (!meta || typeof meta !== 'object') return;
    if ('fileName' in meta) state.currentFileName = meta.fileName || null;
    if ('sourceType' in meta && (meta.sourceType === 'local_folder' || meta.sourceType === 'local_draft')) {
      state.activeSource = meta.sourceType;
      writeLocalStorage(LS_ACTIVE_SOURCE, meta.sourceType);
    }
    if ('localFileHandle' in meta) localFileHandle = meta.localFileHandle || null;
    if ('isDirty' in meta) state.isDirty = Boolean(meta.isDirty);
    emitStatus();
  }

  function getCurrentFileMeta() {
    return {
      fileName: state.currentFileName,
      sourceType: state.activeSource,
      localFileHandle: localFileHandle,
      isDirty: state.isDirty
    };
  }

  // --- IndexedDB (QuickSketchProjectDB v2) ---
  function openDB() {
    if (dbPromise) return dbPromise;
    if (!global.indexedDB) {
      return Promise.reject(new Error('IndexedDB is not supported in this browser.'));
    }
    dbPromise = new Promise((resolve, reject) => {
      const req = global.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_HANDLES)) {
          db.createObjectStore(STORE_HANDLES);
        }
        if (!db.objectStoreNames.contains(STORE_DRAFTS)) {
          db.createObjectStore(STORE_DRAFTS, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        db.onclose = () => {
          dbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => {
        dbPromise = null;
        reject(req.error || new Error('Failed to open IndexedDB'));
      };
    });
    return dbPromise;
  }

  async function idbGet(storeName, key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result !== undefined ? req.result : null);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbPut(storeName, value, key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = key !== undefined ? store.put(value, key) : store.put(value);
      req.onsuccess = () => resolve(value);
      req.onerror = () => reject(req.error);
    });
  }

  function setDirty(dirty) {
    state.isDirty = Boolean(dirty);
    emitStatus();
  }

  function formatTimestamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
  }

  function ensureJsonExtension(name) {
    const trimmed = String(name || '').trim();
    if (!trimmed) return `Workspace_${formatTimestamp()}.json`;
    return trimmed.toLowerCase().endsWith('.json') ? trimmed : `${trimmed}.json`;
  }

  // --- Local Folder Sync (showDirectoryPicker + FolderHandles) ---
  async function saveDirHandleToDB(handle) {
    try {
      await idbPut(STORE_HANDLES, handle, HANDLE_KEY_LAST_DIR);
    } catch (err) {
      console.warn('[QSStorage] saveDirHandleToDB failed:', err);
    }
  }

  async function getDirHandleFromDB() {
    try {
      return await idbGet(STORE_HANDLES, HANDLE_KEY_LAST_DIR);
    } catch (err) {
      console.warn('[QSStorage] getDirHandleFromDB failed:', err);
      return null;
    }
  }

  async function checkSavedLocalFolder() {
    if (!isLocalFolderSupported()) {
      return { supported: false, hasHandle: false, name: null, permission: 'unsupported', files: [] };
    }
    const savedHandle = await getDirHandleFromDB();
    if (!savedHandle) {
      localDirHandle = null;
      return { supported: true, hasHandle: false, name: null, permission: 'none', files: [] };
    }
    try {
      localDirHandle = savedHandle;
      const perm = await savedHandle.queryPermission({ mode: 'readwrite' });
      if (perm === 'granted') {
        const files = await listLocalFolderFiles();
        emitStatus();
        return { supported: true, hasHandle: true, name: savedHandle.name, permission: 'granted', files };
      }
      emitStatus();
      return { supported: true, hasHandle: true, name: savedHandle.name, permission: perm || 'prompt', files: [] };
    } catch (err) {
      return { supported: true, hasHandle: false, name: null, permission: 'error', error: err.message, files: [] };
    }
  }

  async function selectLocalFolder() {
    if (!isLocalFolderSupported()) {
      return { ok: false, reason: 'unsupported', message: '이 브라우저에서는 로컬 폴더 선택(File System Access API)을 지원하지 않습니다.' };
    }
    try {
      const handle = await global.showDirectoryPicker({ mode: 'readwrite' });
      localDirHandle = handle;
      await saveDirHandleToDB(handle);
      state.activeSource = 'local_folder';
      writeLocalStorage(LS_ACTIVE_SOURCE, 'local_folder');
      const files = await listLocalFolderFiles();
      emitStatus();
      return { ok: true, handle, name: handle.name, files };
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return { ok: false, aborted: true };
      }
      return { ok: false, error: err ? err.message : 'Folder selection failed' };
    }
  }

  async function restoreLocalFolderPermission() {
    if (!localDirHandle) {
      return { ok: false, reason: 'no_handle', message: '저장된 로컬 폴더 핸들이 없습니다.' };
    }
    try {
      const perm = await localDirHandle.requestPermission({ mode: 'readwrite' });
      if (perm === 'granted') {
        state.activeSource = 'local_folder';
        writeLocalStorage(LS_ACTIVE_SOURCE, 'local_folder');
        const files = await listLocalFolderFiles();
        emitStatus();
        return { ok: true, name: localDirHandle.name, permission: perm, files };
      }
      emitStatus();
      return { ok: false, permission: perm, message: '폴더 읽기/쓰기 권한이 거부되었습니다.' };
    } catch (err) {
      return { ok: false, error: err ? err.message : 'Permission request failed' };
    }
  }

  async function listLocalFolderFiles() {
    if (!localDirHandle) return [];
    try {
      const perm = await localDirHandle.queryPermission({ mode: 'readwrite' });
      if (perm !== 'granted') return [];
      const files = [];
      for await (const entry of localDirHandle.values()) {
        if (entry.kind === 'file' && entry.name.toLowerCase().endsWith('.json')) {
          const fileObj = await entry.getFile();
          files.push({
            name: entry.name,
            handle: entry,
            lastModified: fileObj.lastModified,
            size: fileObj.size,
            sourceType: 'local_folder'
          });
        }
      }
      files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
      return files;
    } catch (err) {
      console.warn('[QSStorage] listLocalFolderFiles failed:', err);
      return [];
    }
  }

  async function loadLocalFolderFile(fileHandle) {
    if (!fileHandle) {
      return { ok: false, message: '유효하지 않은 파일 핸들입니다.' };
    }
    try {
      const file = await fileHandle.getFile();
      const text = await file.text();
      localFileHandle = fileHandle;
      setCurrentFileMeta({
        fileName: file.name,
        sourceType: 'local_folder',
        localFileHandle: fileHandle,
        isDirty: false
      });
      return { ok: true, name: file.name, text, lastModified: file.lastModified, handle: fileHandle };
    } catch (err) {
      return { ok: false, error: err ? err.message : '파일을 읽을 수 없습니다.' };
    }
  }

  async function saveLocalFolderFile(fileName, jsonString) {
    if (!localDirHandle) {
      return { ok: false, reason: 'no_folder', message: '연결된 로컬 프로젝트 폴더가 없습니다.' };
    }
    try {
      const perm = await localDirHandle.requestPermission({ mode: 'readwrite' });
      if (perm !== 'granted') {
        return { ok: false, reason: 'permission_denied', message: '로컬 폴더 쓰기 권한이 필요합니다.' };
      }
      const finalName = ensureJsonExtension(fileName);
      const handle = await localDirHandle.getFileHandle(finalName, { create: true });
      const writable = await handle.createWritable();
      await writable.write(jsonString);
      await writable.close();

      localFileHandle = handle;
      setCurrentFileMeta({
        fileName: finalName,
        sourceType: 'local_folder',
        localFileHandle: handle,
        isDirty: false
      });
      return { ok: true, fileName: finalName, handle };
    } catch (err) {
      return { ok: false, error: err ? err.message : '로컬 파일 저장에 실패했습니다.' };
    }
  }

  async function renameLocalFolderFile(fileHandle, oldName, newName) {
    if (!localDirHandle || !fileHandle) {
      return { ok: false, message: '연결된 로컬 폴더가 없습니다.' };
    }
    try {
      const perm = await localDirHandle.requestPermission({ mode: 'readwrite' });
      if (perm !== 'granted') {
        return { ok: false, reason: 'permission_denied', message: '권한이 필요합니다.' };
      }
      const newFileName = ensureJsonExtension(newName);
      const oldFile = await fileHandle.getFile();
      const content = await oldFile.text();
      const newHandle = await localDirHandle.getFileHandle(newFileName, { create: true });
      const writable = await newHandle.createWritable();
      await writable.write(content);
      await writable.close();
      await localDirHandle.removeEntry(oldName);

      if (state.currentFileName === oldName && state.activeSource === 'local_folder') {
        localFileHandle = newHandle;
        setCurrentFileMeta({ fileName: newFileName, localFileHandle: newHandle });
      }
      return { ok: true, oldName, newName: newFileName, handle: newHandle };
    } catch (err) {
      return { ok: false, error: err ? err.message : '파일 이름 변경에 실패했습니다.' };
    }
  }

  async function deleteLocalFolderFile(targetName) {
    if (!localDirHandle || !targetName) {
      return { ok: false, message: '연결된 로컬 폴더가 없습니다.' };
    }
    try {
      const perm = await localDirHandle.requestPermission({ mode: 'readwrite' });
      if (perm !== 'granted') {
        return { ok: false, reason: 'permission_denied', message: '권한이 필요합니다.' };
      }
      await localDirHandle.removeEntry(targetName);
      if (state.currentFileName === targetName && state.activeSource === 'local_folder') {
        localFileHandle = null;
        setCurrentFileMeta({ fileName: null, localFileHandle: null, isDirty: true });
      }
      return { ok: true, fileName: targetName };
    } catch (err) {
      return { ok: false, error: err ? err.message : '파일 삭제에 실패했습니다.' };
    }
  }

  // --- Lifecycle Guards (beforeunload, online/offline) ---
  function bindLifecycleListeners() {
    if (lifecycleBound) return;
    lifecycleBound = true;

    global.addEventListener('beforeunload', (e) => {
      if (state.isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    global.addEventListener('online', () => {
      emitStatus();
    });

    global.addEventListener('offline', () => {
      emitStatus();
    });
  }

  function init(options = {}) {
    if (typeof options.getCurrentMeta === 'function') callbacks.getCurrentMeta = options.getCurrentMeta;
    if (typeof options.onStatusChange === 'function') callbacks.onStatusChange = options.onStatusChange;

    bindLifecycleListeners();
    emitStatus();
    return getStatus();
  }

  bindLifecycleListeners();

  global.QSStorage = {
    // Lifecycle & Status
    init,
    getStatus,
    subscribe,
    setActiveSource,
    setCurrentFileMeta,
    getCurrentFileMeta,
    setDirty,
    isOnline,

    // Local Folder (File System Access API)
    isLocalFolderSupported,
    checkSavedLocalFolder,
    selectLocalFolder,
    restoreLocalFolderPermission,
    listLocalFolderFiles,
    loadLocalFolderFile,
    saveLocalFolderFile,
    renameLocalFolderFile,
    deleteLocalFolderFile
  };
})(window);
