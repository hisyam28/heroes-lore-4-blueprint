"use strict";

window.blueprintCoverage = (() => {
  const tile = 16;
  const height = 240;
  const sides = ["left", "right", "top", "bottom"];
  const opening = {"039": "Intro Tyr dan Brian", "003": "Pembuka di pos militer", "040": "Intro Neved",
    "030": "Cutscene pelabuhan", "000": "Dermaga Pulau Roda"};
  const openingMargins = {"039": [10,17,3,3], "003": [5,5,5,5], "040": [8,8,2,2]};
  const openingOrder = new Map(Object.keys(opening).map((id, index) => [id, index]));

  function landscapeWidth(width, height) {
    return Math.max(240, Math.min(640, Math.round(120 * Math.max(width, height) / Math.min(width, height)) * 2));
  }

  function planningSize(cameraWidth) {
    // A 20:9 camera covers 34 × 15 tiles at its native scale. The drawing target
    // leaves some scenery beyond that rectangle and keeps extra width for ultrawide.
    return {width:Math.max(36, Math.ceil(cameraWidth / tile) + 2), height:20};
  }

  function finalDesign(map, id = map.id) {
    const design = window.blueprintFinalRecommendations?.[id];
    const hash = map.sha256 ?? window.blueprintEditorData?.maps[id]?.sha256;
    return design?.final === true && design.sourceMapSha256 === hash ? design : undefined;
  }

  function recommend(map, cameraWidth, padding = {}, id = map.id) {
    const planned = planningSize(cameraWidth);
    const horizontal = Math.max(0, Math.ceil((planned.width - map.width) / 2));
    const vertical = Math.max(0, Math.ceil((planned.height - map.height) / 2));
    const minimum = openingMargins[id] || [0,0,0,0];
    const published = finalDesign(map, id);
    const target = Object.fromEntries(sides.map((side, index) => [
      side, published ? published.extension[side] : Math.max(index < 2 ? horizontal : vertical, minimum[index]),
    ]));
    const remaining = Object.fromEntries(sides.map((side) => [side, Math.max(0, target[side] - (padding[side] ?? 0))]));
    return {target, remaining, published:Boolean(published), width:map.width + target.left + target.right,
      height:map.height + target.top + target.bottom, total:sides.reduce((sum, side) => sum + target[side], 0)};
  }

  function rankedMaps(maps, cameraWidth) {
    return Object.entries(maps)
      .map(([id, map]) => ({id, map, opening:opening[id], ...recommend(map, cameraWidth, {}, id)}))
      .sort((first, second) => (openingOrder.get(first.id) ?? openingOrder.size) - (openingOrder.get(second.id) ?? openingOrder.size)
        || second.total - first.total || first.id.localeCompare(second.id));
  }

  return {sides, opening, landscapeWidth, planningSize, finalDesign, recommend, rankedMaps};
})();
