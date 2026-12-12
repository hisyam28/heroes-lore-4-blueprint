"use strict";

window.blueprintDrafts = (() => {
  const current = "hl4-blueprint-extension-v3";
  const previous = "hl4-blueprint-extension-v2";
  const rotated = "hl4-blueprint-extension-v4";
  const store = "drafts";
  const changes = typeof BroadcastChannel === "function" ? new BroadcastChannel("hl4-blueprint-drafts") : null;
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
    changes?.postMessage(key(id, mode));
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

  function checkpointPanel(maps, language, onOpen) {
    const dialog = document.getElementById("checkpoints");
    const search = document.getElementById("checkpoint-search");
    const filter = document.getElementById("checkpoint-filter");
    const list = document.getElementById("checkpoint-list");
    const empty = document.getElementById("checkpoint-empty");
    let saved = new Set();
    let loading = true;

    function render() {
      if (!dialog.open) return;
      const term = search.value.trim().toLocaleLowerCase();
      const links = [];
      for (const [id, map] of Object.entries(maps)) {
        const modes = ["draft", "alternative"].filter(mode => saved.has(key(id, mode)));
        if ((filter.value === "edited" && !modes.length) ||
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
      empty.textContent = language.t(loading ? "Memuat rancangan…" :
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
      update(keys) {
        saved = new Set(keys);
        loading = false;
        render();
      },
      render,
    };
  }

  const areaGroups = new WeakMap();
  function pinAreaOption(menu, id = menu.value) {
    const selected = [...menu.options].find(option => option.value === id);
    if (!selected) return;
    const previous = menu.firstElementChild;
    if (previous?.hasAttribute("data-current") && previous !== selected) {
      const group = areaGroups.get(previous);
      const next = [...group.children].find(option => option.value > previous.value);
      previous.removeAttribute("data-current");
      group.insertBefore(previous, next ?? null);
      group.hidden = false;
    }
    if (selected.parentElement !== menu) {
      const group = selected.parentElement;
      areaGroups.set(selected, group);
      selected.setAttribute("data-current", "");
      menu.prepend(selected);
      group.hidden = !group.childElementCount;
    }
    menu.value = id;
  }

  return {current, previous, rotated, key, load, save, collect, customized, hasEdits,
    onExternalChange, checkpointPanel, pinAreaOption};
})();
