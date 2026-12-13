"use strict";

window.blueprintDrafts = (() => {
  const current = "hl4-blueprint-extension-v3";
  const previous = "hl4-blueprint-extension-v2";
  const rotated = "hl4-blueprint-extension-v4";
  const store = "drafts";
  const disk = window.blueprintDisk;
  const changes = typeof BroadcastChannel === "function" ? new BroadcastChannel("hl4-blueprint-drafts") : null;
  let database;

  function showWorkspaceLink() {
    if (location.protocol !== "file:") return;
    const link = document.getElementById("open-workspace-storage");
    if (!link) return;
    const url = new URL(link.href);
    url.hash = location.hash || url.hash;
    link.href = url.href;
    link.hidden = false;
    document.getElementById("storage-location").hidden = false;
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
        request.onupgradeneeded = () => request.result.createObjectStore(store);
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

  async function load(id, mode) {
    if (disk) return disk.load(id, mode);
    const db = await openDatabase();
    return (db && await transact(db, "readonly", records => records.get(key(id, mode)))) ?? legacy(id, mode);
  }

  async function save(id, mode, content) {
    if (disk) {
      await disk.save(id, mode, content);
    } else {
      const db = await openDatabase();
      if (db) await transact(db, "readwrite", records => records.put(content, key(id, mode)));
      else localStorage.setItem(key(id, mode), content);
    }
    changes?.postMessage(key(id, mode));
  }

  async function restoreMissing(entries) {
    if (disk) {
      const result = await disk.restoreMissing(entries);
      if (result.restored) changes?.postMessage("restore");
      return result;
    }
    const db = await openDatabase();
    if (!db) throw new Error("Blueprint needs IndexedDB to restore a backup");
    let restored = 0;
    await transact(db, "readwrite", records => {
      for (const {id, mode, content} of entries) {
        const recordKey = key(id, mode);
        const read = records.get(recordKey);
        read.onsuccess = () => {
          if (read.result != null || legacy(id, mode) != null) return;
          records.add(content, recordKey);
          restored++;
        };
      }
    });
    if (restored) changes?.postMessage("restore");
    return {restored, existing:entries.length - restored};
  }

  function onExternalChange(refresh) {
    changes?.addEventListener("message", refresh);
    window.addEventListener("storage", ({key: changed}) => {
      if (changed === null || changed.startsWith(current + ":") || changed.startsWith(previous + ":")) refresh();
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
    let revised;
    const db = await openDatabase();
    if (db) {
      await transact(db, "readwrite", records => {
        const read = records.get(recordKey);
        read.onsuccess = () => {
          revised = update(read.result ?? legacy(id, mode));
          if (revised !== undefined) records.put(revised, recordKey);
        };
        return read;
      });
    } else {
      revised = update(legacy(id, mode));
      if (revised !== undefined) localStorage.setItem(recordKey, revised);
    }
    if (revised === undefined) return false;
    changes?.postMessage(recordKey);
    return true;
  }

  async function collect(maps, alternatives, pending = new Map()) {
    const db = disk ? null : await openDatabase();
    const records = new Map();
    if (disk) {
      for (const entry of await disk.entries()) records.set(key(entry.id, entry.mode), entry.content);
    } else if (db) {
      await transact(db, "readonly", saved => {
        const request = saved.openCursor();
        request.onsuccess = () => {
          const cursor = request.result;
          if (cursor) {
            records.set(cursor.key, cursor.value);
            cursor.continue();
          }
        };
        return request;
      });
    }
    const entries = [];
    for (const id of Object.keys(maps).sort()) {
      for (const mode of ["draft", "alternative"]) {
        const recordKey = key(id, mode);
        let content = pending.get(recordKey) ?? records.get(recordKey);
        if (content == null && !disk) {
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

  return {current, previous, rotated, key, load, save, restoreMissing, setFinal, collect, customized, hasEdits, showWorkspaceLink,
    onExternalChange, checkpointPanel};
})();
