"use strict";

window.blueprintBulk = (() => {
  const mapArt = window.blueprintMapArt;
  const png = window.blueprintPng;
  const tileSize = 16;
  const jsonBlob = (content) => new Blob([content + "\n"], {type:"application/json"});

  async function addImages(files, folder, area, source, art, limit, design, imageFormat, t) {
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
    const addJson = (path, value) => files.push([path, jsonBlob(JSON.stringify(value))]);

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
          await addImages(files, "asli", id, source, source.art,
            {left:0, top:0, width:map.width, height:map.height}, null, imageFormat, t);
        }
      }
      if (includeRecommendation) {
        addJson(`rekomendasi/json/area-${id}.json`, design);
        if (imageFormat !== "json") {
          const art = mapArt.makeCanvas(1, 1);
          const limit = mapArt.bounds(padding, source.map);
          mapArt.drawExpansion(art.getContext("2d", {willReadFrequently:true}),
            source.map, source.art, source.objects, {padding, tiles:design.tiles, objects:design.objects});
          await addImages(files, "rekomendasi", id, source, art, limit, design, imageFormat, t);
          art.width = art.height = 0;
        }
      }
      if (source) source.art.width = source.art.height = 0;
    }
    addJson("daftar-rekomendasi.json", manifest);
    progress();
    return window.blueprintZip(files);
  }

  async function archiveDrafts({entries, imageFormat, validate, getBox, t, progress}) {
    const files = [];
    const manifest = {schema:"hl4-blueprint-draft-archive-v1", imageFormat, drafts:[]};
    let skippedImages = 0;
    for (const [index, {id, mode, content, design}] of entries.entries()) {
      progress(index + 1, entries.length);
      const folder = mode === "alternative" ? "alternatif-editan" : "rancangan-saya";
      const file = `${folder}/json/area-${id}.${design ? "json" : "txt"}`;
      files.push([file, design ? jsonBlob(content) : new Blob([content], {type:"text/plain"})]);
      const record = {area:id, mode, file};
      if (design?.final === true) record.final = true;
      manifest.drafts.push(record);
      if (imageFormat === "json") continue;

      let source;
      let art;
      try {
        source = await mapArt.originalMap(id);
        const draft = validate(design, source.map);
        const limit = mapArt.bounds(draft.padding, source.map);
        art = mapArt.makeCanvas(1, 1);
        mapArt.drawExpansion(art.getContext("2d", {willReadFrequently:true}),
          source.map, source.art, source.objects, draft, getBox);
        const images = [];
        await addImages(images, folder, id, source, art, limit, draft, imageFormat, t);
        files.push(...images);
        record.images = true;
      } catch (error) {
        console.error(error);
        record.images = false;
        skippedImages++;
      } finally {
        if (art) art.width = art.height = 0;
        if (source) source.art.width = source.art.height = 0;
      }
    }
    files.push(["daftar-rancangan.json", jsonBlob(JSON.stringify(manifest, null, 2))]);
    progress();
    return {zip:await window.blueprintZip(files), skippedImages};
  }

  function bindDraftJsonDownload(button, status, collect) {
    const {setMessage} = window.blueprintLanguage;
    button.addEventListener("click", async () => {
      button.disabled = true;
      status.hidden = false;
      setMessage(status, "Membaca rancangan yang tersimpan…");
      try {
        const entries = (await collect()).filter(({design}) => design);
        if (!entries.length) {
          setMessage(status, "Belum ada rancangan yang dikerjakan.");
          return;
        }
        const {zip} = await archiveDrafts({
          entries, imageFormat:"json",
          progress(index, total) {
            setMessage(status, total === undefined
              ? "Menyusun arsip ZIP…" : "Menyiapkan rancangan {index} dari {total}…", {index, total});
          },
        });
        png.download(zip, "hl4-rancangan-saya-json.zip");
        setMessage(status, "ZIP untuk {count} rancangan siap diunduh.", {count:entries.length});
      } catch (error) {
        console.error(error);
        setMessage(status, "Gagal membuat ZIP. Coba lagi.");
      } finally {
        button.disabled = false;
      }
    });
  }

  return {archive, archiveDrafts, bindDraftJsonDownload};
})();
