"use strict";

const DATA = window.blueprintEditorData;
const ALTERNATIVES = window.blueprintAlternatives || {};
const CAPTURE_SCENES = window.blueprint469Scenes || {};
const REFERENCE_HUD = window.blueprint469Hud || {};
const language = window.blueprintLanguage;
const {t} = language;
const coverage = window.blueprintCoverage;
const TILE = 16;
const DECORATION = 0x60;
const PASSABLE_TILE_ATTRIBUTES = new Set([0, 7, 8, 9, 10]);
const MAX_WIDTH = 127;
const draftStore = window.blueprintDrafts;
const {current:SCHEMA, previous:PREVIOUS_SCHEMA, rotated:ROTATED_SCHEMA} = draftStore;
const pendingDrafts = new Map();
const customizedKeys = new Map();
const finalUpdates = new Set();
const BLOCK_SPRITE = -1;
const LAST_AREA_KEY = "hl4-blueprint-last-area";
const BLOCK_CLIPBOARD_KEY = "hl4-blueprint-block-clipboard-v1";
const SIDES = ["left", "right", "top", "bottom"];
const $ = (id) => document.getElementById(id);
const numberIn = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const mapArt = window.blueprintMapArt;
const {download, downloadPng, paintBaseHatch, paintExtensionHatch} = window.blueprintPng;
const {makeCanvas, byteArray, loadImage, tileArt, spriteArt, opacityWeight, loadLibrary} = mapArt;
const renderedBlocks = new WeakMap();
const blockSources = new WeakMap();
const clipboardPreviews = new WeakMap();
const spriteNames = {9:"Bayangan semak",48:"Semak kering",52:"Tenda",53:"Meriam",54:"Bendera",
  61:"Pagar",62:"Karung pasir",
  74:"Robot",75:"Rak senjata",79:"Peti",80:"Pohon"};
const tools = {
  paint: "Pilih tile, lalu klik atau seret kuas di luar garis. Tile juga bisa diseret dari palet.",
  stamp: "Seret objek dari palet, atau pilih lalu ketuk titik pijakannya di luar garis.",
  select: "Klik objek tambahan untuk menggeser, membalik, atau menghapusnya.",
  sample: "Klik objek asli untuk menyalin aset, arah, lapisan, dan efeknya. Klik tanah untuk mengambil tile.",
  region: "Pilih tile dari palet atau ikuti tekstur tepi. Seret bidang di kanvas untuk mengisi area tambahan.",
  pan: "Seret di mana saja untuk menggeser pandangan. Putar roda mouse untuk zoom.",
  erase: "Klik objek tambahan untuk menghapusnya. Klik tanah tambahan untuk mengosongkan satu tile.",
  block: "Seret untuk memilih blok pada grid 16 px. Tile dan objek dalam blok bisa disalin sekaligus.",
};
const toolKeys = new Map([...document.querySelectorAll("[data-tool][data-key]")]
  .map((button) => [button.dataset.key, button.dataset.tool]));
const markerColors = {entry:"#74d8ff", exit:"#ffc773", npc:"#a5efa0", enemy:"#ff8b92"};

function spriteBox(object) {
  if (object.block) {
    const art = rotatedBlockArt(object.block, object.flags);
    return { art, x:object.x, y:object.y, width:art.image.width, height:art.image.height };
  }
  return mapArt.spriteBox(object);
}

function objectInExtension(object, limit, map = data) {
  const {x, y, width, height} = spriteBox(object);
  const left = Math.max(x, limit.left * TILE);
  const top = Math.max(y, limit.top * TILE);
  const right = Math.min(x + width, limit.right * TILE);
  const bottom = Math.min(y + height, limit.bottom * TILE);
  return right > left && bottom > top
    && (left < 0 || top < 0 || right > map.width * TILE || bottom > map.height * TILE);
}

function blockGeometry(block) {
  const width = block.width * TILE;
  const height = block.height * TILE;
  const radians = block.angle * Math.PI / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  return {
    radians, width:Math.ceil(width * cos + height * sin - 1e-8),
    height:Math.ceil(width * sin + height * cos - 1e-8),
  };
}

function rotatedBlockArt(block, flags = 0) {
  let variants = renderedBlocks.get(block);
  if (!variants) {
    variants = new Map();
    renderedBlocks.set(block, variants);
  }
  if (variants.has(flags)) return variants.get(flags);
  let source = blockSources.get(block);
  if (!source) {
    source = makeCanvas(block.width * TILE, block.height * TILE);
    const sourceCtx = source.getContext("2d", {willReadFrequently:true});
    for (const {x,y,code,bank} of block.tiles) sourceCtx.drawImage(tileArt(bank, code), x * TILE, y * TILE);
    for (const object of [...block.objects].sort((a,b) => a.layer - b.layer)) drawObject(sourceCtx, object, 0);
    blockSources.set(block, source);
  }
  const {radians, width, height} = blockGeometry(block);
  const image = makeCanvas(width, height);
  const ctx = image.getContext("2d", {willReadFrequently:true});
  ctx.imageSmoothingEnabled = false;
  ctx.translate(width / 2, height / 2);
  ctx.scale(flags & 64 ? -1 : 1, flags & 32 ? -1 : 1);
  ctx.rotate(radians);
  ctx.scale(block.mirrorX ? -1 : 1, block.mirrorY ? -1 : 1);
  ctx.drawImage(source, -source.width / 2, -source.height / 2);
  let pixels;
  const art = {image, get pixels() { return pixels ??= ctx.getImageData(0, 0, width, height).data; }};
  variants.set(flags, art);
  return art;
}

function drawObject(ctx, object, minX) {
  mapArt.drawObjectArt(ctx, object, minX, spriteBox(object));
}

const view = $("canvas");
const viewCtx = view.getContext("2d");
const result = makeCanvas(1, 1);
const resultCtx = result.getContext("2d", { willReadFrequently: true });
let area;
let data;
let baseTiles;
let baseAttributes;
let baseObjects;
let tileAssets;
let sprites;
let original;
let originalHatch;
let draft;
let alternativeDraft;
let draftMode = "draft";
let tool = "stamp";
let activeBank = 0;
let activeTile = 0;
let tileFlags = 0;
let stamp;
let selected = -1;
let request = 0;
let ready = false;
let draftReadFailed = false;
let past = [];
let future = [];
let action;
let renderPending = false;
let cursorPoint;
let draggedAsset;
const viewport = $("scroll");
const board = $("board");
let camera = { x:0, y:0, scale:1 };
let panAction;
let regionAction;
let blockSelection;
let blockClipboard = loadBlockClipboard();
let blockTarget;
let placingBlock = false;
let rotatingBlock = false;
let blockRotationPivot;
let blockRotationAction;
let samplingRegion = false;
let edgeAction;
let spaceHeld = false;
let manualCamera = false;

function bounds(padding, map = data) {
  return mapArt.bounds(padding, map);
}

function isOriginalTile(x, y, map = data) {
  return x >= 0 && y >= 0 && x < map.width && y < map.height;
}

function isOriginalPoint(point, map = data) {
  return isOriginalTile(Math.floor(point.x / TILE), Math.floor(point.y / TILE), map);
}

function tileIndex(x, y, limit) {
  return (y - limit.top) * limit.width + x - limit.left;
}

function translated(object, limit) {
  return {...object, x: object.x - limit.left * TILE, y: object.y - limit.top * TILE};
}

function makeOriginal(transparent = false) {
  return mapArt.compose(data, baseTiles, baseAttributes, baseObjects, transparent);
}

function drawResult(ctx = resultCtx, originalArt = original, design = draft) {
  if (!ready) return;
  mapArt.drawExpansion(ctx, data, originalArt, baseObjects, design, spriteBox);
}

function baseHatch(strong = false) {
  if (!strong && originalHatch) return originalHatch;
  const canvas = makeCanvas(original.width, original.height);
  paintBaseHatch(canvas.getContext("2d"), data, baseAttributes, strong);
  if (!strong) originalHatch = canvas;
  return canvas;
}

function drawDraftHatch(ctx, limit, design = draft, strong = false) {
  ctx.save();
  ctx.drawImage(baseHatch(strong), -limit.left * TILE, -limit.top * TILE);
  paintExtensionHatch(ctx, limit, design.tiles, strong);
  ctx.restore();
}

function display() {
  if (!ready) return;
  drawResult();
  if (view.width !== result.width || view.height !== result.height) {
    view.width = result.width;
    view.height = result.height;
  }
  applyCamera();
  const rotationPreview = $("block-rotation-preview");
  rotationPreview.hidden = tool !== "block" || !blockClipboard;
  if (!rotationPreview.hidden) paintBlockPreview(rotationPreview);
  viewCtx.clearRect(0, 0, view.width, view.height);
  viewCtx.drawImage(result, 0, 0);
  const limit = bounds(draft.padding);
  if ($("tile-hatch").checked) drawDraftHatch(viewCtx, limit);
  const origin = translated({x:0,y:0}, limit);
  const right = origin.x + original.width;
  const bottom = origin.y + original.height;
  viewCtx.save();
  viewCtx.beginPath();
  viewCtx.rect(0, 0, view.width, view.height);
  viewCtx.rect(origin.x, origin.y, original.width, original.height);
  viewCtx.clip("evenodd");
  if ($("grid").checked) {
    viewCtx.strokeStyle = "rgba(242, 245, 229, .23)";
    viewCtx.lineWidth = 1;
    viewCtx.beginPath();
    for (let x = 0; x < view.width; x += TILE) {
      viewCtx.moveTo(x + .5, 0);
      viewCtx.lineTo(x + .5, view.height);
    }
    for (let y = 0; y < view.height; y += TILE) {
      viewCtx.moveTo(0, y + .5);
      viewCtx.lineTo(view.width, y + .5);
    }
    viewCtx.stroke();
  }
  if (cursorPoint && !action && within(cursorPoint)) {
    const point = translated(cursorPoint, limit);
    const preview = draggedAsset || (tool === "stamp" ? {type:"sprite", ...stamp} : null);
    if (preview?.type === "sprite" && preview.sprite !== undefined
      && objectInExtension({...preview, ...cursorPoint}, limit)) {
      const ghost = spriteBox({...preview, ...point});
      viewCtx.globalAlpha = .65 * opacityWeight(preview.effect);
      viewCtx.drawImage(ghost.art.image, ghost.x, ghost.y);
      viewCtx.globalAlpha = 1;
      viewCtx.fillStyle = "#b9ddab";
      viewCtx.fillRect(point.x - 1, point.y - 1, 3, 3);
    } else if (tool === "paint" && !isOriginalPoint(cursorPoint)) {
      viewCtx.strokeStyle = "#b9ddab";
      viewCtx.strokeRect(Math.floor(point.x / TILE) * TILE + .5,
        Math.floor(point.y / TILE) * TILE + .5, TILE - 1, TILE - 1);
    }
  }
  const object = draft.objects[selected];
  if (object) {
    const point = translated(object, limit);
    const rect = spriteBox(point);
    viewCtx.strokeStyle = "#b9ddab";
    viewCtx.strokeRect(rect.x + .5, rect.y + .5, rect.width, rect.height);
    viewCtx.fillStyle = "#b9ddab";
    viewCtx.fillRect(point.x - 1, point.y - 1, 3, 3);
  }
  viewCtx.restore();
  if (tool === "block" && !placingBlock && blockSelection) {
      const rect = blockSelection;
      const x = (rect.left - limit.left) * TILE;
      const y = (rect.top - limit.top) * TILE;
      const width = (rect.right - rect.left) * TILE;
      const height = (rect.bottom - rect.top) * TILE;
      viewCtx.fillStyle = "#7ed4f536";
      viewCtx.fillRect(x, y, width, height);
      viewCtx.strokeStyle = "#7ed4f5";
      viewCtx.strokeRect(x + .5, y + .5, width - 1, height - 1);
  }
  viewCtx.strokeStyle = "#f3d091";
  viewCtx.lineWidth = 1;
  viewCtx.setLineDash([4, 3]);
  viewCtx.strokeRect(origin.x + .5, origin.y + .5, right - origin.x - 1, bottom - origin.y - 1);
  viewCtx.setLineDash([]);
  if ($("tile-routes").checked) {
    drawMapMarkers(viewCtx, routePoints(), (point) => translated(point, limit), 5.5);
  }
}

function requestDraw() {
  if (renderPending) return;
  renderPending = true;
  requestAnimationFrame(() => {
    renderPending = false;
    display();
  });
}

function defaultTile(x, y) {
  function mirror(value, span) {
    const wrap = ((value % (2 * span)) + 2 * span) % (2 * span);
    return wrap < span ? [wrap, false] : [2 * span - wrap - 1, true];
  }
  const [sx, flipX] = mirror(x, data.width);
  const [sy, flipY] = mirror(y, data.height);
  const index = sy * data.width + sx;
  const code = baseTiles[index];
  return [code === 255 ? code : code ^ (flipX ? 128 : 0) ^ (flipY ? 64 : 0), DECORATION | (baseAttributes[index] & 15)];
}

function adjustPadding(padding, fill = true) {
  const old = bounds(draft.padding);
  const limit = bounds(padding);
  const tiles = [];
  for (let y = limit.top; y < limit.bottom; y++) {
    for (let x = limit.left; x < limit.right; x++) {
      const retained = x >= old.left && x < old.right && y >= old.top && y < old.bottom;
      tiles.push(isOriginalTile(x, y) ? null : retained
        ? (draft.tiles[tileIndex(x, y, old)] ?? null) : fill ? defaultTile(x, y) : null);
    }
  }
  draft = { padding, tiles, objects: draft.objects.filter((object) => objectInExtension(object, limit)),
    ...(draft.final ? {final:true} : {}) };
  camera.x += (limit.left - old.left) * TILE * camera.scale;
  camera.y += (limit.top - old.top) * TILE * camera.scale;
  selected = -1;
}

function exportDraft() {
  const extraTiles = new Set(draft.tiles.filter((entry) => entry?.length === 3).map((entry) => entry[2]));
  const extraObjects = new Set();
  function collectAssets(objects) {
    for (const {sprite, block} of objects) {
      if (block) {
        for (const {bank} of block.tiles) {
          if (!data.banks.includes(bank)) extraTiles.add(bank);
        }
        collectAssets(block.objects);
      } else if (!data.sprites.includes(sprite)) {
        extraObjects.add(sprite);
      }
    }
  }
  collectAssets(draft.objects);
  return {
    schema: draft.objects.some((object) => object.block) ? ROTATED_SCHEMA : SCHEMA,
    area,
    sourceMapSha256: data.sha256,
    ...(draft.final ? {final:true} : {}),
    original: { width: data.width, height: data.height },
    extension: { ...draft.padding, walkable: false },
    originInCanvas: { x: draft.padding.left, y: draft.padding.top },
    tileSize: TILE,
    tiles: draft.tiles,
    foreignAssets: {
      banks: [...extraTiles].sort((a,b) => a-b),
      sprites: [...extraObjects].sort((a,b) => a-b),
    },
    objects: draft.objects.map(({sprite, layer, x, y, flags, effect, extra, block}) => ({
      sprite, layer, x, y, flags, effect, extra, ...(block ? {block} : {}),
    })),
  };
}

function checkObject(record, minX, minY, maxX, maxY, schema, map) {
  const {sprite, layer, x, y, flags, effect, extra, block} = record ?? {};
  const isBlock = sprite === BLOCK_SPRITE && schema === ROTATED_SCHEMA && block;
  const validSprite = numberIn(sprite, 0, 255) && Object.hasOwn(DATA.sprites, sprite)
    && (schema !== PREVIOUS_SCHEMA || map.sprites.includes(sprite));
  if ((!isBlock && !validSprite) || !numberIn(layer, 0, 3)
    || !numberIn(x, minX, maxX - 1) || !numberIn(y, minY, maxY - 1) || !numberIn(flags, 0, 127)
    || !numberIn(effect, 0, 255) || !numberIn(extra, 0, 255)) {
    throw new Error("Ada objek dari luar palet atau batas perluasan.");
  }
  return {sprite, layer, x, y, flags, effect, extra, ...(isBlock ? {block:checkBlock(block)} : {})};
}

function checkBlock({width, height, angle, mirrorX, mirrorY, tiles, objects}) {
  if (!numberIn(width, 1, MAX_WIDTH) || !numberIn(height, 1, MAX_WIDTH)
    || !Number.isFinite(angle) || Math.abs(angle) > 180 || typeof mirrorX !== "boolean" || typeof mirrorY !== "boolean"
    || !Array.isArray(tiles) || tiles.length > width * height || !Array.isArray(objects)) {
    throw new Error("Bentuk atau sudut blok tidak valid.");
  }
  const cleanTiles = tiles.map((entry) => {
    const {x, y, code, attr, bank} = entry ?? {};
    if (!numberIn(x, 0, width - 1) || !numberIn(y, 0, height - 1) || !numberIn(code, 0, 254)
      || !numberIn(attr, 0, 255) || !numberIn(bank, 0, 255) || !DATA.banks[bank] || (code & 31) >= DATA.banks[bank][0]) {
      throw new Error("Ada tile blok yang tidak valid.");
    }
    return {x, y, code, attr, bank};
  });
  return {width, height, angle, mirrorX, mirrorY, tiles:cleanTiles,
    objects:objects.map((object) => checkObject(object, 0, 0, width * TILE, height * TILE, ROTATED_SCHEMA))};
}

function loadBlockClipboard() {
  try {
    const stored = JSON.parse(localStorage.getItem(BLOCK_CLIPBOARD_KEY));
    if (Object.hasOwn(DATA.maps, stored?.source)) return { ...checkBlock(stored), source:stored.source };
  } catch { /* The in-page clipboard is still available when browser storage is restricted. */ }
  return undefined;
}

function saveBlockClipboard() {
  if (!blockClipboard) return;
  try { localStorage.setItem(BLOCK_CLIPBOARD_KEY, JSON.stringify(blockClipboard)); }
  catch { /* Area changes in this editor still keep the block. */ }
}

function validateDraft(input, map) {
  const size = input?.extension;
  const padding = Object.fromEntries(SIDES.map((side) => [side, size?.[side]]));
  const limit = bounds(padding, map);
  if (![SCHEMA, PREVIOUS_SCHEMA, ROTATED_SCHEMA].includes(input?.schema) || input.sourceMapSha256 !== map.sha256
    || input.original?.width !== map.width || input.original?.height !== map.height
    || input.tileSize !== TILE || size?.walkable !== false
    || !SIDES.every((side) => numberIn(padding[side], 0, MAX_WIDTH))
    || limit.width > MAX_WIDTH || limit.height > MAX_WIDTH
    || input.originInCanvas?.x !== padding.left || input.originInCanvas?.y !== padding.top) {
    throw new Error("JSON tidak cocok dengan versi peta asli.");
  }
  if (!Array.isArray(input.tiles) || input.tiles.length !== limit.width * limit.height || !Array.isArray(input.objects)) {
    throw new Error("Jumlah tile atau daftar objek pada JSON tidak valid.");
  }
  for (const [i, entry] of input.tiles.entries()) {
    const x = i % limit.width + limit.left;
    const y = Math.floor(i / limit.width) + limit.top;
    if (isOriginalTile(x, y, map)) {
      if (entry !== null) throw new Error("Tile asli harus kosong dalam berkas desain.");
      continue;
    }
    if (entry === null && input.schema !== PREVIOUS_SCHEMA) continue;
    if (!Array.isArray(entry) || ![2,3].includes(entry.length) || !numberIn(entry[0], 0, 255) || !numberIn(entry[1], 96, 111)) {
      throw new Error("Ada tile yang tidak valid di JSON.");
    }
    const [code, attr, extraBank] = entry;
    if (entry.length === 3 && (!numberIn(extraBank, 0, 255) || input.schema === PREVIOUS_SCHEMA)) {
      throw new Error("Set tile tambahan tidak valid.");
    }
    const bank = DATA.banks[extraBank ?? map.banks[(attr >> 2) & 3]];
    if (!bank || (code !== 255 && (code & 31) >= bank[0])) throw new Error("Tile memakai set yang tidak ada di area ini.");
  }
  const objects = input.objects.map((record) => {
    const coordinateLimit = MAX_WIDTH * TILE * 2;
    const object = checkObject(record, -coordinateLimit, -coordinateLimit, coordinateLimit, coordinateLimit, input.schema, map);
    if (!objectInExtension(object, limit, map) && (isOriginalPoint(object, map) || !within(object, limit))) {
      throw new Error("Tidak ada bagian objek yang berada di perluasan.");
    }
    return object;
  });
  return { padding, tiles: input.tiles.map((entry) => entry && [...entry]), objects,
    ...(input.final === true ? {final:true} : {}) };
}

function status(message, values) { language.setMessage($("status"), message, values); }
function saveState(state, message, values) {
  const output = $("save-state");
  output.dataset.state = state;
  language.setMessage(output, message, values);
}

function syncFinalControl() {
  const checkbox = $("draft-final");
  const key = ready ? draftStore.key(area, draftMode) : null;
  checkbox.checked = Boolean(ready && draft.final);
  checkbox.disabled = draftReadFailed || !customizedKeys.has(key) || pendingDrafts.has(key) || finalUpdates.has(key);
}

async function persist() {
  if (!ready || draftReadFailed) return;
  const id = area;
  const mode = draftMode;
  const key = draftStore.key(id, mode);
  const design = exportDraft();
  const customized = draftStore.hasEdits(design, mode === "alternative" ? ALTERNATIVES[id] : undefined);
  if (!customized) {
    delete draft.final;
    delete design.final;
  }
  const snapshot = {content:JSON.stringify(design)};
  pendingDrafts.set(key, snapshot);
  syncFinalControl();
  saveState("saving", "Menyimpan perubahan…");
  try {
    await draftStore.save(id, mode, snapshot.content);
    if (pendingDrafts.get(key) !== snapshot) return;
    pendingDrafts.delete(key);
    draftSaveRevision++;
    const final = customized ? design.final === true : undefined;
    if (final !== customizedKeys.get(key)) {
      if (customized) customizedKeys.set(key, final);
      else customizedKeys.delete(key);
      paintCustomizedAreas();
      paintDraftCounts();
    }
    if (ready && id === area && mode === draftMode) {
      saveState("saved", mode === "alternative"
        ? "Alternatif editan Area {area} tersimpan di browser." : "Area {area} tersimpan di browser.", {area:id});
    }
  } catch {
    if (ready && id === area && mode === draftMode && pendingDrafts.get(key) === snapshot) {
      saveState("error", "Gagal menyimpan. Unduh JSON untuk cadangan.");
    }
  } finally {
    syncFinalControl();
  }
}

function updateMeta() {
  for (const side of SIDES) $("pad-" + side).value = draft.padding[side];
  const limit = bounds(draft.padding);
  $("map-size").textContent = t("{width} × {height} tile · asli {originalWidth} × {originalHeight}",
    {...limit, originalWidth:data.width, originalHeight:data.height});
  $("undo").disabled = past.length === 0;
  $("redo").disabled = future.length === 0;
  syncFinalControl();
  syncTools();
}

function remember(previous, {keepFinal = false} = {}) {
  if (previous === JSON.stringify(draft)) return false;
  if (!keepFinal) delete draft.final;
  past.push(previous);
  if (past.length > 40) past.shift();
  future = [];
  updateMeta();
  persist();
  return true;
}

function edit(update, options) {
  const previous = JSON.stringify(draft);
  update();
  const changed = remember(previous, options);
  requestDraw();
  return changed;
}

function restore(from, to) {
  if (!ready || !from.length) return;
  to.push(JSON.stringify(draft));
  const current = draft.padding;
  draft = JSON.parse(from.pop());
  delete draft.final;
  camera.x += (current.left - draft.padding.left) * TILE * camera.scale;
  camera.y += (current.top - draft.padding.top) * TILE * camera.scale;
  selected = -1;
  updateMeta();
  persist();
  requestDraw();
}

function applyCamera() {
  view.style.width = (view.width * camera.scale) + "px";
  view.style.height = (view.height * camera.scale) + "px";
  board.style.transform = `translate(${camera.x}px, ${camera.y}px)`;
  showBlockGhost();
}

function centerView() {
  manualCamera = false;
  const setting = $("zoom").value;
  const fit = Math.max(.1, Math.min(1.6, (viewport.clientWidth - 48) / view.width, (viewport.clientHeight - 48) / view.height));
  camera.scale = setting === "fit" ? fit : Number(setting);
  camera.x = (viewport.clientWidth - view.width * camera.scale) / 2;
  camera.y = (viewport.clientHeight - view.height * camera.scale) / 2;
  applyCamera();
}

function routePoints(routes = data.routes) {
  return routes.map(({kind, x, y}) => {
    const shared = routes.some((route) => route.kind !== kind && route.x === x && route.y === y);
    return {kind, x:x * TILE + TILE / 2 + (shared ? (kind === "entry" ? -4 : 4) : 0),
      y:y * TILE + TILE / 2};
  });
}

function previewSceneFilter(markers) {
  const scene = $("preview-scene").value;
  return scene ? markers.filter((marker) => marker.scenes.includes(scene)) : markers;
}

function markerTileCenter({x, y}) {
  return {x:x * TILE + TILE / 2, y:y * TILE + TILE / 2};
}

function drawMapMarkers(ctx, markers, project, radius, clip) {
  if (!markers.length) return;
  ctx.save();
  if (clip) {
    ctx.beginPath();
    ctx.rect(...clip);
    ctx.clip();
  }
  ctx.lineWidth = Math.max(1, radius * .28);
  ctx.strokeStyle = "#11181c";
  for (const marker of markers) {
    const {x,y} = project(marker);
    ctx.fillStyle = markerColors[marker.kind];
    ctx.beginPath();
    if (marker.kind === "entry") {
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
    } else if (marker.kind === "exit") {
      ctx.moveTo(x, y - radius);
      ctx.lineTo(x + radius, y);
      ctx.lineTo(x, y + radius);
      ctx.lineTo(x - radius, y);
    } else if (marker.kind === "npc") {
      ctx.rect(x - radius * .8, y - radius * .8, radius * 1.6, radius * 1.6);
    } else {
      ctx.moveTo(x, y - radius);
      ctx.lineTo(x + radius, y + radius * .8);
      ctx.lineTo(x - radius, y + radius * .8);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function updateRouteLists(scopes = ["editor", "preview"]) {
  for (const scope of scopes) {
    const routes = scope === "preview" && !$("preview-scene-field").hidden
      ? previewSceneFilter(data.routes) : data.routes;
    const list = $(scope + "-route-list");
    $(scope + "-route-details").querySelector("summary").textContent =
      t("Titik masuk dan keluar ({count})", {count:routes.length});
    const rows = routes.map((route) => {
      const row = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = t(route.kind === "entry" ? "● Masuk dari Area {area} · X{x} Y{y}"
        : "◆ Keluar ke Area {area} · X{x} Y{y}", route);
      button.className = "map-key " + route.kind;
      button.title = t("Data 469 · {scenes}", {scenes:route.scenes.join(", ")});
      button.addEventListener("click", () => focusRoute(scope, route));
      row.append(button);
      return row;
    });
    if (!rows.length) {
      const row = document.createElement("li");
      row.textContent = t("Titik transisi belum teridentifikasi untuk area ini.");
      rows.push(row);
    }
    list.replaceChildren(...rows);
  }
}

function focusRoute(scope, route) {
  const point = markerTileCenter(route);
  setRouteMarkers(true);
  if (scope === "preview") {
    focusPreviewPoint(point);
  } else {
    manualCamera = true;
    camera.x = viewport.clientWidth / 2 - (point.x + draft.padding.left * TILE) * camera.scale;
    camera.y = viewport.clientHeight / 2 - (point.y + draft.padding.top * TILE) * camera.scale;
    applyCamera();
    viewport.scrollIntoView({block:"nearest"});
  }
}

function focusPreviewPoint(point) {
  const mode = $("preview-kind").value;
  if (mode === "map" || mode === "capture") $("preview-kind").value = "hud";
  Object.assign(previewCamera, point);
  requestPreview();
}

function updatePreviewMarkerLists(capture) {
  $("preview-scene-field").hidden = capture || !data.scenes.length;
  updateRouteLists(["preview"]);
  const actors = previewSceneFilter(data.actors);
  $("preview-actor-details").querySelector("summary").textContent =
    t("Koordinat NPC dan spawn musuh ({count})", {count:actors.length});
  $("preview-actor-list").replaceChildren(...actors.map((actor) => {
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = `map-key ${actor.kind}`;
    const label = actor.kind === "npc" ? "■ NPC" : "▲ " + t("Spawn musuh");
    button.textContent = `${label} · X${actor.x} Y${actor.y}`;
    button.title = actor.scenes.length ? t("Data 469 · {scenes}", {scenes:actor.scenes.join(", ")})
      : t("Titik dari peta · adegan aktif belum teridentifikasi");
    button.addEventListener("click", () => focusPreviewPoint(markerTileCenter(actor)));
    row.append(button);
    return row;
  }));
}

function setRouteMarkers(enabled) {
  $("tile-routes").checked = $("preview-routes").checked = enabled;
  requestDraw();
  if (previewDialog.open) requestPreview();
}

function namedAsset(id) {
  if (id === BLOCK_SPRITE) return t("Blok diputar");
  if (id === 63 || id === 64) return t("Dinding parit {id}", {id:String(id).padStart(3, "0")});
  if (id >= 65 && id <= 73) return t("Tangga parit {id}", {id});
  const name = spriteNames[id];
  return name && t(name);
}

function assetLabel(id) { return namedAsset(id) || t("Objek {id}", {id}); }

function usesTiles() {
  return tool === "paint" || tool === "region";
}

function markPalette() {
  const active = tool === "region" && $("region-fill").value === "edge" ? undefined
    : usesTiles() ? activeTile : stamp.sprite;
  for (const button of $("palette").querySelectorAll("[data-asset]")) {
    const chosen = Number(button.dataset.asset) === active;
    button.setAttribute("aria-pressed", String(chosen));
    if (tool === "region") {
      button.firstElementChild.style.transform = chosen ? `scale(${tileFlags & 128 ? -1 : 1}, ${tileFlags & 64 ? -1 : 1})` : "";
    }
  }
}

function availableBanks() {
  return $("catalog").value === "all" ? Object.keys(DATA.banks).map(Number) : [...new Set(data.banks)];
}

function fillBankMenu() {
  const banks = availableBanks();
  if (!banks.includes(activeBank)) {
    activeBank = banks[0];
    activeTile = 0;
    tileFlags = 0;
  }
  $("bank").replaceChildren(...banks.map((id) => {
    const label = String(id).padStart(3, "0") + (data.banks.includes(id) ? "" : " · " + t("area lain"));
    return new Option(label, String(id));
  }));
  $("bank").value = activeBank;
}

function paintedTile(code) {
  return packedTile(code, activeBank, DECORATION);
}

function packedTile(code, bank, attr) {
  const slot = data.banks.indexOf(bank);
  const flags = DECORATION | (attr & 3);
  return slot === -1 ? [code, flags, bank] : [code, flags | (slot << 2)];
}

function palette() {
  const isTile = usesTiles();
  const all = $("catalog").value === "all";
  $("palette-title").textContent = t(isTile ? "Tile" : "Objek");
  $("bank-field").hidden = !isTile;
  const buttons = document.createDocumentFragment();
  const bank = activeBank;
  const ids = isTile ? Array.from({length: DATA.banks[bank][0]}, (_, id) => id)
    : all ? Object.keys(DATA.sprites).map(Number) : data.sprites;
  const search = $("asset-search").value.trim().toLowerCase();
  for (const id of ids) {
    const name = isTile ? t("Tile {id}", {id}) : assetLabel(id);
    if (search && !(`${name} ${String(id).padStart(3, "0")}`).toLowerCase().includes(search)) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.draggable = tool !== "region";
    button.dataset.asset = id;
    button.setAttribute("aria-label", name);
    button.title = name + (isTile ? "" : " · " + String(id).padStart(3,"0")
      + (data.sprites.includes(id) ? "" : " · " + t("area lain")));
    const image = isTile ? makeCanvas(TILE, TILE) : new Image();
    if (isTile) {
      image.className = "tile-art";
      image.getContext("2d").drawImage(tileArt(bank, id), 0, 0);
    } else {
      image.alt = "";
      image.src = DATA.sprites[id];
    }
    button.append(image, document.createTextNode(isTile ? String(id) : name));
    buttons.append(button);
  }
  if (!buttons.children.length) {
    const empty = document.createElement("p");
    empty.className = "hint";
    empty.textContent = t("Aset tidak ditemukan.");
    buttons.append(empty);
  }
  $("palette").replaceChildren(buttons);
  markPalette();
}

function syncTools() {
  const object = draft.objects[selected];
  const isTile = usesTiles();
  const erasing = tool === "region" && $("erase-region").checked;
  $("tool-help").textContent = t(samplingRegion
    ? "Klik tekstur di peta. Tekstur itu akan dipakai untuk mengisi bidang berikutnya." : tools[tool]);
  $("region-options").hidden = tool !== "region";
  $("block-options").hidden = tool !== "block";
  syncBlockControls();
  $("region-fill").disabled = erasing;
  $("sample-region").disabled = erasing;
  $("sample-region").setAttribute("aria-pressed", String(samplingRegion));
  viewport.classList.toggle("pan", tool === "pan" || spaceHeld);
  for (const button of document.querySelectorAll("[data-tool]")) {
    button.setAttribute("aria-pressed", String(button.dataset.tool === tool));
  }
  const flags = isTile ? tileFlags : (object || stamp).flags;
  $("flip-x").setAttribute("aria-pressed", String(Boolean(flags & (isTile ? 128 : 64))));
  $("flip-y").setAttribute("aria-pressed", String(Boolean(flags & (isTile ? 64 : 32))));
  $("flip-x").disabled = erasing || (!isTile && !object && stamp.sprite === undefined);
  $("flip-y").disabled = $("flip-x").disabled;
  $("layer-field").hidden = isTile || (stamp.sprite === undefined && !object);
  $("layer").value = (object || stamp).layer;
  $("opacity-field").hidden = !(object || (tool === "stamp" && stamp.sprite !== undefined));
  const opacityLevel = (object || stamp).effect & 7;
  $("opacity").value = opacityLevel === 7 ? 0 : opacityLevel;
  $("object-actions").hidden = !object;
  $("selection-title").textContent = object ? assetLabel(object.sprite) : t("Arah aset");
  const selectionInfo = $("selection-info");
  selectionInfo.hidden = tool !== "select";
  let description = t("Belum ada objek terpilih.");
  if (object) {
    const id = String(object.sprite).padStart(3, "0");
    const name = namedAsset(object.sprite);
    const layer = $("layer").selectedOptions[0].textContent;
    description = object.block ? t("Terpilih · Blok diputar · {angle}° · {layer}",
      {angle:object.block.angle.toLocaleString(language.current), layer})
      : t("Terpilih · {name}ID {id} · {layer}", {id, layer, name:name ? name + " · " : ""});
    $("object-x").value = object.x;
    $("object-y").value = object.y;
  }
  if (selectionInfo.textContent !== description) selectionInfo.textContent = description;
}

function setTool(next) {
  if (!ready) return;
  samplingRegion = false;
  placingBlock = false;
  rotatingBlock = false;
  blockRotationPivot = blockRotationAction = undefined;
  blockTarget = undefined;
  const usedTiles = usesTiles();
  tool = next;
  if (usedTiles !== usesTiles()) $("asset-search").value = "";
  if (tool !== "select") selected = -1;
  palette();
  syncTools();
  requestDraw();
}

async function openArea(id, imported, mode = "draft") {
  const next = DATA.maps[id];
  if (!next) throw new Error("Area tidak ditemukan.");
  const proposed = ALTERNATIVES[id];
  const nextMode = mode === "alternative" && proposed?.sourceMapSha256 === next.sha256 ? mode : "draft";
  const turn = ++request;
  ready = false;
  draftReadFailed = false;
  syncFinalControl();
  board.hidden = true;
  $("map-reference").src = `peta/area-${id}.png`;
  $("map-loading").hidden = false;
  $("retry-map").hidden = true;
  $("retry-map").onclick = () => openArea(id, imported, mode).catch(error => status(error.message));
  blockSelection = undefined;
  blockTarget = undefined;
  placingBlock = false;
  rotatingBlock = false;
  blockRotationPivot = blockRotationAction = undefined;
  action = undefined;
  cursorPoint = undefined;
  draggedAsset = undefined;
  $("draft-mode").disabled = true;
  $("preview-edit-alternative").disabled = true;
  for (const button of [$("png"), $("png-reference"), $("json"), $("save")]) button.disabled = true;
  saveState("loading", "Memuat rancangan…");
  status("Memuat peta…");
  const [[loadedTiles, loadedSprites], stored] = await Promise.all([
    loadLibrary().catch(error => {
      if (turn === request) {
        $("retry-map").hidden = false;
        saveState("error", "Aset editor gagal dimuat.");
        console.error(error);
      }
      throw new Error("Aset editor gagal dimuat. Peta referensi tersedia.");
    }),
    imported ? null : draftStore.load(id, nextMode)
      .then(content => ({content}), error => ({error})),
  ]);
  if (turn !== request) return;
  area = id;
  data = next;
  tileAssets = Object.fromEntries(loadedTiles);
  sprites = Object.fromEntries(loadedSprites);
  alternativeDraft = proposed?.sourceMapSha256 === data.sha256 ? validateDraft(proposed, data) : undefined;
  const published = coverage.finalDesign(data, id);
  recommendationDraft = published ? validateDraft(published, data) : undefined;
  $("open-alternative").hidden = !alternativeDraft;
  $("draft-mode-field").hidden = !alternativeDraft;
  draftMode = nextMode;
  const editingAlternative = draftMode === "alternative";
  $("draft-mode").value = draftMode;
  updateRouteLists();
  baseTiles = byteArray(data.tiles);
  baseAttributes = byteArray(data.attributes);
  baseObjects = mapArt.readObjects(data);
  original = makeOriginal();
  originalHatch = undefined;
  hudMinimap = undefined;
  draft = editingAlternative ? structuredClone(alternativeDraft) : {
    padding: {left:0, right:0, top:0, bottom:0},
    tiles: Array(data.width * data.height).fill(null),
    objects: [],
  };
  selected = -1;
  if (imported) {
    draft = imported;
  } else {
    try {
      const outstanding = pendingDrafts.get(draftStore.key(id, draftMode));
      if (stored.error && !outstanding) throw stored.error;
      const content = outstanding?.content ?? stored.content;
      if (content !== null) {
        draft = validateDraft(JSON.parse(content), data);
        if (outstanding) saveState("error", "Belum tersimpan. Simpan lagi atau unduh JSON.");
        else saveState("saved", editingAlternative
          ? "Alternatif editan Area {area} dibuka kembali." : "Rancangan Area {area} dibuka kembali.", {area:id});
      } else {
        saveState("empty", editingAlternative
          ? "Alternatif Area {area} siap diedit." : "Belum ada simpanan untuk Area {area}.", {area:id});
      }
    } catch {
      draftReadFailed = true;
      saveState("error", "Simpanan Area {area} gagal dibuka. Kamu bisa membuka cadangan JSON.", {area:id});
    }
  }
  past = [];
  future = [];
  tool = data.sprites.length ? "stamp" : "paint";
  samplingRegion = false;
  $("region-fill").value = "edge";
  $("erase-region").checked = false;
  activeBank = data.banks[0];
  activeTile = 0;
  tileFlags = 0;
  stamp = { sprite: data.sprites.includes(53) ? 53 : data.sprites[0], flags: 0, layer: 2, effect: 0, extra: 255 };
  for (const side of SIDES) $("pad-" + side).max = MAX_WIDTH;
  $("area").value = id;
  markCustomizedSelection($("area"));
  $("back").href = language.link("index.html", "#" + id);
  $("catalog").value = "area";
  $("asset-search").value = "";
  fillBankMenu();
  language.setMessage($("cursor"), "");
  const url = new URL(location.href);
  url.hash = id;
  if (editingAlternative) {
    url.searchParams.set("edit", "alternative");
    url.searchParams.delete("preview");
    url.searchParams.delete("design");
  } else {
    url.searchParams.delete("edit");
  }
  history.replaceState(null, "", url);
  try { localStorage.setItem(LAST_AREA_KEY, id); }
  catch { /* The explicit URL still identifies the current area. */ }
  ready = true;
  $("block-rotation").value = $("block-angle").value = blockClipboard?.angle ?? 0;
  $("draft-mode").disabled = false;
  $("preview-edit-alternative").disabled = false;
  for (const button of [$("png"), $("png-reference"), $("json")]) button.disabled = false;
  $("save").disabled = draftReadFailed;
  updateMeta();
  palette();
  status(imported ? "Rancangan JSON dibuka." : draftReadFailed ? "Rancangan di browser gagal dibaca." : "");
  $("retry-map").hidden = !draftReadFailed;
  if (imported) persist();
  board.hidden = false;
  $("map-loading").hidden = true;
  display();
  centerView();
}

function pointer(event) {
  const rect = view.getBoundingClientRect();
  return {
    x: Math.floor((event.clientX - rect.left) * view.width / rect.width) - draft.padding.left * TILE,
    y: Math.floor((event.clientY - rect.top) * view.height / rect.height) - draft.padding.top * TILE,
  };
}

function within(point, limit = bounds(draft.padding)) {
  return point.x >= limit.left * TILE && point.y >= limit.top * TILE
    && point.x < limit.right * TILE && point.y < limit.bottom * TILE;
}

function tilePoint(event) {
  const point = pointer(event);
  return {x: Math.floor(point.x / TILE), y: Math.floor(point.y / TILE)};
}

function rectangle(from, to) {
  return {
    left: Math.min(from.x, to.x), top: Math.min(from.y, to.y),
    right: Math.max(from.x, to.x) + 1, bottom: Math.max(from.y, to.y) + 1,
  };
}

function syncBlockControls() {
  $("copy-block").disabled = !blockSelection;
  for (const [axis, key] of [["x", "mirrorX"], ["y", "mirrorY"]]) {
    const button = $("mirror-block-" + axis);
    button.disabled = !blockClipboard;
    button.setAttribute("aria-pressed", String(Boolean(blockClipboard?.[key])));
  }
  $("paste-block").disabled = !blockClipboard;
  for (const id of ["block-rotation", "block-angle", "reset-rotation", "rotate-block-cursor"]) $(id).disabled = !blockClipboard;
  $("rotate-block-cursor").setAttribute("aria-pressed", String(rotatingBlock));
  viewport.classList.toggle("rotating-block", rotatingBlock);
  $("paste-block").setAttribute("aria-pressed", String(placingBlock));
  const info = $("block-info");
  if (rotatingBlock) info.textContent = t("Seret mengelilingi tanda ↻ untuk memutar. Tekan R lagi atau pilih Tempel blok untuk menaruhnya.");
  else if (placingBlock) info.textContent = t("Klik sudut kiri atas tujuan pada area tambahan.");
  else if (blockSelection) info.textContent = t("{width} × {height} tile dipilih.",
    {width:blockSelection.right - blockSelection.left, height:blockSelection.bottom - blockSelection.top});
  else info.textContent = "";
  const note = $("block-clipboard-info");
  note.hidden = !blockClipboard;
  note.textContent = blockClipboard ? t("Area {source} disalin · {width} × {height} tile · {count} objek",
    {...blockClipboard, count:blockClipboard.objects.length}) : "";
  $("paste-copied-area").hidden = !blockClipboard || tool === "block";
}

function selectBlock({from, to}) {
  const rect = rectangle(from, to);
  const limit = bounds(draft.padding);
  const left = Math.max(rect.left, limit.left);
  const top = Math.max(rect.top, limit.top);
  const right = Math.min(rect.right, limit.right);
  const bottom = Math.min(rect.bottom, limit.bottom);
  blockSelection = left < right && top < bottom ? {left, top, right, bottom} : undefined;
  syncBlockControls();
  requestDraw();
}

function copyBlock() {
  if (!blockSelection) return;
  const {left, top, right, bottom} = blockSelection;
  const limit = bounds(draft.padding);
  const tiles = [];
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      const index = y * data.width + x;
      const tile = isOriginalTile(x, y) ? [baseTiles[index], baseAttributes[index]]
        : within({x:x * TILE,y:y * TILE}, limit) ? draft.tiles[tileIndex(x, y, limit)] : null;
      if (!tile || tile[0] === 255) continue;
      const [code, attr, bank = data.banks[(attr >> 2) & 3]] = tile;
      tiles.push({x:x - left, y:y - top, code, attr, bank});
    }
  }
  const objects = [...baseObjects, ...draft.objects]
    .filter(({x,y}) => x >= left * TILE && x < right * TILE && y >= top * TILE && y < bottom * TILE)
    .map((object) => ({...object, x:object.x - left * TILE, y:object.y - top * TILE}));
  blockClipboard = {source:area, width:right - left, height:bottom - top, tiles, objects, mirrorX:false, mirrorY:false, angle:0};
  saveBlockClipboard();
  blockRotationPivot = undefined;
  $("block-rotation").value = $("block-angle").value = 0;
  syncBlockControls();
  requestDraw();
}

function changeBlockAngle(raw, field) {
  if (!blockClipboard) return;
  if (Number.isFinite(raw)) {
    let angle = raw % 360;
    if (angle > 180) angle -= 360;
    if (angle < -180) angle += 360;
    blockClipboard.angle = angle;
    renderedBlocks.delete(blockClipboard);
  }
  if (field !== $("block-angle")) $("block-angle").value = blockClipboard.angle;
  if (field !== $("block-rotation")) $("block-rotation").value = blockClipboard.angle;
  requestDraw();
}

function refreshBlockMirror() {
  renderedBlocks.delete(blockClipboard);
  saveBlockClipboard();
  syncBlockControls();
  requestDraw();
}

function cycleBlockMirror() {
  const {mirrorX, mirrorY} = blockClipboard;
  blockClipboard.mirrorX = !mirrorX && !mirrorY;
  blockClipboard.mirrorY = mirrorX && !mirrorY;
  refreshBlockMirror();
}

function blockTiles(x, y) {
  const {width, height, mirrorX, mirrorY, tiles} = blockClipboard;
  return tiles.map((tile) => ({
    x: x + (mirrorX ? width - 1 - tile.x : tile.x),
    y: y + (mirrorY ? height - 1 - tile.y : tile.y),
    value: packedTile(tile.code ^ (mirrorX ? 128 : 0) ^ (mirrorY ? 64 : 0), tile.bank, tile.attr),
  }));
}

function blockObjects(x, y) {
  const {width, height, mirrorX, mirrorY, objects} = blockClipboard;
  return objects.map((object) => {
    const copy = {...object, x:object.x + x * TILE, y:object.y + y * TILE};
    const rotated = object.flags & 16;
    const box = spriteBox(object);
    if (mirrorX) {
      copy.x = (x + width) * TILE - object.x - (object.block ? box.width : box.width % 2);
      copy.flags ^= rotated ? 32 : 64;
    }
    if (mirrorY) {
      copy.y = (y + height) * TILE - object.y + (object.block ? -box.height : box.height);
      copy.flags ^= rotated ? 64 : 32;
    }
    return copy;
  });
}

function paintBlockPreview(canvas) {
  const {image} = rotatedBlockArt(blockClipboard);
  if (clipboardPreviews.get(canvas) !== image) {
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext("2d").drawImage(image, 0, 0);
    clipboardPreviews.set(canvas, image);
  }
}

function showBlockGhost() {
  const ghost = $("block-ghost");
  const marker = $("block-rotation-pivot");
  ghost.hidden = !(placingBlock && blockTarget);
  marker.hidden = ghost.hidden || !rotatingBlock;
  if (ghost.hidden) return;
  paintBlockPreview(ghost);
  const pivot = rotatingBlock && blockRotationPivot;
  const x = pivot ? pivot.x - ghost.width / 2 : blockTarget.x * TILE;
  const y = pivot ? pivot.y - ghost.height / 2 : blockTarget.y * TILE;
  const left = (x + draft.padding.left * TILE) * camera.scale;
  const top = (y + draft.padding.top * TILE) * camera.scale;
  const width = ghost.width * camera.scale;
  const height = ghost.height * camera.scale;
  Object.assign(ghost.style, {
    left:left + "px", top:top + "px", width:width + "px", height:height + "px",
  });
  if (!marker.hidden) {
    marker.style.left = left + width / 2 + "px";
    marker.style.top = top + height / 2 + "px";
  }
}

function toggleBlockRotation() {
  if (!blockClipboard || blockRotationAction) return;
  rotatingBlock = !rotatingBlock;
  placingBlock = true;
  blockRotationPivot = undefined;
  if (rotatingBlock && !viewport.style.getPropertyValue("--block-turn-cursor")) {
    const icon = makeCanvas(26, 26);
    const ctx = icon.getContext("2d");
    ctx.beginPath();
    ctx.arc(13, 13, 8, -.6, Math.PI * 1.2);
    ctx.moveTo(3, 9);
    ctx.lineTo(6.5, 7.8);
    ctx.lineTo(7, 12);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#101815";
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#d1efc7";
    ctx.stroke();
    viewport.style.setProperty("--block-turn-cursor", 'url("' + icon.toDataURL() + '") 13 13, grab');
  }
  syncBlockControls();
  requestDraw();
}

function blockPointerAngle(event) {
  const point = pointer(event);
  const dx = point.x - blockRotationPivot.x;
  const dy = point.y - blockRotationPivot.y;
  if (Math.hypot(dx, dy) < 2) return undefined;
  return Math.atan2(dy, dx);
}

function startBlockRotation(event) {
  if (!blockRotationPivot) {
    blockTarget = tilePoint(event);
    const {width, height} = blockGeometry(blockClipboard);
    blockRotationPivot = {x:blockTarget.x * TILE + width / 2, y:blockTarget.y * TILE + height / 2};
  }
  blockRotationAction = {id:event.pointerId, angle:blockClipboard.angle, pointerAngle:blockPointerAngle(event)};
  viewport.setPointerCapture(event.pointerId);
  requestDraw();
}

function dragBlockRotation(event) {
  const next = blockPointerAngle(event);
  const turn = blockRotationAction;
  if (next === undefined) return;
  turn.pointerAngle ??= next;
  const degrees = (next - turn.pointerAngle) * 180 / Math.PI + turn.angle;
  changeBlockAngle(Math.round(degrees * 10) / 10);
}

function pasteRotatedBlock(target) {
  const {width, height, mirrorX, mirrorY, tiles, objects, angle} = blockClipboard;
  const block = {width, height, mirrorX, mirrorY, tiles, objects, angle};
  const {width:pixelWidth, height:pixelHeight} = blockGeometry(block);
  const x = target.x * TILE;
  const y = target.y * TILE;
  if (isOriginalPoint({x,y})) {
    status("Pilih sudut blok di luar peta asli.");
    return false;
  }
  const padding = {
    left: Math.max(draft.padding.left, -target.x), top: Math.max(draft.padding.top, -target.y),
    right: Math.max(draft.padding.right, target.x + Math.ceil(pixelWidth / TILE) - data.width),
    bottom: Math.max(draft.padding.bottom, target.y + Math.ceil(pixelHeight / TILE) - data.height),
  };
  const limit = bounds(padding);
  if (limit.width > MAX_WIDTH || limit.height > MAX_WIDTH) {
    status("Blok yang diputar melewati batas ukuran kanvas.");
    return false;
  }
  edit(() => {
    if (SIDES.some((side) => draft.padding[side] !== padding[side])) adjustPadding(padding, false);
    draft.objects.push({sprite:BLOCK_SPRITE, layer:2, x, y, flags:0, effect:0, extra:255, block});
  });
  status("Blok diputar dan ditempel. Gunakan Pilih / geser untuk memindahkan seluruh blok.");
  return true;
}

function pasteBlock(target) {
  if (blockClipboard.angle !== 0) {
    if (pasteRotatedBlock(target)) finishBlockPaste();
    return;
  }
  const {width, height, tiles, objects} = blockClipboard;
  const {x, y} = target;
  const padding = {
    left: Math.max(draft.padding.left, -x), top: Math.max(draft.padding.top, -y),
    right: Math.max(draft.padding.right, x + width - data.width),
    bottom: Math.max(draft.padding.bottom, y + height - data.height),
  };
  const limit = bounds(padding);
  if (limit.width > MAX_WIDTH || limit.height > MAX_WIDTH) {
    status("Tujuan melewati batas ukuran kanvas.");
    return;
  }
  const tileDestinations = blockTiles(x, y).filter((tile) => !isOriginalTile(tile.x, tile.y));
  const objectDestinations = blockObjects(x, y).filter((object) => objectInExtension(object, limit));
  if (!tileDestinations.length && !objectDestinations.length) {
    status("Pilih tujuan yang memiliki ruang di luar peta asli.");
    return;
  }
  edit(() => {
    if (SIDES.some((side) => draft.padding[side] !== padding[side])) adjustPadding(padding, false);
    for (const tile of tileDestinations) draft.tiles[tileIndex(tile.x, tile.y, limit)] = tile.value;
    const signature = ({sprite,flags,effect,extra,layer,x,y}) => [sprite,flags,effect,extra,layer,x,y].join(",");
    const placed = new Set(draft.objects.map(signature));
    for (const object of objectDestinations) {
      const key = signature(object);
      if (placed.has(key)) continue;
      placed.add(key);
      draft.objects.push(object);
    }
  });
  const skipped = tiles.length - tileDestinations.length + objects.length - objectDestinations.length;
  status(skipped ? "Blok ditempel. {count} elemen di luar area yang bisa diedit dilewati." : "Blok ditempel.",
    {count:skipped});
  finishBlockPaste();
}

function finishBlockPaste() {
  placingBlock = false;
  rotatingBlock = false;
  blockRotationPivot = undefined;
  blockTarget = undefined;
  syncBlockControls();
  requestDraw();
}

function startPaste() {
  if (!blockClipboard) return;
  placingBlock = rotatingBlock || !placingBlock;
  rotatingBlock = false;
  blockRotationPivot = undefined;
  blockTarget = undefined;
  syncBlockControls();
  requestDraw();
}

function pasteCopiedBlock() {
  if (!ready || !blockClipboard) return;
  if (tool !== "block") setTool("block");
  if (!placingBlock || rotatingBlock) startPaste();
}

function showRegion() {
  const {left, top, right, bottom} = rectangle(regionAction.from, regionAction.to);
  const preview = $("region-preview");
  const tilePixels = TILE * camera.scale;
  Object.assign(preview.style, {
    left: camera.x + (left + draft.padding.left) * tilePixels + "px",
    top: camera.y + (top + draft.padding.top) * tilePixels + "px",
    width: (right - left) * tilePixels + "px",
    height: (bottom - top) * tilePixels + "px",
  });
  preview.classList.toggle("erase", regionAction.erase);
  preview.classList.toggle("textured", Boolean(regionAction.texture));
  preview.style.backgroundImage = regionAction.texture || "";
  preview.style.backgroundSize = regionAction.texture ? tilePixels + "px " + tilePixels + "px" : "";
  const x1 = Math.max(0, -left) * tilePixels;
  const y1 = Math.max(0, -top) * tilePixels;
  const x2 = (Math.min(data.width, right) - left) * tilePixels;
  const y2 = (Math.min(data.height, bottom) - top) * tilePixels;
  preview.style.clipPath = regionAction.texture && x1 < x2 && y1 < y2
    ? `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0,
      ${x1}px ${y1}px, ${x1}px ${y2}px, ${x2}px ${y2}px, ${x2}px ${y1}px, ${x1}px ${y1}px)`
    : "";
  preview.hidden = false;
}

function applyRegion({from, to, erase, tile}) {
  const rect = rectangle(from, to);
  const current = draft.padding;
  const padding = erase ? current : {
    left: Math.max(current.left, -rect.left),
    top: Math.max(current.top, -rect.top),
    right: Math.max(current.right, rect.right - data.width),
    bottom: Math.max(current.bottom, rect.bottom - data.height),
  };
  const limit = bounds(padding);
  if (limit.width > MAX_WIDTH || limit.height > MAX_WIDTH) {
    status("Lebar dan tinggi kanvas maksimum {limit} tile.", {limit:MAX_WIDTH});
    return;
  }
  const areaLeft = Math.max(rect.left, limit.left);
  const areaTop = Math.max(rect.top, limit.top);
  const areaRight = Math.min(rect.right, limit.right);
  const areaBottom = Math.min(rect.bottom, limit.bottom);
  if (areaLeft >= areaRight || areaTop >= areaBottom) return;
  if (areaLeft >= 0 && areaRight <= data.width && areaTop >= 0 && areaBottom <= data.height) {
    status("Pilih bidang di luar batas peta asli.");
    return;
  }
  edit(() => {
    if (SIDES.some((side) => current[side] !== padding[side])) adjustPadding(padding, false);
    for (let y = areaTop; y < areaBottom; y++) {
      for (let x = areaLeft; x < areaRight; x++) {
        if (isOriginalTile(x, y)) continue;
        const index = tileIndex(x, y, limit);
        if (erase) draft.tiles[index] = null;
        else if (tile) draft.tiles[index] = tile;
        else draft.tiles[index] ??= defaultTile(x, y);
      }
    }
    if (erase) {
      draft.objects = draft.objects.filter(({x, y}) => x < areaLeft * TILE || x >= areaRight * TILE
        || y < areaTop * TILE || y >= areaBottom * TILE);
    }
  });
  status(erase ? "Tile dan objek tambahan di bidang dikosongkan." : "Bidang tambahan diisi.");
}

viewport.addEventListener("pointerdown", (event) => {
  if (!ready || action || panAction || regionAction || edgeAction || blockRotationAction) return;
  const pan = event.button === 1 || ((spaceHeld || tool === "pan") && event.button === 0);
  if (event.target.closest("[data-edge]") && !rotatingBlock && !spaceHeld && event.button !== 1) return;
  if (pan) {
    panAction = { id:event.pointerId, clientX:event.clientX, clientY:event.clientY, x:camera.x, y:camera.y };
    viewport.classList.add("grabbing");
    cursorPoint = undefined;
    requestDraw();
  } else if (tool === "block" && event.button === 0) {
    event.preventDefault();
    event.stopPropagation();
    view.focus({preventScroll:true});
    const start = tilePoint(event);
    if (rotatingBlock) {
      startBlockRotation(event);
    } else if (placingBlock) {
      pasteBlock(start);
    } else {
      regionAction = { id:event.pointerId, from:start, to:start, block:true };
      showRegion();
      viewport.setPointerCapture(event.pointerId);
    }
    return;
  } else if (tool === "region" && event.button === 0) {
    if (samplingRegion) {
      event.preventDefault();
      event.stopPropagation();
      if (sampleTile(pointer(event))) {
        $("region-fill").value = "tile";
        $("asset-search").value = "";
        setTool("region");
        status("Tile {id} dipilih. Seret bidang untuk menggunakannya.", {id:activeTile});
      } else {
        status("Pilih bagian peta yang memiliki tekstur.");
      }
      return;
    }
    const start = tilePoint(event);
    const erase = $("erase-region").checked;
    const tile = !erase && $("region-fill").value === "tile" ? paintedTile(activeTile | tileFlags) : undefined;
    const texture = tile ? "url(" + tileArt(activeBank, tile[0]).toDataURL() + ")" : undefined;
    regionAction = { id:event.pointerId, from:start, to:start, erase, tile, texture };
    showRegion();
  } else {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  viewport.setPointerCapture(event.pointerId);
}, true);

viewport.addEventListener("pointermove", (event) => {
  if (panAction?.id === event.pointerId) {
    manualCamera = true;
    camera.x = panAction.x + event.clientX - panAction.clientX;
    camera.y = panAction.y + event.clientY - panAction.clientY;
    applyCamera();
  } else if (regionAction?.id === event.pointerId) {
    regionAction.to = tilePoint(event);
    showRegion();
  } else if (blockRotationAction?.id === event.pointerId) {
    dragBlockRotation(event);
  } else if (tool === "block" && placingBlock) {
    if (!rotatingBlock || !blockRotationPivot) blockTarget = tilePoint(event);
    showBlockGhost();
  }
}, true);

viewport.addEventListener("pointerleave", () => {
  if (!rotatingBlock || !blockRotationPivot) blockTarget = undefined;
  showBlockGhost();
});

function endNavigation(event) {
  if (panAction?.id === event.pointerId) {
    panAction = undefined;
    viewport.classList.remove("grabbing");
  } else if (blockRotationAction?.id === event.pointerId) {
    if (event.type === "pointerup") {
      dragBlockRotation(event);
      saveBlockClipboard();
    } else changeBlockAngle(blockRotationAction.angle);
    blockRotationAction = undefined;
  } else if (regionAction?.id === event.pointerId) {
    const region = regionAction;
    regionAction = undefined;
    $("region-preview").hidden = true;
    if (event.type === "pointerup") {
      const selection = {...region, to:tilePoint(event)};
      if (region.block) selectBlock(selection);
      else applyRegion(selection);
    }
  }
}
for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
  viewport.addEventListener(name, endNavigation);
}

viewport.addEventListener("wheel", (event) => {
  if (!ready) return;
  event.preventDefault();
  if (action || panAction || regionAction || edgeAction || blockRotationAction) return;
  const rect = viewport.getBoundingClientRect();
  const x = event.clientX - rect.left - viewport.clientLeft;
  const y = event.clientY - rect.top - viewport.clientTop;
  const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1;
  const scale = Math.max(.1, Math.min(4, camera.scale * Math.exp(-event.deltaY * multiplier * .0016)));
  const ratio = scale / camera.scale;
  manualCamera = true;
  camera.x = x + (camera.x - x) * ratio;
  camera.y = y + (camera.y - y) * ratio;
  camera.scale = scale;
  applyCamera();
}, {passive:false});

for (const handle of document.querySelectorAll("[data-edge]")) {
  const side = handle.dataset.edge;
  const horizontal = side === "left" || side === "right";
  const direction = side === "left" || side === "top" ? -1 : 1;
  const coordinate = (event) => horizontal ? event.clientX : event.clientY;
  handle.addEventListener("pointerdown", (event) => {
    if (!ready || event.button !== 0 || action || edgeAction || panAction || regionAction) return;
    const amount = draft.padding[side];
    const limit = bounds(draft.padding);
    edgeAction = {
      id: event.pointerId, start: coordinate(event), amount,
      maximum: MAX_WIDTH - (horizontal ? limit.width : limit.height) + amount,
      previous: JSON.stringify(draft), camera: {...camera},
    };
    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
  });
  function resizeEdge(event) {
    if (edgeAction?.id !== event.pointerId) return;
    const {start, amount, maximum, previous} = edgeAction;
    const change = Math.round((coordinate(event) - start) * direction / (TILE * camera.scale));
    const next = Math.max(0, Math.min(maximum, amount + change));
    if (next === draft.padding[side]) return;
    draft = JSON.parse(previous);
    camera = {...edgeAction.camera};
    adjustPadding({...draft.padding, [side]:next});
    updateMeta();
    requestDraw();
  }
  handle.addEventListener("pointermove", resizeEdge);
  handle.addEventListener("pointerup", (event) => {
    if (edgeAction?.id !== event.pointerId) return;
    resizeEdge(event);
    const {previous} = edgeAction;
    edgeAction = undefined;
    remember(previous);
  });
  function cancelEdge(event) {
    if (edgeAction?.id !== event.pointerId) return;
    draft = JSON.parse(edgeAction.previous);
    camera = edgeAction.camera;
    edgeAction = undefined;
    updateMeta();
    requestDraw();
  }
  handle.addEventListener("pointercancel", cancelEdge);
  handle.addEventListener("lostpointercapture", cancelEdge);
}

function clampPoint(point) {
  const limit = bounds(draft.padding);
  return {
    x: Math.max(limit.left * TILE, Math.min(limit.right * TILE - 1, Math.round(point.x))),
    y: Math.max(limit.top * TILE, Math.min(limit.bottom * TILE - 1, Math.round(point.y))),
  };
}

function hitObject(object, point) {
  const item = spriteBox(object);
  const x = point.x - item.x;
  const y = point.y - item.y;
  return x >= 0 && y >= 0 && x < item.width && y < item.height
    && item.art.pixels[4 * (y * item.width + x) + 3] > 0;
}

function hitIndex(objects, point) {
  for (let layer = 3; layer >= 0; layer--) {
    for (let i = objects.length - 1; i >= 0; i--) {
      if (objects[i].layer === layer && hitObject(objects[i], point)) return i;
    }
  }
  return -1;
}

function sampleAt(point) {
  const objects = isOriginalPoint(point) ? baseObjects : draft.objects;
  const hit = objects[hitIndex(objects, point)];
  if (hit) {
    if (hit.block) {
      status("Gunakan Blok tile dan objek untuk menyalin blok yang diputar.");
      return;
    }
    const { sprite, flags, layer, effect, extra } = hit;
    stamp = { sprite, flags, layer, effect, extra };
    setTool("stamp");
    status("{name} diambil beserta arah, lapisan, dan efeknya.", () => ({name:assetLabel(sprite)}));
    return;
  }
  if (sampleTile(point)) {
    setTool("paint");
    status("Tile {id} dipilih.", {id:activeTile});
  }
}

function sampleTile(point) {
  if (!within(point)) return false;
  const x = Math.floor(point.x / TILE);
  const y = Math.floor(point.y / TILE);
  const index = y * data.width + x;
  const tile = isOriginalTile(x, y) ? [baseTiles[index], baseAttributes[index]]
    : draft.tiles[tileIndex(x, y, bounds(draft.padding))];
  if (!tile || tile[0] === 255) return false;
  const [code, attr, override] = tile;
  activeBank = override ?? data.banks[(attr >> 2) & 3];
  if (!availableBanks().includes(activeBank)) $("catalog").value = "all";
  activeTile = code & 31;
  tileFlags = code & 192;
  fillBankMenu();
  return true;
}

function brush(from, to) {
  const limit = bounds(draft.padding);
  let x = Math.floor(from.x / TILE);
  let y = Math.floor(from.y / TILE);
  const endX = Math.floor(to.x / TILE);
  const endY = Math.floor(to.y / TILE);
  const dx = Math.abs(endX - x);
  const dy = -Math.abs(endY - y);
  const sx = x < endX ? 1 : -1;
  const sy = y < endY ? 1 : -1;
  let error = dx + dy;
  while (true) {
    if (!isOriginalTile(x, y) && x >= limit.left && x < limit.right && y >= limit.top && y < limit.bottom) {
      draft.tiles[tileIndex(x, y, limit)] = paintedTile(activeTile | tileFlags);
    }
    if (x === endX && y === endY) return;
    const next = 2 * error;
    if (next >= dy) { error += dy; x += sx; }
    if (next <= dx) { error += dx; y += sy; }
  }
}

function moveObject(object, x, y) {
  const point = {x:Math.round(x), y:Math.round(y)};
  if (objectInExtension({...object, ...point}, bounds(draft.padding))) Object.assign(object, point);
}

view.addEventListener("pointerdown", (event) => {
  if (!ready || action || event.button !== 0) return;
  const point = pointer(event);
  if (!within(point)) return;
  if (tool === "sample") { sampleAt(point); return; }
  if (tool === "stamp" && stamp.sprite !== undefined
    && objectInExtension({...stamp, ...point}, bounds(draft.padding))) {
    edit(() => draft.objects.push({...stamp, ...point}));
    return;
  }
  if (isOriginalPoint(point)) {
    if (tool === "select" && selected !== -1) {
      selected = -1;
      syncTools();
      requestDraw();
    }
    status("Peta asli. Gunakan Ambil contoh untuk menyalin asetnya.");
    return;
  }
  status("");
  if (tool === "erase") {
    const index = hitIndex(draft.objects, point);
    if (index >= 0) {
      const sprite = draft.objects[index].sprite;
      edit(() => draft.objects.splice(index, 1));
      status("{name} dihapus. Gunakan Urungkan untuk memulihkan.", () => ({name:assetLabel(sprite)}));
    } else {
      const {x, y} = tilePoint(event);
      const tile = tileIndex(x, y, bounds(draft.padding));
      if (draft.tiles[tile]) {
        edit(() => { draft.tiles[tile] = null; });
        status("Tile dikosongkan.");
      }
    }
  } else if (tool === "paint") {
    action = { id: event.pointerId, previous: JSON.stringify(draft), point };
    brush(point, point);
    view.setPointerCapture(event.pointerId);
    requestDraw();
  } else if (tool === "select") {
    selected = hitIndex(draft.objects, point);
    const object = draft.objects[selected];
    if (object) {
      action = { id: event.pointerId, previous: JSON.stringify(draft), dx: object.x - point.x, dy: object.y - point.y };
      view.setPointerCapture(event.pointerId);
    }
    syncTools();
    requestDraw();
  }
});

view.addEventListener("pointermove", (event) => {
  if (!ready) return;
  const point = pointer(event);
  if (within(point)) language.setMessage($("cursor"), "Tile X{x} Y{y} · {px}, {py} px",
    {x:Math.floor(point.x / TILE), y:Math.floor(point.y / TILE), px:point.x, py:point.y});
  if (!action || action.id !== event.pointerId) {
    if (tool === "stamp" || tool === "paint") {
      cursorPoint = point;
      requestDraw();
    }
    return;
  }
  if (action.point) {
    const next = clampPoint(point);
    brush(action.point, next);
    action.point = next;
  } else if (draft.objects[selected]) {
    moveObject(draft.objects[selected], point.x + action.dx, point.y + action.dy);
    syncTools();
  }
  requestDraw();
});

function endPointer(event) {
  if (!action || action.id !== event.pointerId) return;
  const previous = action.previous;
  action = undefined;
  remember(previous);
}
view.addEventListener("pointerup", endPointer);
view.addEventListener("pointercancel", endPointer);
view.addEventListener("lostpointercapture", endPointer);
view.addEventListener("pointerleave", () => {
  language.setMessage($("cursor"), "");
  cursorPoint = undefined;
  requestDraw();
});

function flip(horizontal) {
  if (!ready) return;
  const object = draft.objects[selected];
  if (usesTiles()) {
    tileFlags ^= horizontal ? 128 : 64;
    if (tool === "region") {
      $("region-fill").value = "tile";
      markPalette();
    }
  } else if (object) {
    edit(() => { object.flags ^= horizontal ? 64 : 32; });
  } else {
    stamp.flags ^= horizontal ? 64 : 32;
  }
  syncTools();
  requestDraw();
}

function deleteObject() {
  if (!ready || !draft.objects[selected]) return;
  edit(() => {
    draft.objects.splice(selected, 1);
    selected = -1;
  });
}

function referencePng() {
  const limit = bounds(draft.padding);
  return window.blueprintPng.referencePng({
    art: result, limit, map: data, area, t,
    paintHatch: (ctx) => drawDraftHatch(ctx, limit, draft, true),
    hasExtension: limit.width !== data.width || limit.height !== data.height,
  });
}

const previewDialog = $("preview");
const previewCamera = {x:0, y:0};
const capturedImages = new Map();
const referenceHudImages = new Map();
const npcPoseImages = new Map();
const captureLayer = makeCanvas(1, 1).getContext("2d", {willReadFrequently:true});
const deviceDraft = makeCanvas(1, 1).getContext("2d", {willReadFrequently:true});
let deviceOriginal;
let deviceDesign;
let recommendationDraft;
let publishedPreviewArt;
let publishedPreviewDesign;
let previewDraftHatch;
let previewHatchDesign;
let previewPointer;
let captureSwipe;
let previewFrame;
let hudPending = false;
let hudLoaded = false;
let hudFailed = false;
let hudMinimap;
let previewPending = false;

function requestPreview() {
  if (previewPending) return;
  previewPending = true;
  requestAnimationFrame(() => {
    previewPending = false;
    if (previewDialog.open && ready) renderPreview();
  });
}

function centerPreview() {
  previewCamera.x = data.width * TILE / 2;
  previewCamera.y = data.height * TILE / 2;
  requestPreview();
}

function previewGeometry() {
  let width = $("preview-width").valueAsNumber;
  let height = $("preview-height").valueAsNumber;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1
    || width > 8192 || height > 8192) return undefined;
  const mode = $("preview-scale").value;
  if (mode === "wide" && width < height) [width, height] = [height, width];
  const rasterScale = Math.min(1024 / width, 640 / height, 1);
  const w = Math.max(1, Math.round(width * rasterScale));
  const h = Math.max(1, Math.round(height * rasterScale));
  const worldWidth = mode === "wide" ? coverage.landscapeWidth(width, height) : 400;
  const factor = mode === "cover" ? Math.max : Math.min;
  return {w, h, worldWidth, worldHeight:240, scale: factor(w / worldWidth, h / 240)};
}

function describeExtension(extension) {
  const {left, right, top, bottom} = extension;
  return left + right + top + bottom
    ? t("Kiri {left} · kanan {right} · atas {top} · bawah {bottom} tile", extension)
    : t("Memenuhi target dimensi");
}

function updateCoverage(design, alternative) {
  const width = $("preview-width").valueAsNumber;
  const height = $("preview-height").valueAsNumber;
  const valid = Number.isInteger(width) && Number.isInteger(height)
    && width >= 1 && height >= 1 && width <= 8192 && height <= 8192;
  const advice = $("preview-extension-advice");
  const details = $("preview-coverage");
  advice.hidden = details.hidden = !valid;
  if (!valid) return;
  const worldWidth = coverage.landscapeWidth(width, height);
  const {target, remaining} = coverage.recommend(data, worldWidth, design.padding, area);
  $("preview-extension-original").textContent = t("Peta asli · {recommendation}", {recommendation:describeExtension(target)});
  $("preview-extension-draft").textContent = t(alternative ? "Sisa pada alternatif · {recommendation}" : "Sisa pada rancangan · {recommendation}",
    {recommendation:describeExtension(remaining)});
  if (!details.open) return;
  const list = $("preview-coverage-list");
  const key = `${worldWidth}/${area}/${language.current}`;
  if (list.dataset.selection === key) return;
  list.dataset.selection = key;
  const rows = coverage.rankedMaps(DATA.maps, worldWidth);
  $("preview-coverage-help").textContent = t(
    "{count} dari {total} area mendapat rekomendasi perluasan. Area pembuka dan pelabuhan muncul lebih dulu.",
    {count:rows.filter(({total}) => total > 0).length, total:rows.length});
  list.replaceChildren(...rows.map(({id, map, opening, target}) => {
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = t("Area {area}", {area:id});
    button.disabled = id === area;
    button.addEventListener("click", () => {
      const select = $("preview-area-select");
      select.value = id;
      select.dispatchEvent(new Event("change"));
    });
    const name = language.names(map.names).join(" · ");
    const description = opening ? `${name} · ${t(opening)}` : name;
    row.append(button, document.createTextNode(` ${description} · ${describeExtension(target)}`));
    return row;
  }));
}

function paintDevicePreview(canvas, image, imageStart, frame, hatch) {
  const {w, h, worldWidth, worldHeight, scale} = frame;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d", {willReadFrequently:true});
  const left = Math.min(Math.floor((w - 1) / 2), Math.max(0, Math.round((w - worldWidth * scale) / 2)));
  const top = Math.min(Math.floor((h - 1) / 2), Math.max(0, Math.round((h - worldHeight * scale) / 2)));
  const width = w - 2 * left;
  const height = h - 2 * top;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, width, height);
  ctx.clip();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image,
    w / 2 + (imageStart.x - previewCamera.x) * scale,
    h / 2 + (imageStart.y - previewCamera.y) * scale,
    image.width * scale, image.height * scale);
  const pixels = ctx.getImageData(left, top, width, height).data;
  let uncovered = 0;
  for (let i = 3; i < pixels.length; i += 4) uncovered += 255 - pixels[i];
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#737a80";
  ctx.fillRect(left, top, width, height);
  if (hatch) {
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(hatch,
      w / 2 + (imageStart.x - previewCamera.x) * scale,
      h / 2 + (imageStart.y - previewCamera.y) * scale,
      hatch.width * scale, hatch.height * scale);
  }
  ctx.restore();
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#101215";
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
  return uncovered / (255 * width * height) * 100;
}

function drawCaptureDraft(ctx, frame, image, designArt, padding) {
  const {originX, originY, scale, field, empty, preserve} = frame;
  const {width, height} = image;
  captureLayer.canvas.width = width;
  captureLayer.canvas.height = height;
  captureLayer.imageSmoothingEnabled = false;
  captureLayer.drawImage(designArt,
    originX - padding.left * TILE * scale, originY - padding.top * TILE * scale,
    designArt.width * scale, designArt.height * scale);
  const [left,top,right,bottom] = field;
  const span = right - left;
  const depth = bottom - top;
  const screen = ctx.getImageData(left, top, span, depth);
  const additions = captureLayer.getImageData(left, top, span, depth).data;
  const pixels = screen.data;
  let filled = 0;
  for (let y = 0; y < depth; y++) {
    const screenY = y + top;
    const worldY = (screenY + .5 - originY) / scale;
    const insideY = worldY >= 0 && worldY < original.height;
    const protectedSpans = preserve.filter(([,y0,,y1]) => screenY >= y0 && screenY < y1);
    for (let x = 0; x < span; x++) {
      const pos = (y * span + x) * 4;
      if (!additions[pos + 3]) continue;
      const screenX = x + left;
      const worldX = (screenX + .5 - originX) / scale;
      if (insideY && worldX >= 0 && worldX < original.width) continue;
      if (protectedSpans.some(([x0,,x1]) => screenX >= x0 && screenX < x1)) continue;
      let distance = 255;
      for (const [r,g,b] of empty) {
        distance = Math.min(distance, Math.max(Math.abs(r - pixels[pos]), Math.abs(g - pixels[pos + 1]), Math.abs(b - pixels[pos + 2])));
      }
      const confidence = Math.min(1, Math.max(0, (19 - distance) / 15));
      if (!confidence) continue;
      const alpha = additions[pos + 3] / 255 * confidence;
      filled += alpha;
      for (let channel = 0; channel < 3; channel++) {
        pixels[pos + channel] = additions[pos + channel] * alpha + pixels[pos + channel] * (1 - alpha);
      }
    }
  }
  ctx.putImageData(screen, left, top);
  return filled;
}

function drawCapture(canvas, frame, image, kind, hatch, designArt, padding) {
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.tabIndex = -1;
  const ctx = canvas.getContext("2d", {willReadFrequently:true});
  ctx.drawImage(image, 0, 0);
  const filled = kind === "draft" ? drawCaptureDraft(ctx, frame, image, designArt, padding) : 0;
  if (hatch) {
    const {originX, originY, scale, field, preserve} = frame;
    const [left,top,right,bottom] = field;
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    for (const [x0,y0,x1,y1] of preserve) ctx.rect(x0, y0, x1 - x0, y1 - y0);
    ctx.clip("evenodd");
    const x = originX - (kind === "draft" ? padding.left * TILE * scale : 0);
    const y = originY - (kind === "draft" ? padding.top * TILE * scale : 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(hatch, x, y, hatch.width * scale, hatch.height * scale);
    ctx.restore();
  }
  return filled;
}

function loadCapture(frame) {
  if (!frame || capturedImages.has(frame.image)) return;
  const image = new Image();
  image.src = frame.image;
  const decode = image.decode().then(() => {
    capturedImages.set(frame.image, image);
    requestPreview();
  }).catch(() => {
    capturedImages.set(frame.image, false);
    requestPreview();
  });
  capturedImages.set(frame.image, decode);
}

function loadReferenceHud() {
  if (hudPending || hudLoaded || hudFailed) return;
  hudPending = true;
  Promise.all(Object.entries(REFERENCE_HUD).map(([name,url]) => loadImage(referenceHudImages, name, url)
    .then((image) => referenceHudImages.set(name, image))))
    .then(() => { hudLoaded = true; })
    .catch(() => { hudFailed = true; })
    .finally(() => {
      hudPending = false;
      requestPreview();
    });
}

function drawReferenceMinimap(ctx, x, y, unit) {
  if (!hudMinimap) {
    hudMinimap = makeCanvas(data.width, data.height);
    const mapCtx = hudMinimap.getContext("2d");
    for (let i = 0; i < baseTiles.length; i++) {
      if (baseTiles[i] === 255) continue;
      mapCtx.fillStyle = PASSABLE_TILE_ATTRIBUTES.has(baseAttributes[i] >> 4) ? "#ccc39caa" : "#6a644b99";
      mapCtx.fillRect(i % data.width, Math.floor(i / data.width), 1, 1);
    }
  }
  const cell = Math.min(92 / data.width, 74 / data.height) * unit;
  const width = data.width * cell;
  const height = data.height * cell;
  ctx.fillStyle = "#101210b3";
  ctx.fillRect(x - 3 * unit, y - 3 * unit, width + 6 * unit, height + 6 * unit);
  ctx.drawImage(hudMinimap, x, y, width, height);
  if (isOriginalPoint(previewCamera)) {
    ctx.fillStyle = "#cde87c";
    const size = Math.max(2, 3 * unit);
    ctx.fillRect(x + previewCamera.x / TILE * cell - size / 2, y + previewCamera.y / TILE * cell - size / 2, size, size);
  }
}

function drawReferenceHud(canvas, frame) {
  if (!hudLoaded || !referenceHudImages.has("player")) return;
  const ctx = canvas.getContext("2d");
  const {w, h, worldWidth, worldHeight, scale} = frame;
  const left = Math.max(0, (w - worldWidth * scale) / 2);
  const top = Math.max(0, (h - worldHeight * scale) / 2);
  const width = w - left * 2;
  const height = h - top * 2;
  const unit = Math.min(width / 668, height / 376);
  function place(name, x, y, horizontal, vertical) {
    const image = referenceHudImages.get(name);
    const dw = image.width * unit;
    const dh = image.height * unit;
    const dx = horizontal === "right" ? left + width - x * unit - dw
      : horizontal === "center" ? left + width / 2 - dw / 2 + x * unit : left + x * unit;
    const dy = vertical === "bottom" ? top + height - y * unit - dh
      : vertical === "center" ? top + height / 2 - dh / 2 + y * unit : top + y * unit;
    ctx.drawImage(image, dx, dy, dw, dh);
  }
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (isOriginalPoint(previewCamera)) place("player", 0, -31, "center", "center");
  drawReferenceMinimap(ctx, left + 12 * unit, top + 10 * unit, unit);
  place("menu", 4, 5, "right", "top");
  place("direction", 14, 6, "left", "bottom");
  place("actions", 8, 24, "right", "bottom");
  place("meters", 0, 0, "center", "bottom");
  ctx.restore();
}

function drawNpcPoses(ctx, actors, scene, locate, scale, clip) {
  const draws = new Set();
  ctx.save();
  ctx.beginPath();
  ctx.rect(...clip);
  ctx.clip();
  ctx.imageSmoothingEnabled = false;
  for (const actor of [...actors].sort((a, b) => a.y - b.y)) {
    if (actor.kind !== "npc") continue;
    const choices = scene ? actor.appearances?.[scene] || actor.sprites : actor.sprites;
    const sprite = choices.find((id) => DATA.npcPoses?.[id]);
    const pose = DATA.npcPoses?.[sprite];
    if (!pose) continue;
    const target = locate(markerTileCenter(actor));
    if (target.x < clip[0] - 80 * scale || target.x > clip[0] + clip[2] + 80 * scale
      || target.y < clip[1] - 80 * scale || target.y > clip[1] + clip[3] + 80 * scale) continue;
    let image = npcPoseImages.get(sprite);
    if (!npcPoseImages.has(sprite)) {
      image = new Image();
      image.addEventListener("load", requestPreview, {once:true});
      image.src = pose[2];
      npcPoseImages.set(sprite, image);
    }
    if (image.complete && image.naturalWidth) {
      ctx.drawImage(image, target.x + pose[0] * scale, target.y + pose[1] * scale,
        image.naturalWidth * scale, image.naturalHeight * scale);
      draws.add(`${actor.x}/${actor.y}`);
    }
  }
  ctx.restore();
  return draws;
}

function renderPreview() {
  const choice = $("preview-design").value;
  const useAlternative = Boolean(alternativeDraft && choice === "alternative");
  const useRecommendation = Boolean(recommendationDraft && choice === "recommendation");
  const design = useRecommendation ? recommendationDraft : useAlternative ? alternativeDraft : draft;
  const padding = design.padding;
  const editingAlternative = draftMode === "alternative";
  const designLabel = t(useRecommendation ? "Rekomendasi Final" : useAlternative
    ? "Alternatif perluasan" : editingAlternative ? "Alternatif editan" : "Rancangan");
  $("preview-design").options[0].textContent = t(editingAlternative ? "Alternatif editan" : "Rancangan saya");
  $("preview-draft-label").textContent = designLabel;
  $("preview-source").options[2].textContent = designLabel;
  $("preview-draft").setAttribute("aria-label", t(useRecommendation ? "Pratinjau rekomendasi Final"
    : useAlternative ? "Pratinjau alternatif" : "Preview rancangan"));
  $("preview-edit-alternative").hidden = !useAlternative;
  $("preview-alternative-json").hidden = !useAlternative;
  $("preview-recommendation-json").hidden = !useRecommendation;
  $("preview-alternative-note").hidden = !(useAlternative && area === "096");
  updateCoverage(design, useAlternative);
  const mode = $("preview-kind").value;
  const scenes = CAPTURE_SCENES[area] || [];
  const capture = mode === "capture" && scenes.length > 0;
  const hud = mode === "hud" || (mode === "capture" && !capture);
  const device = mode === "device" || hud;
  if (hud) loadReferenceHud();
  const sceneIndex = $("preview-capture").selectedIndex;
  const scene = scenes[sceneIndex];
  const frame = capture && scene;
  loadCapture(frame);
  const captureArt = frame && capturedImages.get(frame.image);
  const showActors = $("preview-actors").checked;
  const showNpcArt = showActors && !capture && $("preview-npc-art").checked;
  const showRoutes = $("preview-routes").checked;
  const sceneFilter = $("preview-scene").value;
  const recorded = scene?.actors || [];
  const dataActors = previewSceneFilter(data.actors);
  const actors = showActors ? (capture ? recorded.map(({kind, x, y}) => ({
    kind, x:(x - scene.originX) / scene.scale, y:(y - scene.originY) / scene.scale,
  })) : dataActors.map((actor) => ({kind:actor.kind, ...markerTileCenter(actor), tile:actor}))) : [];
  const routes = capture ? data.routes : previewSceneFilter(data.routes);
  const markers = showRoutes ? [...actors, ...routePoints(routes)] : actors;
  const listKey = `${area}/${capture}/${sceneFilter}/${language.current}`;
  if ($("preview-actor-list").dataset.selection !== listKey) {
    $("preview-actor-list").dataset.selection = listKey;
    updatePreviewMarkerLists(capture);
  }
  $("capture-options").hidden = !capture;
  $("preview-map-legend").hidden = !showActors && !showRoutes;
  $("preview-route-key").hidden = !showRoutes;
  $("preview-actor-key").hidden = !showActors;
  $("preview-npc-art-field").hidden = !showActors || capture;
  $("preview-actor-info").hidden = !showActors;
  $("preview-actor-details").hidden = capture || !showActors || !dataActors.length;
  $("preview-enemy-label").textContent = t(capture ? "Musuh" : "Spawn musuh");
  if (showActors) {
    const npc = actors.filter((actor) => actor.kind === "npc").length;
    const enemy = actors.length - npc;
    if (capture) {
      $("preview-actor-info").textContent = t(actors.length
        ? "Terlihat di rekaman · {npc} NPC · {enemy} musuh."
        : "NPC dan musuh belum ditandai pada rekaman ini.", {npc, enemy});
    } else if (actors.length) {
      $("preview-actor-info").textContent = t("Data 469 · {npc} titik NPC · {enemy} titik spawn musuh. Kemunculan bisa berubah sesuai adegan dan quest.", {npc, enemy});
      if (showNpcArt && npc) {
        $("preview-actor-info").textContent += " " + t("Sprite NPC memakai pose dari data 469. Arah hadap dan gerakan mengikuti adegan saat bermain.");
      }
    } else {
      $("preview-actor-info").textContent = t(!data.scenes.length
        ? "Data 469 memuat peta area ini. Belum ditemukan adegan dengan koordinat NPC atau musuh."
        : sceneFilter ? "Belum ditemukan titik NPC atau spawn musuh untuk adegan ini di data 469."
        : "Belum ditemukan titik NPC atau spawn musuh untuk area ini di data 469.");
    }
  }
  $("capture-help").hidden = !(capture || hud);
  $("capture-prev").disabled = sceneIndex <= 0;
  $("capture-next").disabled = sceneIndex < 0 || sceneIndex >= scenes.length - 1;
  if (hud) {
    const note = scenes.length ? "" : t("Rekaman gameplay belum tersedia untuk area ini.") + " ";
    const loading = t(hudFailed ? "HUD referensi gagal dibuka." : hudLoaded
      ? "Simulasi kamera dengan HUD 469 dan pemain contoh."
      : "Memuat HUD referensi 469…");
    $("capture-help").textContent = note + loading;
  } else if (capture) {
    if (captureArt === false) $("capture-help").textContent = t("Tangkapan gameplay APK 469 gagal dibuka.");
    else if (captureArt instanceof HTMLImageElement) {
      const time = `${Math.floor(frame.time / 60)}:${String(frame.time % 60).padStart(2, "0")}`;
      const instruction = scenes.length > 1 ? " " + t("Geser gambar ke kiri atau kanan untuk berpindah adegan.") : "";
      $("capture-help").textContent = t("Rekaman {video} · {time} · {width} × {height} px.",
        {video:frame.video, time, width:captureArt.width, height:captureArt.height}) + instruction;
    } else {
      $("capture-help").textContent = t("Memuat tangkapan gameplay 469…");
    }
  }
  const source = $("preview-source").value;
  const useCustom = $("preview-device").value === "custom";
  const showHatch = $("preview-hatch").checked;
  $("device-options").hidden = !device;
  $("device-help").hidden = !device;
  $("preview-position").hidden = !device;
  $("preview-width").readOnly = !useCustom;
  $("preview-height").readOnly = !useCustom;
  $("preview-panels").classList.toggle("device", device);
  $("preview-panels").classList.toggle("capture-track", capture && scenes.length > 1);
  $("preview-hatch-legend").hidden = !showHatch;
  previewFrame = device ? previewGeometry() : undefined;
  if (previewFrame && deviceDesign !== design) {
    deviceOriginal ??= makeOriginal(true);
    drawResult(deviceDraft, deviceOriginal, design);
    deviceDesign = design;
  }
  if (design !== draft && publishedPreviewDesign !== design) {
    publishedPreviewArt ??= makeCanvas(1, 1);
    drawResult(publishedPreviewArt.getContext("2d", {willReadFrequently:true}), original, design);
    publishedPreviewDesign = design;
  }
  const designArt = design === draft ? result : publishedPreviewArt;
  if (previewHatchDesign !== design) {
    previewDraftHatch = undefined;
    previewHatchDesign = design;
  }
  $("preview-position").textContent = device && !previewFrame ? t("Masukkan lebar dan tinggi dari 1 sampai 8192 px.")
    : device ? t("Pusat kamera X {x} · Y {y} px", {x:Math.round(previewCamera.x), y:Math.round(previewCamera.y)}) : "";
  for (const kind of ["original", "draft"]) {
    const visible = (source === "both" || source === kind) && (!device || previewFrame)
      && (!capture || captureArt instanceof HTMLImageElement);
    $("preview-" + kind + "-panel").hidden = !visible;
    if (!visible) continue;
    const canvas = $("preview-" + kind);
    const image = device ? (kind === "original" ? deviceOriginal : deviceDraft.canvas)
      : (kind === "original" ? original : designArt);
    const offset = kind === "original" ? {x:-padding.left * TILE,y:-padding.top * TILE} : {x:0,y:0};
    let hatch;
    if (showHatch) {
      if (kind === "original") hatch = baseHatch();
      else {
        if (!previewDraftHatch) {
          previewDraftHatch = makeCanvas(designArt.width, designArt.height);
          drawDraftHatch(previewDraftHatch.getContext("2d"), bounds(padding), design);
        }
        hatch = previewDraftHatch;
      }
    }
    canvas.tabIndex = device || (capture && scenes.length > 1) ? 0 : -1;
    const outputWidth = capture ? captureArt.width : device ? previewFrame.w : designArt.width;
    const radius = Math.max(5.5, Math.min(13, outputWidth / 85));
    if (capture) {
      const filled = drawCapture(canvas, frame, captureArt, kind, hatch, designArt, padding);
      const [left,top,right,bottom] = frame.field;
      drawMapMarkers(canvas.getContext("2d"), markers,
        ({x,y}) => ({x:frame.originX + x * frame.scale, y:frame.originY + y * frame.scale}),
        radius, [left,top,right - left,bottom - top]);
      $("preview-" + kind + "-info").textContent = t(kind === "original" ? "Tangkapan gameplay 469"
        : filled ? "Simulasi perluasan pada frame 469" : "Perluasan belum terlihat di posisi ini");
    } else if (device) {
      const imageStart = kind === "original" ? {x:0, y:0}
        : {x:-padding.left * TILE, y:-padding.top * TILE};
      const percentage = paintDevicePreview(canvas, image, imageStart, previewFrame, hatch);
      const {w,h,scale,worldWidth,worldHeight} = previewFrame;
      const left = Math.max(0, (w - worldWidth * scale) / 2);
      const top = Math.max(0, (h - worldHeight * scale) / 2);
      const ctx = canvas.getContext("2d");
      const locate = ({x,y}) => ({x:w / 2 + (x - previewCamera.x) * scale, y:h / 2 + (y - previewCamera.y) * scale});
      const clip = [left,top,w - left * 2,h - top * 2];
      const drawn = showNpcArt ? drawNpcPoses(ctx, dataActors, sceneFilter, locate, scale, clip) : new Set();
      if (hud) drawReferenceHud(canvas, previewFrame);
      drawMapMarkers(ctx, markers.filter(({kind, tile}) => kind !== "npc" || !drawn.has(`${tile.x}/${tile.y}`)),
        locate, radius, clip);
      $("preview-" + kind + "-info").textContent = (hud ? t("Simulasi 469") + " · " : "")
        + t("Ruang abu-abu {percentage}%", {percentage:percentage.toLocaleString(language.current, {maximumFractionDigits:1})});
    } else {
      canvas.width = designArt.width;
      canvas.height = designArt.height;
      const ctx = canvas.getContext("2d", {willReadFrequently:true});
      ctx.fillStyle = "#131a1c";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, -offset.x, -offset.y);
      if (hatch) ctx.drawImage(hatch, -offset.x, -offset.y);
      const locate = ({x,y}) => ({x:x + padding.left * TILE, y:y + padding.top * TILE});
      const drawn = showNpcArt ? drawNpcPoses(ctx, dataActors, sceneFilter, locate, 1,
        [0,0,canvas.width,canvas.height]) : new Set();
      drawMapMarkers(ctx, markers.filter(({kind, tile}) => kind !== "npc" || !drawn.has(`${tile.x}/${tile.y}`)), locate, radius);
      $("preview-" + kind + "-info").textContent = t("{width} × {height} tile",
        {width:image.width / TILE, height:image.height / TILE});
    }
  }
}

function openPreview(mode, preferredDesign = previewDialog.open ? $("preview-design").value : "draft") {
  if (!ready) return;
  if (mode) $("preview-kind").value = mode;
  const picker = $("preview-design");
  $("preview-design-field").hidden = !alternativeDraft && !recommendationDraft;
  for (const [value, available] of [["alternative", alternativeDraft], ["recommendation", recommendationDraft]]) {
    const option = picker.querySelector(`[value="${value}"]`);
    option.hidden = option.disabled = !available;
  }
  picker.value = [...picker.options].some(option => option.value === preferredDesign && !option.disabled)
    ? preferredDesign : "draft";
  $("preview-area-select").value = area;
  markCustomizedSelection($("preview-area-select"));
  $("preview-title").textContent = t("Pratinjau Area {area}", {area});
  $("preview-scene").replaceChildren(new Option(t("Semua adegan"), ""),
    ...data.scenes.map((id) => new Option(id, id)));
  deviceOriginal = undefined;
  deviceDesign = undefined;
  publishedPreviewDesign = undefined;
  previewDraftHatch = undefined;
  previewHatchDesign = undefined;
  const frames = CAPTURE_SCENES[area] || [];
  $("preview-capture").replaceChildren(...frames.map((frame, index) => new Option(t(frame.label), index)));
  if (frames.length) $("preview-capture").selectedIndex = Math.max(0, frames.findIndex((frame) => frame.preferred));
  drawResult();
  if (!previewDialog.open) previewDialog.showModal();
  centerPreview();
}

$("open-preview").addEventListener("click", () => openPreview());
$("open-alternative").addEventListener("click", () => openPreview("device", "alternative"));
$("preview-edit-alternative").addEventListener("click", async () => {
  if (!ready || !alternativeDraft) return;
  previewDialog.close();
  try {
    if (draftMode !== "alternative") await openArea(area, undefined, "alternative");
    if (ready) view.focus({preventScroll:true});
  } catch (error) {
    status(error.message);
  }
});
$("preview-alternative-json").addEventListener("click", () => {
  if (!alternativeDraft) return;
  const json = JSON.stringify(ALTERNATIVES[area], null, 2);
  download(new Blob([json], {type:"application/json"}), `hl4-area-${area}-alternatif.json`);
});
$("preview-recommendation-json").addEventListener("click", () => {
  const design = coverage.finalDesign(data, area);
  if (design) download(new Blob([JSON.stringify(design, null, 2) + "\n"], {type:"application/json"}),
    `hl4-area-${area}-rekomendasi-final.json`);
});
$("preview-area-select").addEventListener("change", async () => {
  const id = $("preview-area-select").value;
  try {
    await openArea(id, undefined, draftMode);
    if (previewDialog.open && area === id) openPreview();
  } catch (error) {
    status(error.message);
  }
});
$("preview-center").addEventListener("click", centerPreview);
$("preview-coverage").addEventListener("toggle", requestPreview);
for (const field of ["preview-kind", "preview-source", "preview-design", "preview-scale", "preview-width", "preview-height", "preview-capture", "preview-actors", "preview-npc-art", "preview-scene"]) {
  $(field).addEventListener("input", requestPreview);
}
for (const field of ["tile-routes", "preview-routes"]) {
  const toggle = $(field);
  toggle.addEventListener("change", () => setRouteMarkers(toggle.checked));
}
for (const [id, step] of [["capture-prev", -1], ["capture-next", 1]]) {
  $(id).addEventListener("click", () => stepCapture(step));
}

function stepCapture(step) {
  const list = $("preview-capture");
  const next = list.selectedIndex + step;
  if (next < 0 || next >= list.options.length) return;
  list.selectedIndex = next;
  requestPreview();
}
$("preview-device").addEventListener("change", () => {
  const preset = $("preview-device").value;
  if (preset !== "custom") {
    const [width, height] = preset.split("x");
    $("preview-width").value = width;
    $("preview-height").value = height;
  }
  requestPreview();
});
for (const kind of ["original", "draft"]) {
  const canvas = $("preview-" + kind);
  canvas.addEventListener("pointerdown", (event) => {
    if ($("preview-kind").value === "capture" && $("preview-capture").options.length > 1 && event.button === 0) {
      captureSwipe = {id:event.pointerId, canvas, x:event.clientX, y:event.clientY};
      canvas.setPointerCapture(event.pointerId);
      return;
    }
    if (!previewFrame || event.button !== 0 || previewPointer) return;
    const rect = canvas.getBoundingClientRect();
    previewPointer = {id:event.pointerId, canvas, x:event.clientX, y:event.clientY,
      scaleX:previewFrame.w / rect.width / previewFrame.scale,
      scaleY:previewFrame.h / rect.height / previewFrame.scale};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (previewPointer?.id !== event.pointerId || previewPointer.canvas !== canvas) return;
    previewCamera.x -= (event.clientX - previewPointer.x) * previewPointer.scaleX;
    previewCamera.y -= (event.clientY - previewPointer.y) * previewPointer.scaleY;
    previewPointer.x = event.clientX;
    previewPointer.y = event.clientY;
    requestPreview();
  });
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(name, (event) => {
      if (captureSwipe?.id === event.pointerId && captureSwipe.canvas === canvas) {
        const delta = event.clientX - captureSwipe.x;
        const threshold = Math.max(28, Math.abs(event.clientY - captureSwipe.y));
        if (name === "pointerup" && Math.abs(delta) > threshold) stepCapture(delta < 0 ? 1 : -1);
        captureSwipe = undefined;
      }
      if (previewPointer?.id === event.pointerId) previewPointer = undefined;
    });
  }
  canvas.addEventListener("keydown", (event) => {
    if ($("preview-kind").value === "capture" && ["ArrowLeft","ArrowRight"].includes(event.key)) {
      event.preventDefault();
      stepCapture(event.key === "ArrowLeft" ? -1 : 1);
      return;
    }
    if (!previewFrame || !["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    const step = event.shiftKey ? TILE * 4 : TILE;
    if (event.key === "ArrowLeft") previewCamera.x -= step;
    if (event.key === "ArrowRight") previewCamera.x += step;
    if (event.key === "ArrowUp") previewCamera.y -= step;
    if (event.key === "ArrowDown") previewCamera.y += step;
    requestPreview();
  });
}
previewDialog.addEventListener("close", () => {
  previewPointer = undefined;
  captureSwipe = undefined;
});

const groups = new Map();
for (const [id, map] of Object.entries(DATA.maps).sort(([a], [b]) => a.localeCompare(b))) {
  if (!groups.has(map.names[0])) groups.set(map.names[0], []);
  groups.get(map.names[0]).push([id, map.names[1]]);
}
const areaMenus = [$("area"), $("preview-area-select")];
const checkpoints = draftStore.checkpointPanel(DATA.maps, language, (id, mode) => {
  openArea(id, undefined, mode).catch(error => status(error.message));
});
let draftSaveRevision = 0;
let draftProgressRequest = 0;
const isCustomized = (id) => customizedKeys.has(draftStore.key(id, "draft"))
  || customizedKeys.has(draftStore.key(id, "alternative"));
const isFinal = (id) => customizedKeys.get(draftStore.key(id, "draft")) === true
  || customizedKeys.get(draftStore.key(id, "alternative")) === true;

function markCustomizedSelection(menu) {
  menu.toggleAttribute("data-customized", isCustomized(menu.value));
  menu.toggleAttribute("data-final", isFinal(menu.value));
  syncBlueprintAreaPicker(menu);
}

function paintCustomizedAreas() {
  for (const menu of areaMenus) {
    for (const option of menu.options) {
      const customized = isCustomized(option.value);
      const final = isFinal(option.value);
      option.toggleAttribute("data-customized", customized);
      option.toggleAttribute("data-final", final);
      option.textContent = option.dataset.label + (customized ? ` · ${t(final ? "Final" : "Diedit")}` : "");
    }
    markCustomizedSelection(menu);
  }
}

function paintDraftCounts() {
  const ids = Object.keys(DATA.maps);
  const edited = ids.filter(isCustomized).length;
  language.setMessage($("areas-edited"), "{count} area diedit", {count:edited});
  language.setMessage($("areas-final"), "{count} area Final", {count:ids.filter(isFinal).length});
  language.setMessage($("areas-unedited"), "{count} area belum diedit", {count:ids.length - edited});
  $("areas-final").hidden = false;
  $("areas-unedited").hidden = false;
  $("draft-area-count").hidden = false;
  checkpoints.update(customizedKeys);
}

async function refreshDraftProgress() {
  const turn = ++draftProgressRequest;
  const revision = draftSaveRevision;
  try {
    const entries = await draftStore.customized(DATA.maps, ALTERNATIVES);
    if (turn !== draftProgressRequest) return;
    if (revision !== draftSaveRevision) return refreshDraftProgress();
    customizedKeys.clear();
    for (const {id, mode, design} of entries) customizedKeys.set(draftStore.key(id, mode), design.final === true);
    if (ready && !pendingDrafts.has(draftStore.key(area, draftMode))) {
      const saved = entries.find(({id, mode}) => id === area && mode === draftMode)?.design;
      if (saved?.final === true && !draftStore.hasEdits(exportDraft(), saved)) draft.final = true;
      else delete draft.final;
    }
    syncFinalControl();
    paintCustomizedAreas();
    paintDraftCounts();
  } catch (error) {
    if (turn !== draftProgressRequest) return;
    $("draft-area-count").hidden = false;
    $("areas-final").hidden = true;
    $("areas-unedited").hidden = true;
    language.setMessage($("areas-edited"), "Rancangan di browser gagal dibaca.");
    checkpoints.showError();
    console.warn("Could not read the customization status.", error);
  }
}
refreshDraftProgress();
draftStore.onExternalChange(refreshDraftProgress);
window.addEventListener("pageshow", refreshDraftProgress);
window.addEventListener("focus", refreshDraftProgress);
window.blueprintBulk.bindDraftRestore($("restore-drafts"), $("restore-draft-file"), $("edited-json-status"),
  DATA.maps, async () => {
    await refreshDraftProgress();
    if (ready && ["empty", "error"].includes($("save-state").dataset.state) &&
        customizedKeys.has(draftStore.key(area, draftMode)) && !past.length &&
        !pendingDrafts.has(draftStore.key(area, draftMode))) {
      await openArea(area, undefined, draftMode);
    }
  });

$("draft-final").addEventListener("change", async ({target}) => {
  if (!ready || target.disabled) return;
  const id = area;
  const mode = draftMode;
  const key = draftStore.key(id, mode);
  const checked = target.checked;
  const design = JSON.parse(JSON.stringify(exportDraft()));
  finalUpdates.add(key);
  target.disabled = true;
  try {
    if (await draftStore.setFinal(id, mode, design, checked)) {
      draftSaveRevision++;
      await refreshDraftProgress();
    } else if (ready && area === id && draftMode === mode) {
      status("Versi tersimpan sudah berubah. Buka kembali area sebelum menandai final.");
    }
  } catch {
    if (ready && area === id && draftMode === mode) status("Status final gagal disimpan.");
  } finally {
    finalUpdates.delete(key);
    syncFinalControl();
  }
});

function localizeAreaMenus() {
  const mapGroups = [...groups].map(([label, entries]) => {
    const group = document.createElement("optgroup");
    group.label = language.names([label])[0];
    for (const [id, name] of entries) {
      const label = id + " · " + language.names([name])[0];
      const option = new Option(label, id);
      option.dataset.label = label;
      group.append(option);
    }
    return group;
  });
  for (const menu of areaMenus) {
    menu.replaceChildren(...mapGroups.map((group) => group.cloneNode(true)));
    if (area) menu.value = area;
  }
  paintCustomizedAreas();
}

$("area").addEventListener("change", () => openArea($("area").value, undefined, draftMode).catch((error) => status(error.message)));
$("draft-mode").addEventListener("change", () => {
  if (ready) openArea(area, undefined, $("draft-mode").value).catch((error) => status(error.message));
});
for (const side of SIDES) {
  const input = $("pad-" + side);
  input.addEventListener("change", () => {
    if (!ready) return;
    const amount = input.valueAsNumber;
    const padding = { ...draft.padding, [side]: amount };
    const limit = bounds(padding);
    if (!Number.isInteger(amount) || amount < 0 || limit.width > MAX_WIDTH || limit.height > MAX_WIDTH) {
      input.value = draft.padding[side];
      status("Lebar dan tinggi kanvas maksimum {limit} tile.", {limit:MAX_WIDTH});
    } else if (amount !== draft.padding[side]) {
      edit(() => adjustPadding(padding));
      status("");
    }
  });
}

for (const button of document.querySelectorAll("[data-tool]")) {
  button.addEventListener("click", () => setTool(button.dataset.tool));
}
$("copy-block").addEventListener("click", copyBlock);
$("paste-copied-area").addEventListener("click", pasteCopiedBlock);
window.addEventListener("storage", (event) => {
  if (event.key !== BLOCK_CLIPBOARD_KEY) return;
  blockClipboard = loadBlockClipboard();
  $("block-rotation").value = $("block-angle").value = blockClipboard?.angle ?? 0;
  blockRotationAction = undefined;
  if (ready) finishBlockPaste();
});
$("paste-block").addEventListener("click", startPaste);
$("rotate-block-cursor").addEventListener("click", toggleBlockRotation);
for (const [axis, key] of [["x", "mirrorX"], ["y", "mirrorY"]]) {
  $("mirror-block-" + axis).addEventListener("click", () => {
    blockClipboard[key] = !blockClipboard[key];
    refreshBlockMirror();
  });
}
for (const id of ["block-rotation", "block-angle"]) {
  const field = $(id);
  field.addEventListener("input", () => changeBlockAngle(field.valueAsNumber, field));
  field.addEventListener("change", () => {
    changeBlockAngle(field.valueAsNumber);
    saveBlockClipboard();
  });
}
$("reset-rotation").addEventListener("click", () => {
  changeBlockAngle(0);
  saveBlockClipboard();
});
for (const id of ["region-fill", "erase-region"]) {
  $(id).addEventListener("change", () => {
    samplingRegion = false;
    syncTools();
    markPalette();
  });
}
$("sample-region").addEventListener("click", () => {
  samplingRegion = !samplingRegion;
  syncTools();
});
$("palette").addEventListener("click", (event) => {
  const button = event.target.closest("[data-asset]");
  if (!ready || !button) return;
  const asset = Number(button.dataset.asset);
  if (usesTiles()) {
    if (tool === "region" && activeTile !== asset) tileFlags = 0;
    activeTile = asset;
    if (tool === "region") {
      $("region-fill").value = "tile";
      $("erase-region").checked = false;
      samplingRegion = false;
      syncTools();
    }
    markPalette();
  } else {
    if (asset !== stamp.sprite) stamp = { ...stamp, sprite: asset, effect: stamp.effect & 7, extra: 255 };
    setTool("stamp");
  }
});
$("palette").addEventListener("dragstart", (event) => {
  const button = event.target.closest("[data-asset]");
  if (!ready || !button || tool === "region") return;
  const id = Number(button.dataset.asset);
  draggedAsset = tool === "paint"
    ? { type:"tile", tile:paintedTile(id | tileFlags) }
    : { type:"sprite", ...(id === stamp.sprite ? stamp : {...stamp, sprite:id, effect:stamp.effect & 7, extra:255}) };
  event.dataTransfer.effectAllowed = "copy";
  event.dataTransfer.setData("text/plain", button.getAttribute("aria-label"));
});
function clearDrag() {
  draggedAsset = undefined;
  cursorPoint = undefined;
  requestDraw();
}
function canDropAsset(point, asset) {
  if (!within(point)) return false;
  return asset.type === "sprite"
    ? objectInExtension({...asset, ...point}, bounds(draft.padding))
    : !isOriginalPoint(point);
}
$("palette").addEventListener("dragend", clearDrag);
view.addEventListener("dragover", (event) => {
  if (!ready || !draggedAsset) return;
  event.preventDefault();
  const point = pointer(event);
  event.dataTransfer.dropEffect = canDropAsset(point, draggedAsset) ? "copy" : "none";
  cursorPoint = point;
  requestDraw();
});
view.addEventListener("dragleave", () => {
  cursorPoint = undefined;
  requestDraw();
});
view.addEventListener("drop", (event) => {
  if (!ready || !draggedAsset) return;
  event.preventDefault();
  const point = pointer(event);
  if (canDropAsset(point, draggedAsset)) {
    const {type, ...asset} = draggedAsset;
    edit(() => {
      if (type === "sprite") {
        draft.objects.push({...asset, ...point});
        selected = draft.objects.length - 1;
      } else {
        const x = Math.floor(point.x / TILE);
        const y = Math.floor(point.y / TILE);
        draft.tiles[tileIndex(x, y, bounds(draft.padding))] = asset.tile;
      }
    });
    if (type === "sprite") setTool("select");
    status("");
  }
  clearDrag();
});
$("bank").addEventListener("change", () => {
  activeBank = Number($("bank").value);
  activeTile = 0;
  tileFlags = 0;
  palette();
  syncTools();
});
$("catalog").addEventListener("change", () => {
  if (!ready) return;
  fillBankMenu();
  palette();
  syncTools();
});
$("asset-search").addEventListener("input", () => { if (ready) palette(); });
$("zoom").addEventListener("change", () => { if (ready) centerView(); });
$("center").addEventListener("click", () => { if (ready) centerView(); });
$("grid").addEventListener("change", requestDraw);
for (const id of ["tile-hatch", "preview-hatch"]) {
  $(id).addEventListener("change", () => setTileHatch($(id).checked));
}

function setTileHatch(enabled) {
  $("tile-hatch").checked = $("preview-hatch").checked = enabled;
  $("editor-hatch-legend").hidden = !enabled;
  requestDraw();
  if (previewDialog.open) requestPreview();
}
$("flip-x").addEventListener("click", () => flip(true));
$("flip-y").addEventListener("click", () => flip(false));
$("layer").addEventListener("change", () => {
  const layer = Number($("layer").value);
  if (draft.objects[selected]) edit(() => { draft.objects[selected].layer = layer; });
  else stamp.layer = layer;
});
$("opacity").addEventListener("change", () => {
  if (!ready) return;
  const object = draft.objects[selected];
  const target = object || stamp;
  const effect = (target.effect & 248) | Number($("opacity").value);
  if (object) edit(() => { object.effect = effect; });
  else {
    stamp.effect = effect;
    requestDraw();
  }
});
for (const id of ["object-x", "object-y"]) {
  $(id).addEventListener("change", () => {
    const object = draft.objects[selected];
    if (!object) return;
    const value = $(id).valueAsNumber;
    if (Number.isFinite(value)) edit(() => moveObject(object, id === "object-x" ? value : object.x, id === "object-y" ? value : object.y));
    syncTools();
  });
}
$("delete").addEventListener("click", deleteObject);
$("undo").addEventListener("click", () => restore(past, future));
$("redo").addEventListener("click", () => restore(future, past));
$("save").addEventListener("click", persist);

const draftsDialog = $("drafts-export");
const draftsDownload = $("drafts-download");
const draftsStatus = $("drafts-status");
function collectDrafts() {
  const pending = new Map([...pendingDrafts].map(([key, {content}]) => [key, content]));
  return draftStore.collect(DATA.maps, ALTERNATIVES, pending);
}
window.blueprintBulk.bindDraftJsonDownload($("download-edited-json"), $("edited-json-status"), collectDrafts);
window.blueprintBulk.bindDraftJsonDownload($("download-final-json"), $("edited-json-status"), collectDrafts,
  {finalMaps:DATA.maps});

function showDraftCount(entries) {
  const areas = new Set(entries.map(({id}) => id)).size;
  language.setMessage($("drafts-count"), areas
    ? "{count} rancangan dari {areas} area siap diunduh." : "Belum ada rancangan yang dikerjakan.",
  {count:entries.length, areas});
}

async function openDrafts() {
  if (draftsDialog.open) return;
  draftsDialog.showModal();
  if (draftsDialog.dataset.downloading) return;
  draftsDownload.disabled = true;
  draftsStatus.hidden = true;
  language.setMessage($("drafts-count"), "Membaca rancangan yang tersimpan…");
  try {
    const entries = await collectDrafts();
    showDraftCount(entries);
    draftsDownload.disabled = !entries.length;
  } catch {
    language.setMessage($("drafts-count"), "Rancangan di browser gagal dibaca.");
  }
}

$("open-drafts").addEventListener("click", openDrafts);
draftsDownload.addEventListener("click", async () => {
  const imageFormat = $("drafts-images").value;
  const lang = language.current;
  let entries;
  draftsDialog.dataset.downloading = "true";
  draftsDownload.disabled = true;
  draftsStatus.hidden = false;
  const progress = (index, total) => language.setMessage(draftsStatus,
    total === undefined ? "Menyusun arsip ZIP…" : "Menyiapkan rancangan {index} dari {total}…", {index, total});
  try {
    entries = await collectDrafts();
    showDraftCount(entries);
    if (!entries.length) {
      draftsStatus.hidden = true;
      return;
    }
    const {zip, skippedImages} = await window.blueprintBulk.archiveDrafts({
      entries, imageFormat, validate:validateDraft, getBox:spriteBox,
      t:(key, values) => t(key, values, lang), progress,
    });
    download(zip, `hl4-rancangan-saya-${imageFormat}.zip`);
    language.setMessage(draftsStatus, skippedImages
      ? "ZIP siap. {count} rancangan disertakan tanpa PNG."
      : "ZIP untuk {count} rancangan siap diunduh.", {count:skippedImages || entries.length});
  } catch (error) {
    console.error(error);
    language.setMessage(draftsStatus, "Gagal membuat ZIP. Coba lagi.");
  } finally {
    delete draftsDialog.dataset.downloading;
    draftsDownload.disabled = entries?.length === 0;
  }
});

$("json").addEventListener("click", () => {
  if (!ready) return;
  const content = JSON.stringify(exportDraft(), null, 2) + "\n";
  const name = t(draftMode === "alternative" ? "alternatif-editan" : "rancangan");
  download(new Blob([content], {type:"application/json"}), `hl4-area-${area}-${name}.json`);
  status("JSON siap dikirim atau dibuka kembali.");
});
for (const [id, annotated] of [["png", false], ["png-reference", true]]) {
  $(id).addEventListener("click", () => {
    if (!ready) return;
    drawResult();
    const name = t(draftMode === "alternative" ? "alternatif-editan" : "rancangan");
    const filename = `hl4-area-${area}-${name}${annotated ? "-grid" : ""}.png`;
    const canvas = annotated ? referencePng() : result;
    downloadPng(canvas, filename).catch(() => status("Gagal mengunduh PNG."));
  });
}
$("import").addEventListener("click", () => $("import-file").click());
$("import-file").addEventListener("change", async () => {
  const file = $("import-file").files[0];
  $("import-file").value = "";
  if (!file) return;
  try {
    const input = JSON.parse(await file.text());
    const map = DATA.maps[input?.area];
    if (!map) throw new Error("Nomor area tidak dikenali.");
    const imported = validateDraft(input, map);
    if (ready && input.area === area) {
      draftReadFailed = false;
      $("save").disabled = false;
      const changed = edit(() => {
        adjustPadding(imported.padding, false);
        draft = imported;
      }, {keepFinal:true});
      if (!changed) persist();
      status("Rancangan JSON dibuka. Urungkan untuk kembali.");
    } else {
      await openArea(input.area, imported);
    }
  } catch (error) {
    status(error instanceof SyntaxError || error instanceof DOMException
      ? "Tidak bisa membuka berkas rancangan." : error.message);
  }
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const command = event.ctrlKey || event.metaKey;
  const typing = event.target.closest?.("input, select, textarea, [contenteditable]:not([contenteditable=false])");
  const pasteAfterAreaChange = event.target === $("area") && command && key === "v";
  if (!ready || draftsDialog.open || (typing && !pasteAfterAreaChange)) return;
  const singleKey = !command && !event.altKey && !event.shiftKey;
  if (previewDialog.open) {
    if (singleKey && ["p", "t"].includes(key)) {
      event.preventDefault();
      if (!event.repeat) {
        if (key === "p") previewDialog.close();
        else setRouteMarkers(!$("preview-routes").checked);
      }
    }
    return;
  }
  if (action || edgeAction || regionAction || panAction) return;
  if (tool === "block") {
    if (event.key === "Escape" && placingBlock) {
      event.preventDefault();
      if (blockRotationAction) changeBlockAngle(blockRotationAction.angle);
      blockRotationAction = undefined;
      finishBlockPaste();
      return;
    }
    if (blockRotationAction) return;
    if (command && key === "c" && blockSelection) {
      event.preventDefault();
      if (!event.repeat) copyBlock();
      return;
    }
    if (blockClipboard && !event.altKey && !event.shiftKey
      && (key === "h" || (key === "r" && !event.ctrlKey && !event.metaKey))) {
      event.preventDefault();
      if (!event.repeat) {
        if (key === "h") cycleBlockMirror();
        else toggleBlockRotation();
      }
      return;
    }
  }
  if (command && key === "v" && blockClipboard && !event.altKey && !event.shiftKey) {
    event.preventDefault();
    if (!event.repeat) pasteCopiedBlock();
    return;
  }
  if (singleKey && (toolKeys.has(key) || ["p", "t"].includes(key))) {
    event.preventDefault();
    if (!event.repeat) {
      if (key === "p") openPreview();
      else if (key === "t") setRouteMarkers(!$("tile-routes").checked);
      else if (tool !== toolKeys.get(key)) setTool(toolKeys.get(key));
    }
    return;
  }
  if (event.code === "Space" && event.target.tagName !== "BUTTON") {
    event.preventDefault();
    spaceHeld = true;
    syncTools();
  } else if ((event.ctrlKey || event.metaKey) && ["z","y"].includes(event.key.toLowerCase())) {
    event.preventDefault();
    if (event.shiftKey || event.key.toLowerCase() === "y") restore(future, past);
    else restore(past, future);
  } else if (event.key === "Delete" && draft.objects[selected]) {
    event.preventDefault();
    deleteObject();
  } else if (event.target === view && event.key.startsWith("Arrow") && draft.objects[selected]) {
    const object = draft.objects[selected];
    event.preventDefault();
    const delta = event.shiftKey ? TILE : 1;
    const dx = event.key === "ArrowRight" ? delta : event.key === "ArrowLeft" ? -delta : 0;
    const dy = event.key === "ArrowDown" ? delta : event.key === "ArrowUp" ? -delta : 0;
    edit(() => moveObject(object, object.x + dx, object.y + dy));
  }
});
function releaseSpace() {
  if (!spaceHeld) return;
  spaceHeld = false;
  if (ready) syncTools();
}
document.addEventListener("keyup", (event) => { if (event.code === "Space") releaseSpace(); });
window.addEventListener("blur", releaseSpace);
new ResizeObserver(() => { if (ready && !manualCamera && !edgeAction && !regionAction && !blockRotationAction) centerView(); }).observe(viewport);
let requested = location.hash.slice(1);
if (!requested) {
  try { requested = localStorage.getItem(LAST_AREA_KEY); }
  catch { /* Start on the default area when storage is unavailable. */ }
}
function openLinkedArea(id) {
  const params = new URLSearchParams(location.search);
  openArea(id, undefined, params.get("edit")).then(() => {
    if (id !== area || !ready) return;
    if (params.get("hatch") === "1") setTileHatch(true);
    const preset = params.get("device");
    const picker = $("preview-device");
    if (preset && preset !== "custom" && [...picker.options].some((option) => option.value === preset)) {
      picker.value = preset;
      picker.dispatchEvent(new Event("change"));
    }
    const mode = params.get("preview");
    if (params.get("drafts") === "1") {
      const url = new URL(location.href);
      url.searchParams.delete("drafts");
      history.replaceState(null, "", url);
      openDrafts();
    } else if (["map", "device", "hud", "capture"].includes(mode)) openPreview(mode, params.get("design"));
    else if (previewDialog.open) openPreview();
  }).catch((error) => status(error.message));
}
language.mount(() => {
  localizeAreaMenus();
  checkpoints.render();
  if (!ready) return;
  $("back").href = language.link("index.html", "#" + area);
  updateMeta();
  fillBankMenu();
  palette();
  updateRouteLists();
  if (previewDialog.open) {
    $("preview-title").textContent = t("Pratinjau Area {area}", {area});
    $("preview-scene").options[0].textContent = t("Semua adegan");
    (CAPTURE_SCENES[area] || []).forEach((frame, index) => {
      $("preview-capture").options[index].textContent = t(frame.label);
    });
    renderPreview();
  }
});
localizeAreaMenus();
openLinkedArea(Object.hasOwn(DATA.maps, requested) ? requested : "003");
window.addEventListener("hashchange", () => {
  const id = location.hash.slice(1);
  if ((!ready || id !== area) && Object.hasOwn(DATA.maps, id)) openLinkedArea(id);
});
