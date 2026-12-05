"use strict";

window.blueprintPng = (() => {
  const TILE = 16;
  const passable = new Set([0, 7, 8, 9, 10]);
  const {makeCanvas} = window.blueprintMapArt;

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function referencePng({art, limit, map, area, t, paintHatch, hasExtension}) {
    const scale = 2;
    const step = TILE * scale;
    const left = 54;
    const top = 111;
    const width = art.width * scale;
    const height = art.height * scale;
    const canvas = makeCanvas(width + left + 14, height + top + 14);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#151c24";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(art, left, top, width, height);
    ctx.save();
    ctx.translate(left, top);
    ctx.scale(scale, scale);
    paintHatch(ctx);
    ctx.restore();

    ctx.strokeStyle = "#e0eaf570";
    ctx.beginPath();
    for (let x = 0; x <= limit.width; x++) {
      ctx.moveTo(left + x * step + .5, top - 5);
      ctx.lineTo(left + x * step + .5, top + height);
    }
    for (let y = 0; y <= limit.height; y++) {
      ctx.moveTo(left - 5, top + y * step + .5);
      ctx.lineTo(left + width, top + y * step + .5);
    }
    ctx.stroke();

    ctx.strokeStyle = "#ffd18b";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 5]);
    ctx.strokeRect(left - limit.left * step + 1, top - limit.top * step + 1,
      map.width * step - 2, map.height * step - 2);
    ctx.setLineDash([]);

    ctx.fillStyle = "#f2f6fc";
    ctx.font = "bold 17px system-ui, sans-serif";
    ctx.fillText(t("Area {area}", {area}), 14, 23, canvas.width - 28);
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillText(t("X {width} × Y {height} tile · {px} × {py} px", {
      width:limit.width, height:limit.height, px:art.width, py:art.height,
    }), 14, 43, canvas.width - 28);
    ctx.fillStyle = "#ffd18b";
    ctx.fillText(t("Garis putus-putus: batas peta asli · X0 Y0 di sudut kiri atas peta asli"),
      14, 62, canvas.width - 28);
    ctx.fillStyle = "#e1eaf4";
    const legend = hasExtension
      ? "Arsir / penghalang asli ? \\ perluasan dekoratif"
      : "Arsir / penghalang asli";
    ctx.fillText(t(legend), 14, 81, canvas.width - 28);

    ctx.font = "bold 13px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText("X", left - 20, top - 10);
    ctx.fillText("Y", 15, top + 20);
    for (let x = 0; x < limit.width; x++) {
      ctx.fillStyle = x + limit.left === 0 ? "#ffd18b" : "#e1eaf4";
      ctx.fillText(String(x + limit.left), left + (x + .5) * step, top - 10, step - 3);
    }
    for (let y = 0; y < limit.height; y++) {
      ctx.fillStyle = y + limit.top === 0 ? "#ffd18b" : "#e1eaf4";
      ctx.fillText(String(y + limit.top), left - 18, top + (y + .5) * step + 4, 27);
    }
    return canvas;
  }

  function hatchTile(ctx, x, y, decoration) {
    ctx.fillRect(x, y, TILE, TILE);
    ctx.moveTo(x + 2, y + (decoration ? 2 : 14));
    ctx.lineTo(x + 14, y + (decoration ? 14 : 2));
  }

  function paintBaseHatch(ctx, map, attributes, strong = false) {
    ctx.fillStyle = strong ? "rgba(0, 0, 0, .66)" : "rgba(14, 22, 29, .48)";
    ctx.strokeStyle = strong ? "rgba(244, 249, 253, .92)" : "rgba(230, 242, 252, .66)";
    ctx.beginPath();
    for (let i = 0; i < attributes.length; i++) {
      if (!passable.has(attributes[i] >> 4)) {
        hatchTile(ctx, (i % map.width) * TILE, Math.floor(i / map.width) * TILE, false);
      }
    }
    ctx.stroke();
  }

  function paintExtensionHatch(ctx, limit, tiles, strong = false) {
    ctx.fillStyle = strong ? "rgba(22, 12, 3, .68)" : "rgba(117, 75, 26, .22)";
    ctx.strokeStyle = strong ? "#ffd18b" : "rgba(255, 207, 131, .82)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i];
      if (tile && tile[0] !== 255) {
        hatchTile(ctx, (i % limit.width) * TILE, Math.floor(i / limit.width) * TILE, true);
      }
    }
    ctx.stroke();
  }

  function pngBlob(canvas) {
    return new Promise(resolve => canvas.toBlob(resolve, "image/png")).then((blob) => {
      if (!blob) throw new Error("PNG encoding failed");
      return blob;
    });
  }

  async function downloadPng(canvas, filename) {
    download(await pngBlob(canvas), filename);
  }

  return {download, downloadPng, pngBlob, referencePng, paintBaseHatch, paintExtensionHatch};
})();
