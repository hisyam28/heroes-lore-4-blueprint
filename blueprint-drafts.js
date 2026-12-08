"use strict";

window.blueprintDrafts = (() => {
  const current = "hl4-blueprint-extension-v3";
  const previous = "hl4-blueprint-extension-v2";
  const rotated = "hl4-blueprint-extension-v4";
  const store = "drafts";
  let database;

  function key(id, mode) {
    return mode === "alternative" ? `${current}:alternative:${id}` : `${current}:${id}`;
  }

  function openDatabase() {
    if (!database) {
      database = new Promise((resolve, reject) => {
        const request = indexedDB.open("hl4-blueprint", 1);
        request.onupgradeneeded = () => request.result.createObjectStore(store);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      }).catch(() => null);
    }
    return database;
  }

  function transact(db, mode, operation) {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(store, mode);
      const request = operation(transaction.objectStore(store));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  }

  function legacy(id, mode) {
    return localStorage.getItem(key(id, mode))
      ?? (mode === "draft" ? localStorage.getItem(`${previous}:${id}`) : null);
  }

  async function load(id, mode) {
    const db = await openDatabase();
    return (db && await transact(db, "readonly", records => records.get(key(id, mode)))) ?? legacy(id, mode);
  }

  async function save(id, mode, content) {
    const db = await openDatabase();
    if (db) await transact(db, "readwrite", records => records.put(content, key(id, mode)));
    else localStorage.setItem(key(id, mode), content);
  }

  function hasEdits(design, baseline) {
    if (!baseline) {
      return ["left", "right", "top", "bottom"].some(side => design.extension[side] > 0)
        || design.objects.length > 0 || design.tiles.some(tile => tile !== null);
    }
    const content = ({extension, tiles, objects}) => JSON.stringify([
      extension.left, extension.right, extension.top, extension.bottom, tiles,
      objects.map(({sprite, layer, x, y, flags, effect, extra, block}) =>
        [sprite, layer, x, y, flags, effect, extra, block]),
    ]);
    return content(design) !== content(baseline);
  }

  async function collect(maps, alternatives, pending = new Map()) {
    const db = await openDatabase();
    const records = new Map();
    if (db) {
      await new Promise((resolve, reject) => {
        const transaction = db.transaction(store, "readonly");
        const request = transaction.objectStore(store).openCursor();
        request.onsuccess = () => {
          const cursor = request.result;
          if (cursor) {
            records.set(cursor.key, cursor.value);
            cursor.continue();
          }
        };
        transaction.oncomplete = resolve;
        transaction.onabort = () => reject(transaction.error);
      });
    }
    const entries = [];
    for (const id of Object.keys(maps).sort()) {
      for (const mode of ["draft", "alternative"]) {
        const recordKey = key(id, mode);
        let content = pending.get(recordKey) ?? records.get(recordKey);
        if (content == null) {
          try { content = legacy(id, mode); }
          catch (error) { if (!db) throw error; }
        }
        if (content == null) continue;
        let design;
        try {
          const parsed = JSON.parse(content);
          if (parsed?.area === id && [current, previous, rotated].includes(parsed.schema)
            && parsed.extension && Array.isArray(parsed.tiles) && Array.isArray(parsed.objects)) {
            if (!hasEdits(parsed, mode === "alternative" ? alternatives[id] : undefined)) continue;
            design = parsed;
          }
        } catch { /* Keep unreadable records in the archive for recovery. */ }
        entries.push({id, mode, content, design});
      }
    }
    return entries;
  }

  async function customized(maps, alternatives) {
    const entries = await collect(maps, alternatives);
    return entries.filter(({id, design}) => design && design.sourceMapSha256 === maps[id].sha256);
  }

  return {current, previous, rotated, key, load, save, collect, customized, hasEdits};
})();
