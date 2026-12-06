"use strict";

window.blueprintAreaUse = (() => {
  const language = window.blueprintLanguage;
  const {t} = language;
  const $ = id => document.getElementById(id);
  const noScene = "Peta ada di arsip 469. Penggunaan saat bermain belum teridentifikasi dari skrip yang tersedia.";
  const roles = {
    dock: "Dermaga untuk tiba di pulau, berangkat, atau naik kapal sesuai fase cerita.",
    field: "Jalur eksplorasi di luar ruangan.",
    garrison: "Pos militer yang dipakai untuk interaksi atau kejadian cerita.",
    house: "Area sekitar rumah Crad, tempat dialog dan perjalanan antarpeta.",
    town: "Permukiman dengan dialog dan akses ke lokasi lain.",
    occupied: "Kota yang diduduki manusia. Skripnya memakai peta ini untuk cerita dan kunjungan kota.",
    dungeon: "Bagian dari rangkaian dungeon untuk eksplorasi dan pertarungan.",
    prison: "Bagian kompleks penjara yang dipakai dalam rangkaian misi Murias.",
    passage: "Jalur rahasia yang menghubungkan area cerita atau dungeon.",
    boss: "Arena bos yang dapat dipakai pada beberapa tahap cerita atau tantangan.",
    interior: "Interior yang dipakai untuk percakapan dan interaksi berdasarkan lokasi atau fase cerita.",
    ship: "Interior kapal untuk perjalanan dan peristiwa di atas kapal.",
    event: "Ruang peristiwa bos. Aksesnya mengikuti skrip dan fase cerita.",
    finale: "Arena akhir yang juga dipakai dalam varian Forgotten Ruins.",
  };
  const notes = {
    "000": "Dermaga Pulau Roda. Salah satu skenario menyediakan pilihan untuk menyusup ke kapal manusia.",
    "003": "Dipakai untuk pembuka Tyr, pencarian Kefness, dan Scout Patrol. Peta garnisun ini juga dipakai dalam kilas balik Neved.",
    "004": "Dermaga Pulau Tanpa Nama dipakai di beberapa bagian cerita, termasuk kedatangan, dialog, dan fase ketika jumlah musuh berubah.",
    "006": "Crad memberi informasi dan menawarkan barang. Skrip juga memakai area ini untuk peristiwa saat jalur di pulau terblokir.",
    "012": "Ada adegan setelah serangan monster dan peristiwa yang melibatkan liontin bulan.",
    "014": "Desa Falias menghubungkan dermaga, jalur luar, penginapan, dan pintu masuk dungeon.",
    "018": "Besmura dipakai dalam kilas balik Lurain dan Nuada serta sebagai kota yang dikunjungi pada fase lain.",
    "026": "Kota Rion dipakai untuk pencarian Ellen, kunjungan penginapan, dan akses ke gedung pusat.",
    "030": "Dermaga Tanah Suci dipakai untuk adegan serangan dan evakuasi, serta untuk masuk dan keluar melalui Area 031.",
    "031": "Jalur antara dermaga dan Area 032. Skrip memuat pengejaran atau pertarungan dan pilihan untuk kembali ke kapal, tergantung fase.",
    "032": "Permukiman dan jalur kristal Tanah Suci dipakai untuk dialog, pertarungan, dan perjalanan menuju dungeon.",
    "036": "Pos di Sarang Bajak Laut menghubungkan lapangan dengan jalur rahasia Area 078.",
    "039": "Dipakai untuk cutscene pembuka Tyr dan Brian serta gameplay. Ada jalur dua arah ke Area 037, titik NPC, dan spawn musuh di fase cerita lain.",
    "040": "Kota Providence dipakai dalam narasi pembuka Neved dan adegan pelarian. Pada fase lain kota bisa dikunjungi dan menghubungkan beberapa interior.",
    "041": "Garnisun Meadow Hill menjadi penghubung ke lapangan dan lantai bawah tanah Area 067.",
    "042": "Lantai pertama dungeon Tanah Suci. Jalurnya kembali ke Area 032 dan bercabang menuju ruang dungeon lain.",
    "047": "Pintu masuk rangkaian dungeon pertama Falias dari desa. Peta ini juga dipakai oleh beberapa varian Forgotten Ruins.",
    "053": "Lantai pertama dungeon Findias yang terhubung ke beberapa jalur luar, lantai bawah, dan ruang terkait cerita.",
    "062": "Bagian A lantai satu penjara Murias. Jalur dari lapangan Area 021 masuk ke bagian ini.",
    "066": "Basement kedua penjara Murias dipakai untuk dialog dan kejadian terkait tahanan.",
    "075": "Lantai bawah tanah pertama Pulau Roda. Jalur menghubungkan Area 002 dengan Area 076 dan peta ini punya varian Forgotten Ruins.",
    "078": "Jalur rahasia yang dipakai dari beberapa lokasi, termasuk Pulau Tanpa Nama dan pos bajak laut.",
    "081": "Peta arena yang digunakan ulang untuk beberapa konfrontasi, termasuk adegan dengan Nuada.",
    "082": "Arena ini dipakai untuk rangkaian Gua Goblin dan juga varian Forgotten Ruins.",
    "083": "Salah satu konfrontasi Tyr dan Brian berlangsung di ruang bos ini.",
    "084": "Interior digunakan ulang untuk rumah Crad, tempat persembunyian, dan rumah warga dalam skrip berbeda.",
    "085": "Interior digunakan untuk penginapan Rion, rumah warga Besmura, dan percakapan lain.",
    "086": "Interior digunakan untuk penginapan Falias dan Providence, dengan dialog NPC yang bergantung fase.",
    "087": "Peta interior dipakai sebagai bengkel perlengkapan dan interior Rion pada fase lain.",
    "088": "Interior dipakai sebagai gedung pusat Rion, rumah warga, dan ruang rahasia.",
    "089": "Interior digunakan ulang untuk kapal House Weiss, kapal perang Republik, dan kapal pemberontak. Beberapa adegan melibatkan naik kapal atau pertarungan.",
    "090": "Interior kapal Neved menyediakan pilihan untuk kembali atau melanjutkan.",
    "091": "Ruang peristiwa ini dipakai untuk adegan segel di kedalaman reruntuhan dan dialog Tyr dengan Brian.",
    "093": "Beberapa adegan di ruang ini berhubungan dengan Kefness dan kristal.",
    "094": "Skrip Pencarian Guardian memakai peta gua ini dan memuat titik spawn musuh.",
    "095": "Ruang peristiwa menjelang akhir cerita dengan adegan Kefness dan pertemuan lain.",
  };
  const recordedAreas = new Set(["001", "003", "031", "032"]);
  const snapshots = {
    "003": [
      {image:"adegan/003-find-kefness.png", label:"Pembuka Tyr · misi mencari Kefness", build:"v474", scene:"e0001"},
      {image:"adegan/003-neved-flashback.png", label:"Kilas balik Neved · Kefness di garnisun", build:"v474", scene:"n0001"},
    ],
    "018": [{image:"adegan/018-besmura.png", label:"Kilas balik Besmura · Lurain dan Nuada", build:"v474", scene:"n0002"}],
    "030": [{image:"adegan/030-harbor.jpeg", label:"Serangan di dermaga Tanah Suci", scene:"n0020"}],
    "040": [{image:"adegan/040-providence.png", label:"Kilas balik Providence · narasi pembuka Neved", build:"v474", scene:"n0000"}],
  };
  let captures;
  let selection = 0;

  function role(map) {
    const [region, name] = map.names;
    if (region === "최종") return "finale";
    if (region === "보스이벤트룸") return "event";
    if (region === "보스룸") return "boss";
    if (region === "실내") return "interior";
    if (region === "선박 내부") return "ship";
    if (name.startsWith("포로수용소")) return "prison";
    if (name.startsWith("비밀통로")) return "passage";
    if (name.startsWith("던전") || name.startsWith("지하")) return "dungeon";
    if (name === "선착장") return "dock";
    if (name.includes("주둔지")) return "garrison";
    if (name === "크래드의집") return "house";
    if (name === "인간점령도시") return "occupied";
    if (name.includes("도시") || name === "선주마을") return "town";
    return "field";
  }

  function loadCaptures() {
    if (!captures) {
      captures = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "editor-469-scenes.js";
        script.onload = () => resolve(window.blueprint469Scenes);
        script.onerror = () => { captures = undefined; script.remove(); reject(); };
        document.head.append(script);
      });
    }
    return captures;
  }

  function routeLinks(container, routes, maps, kind) {
    const ids = [...new Set(routes.filter(route => route.kind === kind).map(route => route.area))].sort();
    container.replaceChildren(...ids.map(id => {
      const link = document.createElement("a");
      link.href = "#" + id;
      link.textContent = t("Area {area}", {area:id});
      link.title = language.names(maps[id].names).join(" · ");
      return link;
    }));
    container.parentElement.hidden = !ids.length;
  }

  function showCapture(frame) {
    const picture = $("area-use-photo");
    picture.src = frame.image;
    picture.alt = t(frame.label);
    let source;
    if (frame.scene) {
      source = t(frame.build ? "Tangkapan emulator {build} · skrip {scene}" : "Tangkapan pengguna · skrip {scene}", frame);
    } else {
      const minutes = Math.floor(frame.time / 60);
      const seconds = String(Math.floor(frame.time % 60)).padStart(2, "0");
      source = t("Rekaman {video} · {time}", {video:frame.video, time:`${minutes}:${seconds}`});
    }
    $("area-use-caption").textContent = t(frame.label) + " · " + source;
  }

  async function renderCaptures(id, turn) {
    const gallery = $("area-use-gallery");
    gallery.hidden = true;
    $("area-use-photo").removeAttribute("src");
    const fallback = $("area-use-photo-status");
    fallback.hidden = false;
    fallback.textContent = t("Tangkapan adegan belum tersedia.");
    const frames = [...(snapshots[id] || [])];
    if (recordedAreas.has(id)) {
      fallback.textContent = t("Memuat tangkapan gameplay 469…");
      try {
        const library = await loadCaptures();
        frames.push(...library[id]);
      } catch {
        if (turn === selection) fallback.textContent = t("Tangkapan gameplay APK 469 gagal dibuka.");
      }
    }
    if (turn !== selection || !frames.length) return;
    const select = $("area-use-capture");
    select.replaceChildren(...frames.map((frame, i) => new Option(t(frame.label), String(i))));
    select.parentElement.hidden = frames.length < 2;
    const preferred = frames.findIndex(frame => frame.preferred);
    select.selectedIndex = Math.max(0, preferred);
    select.onchange = () => showCapture(frames[select.selectedIndex]);
    showCapture(frames[select.selectedIndex]);
    fallback.hidden = true;
    gallery.hidden = false;
  }

  function show(map, maps) {
    const id = map.id;
    const info = window.blueprintEditorData.maps[id];
    const hasScenes = info.scenes.length > 0;
    $("area-use-title").textContent = t("Penggunaan Area {area}", {area:id});
    $("area-use-summary").textContent = t(hasScenes ? roles[role(map)] : noScene);
    const detail = $("area-use-story");
    detail.hidden = !notes[id];
    detail.textContent = notes[id] ? t(notes[id]) : "";

    const npc = info.actors.filter(actor => actor.kind === "npc").length;
    const enemy = info.actors.filter(actor => actor.kind === "enemy" && actor.scenes.length).length;
    const points = $("area-use-actors");
    points.hidden = !npc && !enemy;
    points.textContent = [npc && t("{count} titik NPC", {count:npc}),
      enemy && t("{count} titik spawn musuh", {count:enemy})].filter(Boolean).join(" · ");
    routeLinks($("area-use-entries"), info.routes, maps, "entry");
    routeLinks($("area-use-exits"), info.routes, maps, "exit");
    $("area-use-scripts").hidden = !hasScenes;
    $("area-use-scene-ids").textContent = info.scenes.join(", ");
    renderCaptures(id, ++selection);
  }

  return {show};
})();
