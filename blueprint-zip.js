"use strict";

window.blueprintZip = (() => {
  const encoder = new TextEncoder();
  const crcTable = Uint32Array.from({length:256}, (_, byte) => {
    for (let bit = 0; bit < 8; bit++) {
      byte = (byte >>> 1) ^ (byte & 1 ? 0xedb88320 : 0);
    }
    return byte;
  });

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
    return (crc ^ 0xffffffff) >>> 0;
  }

  // PNGs are already compressed. ZIP STORE preserves them byte for byte and
  // works offline with file:// pages, without a compression dependency.
  async function makeZip(files) {
    const local = [];
    const directory = [];
    let offset = 0;
    let directoryLength = 0;
    for (const [path, blob] of files) {
      const name = encoder.encode(path);
      const size = blob.size;
      const crc = crc32(new Uint8Array(await blob.arrayBuffer()));
      const header = new DataView(new ArrayBuffer(30));
      header.setUint32(0, 0x04034b50, true);
      header.setUint16(4, 20, true);
      header.setUint16(6, 0x0800, true); // UTF-8 filename
      header.setUint16(12, 33, true); // DOS date 1980-01-01
      header.setUint32(14, crc, true);
      header.setUint32(18, size, true);
      header.setUint32(22, size, true);
      header.setUint16(26, name.length, true);
      local.push(header.buffer, name, blob);

      const entry = new DataView(new ArrayBuffer(46));
      entry.setUint32(0, 0x02014b50, true);
      entry.setUint16(4, 20, true);
      new Uint8Array(entry.buffer, 6, 26).set(new Uint8Array(header.buffer, 4, 26));
      entry.setUint32(42, offset, true);
      directory.push(entry.buffer, name);
      directoryLength += entry.byteLength + name.length;
      offset += header.byteLength + name.length + size;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, directoryLength, true);
    end.setUint32(16, offset, true);
    return new Blob([...local, ...directory, end.buffer], {type:"application/zip"});
  }

  return makeZip;
})();
