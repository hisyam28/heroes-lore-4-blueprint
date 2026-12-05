"use strict";

window.blueprintBulk = (() => {
  const mapArt = window.blueprintMapArt;
  const png = window.blueprintPng;
  const tileSize = 16;

  function mapSource(id, {map, tiles, attributes, objects}) {
    return {
      schema:"hl4-blueprint-source-map-v1",
      area:id, sourceMapSha256:map.sha256, tileSize,
      width:map.width, height:map.height, banks:map.banks,
      tiles:Array.from(tiles), attributes:Array.from(attributes), objects,
    };
  }

  async function archive({plans, alternatives, camera, target, device, scope, imageFormat, t, progress}) {
    const files = [];
    const manifest = {
      schema:"hl4-blueprint-recommendations-v1",
      device, camera, target, tileSize, scope, imageFormat, areas:[],
    };
    const includeSource = scope !== "recommended";
    const includeRecommendation = scope !== "original";
    const addJson = (path, value) => files.push([path,
      new Blob([JSON.stringify(value) + "\n"], {type:"application/json"}),
    ]);

    async function addImages(folder, area, source, art, limit, design) {
      if (imageFormat === "json") return;
      if (imageFormat !== "shaded") {
        files.push([`${folder}/png/area-${area}.png`, await png.pngBlob(art)]);
      }
      if (imageFormat !== "plain") {
        const reference = png.referencePng({
          art, limit, map:source.map, area, t, hasExtension:!!design,
          paintHatch(ctx) {
            ctx.save();
            ctx.translate(-limit.left * tileSize, -limit.top * tileSize);
            png.paintBaseHatch(ctx, source.map, source.attributes, true);
            ctx.restore();
            if (design) png.paintExtensionHatch(ctx, limit, design.tiles, true);
          },
        });
        files.push([`${folder}/png/area-${area}-grid.png`, await png.pngBlob(reference)]);
        reference.width = reference.height = 0;
      }
    }

    for (const [index, plan] of plans.entries()) {
      const {id, map, target:padding, width, height} = plan;
      const design = alternatives[id];
      if (includeRecommendation && (!design || Object.keys(padding).some(side => design.extension[side] !== padding[side]))) {
        throw new Error(`Missing design for the recommended dimensions of Area ${id}`);
      }
      progress(index + 1, plans.length);
      const entry = {
        area:id, names:map.names, original:{width:map.width, height:map.height},
        target:{width, height}, padding,
      };
      manifest.areas.push(entry);

      const source = imageFormat !== "json" ? await mapArt.originalMap(id) : null;
      if (includeSource) {
        addJson(`asli/json/area-${id}.json`, mapSource(id, source ?? mapArt.readArea(id)));
        if (source) {
          await addImages("asli", id, source, source.art,
            {left:0, top:0, width:map.width, height:map.height});
        }
      }
      if (includeRecommendation) {
        addJson(`rekomendasi/json/area-${id}.json`, design);
        if (imageFormat !== "json") {
          const art = mapArt.makeCanvas(1, 1);
          const limit = mapArt.bounds(padding, source.map);
          mapArt.drawExpansion(art.getContext("2d", {willReadFrequently:true}),
            source.map, source.art, source.objects, {padding, tiles:design.tiles, objects:design.objects});
          await addImages("rekomendasi", id, source, art, limit, design);
          art.width = art.height = 0;
        }
      }
      if (source) source.art.width = source.art.height = 0;
    }
    addJson("daftar-rekomendasi.json", manifest);
    progress();
    return window.blueprintZip(files);
  }

  return {archive};
})();
