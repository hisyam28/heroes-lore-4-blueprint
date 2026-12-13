"use strict";

window.blueprintDrafts = (() => {
  const current = "hl4-blueprint-extension-v3";
  const previous = "hl4-blueprint-extension-v2";
  const rotated = "hl4-blueprint-extension-v4";
  const store = "drafts";
  const disk = window.blueprintDisk;
  const fromFile = location.protocol === "file:";
  const fallbackPrefix = "hl4-blueprint-offline:";
  const changes = typeof BroadcastChannel === "function" ? new BroadcastChannel("hl4-blueprint-drafts") : null;
  let database;
  let workspaceDrafts;

  function readWorkspaceDrafts() {
    if (!workspaceDrafts) {
      workspaceDrafts = fromFile ? new Promise(resolve => {
        const script = document.createElement("script");
        script.src = "../../work/blueprint-data/offline-drafts.js";
        script.onload = () => resolve(window.blueprintOfflineDrafts ?? {});
        script.onerror = () => resolve({});
        document.head.append(script);
      }) : Promise.resolve({});
    }
    return workspaceDrafts;
  }

  function key(id, mode) {
    return mode === "alternative" ? `${current}:alternative:${id}` : `${current}:${id}`;
  }

  function openDatabase() {
    if (!database) {
      const opening = new Promise((resolve, reject) => {
        if (!window.indexedDB) {
          resolve(null);
          return;
        }
        const request = indexedDB.open("hl4-blueprint");
        let settled = false;
        const timer = setTimeout(() => fail(new Error("Opening the draft database timed out")), 5000);
        function fail(error) {
          settled = true;
          clearTimeout(timer);
          reject(error);
        }
        request.onupgradeneeded = () => {
          if (!request.result.objectStoreNames.contains(store)) request.result.createObjectStore(store);
        };
        request.onblocked = () => fail(new Error("Opening the draft database is blocked"));
        request.onerror = () => fail(request.error);
        request.onsuccess = () => {
          const db = request.result;
          if (settled) {
            db.close();
            return;
          }
          if (!db.objectStoreNames.contains(store)) {
            db.close();
            fail(new Error("The draft database is missing its object store"));
            return;
          }
          clearTimeout(timer);
          db.onversionchange = db.onclose = () => {
            db.close();
            if (database === opening) database = undefined;
          };
          resolve(db);
        };
      });
      database = opening;
      opening.catch(() => { if (database === opening) database = undefined; });
    }
    return database;
  }

  function transact(db, mode, operation) {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(store, mode);
      const timer = setTimeout(() => {
        reject(new Error("The draft database transaction timed out"));
        try { transaction.abort(); } catch { /* The transaction may already be closed. */ }
      }, 5000);
      transaction.oncomplete = () => {
        clearTimeout(timer);
        resolve(request?.result);
      };
      transaction.onabort = () => {
        clearTimeout(timer);
        reject(transaction.error ?? new Error("The draft database transaction was cancelled"));
      };
      let request;
      try {
        request = operation(transaction.objectStore(store));
      } catch (error) {
        reject(error);
        transaction.abort();
      }
    });
  }

  function legacy(id, mode) {
    return localStorage.getItem(key(id, mode))
      ?? (mode === "draft" ? localStorage.getItem(`${previous}:${id}`) : null);
  }

  function fallbackKey(recordKey) {
    return fallbackPrefix + recordKey;
  }

  function chooseDraft(id, mode, stored, workspace) {
    const recordKey = key(id, mode);
    const recovered = workspace[recordKey];
    let browser = stored;
    try {
      if (fromFile) {
        const fallback = localStorage.getItem(fallbackKey(recordKey));
        if (fallback !== null) return fallback;
      }
      browser ??= legacy(id, mode);
    } catch (error) {
      if (browser == null && !recovered) throw error;
    }
    if (recovered?.previous != null && browser !== recovered.content) {
      // Only replace a browser copy that still matches the known earlier revision.
      try {
        if (JSON.stringify(JSON.parse(browser)) === JSON.stringify(JSON.parse(recovered.previous))) return recovered.content;
      } catch { /* Keep a browser record that differs from the earlier revision. */ }
    }
    return browser ?? recovered?.content ?? null;
  }

  async function readBrowser(read) {
    try {
      const db = await openDatabase();
      return db ? await read(db) : undefined;
    } catch (error) {
      if (!fromFile) throw error;
      return undefined;
    }
  }

  async function load(id, mode) {
    if (disk) return disk.load(id, mode);
    const [stored, workspace] = await Promise.all([
      readBrowser(db => transact(db, "readonly", records => records.get(key(id, mode)))),
      readWorkspaceDrafts(),
    ]);
    return chooseDraft(id, mode, stored, workspace);
  }

  async function writeBrowser(recordKey, content) {
    const fallback = fallbackKey(recordKey);
    if (fromFile) {
      try {
        if (localStorage.getItem(fallback) !== null) {
          localStorage.setItem(fallback, content);
          return;
        }
      } catch { /* The IndexedDB write below can still succeed. */ }
    }
    const saved = await readBrowser(db =>
      transact(db, "readwrite", records => records.put(content, recordKey)).then(() => true));
    if (saved) {
      if (fromFile) {
        try { localStorage.removeItem(fallback); } catch { /* Storage is unavailable. */ }
      }
    } else {
      localStorage.setItem(fromFile ? fallback : recordKey, content);
    }
  }

  async function save(id, mode, content) {
    if (disk) {
      await disk.save(id, mode, content);
    } else await writeBrowser(key(id, mode), content);
    changes?.postMessage(key(id, mode));
  }

  async function restoreMissing(entries) {
    if (disk) {
      const result = await disk.restoreMissing(entries);
      if (result.restored) changes?.postMessage("restore");
      return result;
    }
    const workspace = await readWorkspaceDrafts();
    let restored = 0;
    const saved = await readBrowser(db => transact(db, "readwrite", records => {
      for (const {id, mode, content} of entries) {
        const recordKey = key(id, mode);
        const read = records.get(recordKey);
        read.onsuccess = () => {
          if (chooseDraft(id, mode, read.result, workspace) !== null) return;
          records.add(content, recordKey);
          restored++;
        };
      }
    }).then(() => true));
    if (!saved) {
      if (!fromFile) throw new Error("Blueprint needs IndexedDB to restore a backup");
      restored = 0;
      for (const {id, mode, content} of entries) {
        if (chooseDraft(id, mode, undefined, workspace) !== null) continue;
        localStorage.setItem(fallbackKey(key(id, mode)), content);
        restored++;
      }
    }
    if (restored) changes?.postMessage("restore");
    return {restored, existing:entries.length - restored};
  }

  function onExternalChange(refresh) {
    changes?.addEventListener("message", refresh);
    window.addEventListener("storage", ({key: changed}) => {
      if (changed === null || changed.startsWith(current + ":") || changed.startsWith(previous + ":")
        || changed.startsWith(fallbackPrefix)) refresh();
    });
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

  async function setFinal(id, mode, design, checked) {
    const recordKey = key(id, mode);
    function update(content) {
      let stored;
      try {
        stored = JSON.parse(content);
        if (stored?.area !== id || stored.sourceMapSha256 !== design.sourceMapSha256 || hasEdits(design, stored)) return;
      } catch {
        return;
      }
      if (checked) stored.final = true;
      else delete stored.final;
      return JSON.stringify(stored);
    }

    if (disk) {
      const saved = await disk.update(id, mode, update);
      if (saved) changes?.postMessage(recordKey);
      return saved;
    }
    const workspace = await readWorkspaceDrafts();
    const fallback = fallbackKey(recordKey);
    let currentFallback;
    if (fromFile) {
      try { currentFallback = localStorage.getItem(fallback); }
      catch { /* The IndexedDB write below can still succeed. */ }
    }
    let revised;
    if (currentFallback != null) {
      revised = update(currentFallback);
      if (revised !== undefined) localStorage.setItem(fallback, revised);
    } else {
      const saved = await readBrowser(db => transact(db, "readwrite", records => {
        const read = records.get(recordKey);
        read.onsuccess = () => {
          revised = update(chooseDraft(id, mode, read.result, workspace));
          if (revised !== undefined) records.put(revised, recordKey);
        };
        return read;
      }).then(() => true));
      if (!saved) {
        revised = update(chooseDraft(id, mode, undefined, workspace));
        if (revised !== undefined) localStorage.setItem(fromFile ? fallback : recordKey, revised);
      }
    }
    if (revised === undefined) return false;
    changes?.postMessage(recordKey);
    return true;
  }

  async function collect(maps, alternatives, pending = new Map()) {
    const records = new Map();
    const workspace = disk ? {} : await readWorkspaceDrafts();
    let readIndexedDB = false;
    if (disk) {
      for (const entry of await disk.entries()) records.set(key(entry.id, entry.mode), entry.content);
    } else {
      readIndexedDB = await readBrowser(db => transact(db, "readonly", saved => {
        const request = saved.openCursor();
        request.onsuccess = () => {
          const cursor = request.result;
          if (cursor) {
            records.set(cursor.key, cursor.value);
            cursor.continue();
          }
        };
        return request;
      }).then(() => true));
    }
    const entries = [];
    for (const id of Object.keys(maps).sort()) {
      for (const mode of ["draft", "alternative"]) {
        const recordKey = key(id, mode);
        let content = pending.get(recordKey);
        if (content == null) {
          const stored = records.get(recordKey);
          if (disk) content = stored;
          else {
            try { content = chooseDraft(id, mode, stored, workspace); }
            catch (error) { if (!readIndexedDB) throw error; }
          }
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

  function checkpointPanel(maps, language, onOpen) {
    const dialog = document.getElementById("checkpoints");
    const search = document.getElementById("checkpoint-search");
    const filter = document.getElementById("checkpoint-filter");
    const list = document.getElementById("checkpoint-list");
    const empty = document.getElementById("checkpoint-empty");
    let saved = new Map();
    let readState = "loading";

    function render() {
      if (!dialog.open) return;
      const term = search.value.trim().toLocaleLowerCase();
      const links = [];
      for (const [id, map] of Object.entries(maps)) {
        const modes = ["draft", "alternative"].filter(mode => {
          const recordKey = key(id, mode);
          return filter.value === "final" ? saved.get(recordKey) === true : saved.has(recordKey);
        });
        if ((["edited", "final"].includes(filter.value) && !modes.length) ||
            (filter.value === "unedited" && modes.length)) continue;
        const label = `${id} · ${language.names(map.names).join(" / ")}`;
        if (!label.toLocaleLowerCase().includes(term)) continue;
        const row = document.createElement("li");
        const title = document.createElement("strong");
        title.textContent = label;
        row.toggleAttribute("data-customized", Boolean(modes.length));
        row.toggleAttribute("data-final", modes.some(mode => saved.get(key(id, mode)) === true));
        row.append(title, ...((modes.length ? modes : ["draft"]).map(mode => {
          const link = document.createElement("a");
          link.href = language.link("editor.html", "#" + id, mode === "alternative" ? {edit:"alternative"} : {});
          link.textContent = language.t(mode === "alternative" ? "Alternatif editan"
            : modes.length ? "Buka rancangan" : "Edit perluasan");
          if (saved.get(key(id, mode)) === true) {
            const badge = document.createElement("span");
            badge.className = "checkpoint-final";
            badge.textContent = language.t("Final");
            link.append(" ", badge);
          }
          if (onOpen) link.addEventListener("click", event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            dialog.close();
            onOpen(id, mode);
          });
          return link;
        })));
        links.push(row);
      }
      list.replaceChildren(...links);
      empty.hidden = links.length > 0;
      empty.textContent = language.t(readState === "error" ? "Rancangan di browser gagal dibaca." :
        readState === "loading" ? "Memuat rancangan…" :
        filter.value === "edited" && !saved.size && !term
          ? "Belum ada rancangan yang dikerjakan." : "Tidak ada area yang cocok.");
    }
    document.getElementById("open-checkpoints").addEventListener("click", () => {
      dialog.showModal();
      render();
      search.focus();
    });
    search.addEventListener("input", render);
    filter.addEventListener("change", render);
    return {
      update(progress) {
        saved = new Map(progress);
        readState = "loaded";
        render();
      },
      showError() {
        readState = "error";
        render();
      },
      render,
    };
  }

  return {current, previous, rotated, key, load, save, restoreMissing, setFinal, collect, customized, hasEdits,
    onExternalChange, checkpointPanel};
})();
