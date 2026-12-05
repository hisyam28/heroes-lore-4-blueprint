/* Render the 469 tile banks and layered sprites used by the atlas and editor. */
"use strict";

window.blueprintMapArt = (() => {
  const DATA = window.blueprintEditorData;
  const TILE = 16;
  const byteArray = (text) => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));
  const blendTable = byteArray(DATA.blend);
  let tileAssets, sprites;
  const opacity = [255, 234, 195, 156, 117, 78, 39, 255];
  const terrainImages = new Map();
  const spriteImages = new Map();
  const variants = new Map();
  const terrainVariants = new Map();

  function makeCanvas(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function loadImage(cache, key, url) {
    if (!cache.has(key)) {
      const image = new Image();
      image.src = url;
      cache.set(key, image.decode().then(() => image).catch((error) => {
        cache.delete(key);
        throw error;
      }));
    }
    return cache.get(key);
  }

  function tileArt(bank, code) {
    const key = bank * 256 + (code & 0xdf);
    if (terrainVariants.has(key)) return terrainVariants.get(key);
    const image = makeCanvas(TILE, TILE);
    const ctx = image.getContext("2d");
    ctx.translate(code & 128 ? TILE : 0, code & 64 ? TILE : 0);
    ctx.scale(code & 128 ? -1 : 1, code & 64 ? -1 : 1);
    ctx.drawImage(tileAssets[bank], 0, (code & 31) * TILE, TILE, TILE, 0, 0, TILE, TILE);
    terrainVariants.set(key, image);
    return image;
  }

  function spriteArt(sprite, flags) {
    const key = sprite * 256 + (flags & 0x70);
    if (variants.has(key)) return variants.get(key);
    const input = sprites[sprite];
    const rotated = flags & 0x10;
    const image = makeCanvas(rotated ? input.height : input.width, rotated ? input.width : input.height);
    const ctx = image.getContext("2d", { willReadFrequently: true });
    ctx.translate(image.width / 2, image.height / 2);
    if (rotated) ctx.rotate(Math.PI / 2);
    ctx.scale(flags & 0x40 ? -1 : 1, flags & 0x20 ? -1 : 1);
    ctx.drawImage(input, -input.width / 2, -input.height / 2);
    const art = { image, pixels: ctx.getImageData(0, 0, image.width, image.height).data };
    variants.set(key, art);
    return art;
  }

  function opacityWeight(effect) {
    const alpha = opacity[effect & 7];
    return alpha === 255 ? 1 : ((alpha >> 3) + 1) / 32;
  }

  function drawObjectArt(ctx, object, minX, { art, x, y, width, height }) {
    const left = Math.max(x, minX, 0);
    const top = Math.max(y, 0);
    const right = Math.min(x + width, ctx.canvas.width);
    const bottom = Math.min(y + height, ctx.canvas.height);
    if (left >= right || top >= bottom) return;
    const span = right - left;
    const depth = bottom - top;
    if (!object.effect) {
      ctx.drawImage(art.image, left - x, top - y, span, depth, left, top, span, depth);
      return;
    }
    const background = ctx.getImageData(left, top, span, depth);
    const mode = object.effect >> 3;
    const strength = opacityWeight(object.effect);
    for (let row = 0; row < depth; row++) {
      for (let column = 0; column < span; column++) {
        const ix = 4 * ((top - y + row) * width + left - x + column);
        const coverageStrength = strength * art.pixels[ix + 3] / 255;
        if (!coverageStrength) continue;
        const dest = 4 * (row * span + column);
        const backdrop = background.data[dest + 3] / 255;
        const coverage = coverageStrength + backdrop * (1 - coverageStrength);
        for (let color = 0; color < 3; color++) {
          const src5 = art.pixels[ix + color] >> 3;
          const dst5 = background.data[dest + color] >> 3;
          const blend = mode < 16 ? blendTable[mode * 1024 + 32 * src5 + dst5] : src5;
          if (backdrop === 1) {
            const result = Math.floor(blend * coverageStrength + dst5 * (1 - coverageStrength));
            background.data[dest + color] = Math.round(result * 255 / 31);
          } else {
            const source = art.pixels[ix + color] * (1 - backdrop) + blend * 255 / 31 * backdrop;
            const prior = background.data[dest + color] * backdrop;
            background.data[dest + color] = Math.round((source * coverageStrength + prior * (1 - coverageStrength)) / coverage);
          }
        }
        background.data[dest + 3] = Math.round(coverage * 255);
      }
    }
    ctx.putImageData(background, left, top);
  }

  function readObject(record, layer) {
    const [flags, effect, extra, sprite, x, y] = record;
    return { sprite, layer, x, y, flags, effect, extra };
  }

  let assetLibrary;

  function loadLibrary() {
    if (!assetLibrary) {
      assetLibrary = Promise.all([
        Promise.all(Object.entries(DATA.banks).map(async ([key, [,url]]) => [key, await loadImage(terrainImages, key, url)])),
        Promise.all(Object.entries(DATA.sprites).map(async ([key,url]) => [key, await loadImage(spriteImages, key, url)])),
      ]).then(([tiles, objects]) => {
        tileAssets = Object.fromEntries(tiles);
        sprites = Object.fromEntries(objects);
        return [tiles, objects];
      }).catch((error) => { assetLibrary = undefined; throw error; });
    }
    return assetLibrary;
  }

  function drawTile(ctx, x, y, code, attribute, banks, bankOverride) {
    if (code === 255) return;
    const bank = bankOverride ?? banks[(attribute >> 2) & 3];
    ctx.drawImage(tileArt(bank, code), x * TILE, y * TILE);
  }


  function compose(map, tiles, attributes, objects, transparent = false) {
    const canvas = makeCanvas(map.width * TILE, map.height * TILE);
    const ctx = canvas.getContext("2d", {willReadFrequently: true});
    if (!transparent) {
      ctx.fillStyle = "#0e1418";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    for (let i = 0; i < tiles.length; i++) {
      drawTile(ctx, i % map.width, Math.floor(i / map.width), tiles[i], attributes[i], map.banks);
    }
    for (const object of objects) {
      const art = spriteArt(object.sprite, object.flags);
      const {width, height} = art.image;
      const x = object.x - Math.floor(width / 2);
      drawObjectArt(ctx, object, 0, {art, x, y: object.y - height, width, height});
    }
    return canvas;
  }

  function readObjects(map) {
    return map.objects.flatMap((entries, layer) => entries.map((record) => readObject(record, layer)));
  }

  async function originalMap(id) {
    await loadLibrary();
    const map = DATA.maps[id];
    const attributes = byteArray(map.attributes);
    return {map, attributes, art: compose(map, byteArray(map.tiles), attributes, readObjects(map))};
  }

  return {makeCanvas, byteArray, loadImage, tileArt, spriteArt, opacityWeight, drawObjectArt,
    loadLibrary, drawTile, compose, readObjects, originalMap};
})();
