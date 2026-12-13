"use strict";

// The desktop entry files in this project use the same storage as the local app.
(() => {
  if (location.protocol !== "file:") return;
  const entry = /\/Project Heroes Lore 4 EN\/dist\/blueprint-hl4\/(index|editor)\.html$/i.exec(
    decodeURIComponent(location.pathname)
  );
  if (!entry) return;
  const target = new URL(entry[1].toLowerCase() + ".html", "http://127.0.0.1:43157/");
  target.search = location.search;
  target.hash = location.hash;
  location.replace(target.href);
})();
