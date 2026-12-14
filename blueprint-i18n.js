"use strict";

window.blueprintLanguage = (() => {
  const tables = {"messages":{"Bahasa":["Language","언어"],"Editor perluasan · Blueprint Heroes Lore 4":["Expansion editor · Heroes Lore 4 Blueprint","확장 편집기 · 영웅서기 4 설계도"],"← Blueprint":["← Blueprint","← 설계도"],"Editor perluasan peta":["Map expansion editor","지도 확장 편집기"],"Pratinjau":["Preview","미리보기"],"Buka JSON":["Open JSON","JSON 열기"],"Unduh PNG":["Download PNG","PNG 다운로드"],"Unduh JSON":["Download JSON","JSON 다운로드"],"Simpan rancangan":["Save draft","초안 저장"],"Memuat rancangan…":["Loading draft…","초안을 불러오는 중…"],"Area":["Area","구역"],"Tambah tile":["Add tiles","타일 추가"],"Kiri":["Left","왼쪽"],"Kanan":["Right","오른쪽"],"Atas":["Top","위"],"Bawah":["Bottom","아래"],"Tengah":["Middle","가운데"],"Perbesaran":["Zoom","확대"],"Sesuaikan":["Fit","화면에 맞추기"],"Grid":["Grid","격자"],"Arsir tile":["Tile shading","타일 음영"],"Masuk / keluar":["Entrances / exits","입구 / 출구"],"Urungkan":["Undo","실행 취소"],"Ulangi":["Redo","다시 실행"],"Alat dan aset":["Tools and assets","도구 및 에셋"],"Alat":["Tools","도구"],"Pilih / geser":["Select / move","선택 / 이동"],"Geser kanvas":["Pan canvas","캔버스 이동"],"Kuas tile":["Tile brush","타일 브러시"],"Taruh objek":["Place object","오브젝트 배치"],"Ambil contoh":["Sample","샘플 채취"],"Tambah bidang":["Fill region","영역 채우기"],"Hapus":["Erase","지우기"],"Blok tile dan objek":["Select tile and object block","타일 및 오브젝트 블록 선택"],"Salin blok":["Copy block","블록 복사"],"Cermin kiri–kanan":["Mirror left–right","좌우 대칭"],"Cermin atas–bawah":["Mirror top–bottom","상하 대칭"],"Ctrl+H atau H · cermin kiri–kanan, atas–bawah, lalu normal.":["Ctrl+H or H · cycles through left–right mirror, top–bottom mirror, and original.","Ctrl+H 또는 H · 좌우 대칭, 상하 대칭, 원래 방향 순서로 전환합니다."],"Putar di kanvas (R)":["Rotate on canvas (R)","캔버스에서 회전 (R)"],"Tempel blok":["Paste block","블록 붙여넣기"],"Rotasi blok":["Block rotation","블록 회전"],"Sudut (°)":["Angle (°)","각도 (°)"],"Reset sudut":["Reset angle","각도 초기화"],"Pratinjau rotasi blok":["Block rotation preview","블록 회전 미리보기"],"Isi bidang":["Region fill","영역 채우기 방식"],"Ikuti tekstur tepi":["Match edge texture","가장자리 텍스처 맞추기"],"Tile pilihan":["Selected tile","선택한 타일"],"Ambil tekstur dari peta":["Sample texture from map","지도에서 텍스처 가져오기"],"Hapus bidang":["Clear region","영역 지우기"],"Sumber aset":["Asset source","에셋 범위"],"Aset area ini":["Assets in this area","이 구역의 에셋"],"Seluruh aset game":["All game assets","게임의 모든 에셋"],"Cari aset":["Search assets","에셋 검색"],"Nama atau ID":["Name or ID","이름 또는 ID"],"Opasitas objek":["Object opacity","오브젝트 불투명도"],"Tile area":["Area tiles","구역 타일"],"Set tile":["Tileset","타일 세트"],"Arah aset":["Asset orientation","에셋 방향"],"Balik kiri–kanan":["Flip left–right","좌우 반전"],"Balik atas–bawah":["Flip top–bottom","상하 반전"],"Lapisan objek":["Object layer","오브젝트 레이어"],"Lapisan 4":["Layer 4","레이어 4"],"Hapus objek":["Delete object","오브젝트 삭제"],"Kanvas peta":["Map canvas","지도 캔버스"],"Tengahkan":["Center","가운데로"],"Kanvas perluasan peta. Desain ditempatkan di luar garis batas peta asli.":["Map expansion canvas. Place edits outside the original map boundary.","지도 확장 캔버스. 원본 지도 경계 바깥에 편집 요소를 배치하세요."],"Tarik batas kiri":["Drag left edge","왼쪽 경계 끌기"],"Tarik batas kanan":["Drag right edge","오른쪽 경계 끌기"],"Tarik batas atas":["Drag top edge","위쪽 경계 끌기"],"Tarik batas bawah":["Drag bottom edge","아래쪽 경계 끌기"],"Batas peta asli · Spasi + seret untuk geser":["Original map boundary · Space + drag to pan","원본 지도 경계 · 스페이스바를 누른 채 끌어서 이동"],"Penghalang dasar":["Blocked base tiles","원본 이동 불가 타일"],"Perluasan dekoratif":["Decorative expansion","장식용 확장 영역"],"Titik masuk dan keluar":["Entrances and exits","입구 및 출구"],"Pratinjau peta":["Map preview","지도 미리보기"],"Tutup":["Close","닫기"],"Tampilan":["View","보기 모드"],"Peta penuh":["Full map","전체 지도"],"Kamera perangkat":["Device camera","기기 화면 미리보기"],"Kamera + HUD 469":["Camera + 469 HUD","카메라 + 469 HUD"],"Adegan APK 469":["APK 469 gameplay","469 APK 플레이 장면"],"Peta":["Map","지도"],"Bandingkan":["Compare","비교"],"Asli":["Original","원본"],"Rancangan":["Draft","초안"],"rancangan":["draft","초안"],"NPC / musuh":["NPCs / enemies","NPC / 적"],"Adegan dari data 469":["Scene from 469 data","469 데이터의 장면"],"Adegan":["Scene","장면"],"Adegan sebelumnya":["Previous scene","이전 장면"],"Adegan berikutnya":["Next scene","다음 장면"],"Perangkat":["Device","기기"],"Ukuran sendiri":["Custom size","사용자 지정 크기"],"Lebar (px)":["Width (px)","너비 (px)"],"Tinggi (px)":["Height (px)","높이 (px)"],"Mode layar":["Display mode","화면 모드"],"Multiscreen · kamera lebar":["Multiscreen · wide camera","멀티스크린 · 넓은 시야"],"APK 0.2 · Proporsional":["APK 0.2 · Fit","APK 0.2 · 비율 유지"],"APK 0.2 · Isi layar":["APK 0.2 · Fill screen","APK 0.2 · 화면 채우기"],"Tengahkan kamera":["Center camera","카메라 가운데로"],"Masuk":["Entry","입구"],"Keluar":["Exit","출구"],"Musuh":["Enemy","적"],"Spawn musuh":["Enemy spawn","적 출현 지점"],"Seret gambar atau gunakan tombol panah untuk menggeser kamera pada kedua peta. Abu-abu menandai ruang tanpa latar peta. Hitam di tepi menandai margin layar. Simulasi ini menampilkan latar dan objek peta.":["Drag the image or use the arrow keys to move the camera on both maps. Gray shows gaps in the map background. Black edges show screen margins. The simulation displays map backgrounds and objects.","이미지를 끌거나 방향키를 눌러 두 지도의 카메라를 함께 움직이세요. 회색은 지도 배경이 없는 부분이고, 검은 테두리는 화면 여백입니다. 이 시뮬레이션에는 지도 배경과 오브젝트가 표시됩니다."],"Peta asli":["Original map","원본 지도"],"Preview peta asli":["Original map preview","원본 지도 미리보기"],"Preview rancangan":["Draft preview","초안 미리보기"],"Koordinat NPC dan spawn musuh":["NPC and enemy spawn coordinates","NPC 및 적 출현 좌표"],"Tambahan di luar garis batas menjadi latar dekoratif. Koordinat X/Y mengacu pada peta asli. Rancangan tiap area tersimpan otomatis di browser ini. Unduh JSON untuk membuat cadangan atau pindah perangkat.":["Additions outside the boundary serve as decorative scenery. X/Y coordinates use the original map as their reference. Each area's draft is saved automatically in this browser. Download JSON to back it up or transfer it to another device.","경계 밖의 확장 부분은 장식용 배경입니다. X/Y 좌표는 원본 지도를 기준으로 합니다. 구역별 초안은 이 브라우저에 자동으로 저장됩니다. 백업하거나 다른 기기로 옮기려면 JSON을 다운로드하세요."],"Blueprint peta Heroes Lore 4":["Heroes Lore 4 Map Blueprint","영웅서기 4 지도 설계도"],"Pratinjau area":["Area preview","구역 미리보기"],"Arsir penghalang tile":["Shade blocked tiles","이동 불가 타일 음영"],"Edit perluasan":["Edit expansion","확장 편집"],"Bandingkan rancangan":["Compare draft","초안 비교"],"Pilih tile dengan klik atau ketuk":["Click or tap to select a tile","클릭하거나 탭하여 타일 선택"],"Koordinat untuk koreksi":["Coordinates for revisions","수정용 좌표"],"Klik satu tile. X bertambah ke kanan, Y ke bawah.":["Click a tile. X increases to the right and Y increases downward.","타일을 클릭하세요. X는 오른쪽으로, Y는 아래쪽으로 증가합니다."],"Koordinat yang dipilih":["Selected coordinates","선택한 좌표"],"Salin koordinat":["Copy coordinates","좌표 복사"],"Koordinat disalin":["Coordinates copied","좌표 복사 완료"],"Transisi dari skrip":["Scripted transitions","스크립트에 정의된 이동 지점"],"Gambar menggabungkan tile dan objek statis. Pencahayaan, animasi, NPC, musuh, serta perubahan oleh quest mengikuti runtime game.":["The image combines tiles and static objects. Lighting, animation, NPCs, enemies, and quest changes depend on the game state.","이미지는 타일과 정적 오브젝트를 합성한 것입니다. 조명, 애니메이션, NPC, 적, 퀘스트에 따른 변화는 게임 진행 상태에 따라 달라집니다."],"Arsir menampilkan penghalang dari atribut tile. Objek juga dapat memblokir jalan. Penanda transisi memuat jalur yang bisa ditelusuri di skrip, termasuk yang bergantung kondisi quest.":["Shading shows blocked tile attributes. Objects can also block paths. Transition markers show routes defined in the scripts, including routes with quest requirements.","음영은 타일 속성에 따른 이동 불가 지점을 나타냅니다. 오브젝트도 길을 막을 수 있습니다. 이동 지점 표시는 퀘스트 조건이 있는 경로를 포함해 스크립트에서 확인되는 경로를 보여 줍니다."],"Daftar seluruh area dalam CSV":["Download all areas as CSV","전체 구역 목록 CSV 다운로드"],"area":["area","구역"],"region":["region","지역"],"nama":["name","이름"],"lebar_tile":["width_tiles","너비_타일"],"tinggi_tile":["height_tiles","높이_타일"],"objek_statis":["static_objects","정적_오브젝트"],"transisi_terverifikasi":["verified_transitions","확인된_이동_지점"],"referensi_tile_kosong":["blank_tile_references","빈_타일_참조"],"{areas} area · {groups} kelompok peta":["{areas} areas · {groups} map groups","구역 {areas}개 · 지도 그룹 {groups}개"],"Area {area} · X{x} Y{y}":["Area {area} · X{x} Y{y}","구역 {area} · X{x} Y{y}"],"Atribut tile {number} · jalur dasar":["Tile attribute {number} · walkable base tile","타일 속성 {number} · 원본 이동 가능 타일"],"Atribut tile {number} · penghalang dasar":["Tile attribute {number} · blocked base tile","타일 속성 {number} · 원본 이동 불가 타일"],"Blueprint area {area} {name}":["Area {area} blueprint · {name}","구역 {area} 설계도 · {name}"],"{width} × {height} tile":["{width} × {height} tiles","{width} × {height} 타일"],"{name} · {tiles} · {width} × {height} px · {count} objek":["{name} · {tiles} · {width} × {height} px · {count} objects","{name} · {tiles} · {width} × {height} px · 오브젝트 {count}개"],"Belum ada penanda pada area ini.":["No markers have been identified for this area.","이 구역에서 확인된 표시 지점이 없습니다."],"X{x} Y{y} → Area {area}":["X{x} Y{y} → Area {area}","X{x} Y{y} → 구역 {area}"],"AREA {area}  |  {width} x {height} tile  |  {widthPx} x {heightPx} px":["AREA {area}  |  {width} × {height} tiles  |  {widthPx} × {heightPx} px","구역 {area}  |  {width} × {height} 타일  |  {widthPx} × {heightPx} px"],"X ke kanan  |  Y ke bawah  |  Mulai X0 Y0":["X right  |  Y down  |  Origin X0 Y0","X 오른쪽  |  Y 아래쪽  |  원점 X0 Y0"],"Wajik: transisi":["Diamond: transition","마름모: 이동 지점"],"Bayangan semak":["Bush shadow","덤불 그림자"],"Semak kering":["Dry bush","마른 덤불"],"Tenda":["Tent","천막"],"Meriam":["Cannon","대포"],"Bendera":["Flag","깃발"],"Pagar":["Fence","울타리"],"Karung pasir":["Sandbag","모래주머니"],"Dinding parit {id}":["Trench wall {id}","참호 벽 {id}"],"Tangga parit {id}":["Trench stairs {id}","참호 계단 {id}"],"Robot":["Robot","로봇"],"Rak senjata":["Weapon rack","무기 거치대"],"Peti":["Crate","상자"],"Pohon":["Tree","나무"],"Blok diputar":["Rotated block","회전한 블록"],"Objek {id}":["Object {id}","오브젝트 {id}"],"Tile {id}":["Tile {id}","타일 {id}"],"Objek":["Object","오브젝트"],"Tile":["Tile","타일"],"area lain":["other area","다른 구역"],"Aset tidak ditemukan.":["No matching assets.","일치하는 에셋이 없습니다."],"Pilih tile, lalu klik atau seret kuas di luar garis. Tile juga bisa diseret dari palet.":["Choose a tile, then click or drag the brush outside the boundary. You can also drag tiles from the palette.","타일을 고른 뒤 경계 바깥을 클릭하거나 브러시를 끌어 칠하세요. 팔레트의 타일을 직접 끌어 놓을 수도 있습니다."],"Seret objek dari palet, atau pilih lalu ketuk titik pijakannya di luar garis.":["Drag an object from the palette, or select it and tap its placement point outside the boundary.","팔레트에서 오브젝트를 끌어 놓거나 선택한 뒤 경계 바깥의 배치 지점을 탭하세요."],"Klik objek tambahan untuk menggeser, membalik, atau menghapusnya.":["Click an added object to move, flip, or delete it.","추가한 오브젝트를 클릭하여 이동하거나 반전하거나 삭제하세요."],"Klik objek asli untuk menyalin aset, arah, lapisan, dan efeknya. Klik tanah untuk mengambil tile.":["Click an original object to copy its asset, orientation, layer, and effects. Click the ground to sample a tile.","원본 오브젝트를 클릭하면 에셋, 방향, 레이어, 효과를 복사합니다. 바닥을 클릭하면 타일을 가져옵니다."],"Pilih tile dari palet atau ikuti tekstur tepi. Seret bidang di kanvas untuk mengisi area tambahan.":["Choose a tile from the palette or match the edge texture. Drag on the canvas to fill a region in the expansion.","팔레트에서 타일을 고르거나 가장자리 텍스처에 맞추세요. 캔버스를 끌어 확장 영역을 채우세요."],"Seret di mana saja untuk menggeser pandangan. Putar roda mouse untuk zoom.":["Drag anywhere to pan. Scroll the mouse wheel to zoom.","아무 곳이나 끌어서 시야를 옮기세요. 마우스 휠로 확대하거나 축소하세요."],"Klik objek tambahan untuk menghapusnya. Klik tanah tambahan untuk mengosongkan satu tile.":["Click an added object to erase it. Click the expanded ground to clear one tile.","추가한 오브젝트를 클릭하여 지우세요. 확장된 바닥을 클릭하면 타일 하나가 지워집니다."],"Seret untuk memilih blok pada grid 16 px. Tile dan objek dalam blok bisa disalin sekaligus.":["Drag to select a block on the 16 px grid. You can copy the tiles and objects in the block together.","16px 격자에서 끌어서 블록을 선택하세요. 블록 안의 타일과 오브젝트를 한꺼번에 복사할 수 있습니다."],"Klik tekstur di peta. Tekstur itu akan dipakai untuk mengisi bidang berikutnya.":["Click a texture on the map. The next region will use that texture.","지도에서 텍스처를 클릭하세요. 다음 영역을 채울 때 해당 텍스처를 사용합니다."],"Belum ada objek terpilih.":["No object selected.","선택한 오브젝트가 없습니다."],"Terpilih · Blok diputar · {angle}° · {layer}":["Selected · Rotated block · {angle}° · {layer}","선택됨 · 회전한 블록 · {angle}° · {layer}"],"Terpilih · {name}ID {id} · {layer}":["Selected · {name}ID {id} · {layer}","선택됨 · {name}ID {id} · {layer}"],"JSON tidak cocok dengan versi peta asli.":["The JSON does not match this version of the original map.","JSON이 원본 지도 버전과 일치하지 않습니다."],"Jumlah tile atau daftar objek pada JSON tidak valid.":["The JSON contains an invalid tile count or object list.","JSON의 타일 수 또는 오브젝트 목록이 올바르지 않습니다."],"Tile asli harus kosong dalam berkas desain.":["Original tiles must be empty in the draft file.","초안 파일에는 원본 타일 값이 비어 있어야 합니다."],"Ada tile yang tidak valid di JSON.":["The JSON contains an invalid tile.","JSON에 올바르지 않은 타일이 있습니다."],"Set tile tambahan tidak valid.":["The expansion tileset is invalid.","확장 영역의 타일 세트가 올바르지 않습니다."],"Tile memakai set yang tidak ada di area ini.":["A tile uses a tileset that is unavailable in this area.","이 구역에서 사용할 수 없는 타일 세트를 쓰는 타일이 있습니다."],"Ada objek dari luar palet atau batas perluasan.":["An object is missing from the palette or lies outside the expansion.","팔레트에 없거나 확장 영역을 벗어난 오브젝트가 있습니다."],"Bentuk atau sudut blok tidak valid.":["The block shape or rotation angle is invalid.","블록의 형태 또는 회전 각도가 올바르지 않습니다."],"Ada tile blok yang tidak valid.":["The block contains an invalid tile.","블록에 올바르지 않은 타일이 있습니다."],"Ada objek di dalam batas peta asli.":["An object is inside the original map boundary.","원본 지도 경계 안에 오브젝트가 있습니다."],"Area {area} tersimpan di browser.":["Area {area} saved in this browser.","구역 {area}을(를) 이 브라우저에 저장했습니다."],"Gagal menyimpan. Unduh JSON untuk cadangan.":["Could not save. Download the JSON as a backup.","저장할 수 없습니다. 백업용으로 JSON을 다운로드하세요."],"{width} × {height} tile · asli {originalWidth} × {originalHeight}":["{width} × {height} tiles · original {originalWidth} × {originalHeight}","{width} × {height} 타일 · 원본 {originalWidth} × {originalHeight}"],"Titik masuk dan keluar ({count})":["Entrances and exits ({count})","입구 및 출구 ({count})"],"● Masuk dari Area {area} · X{x} Y{y}":["● Entry from Area {area} · X{x} Y{y}","● 구역 {area}에서 들어오는 지점 · X{x} Y{y}"],"◆ Keluar ke Area {area} · X{x} Y{y}":["◆ Exit to Area {area} · X{x} Y{y}","◆ 구역 {area}(으)로 나가는 지점 · X{x} Y{y}"],"Data 469 · {scenes}":["469 data · {scenes}","469 데이터 · {scenes}"],"Titik transisi belum teridentifikasi untuk area ini.":["No transition points have been identified for this area.","이 구역에서 확인된 이동 지점이 없습니다."],"Koordinat NPC dan spawn musuh ({count})":["NPC and enemy spawn coordinates ({count})","NPC 및 적 출현 좌표 ({count})"],"Titik dari peta · adegan aktif belum teridentifikasi":["Map point · associated scene is unknown","지도 좌표 · 연결된 장면 미확인"],"Area tidak ditemukan.":["Area not found.","구역을 찾을 수 없습니다."],"Memuat peta…":["Loading map…","지도를 불러오는 중…"],"Rancangan Area {area} dibuka kembali.":["Draft for Area {area} reopened.","구역 {area}의 초안을 다시 열었습니다."],"Belum ada simpanan untuk Area {area}.":["Area {area} has no saved draft.","구역 {area}에 저장된 초안이 없습니다."],"Simpanan Area {area} gagal dibuka. Kamu bisa membuka cadangan JSON.":["Could not open the saved draft for Area {area}. You can open a JSON backup.","구역 {area}의 저장된 초안을 열 수 없습니다. 백업 JSON을 열 수 있습니다."],"Rancangan JSON dibuka.":["JSON draft opened.","JSON 초안을 열었습니다."],"Seret mengelilingi tanda ↻ untuk memutar. Tekan R lagi atau pilih Tempel blok untuk menaruhnya.":["Drag around ↻ to rotate. Press R again or choose Paste block to place it.","↻ 표시 주위를 끌어 회전하세요. R을 다시 누르거나 블록 붙여넣기를 선택하여 배치하세요."],"Klik sudut kiri atas tujuan pada area tambahan.":["Click the top-left corner of the destination in the expansion.","확장 영역에서 배치할 위치의 왼쪽 위 모서리를 클릭하세요."],"Disalin {width} × {height} tile · {count} objek.":["Copied {width} × {height} tiles · {count} objects.","복사됨 · {width} × {height} 타일 · 오브젝트 {count}개"],"{width} × {height} tile dipilih.":["Selected {width} × {height} tiles.","{width} × {height} 타일을 선택했습니다."],"Pilih sudut blok di luar peta asli.":["Choose a block corner outside the original map.","원본 지도 밖에서 블록 모서리를 선택하세요."],"Blok yang diputar melewati batas ukuran kanvas.":["The rotated block exceeds the canvas size limit.","회전한 블록이 캔버스 크기 제한을 초과합니다."],"Blok diputar dan ditempel. Gunakan Pilih / geser untuk memindahkan seluruh blok.":["Rotated block pasted. Use Select / move to move the whole block.","블록을 회전하여 붙여넣었습니다. 선택 / 이동 도구로 블록 전체를 옮길 수 있습니다."],"Tujuan melewati batas ukuran kanvas.":["The destination exceeds the canvas size limit.","배치 위치가 캔버스 크기 제한을 초과합니다."],"Pilih tujuan yang memiliki ruang di luar peta asli.":["Choose a destination with space outside the original map.","원본 지도 바깥에 공간이 있는 위치를 선택하세요."],"Blok ditempel. {count} elemen di luar area yang bisa diedit dilewati.":["Block pasted. Skipped {count} elements outside the editable area.","블록을 붙여넣었습니다. 편집 영역 밖의 요소 {count}개는 제외했습니다."],"Blok ditempel.":["Block pasted.","블록을 붙여넣었습니다."],"Lebar dan tinggi kanvas maksimum {limit} tile.":["The canvas is limited to {limit} tiles per side.","캔버스의 너비와 높이는 각각 최대 {limit}타일입니다."],"Pilih bidang di luar batas peta asli.":["Select a region outside the original map boundary.","원본 지도 경계 밖에서 영역을 선택하세요."],"Tile dan objek tambahan di bidang dikosongkan.":["Cleared added tiles and objects in the region.","영역 안에 추가한 타일과 오브젝트를 지웠습니다."],"Bidang tambahan diisi.":["Filled the expansion region.","확장 영역을 채웠습니다."],"Tile {id} dipilih. Seret bidang untuk menggunakannya.":["Tile {id} selected. Drag a region to use it.","타일 {id}을(를) 선택했습니다. 영역을 끌어서 적용하세요."],"Pilih bagian peta yang memiliki tekstur.":["Choose a textured part of the map.","텍스처가 있는 지도 부분을 선택하세요."],"Gunakan Blok tile dan objek untuk menyalin blok yang diputar.":["Use Select tile and object block to copy a rotated block.","회전한 블록을 복사하려면 타일 및 오브젝트 블록 선택 도구를 사용하세요."],"{name} diambil beserta arah, lapisan, dan efeknya.":["Sampled {name} with its orientation, layer, and effects.","{name}의 방향, 레이어, 효과를 함께 가져왔습니다."],"Tile {id} dipilih.":["Tile {id} selected.","타일 {id}을(를) 선택했습니다."],"Peta asli. Gunakan Ambil contoh untuk menyalin asetnya.":["This is the original map. Use Sample to copy its assets.","원본 지도입니다. 에셋을 복사하려면 샘플 채취 도구를 사용하세요."],"{name} dihapus. Gunakan Urungkan untuk memulihkan.":["Deleted {name}. Use Undo to restore it.","{name}을(를) 삭제했습니다. 실행 취소로 복원할 수 있습니다."],"Tile dikosongkan.":["Tile cleared.","타일을 지웠습니다."],"Tile X{x} Y{y} · {px}, {py} px":["Tile X{x} Y{y} · {px}, {py} px","타일 X{x} Y{y} · {px}, {py} px"],"Terlihat di rekaman · {npc} NPC · {enemy} musuh.":["Visible in the recording · {npc} NPCs · {enemy} enemies.","녹화에 표시됨 · NPC {npc}명 · 적 {enemy}명"],"NPC dan musuh belum ditandai pada rekaman ini.":["NPCs and enemies have yet to be marked in this recording.","이 녹화에서 NPC 및 적 위치가 아직 표시되지 않았습니다."],"Data 469 · {npc} titik NPC · {enemy} titik spawn musuh. Kemunculan bisa berubah sesuai adegan dan quest.":["469 data · {npc} NPC positions · {enemy} enemy spawn points. Appearances can vary by scene and quest.","469 데이터 · NPC 지점 {npc}개 · 적 출현 지점 {enemy}개. 장면과 퀘스트에 따라 등장 여부가 달라질 수 있습니다."],"Data 469 memuat peta area ini. Belum ditemukan adegan dengan koordinat NPC atau musuh.":["469 data contains this map. No scene with NPC or enemy coordinates has been found.","469 데이터에 이 지도가 있습니다. NPC 또는 적 좌표가 있는 장면은 확인되지 않았습니다."],"Belum ditemukan titik NPC atau spawn musuh untuk adegan ini di data 469.":["No NPC positions or enemy spawn points were found for this scene in the 469 data.","469 데이터에서 이 장면의 NPC 위치나 적 출현 지점을 찾지 못했습니다."],"Belum ditemukan titik NPC atau spawn musuh untuk area ini di data 469.":["No NPC positions or enemy spawn points were found for this area in the 469 data.","469 데이터에서 이 구역의 NPC 위치나 적 출현 지점을 찾지 못했습니다."],"Rekaman gameplay belum tersedia untuk area ini.":["Gameplay footage is unavailable for this area.","이 구역의 플레이 녹화 영상은 아직 없습니다."],"HUD referensi gagal dibuka.":["Could not load the reference HUD.","참고 HUD를 불러올 수 없습니다."],"Simulasi kamera dengan HUD 469 dan pemain contoh.":["Camera simulation with the 469 HUD and a sample player.","469 HUD와 예시 플레이어를 사용한 카메라 시뮬레이션입니다."],"Memuat HUD referensi 469…":["Loading the 469 reference HUD…","469 참고 HUD를 불러오는 중…"],"Tangkapan gameplay APK 469 gagal dibuka.":["Could not load the APK 469 gameplay capture.","469 APK 플레이 캡처를 불러올 수 없습니다."],"Geser gambar ke kiri atau kanan untuk berpindah adegan.":["Swipe the image left or right to switch scenes.","이미지를 좌우로 밀어 장면을 전환하세요."],"Rekaman {video} · {time} · {width} × {height} px.":["Recording {video} · {time} · {width} × {height} px.","녹화 {video} · {time} · {width} × {height} px."],"Memuat tangkapan gameplay 469…":["Loading the 469 gameplay capture…","469 플레이 캡처를 불러오는 중…"],"Masukkan lebar dan tinggi dari 1 sampai 8192 px.":["Enter a width and height from 1 to 8192 px.","너비와 높이를 1~8192px 사이로 입력하세요."],"Pusat kamera X {x} · Y {y} px":["Camera center X {x} · Y {y} px","카메라 중심 X {x} · Y {y} px"],"Tangkapan gameplay 469":["469 gameplay capture","469 플레이 캡처"],"Simulasi perluasan pada frame 469":["Expansion simulated on a 469 frame","469 장면에 적용한 확장 시뮬레이션"],"Perluasan belum terlihat di posisi ini":["The expansion is outside this view","현재 시야에서는 확장 영역이 보이지 않습니다"],"Simulasi 469":["469 simulation","469 시뮬레이션"],"Ruang abu-abu {percentage}%":["Gray space {percentage}%","회색 빈 공간 {percentage}%"],"Pratinjau Area {area}":["Area {area} preview","구역 {area} 미리보기"],"Semua adegan":["All scenes","모든 장면"],"JSON siap dikirim atau dibuka kembali.":["JSON is ready to share or reopen.","JSON을 공유하거나 다시 열 수 있습니다."],"Nomor area tidak dikenali.":["Unknown area number.","구역 번호를 인식할 수 없습니다."],"Rancangan JSON dibuka. Urungkan untuk kembali.":["JSON draft opened. Use Undo to go back.","JSON 초안을 열었습니다. 실행 취소로 돌아갈 수 있습니다."],"Tidak bisa membuka berkas rancangan.":["Could not open the draft file.","초안 파일을 열 수 없습니다."],"Lapangan · karakter dan musuh":["Field · player and enemies","필드 · 플레이어와 적"],"Jalur selatan · penanda misi":["South path · quest marker","남쪽 길 · 퀘스트 표시"],"Tangga selatan · karakter dan NPC":["South stairs · player and NPCs","남쪽 계단 · 플레이어와 NPC"],"Jalur tengah · penjaga":["Central path · guard","중앙 길 · 경비병"],"Sekitar tenda · karakter dan NPC":["Tent area · player and NPCs","천막 주변 · 플레이어와 NPC"],"Tepi utara · perkemahan":["Northern edge · camp","북쪽 가장자리 · 야영지"],"Jalur tengah · beberapa NPC":["Central path · several NPCs","중앙 길 · 여러 NPC"],"Jalur kristal · pertarungan":["Crystal path · combat","수정 길 · 전투"],"Sisi hutan · tepi peta":["Forest side · map edge","숲 쪽 · 지도 가장자리"],"Permukiman · karakter dan NPC":["Settlement · player and NPCs","정착지 · 플레이어와 NPC"],"Kebutuhan perluasan semua area":["Expansion guidance for all areas","전체 지역 확장 안내"],"Kiri {left} · kanan {right} · atas {top} · bawah {bottom} tile":["Left {left} · right {right} · top {top} · bottom {bottom} tiles","왼쪽 {left} · 오른쪽 {right} · 위 {top} · 아래 {bottom} 타일"],"Cukup secara dimensi":["Map dimensions fit","지도 크기 충족"],"Kebutuhan minimum · asli {original} · rancangan {draft}":["Minimum expansion · original {original} · draft {draft}","최소 확장 · 원본 {original} · 편집본 {draft}"],"{count} dari {total} area perlu tambahan untuk kamera {width} × 240 px. Ukuran dihitung saat kamera di tengah. Geser kamera untuk memeriksa tepi, cutscene, dan lubang render.":["{count} of {total} areas need expansion for a {width} × 240 px camera. Estimates use a centered camera. Pan to inspect edges, cutscenes, and rendering gaps.","{total}개 중 {count}개 지역에 {width} × 240 px 카메라에 맞춘 확장이 필요합니다. 카메라를 중앙에 둔 기준입니다. 가장자리, 컷신, 렌더링 공백을 보려면 카메라를 움직이세요."],"Sprite NPC 469":["469 NPC sprites","469 NPC 스프라이트"],"Sprite NPC memakai pose dari data 469. Arah hadap dan gerakan mengikuti adegan saat bermain.":["NPC sprites use poses from 469. Facing and movement depend on the scene during gameplay.","NPC 스프라이트는 469 자세 데이터를 사용합니다. 실제 플레이의 방향과 움직임은 장면에 따라 달라집니다."]},"names":{"수레바퀴섬":["Pulau Roda","Wagon Wheel Island"],"이름없는섬":["Pulau Tanpa Nama","Nameless Island"],"검은바위섬":["Pulau Batu Hitam","Black Rock Island"],"팔리아스":["Falias","Falias"],"뮤리아스":["Murias","Murias"],"핀디아스":["Findias","Findias"],"아눈섬":["Pulau Anun","Anun Island"],"성지":["Tanah Suci","Holy Land"],"해적소굴":["Sarang Bajak Laut","Pirate Den"],"매도우힐":["Meadow Hill","Meadow Hill"],"핀디아스1":["Findias 1","Findias 1"],"핀디아스2":["Findias 2","Findias 2"],"매도우힐1":["Meadow Hill 1","Meadow Hill 1"],"매도우힐2":["Meadow Hill 2","Meadow Hill 2"],"검은바위섬1":["Pulau Batu Hitam 1","Black Rock Island 1"],"보스룸":["Ruang Bos","Boss Room"],"실내":["Interior","Indoors"],"선박 내부":["Interior Kapal","Ship Interior"],"보스이벤트룸":["Ruang Adegan Bos","Boss Event Room"],"최종":["Akhir","Finale"],"선착장":["Dermaga","Dock"],"필드1":["Lapangan 1","Field 1"],"필드2":["Lapangan 2","Field 2"],"필드3":["Lapangan 3","Field 3"],"인간주둔지":["Pos Militer Manusia","Human Garrison"],"크래드의집":["Rumah Crad","Crad’s House"],"선주주둔지":["Pos Militer Penduduk Asli","Native Garrison"],"선주마을":["Desa Penduduk Asli","Native Village"],"인간점령도시":["Kota yang Diduduki Manusia","Human-occupied City"],"선주도시":["Kota Penduduk Asli","Native City"],"주둔지":["Pos Militer","Garrison"],"도시":["Kota","City"],"던전1":["Dungeon 1","Dungeon 1"],"던전2":["Dungeon 2","Dungeon 2"],"던전3":["Dungeon 3","Dungeon 3"],"던전4_A,B":["Dungeon 4 A, B","Dungeon 4 A, B"],"던전5_C":["Dungeon 5 C","Dungeon 5 C"],"던전1-1":["Dungeon 1-1","Dungeon 1-1"],"던전1-2":["Dungeon 1-2","Dungeon 1-2"],"던전1-3":["Dungeon 1-3","Dungeon 1-3"],"던전2-1":["Dungeon 2-1","Dungeon 2-1"],"던전2-2":["Dungeon 2-2","Dungeon 2-2"],"던전2-3":["Dungeon 2-3","Dungeon 2-3"],"던전1층":["Dungeon Lantai 1","Dungeon Floor 1"],"던전2층":["Dungeon Lantai 2","Dungeon Floor 2"],"던전3층":["Dungeon Lantai 3","Dungeon Floor 3"],"포로수용소_1층_a":["Kamp Tawanan Lantai 1A","Prisoner Camp Floor 1A"],"포로수용소_1층_b":["Kamp Tawanan Lantai 1B","Prisoner Camp Floor 1B"],"포로수용소_2층":["Kamp Tawanan Lantai 2","Prisoner Camp Floor 2"],"포로수용소_지하1층":["Kamp Tawanan Bawah Tanah 1","Prisoner Camp Basement 1"],"포로수용소_지하2층":["Kamp Tawanan Bawah Tanah 2","Prisoner Camp Basement 2"],"지하1층":["Bawah Tanah 1","Basement 1"],"지하2층":["Bawah Tanah 2","Basement 2"],"지하3층":["Bawah Tanah 3","Basement 3"],"던전_지하1층":["Dungeon Bawah Tanah 1","Dungeon Basement 1"],"던전_지하2층":["Dungeon Bawah Tanah 2","Dungeon Basement 2"],"비밀통로1":["Lorong Rahasia 1","Secret Passage 1"],"비밀통로2":["Lorong Rahasia 2","Secret Passage 2"],"1_크래드의집":["1 · Rumah Crad","1 · Crad’s House"],"인간":["Manusia","Humans"],"선주":["Penduduk Asli","Natives"]}};
  Object.assign(tables.messages, {
    "Tandai final": ["Mark final", "최종본으로 표시"],
    "Pulihkan ZIP cadangan": ["Restore backup ZIP", "백업 ZIP 복원"],
    "Membaca cadangan ZIP…": ["Reading backup ZIP…", "백업 ZIP을 읽는 중…"],
    "{restored} rancangan dipulihkan. {existing} simpanan yang sudah ada dipertahankan.": ["Restored {restored} drafts. Kept {existing} existing drafts.", "초안 {restored}개를 복원했습니다. 기존 저장본 {existing}개는 유지했습니다."],
    "Pemulihan gagal. Periksa ZIP Blueprint dan penyimpanan browser.": ["Restore failed. Check the Blueprint ZIP and browser storage.", "복원에 실패했습니다. Blueprint ZIP과 브라우저 저장소를 확인하세요."],
    "Aset editor gagal dimuat.": ["The editor assets could not be loaded.", "편집기 리소스를 불러오지 못했습니다."],
    "Aset editor gagal dimuat. Peta referensi tersedia.": ["The editor assets could not be loaded. The reference map is available.", "편집기 리소스를 불러오지 못했습니다. 참고 지도를 볼 수 있습니다."],
    "Final": ["Final", "최종본"],
    "Versi tersimpan sudah berubah. Buka kembali area sebelum menandai final.": ["The saved draft changed. Reopen this area before marking it final.", "저장된 초안이 변경되었습니다. 구역을 다시 연 후 최종본으로 표시하세요."],
    "Status final gagal disimpan.": ["Could not save the final status.", "최종 상태를 저장하지 못했습니다."],
    "Area {source} disalin · {width} × {height} tile · {count} objek": ["Copied from Area {source} · {width} × {height} tiles · {count} objects", "{source} 구역에서 복사 · {width} × {height} 타일 · 오브젝트 {count}개"],
    "Unduh PNG polos": ["Download plain PNG", "지도만 PNG로 다운로드"],
    "Unduh PNG berarsir + penggaris": ["Download shaded PNG with rulers", "음영 및 눈금자 PNG 다운로드"],
    "Gagal mengunduh PNG.": ["Could not download the PNG.", "PNG를 다운로드하지 못했습니다."],
    "Arsir / penghalang asli": ["Hatching / original obstacles", "빗금 / 원본 장애물"],
    "Unduh massal area rekomendasi": ["Bulk downloads for recommended areas", "권장 구역 일괄 다운로드"],
    "Rekomendasi Final": ["Final recommendation", "최종 권장 확장안"],
    "Lihat rekomendasi Final": ["View final recommendation", "최종 권장 확장안 보기"],
    "Lihat rekomendasi Final Area {area}": ["View final recommendation for Area {area}", "{area} 구역 최종 권장 확장안 보기"],
    "Pratinjau rekomendasi Final": ["Preview final recommendation", "최종 권장 확장안 미리 보기"],
    "Unduh JSON rekomendasi Final": ["Download final recommendation JSON", "최종 권장 확장안 JSON 다운로드"],
    "Unduh semua JSON rekomendasi Final": ["Download all final recommendation JSON files", "최종 권장 확장안 JSON 전체 다운로드"],
    "Ukuran asli {original} → rekomendasi Final {target}": ["Original size {original} → final recommendation {target}", "원본 크기 {original} → 최종 권장 크기 {target}"],
    "{count} rekomendasi Final siap diunduh. ZIP menyertakan JSON.": ["{count} final recommendations ready to download. The ZIP includes JSON.", "최종 권장 확장안 {count}개를 다운로드할 수 있습니다. ZIP에 JSON이 포함됩니다."],
    "Isi paket": ["Package contents", "패키지 구성"],
    "Peta asli dan hasil rekomendasi": ["Original maps and recommended expansions", "원본 지도 및 권장 확장안"],
    "Hasil rekomendasi": ["Recommended expansions", "권장 확장안"],
    "Format gambar": ["Image format", "이미지 형식"],
    "PNG polos": ["Plain PNG", "지도만 PNG"],
    "PNG berarsir + penggaris": ["Shaded PNG with rulers", "음영 및 눈금자 PNG"],
    "Kedua jenis PNG": ["Both PNG versions", "두 종류의 PNG"],
    "JSON saja": ["JSON only", "JSON만"],
    "Unduh ZIP": ["Download ZIP", "ZIP 다운로드"],
    "{count} area sesuai perangkat terpilih. ZIP menyertakan JSON.": ["{count} areas for the selected device. The ZIP includes JSON files.", "선택한 기기에 해당하는 구역은 {count}개입니다. ZIP에 JSON 파일이 포함됩니다."],
    "Menyiapkan area {index} dari {total}…": ["Preparing area {index} of {total}…", "{total}개 중 {index}번째 구역 준비 중…"],
    "Menyusun arsip ZIP…": ["Packaging the ZIP…", "ZIP 패키지 생성 중…"],
    "ZIP untuk {count} area siap diunduh.": ["The ZIP for {count} areas is ready.", "{count}개 구역의 ZIP이 준비되었습니다."],
    "Gagal membuat ZIP. Coba lagi.": ["Could not create the ZIP. Try again.", "ZIP을 만들지 못했습니다. 다시 시도하세요."],
    "Penggunaan Area {area}": ["Uses of Area {area}", "{area} 구역의 용도"],
    "Masuk dari": ["Enter from", "진입 가능 구역"],
    "Keluar menuju": ["Exit to", "이동 가능 구역"],
    "Penanda transisi belum ada pada gambar atlas.": ["The atlas image has no transition markers.", "지도 도감 이미지에는 아직 이동 지점 표시가 없습니다."],
    "Skrip 469 yang memakai peta ini": ["469 scripts that use this map", "이 지도를 사용하는 469 스크립트"],
    "Tangkapan adegan": ["Scene screenshots", "장면 스크린샷"],
    "Tangkapan adegan belum tersedia.": ["Scene screenshots are unavailable.", "아직 장면 스크린샷이 없습니다."],
    "Tangkapan emulator {build} · skrip {scene}": ["Emulator capture {build} · script {scene}", "에뮬레이터 캡처 {build} · 스크립트 {scene}"],
    "Tangkapan pengguna · skrip {scene}": ["Player capture · script {scene}", "플레이어 캡처 · 스크립트 {scene}"],
    "Rekaman {video} · {time}": ["Recording {video} · {time}", "녹화 {video} · {time}"],
    "{count} titik NPC": ["{count} NPC positions", "NPC 위치 {count}곳"],
    "{count} titik spawn musuh": ["{count} enemy spawn points", "적 출현 지점 {count}곳"],
    "Peta ada di arsip 469. Penggunaan saat bermain belum teridentifikasi dari skrip yang tersedia.": ["The map is present in the 469 archive. Available scripts have yet to establish its role in gameplay.", "469 파일에는 지도가 있으나 확인한 스크립트로는 실제 사용 용도를 아직 알 수 없습니다."],
    "Dermaga untuk tiba di pulau, berangkat, atau naik kapal sesuai fase cerita.": ["A dock for arrivals, departures or boarding, depending on the story phase.", "스토리 진행에 따라 도착, 출항 또는 승선에 쓰이는 선착장입니다."],
    "Jalur eksplorasi di luar ruangan.": ["An outdoor exploration route.", "야외 탐험 경로입니다."],
    "Pos militer yang dipakai untuk interaksi atau kejadian cerita.": ["A military post used for interactions or story events.", "상호작용이나 스토리 이벤트에 쓰이는 주둔지입니다."],
    "Area sekitar rumah Crad, tempat dialog dan perjalanan antarpeta.": ["The grounds around Crad's house, used for conversations and travel between maps.", "크래드의 집 주변으로, 대화와 지도 사이 이동에 쓰입니다."],
    "Permukiman dengan dialog dan akses ke lokasi lain.": ["A settlement with conversations and access to other locations.", "대화가 이루어지고 다른 장소로 이동할 수 있는 정착지입니다."],
    "Kota yang diduduki manusia. Skripnya memakai peta ini untuk cerita dan kunjungan kota.": ["A human-occupied city used for story scenes and visits.", "인간이 점령한 도시로, 스토리 장면과 방문에 쓰입니다."],
    "Bagian dari rangkaian dungeon untuk eksplorasi dan pertarungan.": ["A section of a dungeon chain used for exploration and combat.", "탐험과 전투가 이루어지는 던전 구간입니다."],
    "Bagian kompleks penjara yang dipakai dalam rangkaian misi Murias.": ["Part of the prison complex used in the Murias quest line.", "뮤리아스 퀘스트에 쓰이는 포로수용소 구간입니다."],
    "Jalur rahasia yang menghubungkan area cerita atau dungeon.": ["A secret passage connecting story locations or dungeons.", "스토리 구역이나 던전을 잇는 비밀통로입니다."],
    "Arena bos yang dapat dipakai pada beberapa tahap cerita atau tantangan.": ["A boss arena that can be used in multiple story phases or challenges.", "여러 스토리 단계나 도전에 쓰일 수 있는 보스 전투 공간입니다."],
    "Interior yang dipakai untuk percakapan dan interaksi berdasarkan lokasi atau fase cerita.": ["An interior used for conversations and interactions that depend on location or story phase.", "장소나 스토리 진행에 따라 대화와 상호작용에 쓰이는 실내입니다."],
    "Interior kapal untuk perjalanan dan peristiwa di atas kapal.": ["A ship interior used for travel and events on board.", "이동과 선상 이벤트에 쓰이는 선박 내부입니다."],
    "Ruang peristiwa bos. Aksesnya mengikuti skrip dan fase cerita.": ["A boss event room accessed through scripts and story progression.", "스크립트와 스토리 진행에 따라 들어가는 보스 이벤트룸입니다."],
    "Arena akhir yang juga dipakai dalam varian Forgotten Ruins.": ["The final arena, also used in a Forgotten Ruins variant.", "최종 전투 공간이며 잊혀진 유적의 변형에도 쓰입니다."],
    "Dermaga Pulau Roda. Salah satu skenario menyediakan pilihan untuk menyusup ke kapal manusia.": ["Wagon Wheel Island Dock. One scenario offers the option to infiltrate a human ship.", "수레바퀴섬 선착장입니다. 한 시나리오에서 인간의 배에 침입할 수 있습니다."],
    "Dipakai untuk pembuka Tyr, pencarian Kefness, dan Scout Patrol. Peta garnisun ini juga dipakai dalam kilas balik Neved.": ["Used in Tyr's opening, Find Kefness, and Scout Patrol. The Neved flashback also uses this garrison map.", "티르의 도입부와 케프네스 찾기, 정찰 임무에 쓰입니다. 네베드 회상에서도 이 주둔지가 등장합니다."],
    "Dermaga Pulau Tanpa Nama dipakai di beberapa bagian cerita, termasuk kedatangan, dialog, dan fase ketika jumlah musuh berubah.": ["Nameless Island Dock is used in several story phases, including arrivals, conversations, and a change in enemy presence.", "이름없는섬 선착장은 도착과 대화 등 여러 스토리 구간에 등장하며, 진행에 따라 적 배치가 달라집니다."],
    "Crad memberi informasi dan menawarkan barang. Skrip juga memakai area ini untuk peristiwa saat jalur di pulau terblokir.": ["Crad shares information and offers goods. The script also uses this area when the route across the island is blocked.", "크래드가 정보를 주고 물건을 판매합니다. 섬의 길이 막히는 이벤트에도 쓰입니다."],
    "Ada adegan setelah serangan monster dan peristiwa yang melibatkan liontin bulan.": ["Features the aftermath of a monster attack and an event involving a moon pendant.", "괴물의 습격 이후 장면과 달 펜던트 관련 이벤트가 있습니다."],
    "Desa Falias menghubungkan dermaga, jalur luar, penginapan, dan pintu masuk dungeon.": ["The Falias village links its dock, outdoor paths, inn, and dungeon entrance.", "팔리아스 마을에서 선착장, 야외 통로, 여관과 던전 입구로 이어집니다."],
    "Besmura dipakai dalam kilas balik Lurain dan Nuada serta sebagai kota yang dikunjungi pada fase lain.": ["Besmura is the setting for the Lurain and Nuada flashback and can be visited in other phases.", "베스무라는 루레인과 누아다의 회상에 등장하며 다른 스토리 구간에서도 방문할 수 있습니다."],
    "Kota Rion dipakai untuk pencarian Ellen, kunjungan penginapan, dan akses ke gedung pusat.": ["Rion is used in the search for Ellen and gives access to the inn and central building.", "리온은 엘렌을 찾는 이야기의 배경이며 여관과 중앙 건물로 이어집니다."],
    "Dermaga Tanah Suci dipakai untuk adegan serangan dan evakuasi, serta untuk masuk dan keluar melalui Area 031.": ["The Holy Land dock is used in attack and evacuation scenes and connects to Area 031.", "성지 선착장은 습격과 철수 장면에 쓰이며 031 구역과 연결됩니다."],
    "Jalur antara dermaga dan Area 032. Skrip memuat pengejaran atau pertarungan dan pilihan untuk kembali ke kapal, tergantung fase.": ["The route between the dock and Area 032. Scripts include pursuit or combat and the option to return to the ship, depending on the phase.", "선착장과 032 구역 사이 경로입니다. 진행에 따라 추격이나 전투가 벌어지며 배로 돌아가는 선택지가 있습니다."],
    "Permukiman dan jalur kristal Tanah Suci dipakai untuk dialog, pertarungan, dan perjalanan menuju dungeon.": ["The Holy Land settlement and crystal paths are used for conversations, combat, and travel toward the dungeon.", "성지 정착지와 수정길은 대화, 전투, 던전 이동에 쓰입니다."],
    "Pos di Sarang Bajak Laut menghubungkan lapangan dengan jalur rahasia Area 078.": ["The Pirate Den outpost links the field with the secret passage in Area 078.", "해적소굴 주둔지는 필드와 078번 비밀통로를 잇습니다."],
    "Dipakai untuk cutscene pembuka Tyr dan Brian serta gameplay. Ada jalur dua arah ke Area 037, titik NPC, dan spawn musuh di fase cerita lain.": ["Used for Tyr and Brian's opening cutscene and for gameplay. It has a two-way route to Area 037, NPC positions, and enemy spawns in other story phases.", "티르와 브리안의 도입 컷신과 일반 플레이에 모두 쓰입니다. 037번 구역과 왕복할 수 있으며 다른 스토리 구간에는 NPC와 적 출현 지점이 있습니다."],
    "Kota Providence dipakai dalam narasi pembuka Neved dan adegan pelarian. Pada fase lain kota bisa dikunjungi dan menghubungkan beberapa interior.": ["Providence appears in the Neved opening narration and an escape scene. Other phases allow city visits and access to several interiors.", "프로비던스는 네베드 도입 내레이션과 탈출 장면에 등장합니다. 다른 구간에서는 도시를 방문하고 여러 건물에 들어갈 수 있습니다."],
    "Garnisun Meadow Hill menjadi penghubung ke lapangan dan lantai bawah tanah Area 067.": ["The Meadow Hill garrison links the fields and the basement in Area 067.", "매도우힐 주둔지는 필드와 067번 지하층을 연결합니다."],
    "Lantai pertama dungeon Tanah Suci. Jalurnya kembali ke Area 032 dan bercabang menuju ruang dungeon lain.": ["The first level of the Holy Land dungeon. It leads back to Area 032 and branches toward other dungeon rooms.", "성지 던전 첫 구간입니다. 032번 구역으로 돌아가거나 다른 던전 방으로 이동할 수 있습니다."],
    "Pintu masuk rangkaian dungeon pertama Falias dari desa. Peta ini juga dipakai oleh beberapa varian Forgotten Ruins.": ["The village entrance to the first Falias dungeon chain. Several Forgotten Ruins variants also use this map.", "마을에서 팔리아스 첫 던전으로 들어가는 길입니다. 잊혀진 유적의 여러 변형에도 같은 지도가 쓰입니다."],
    "Lantai pertama dungeon Findias yang terhubung ke beberapa jalur luar, lantai bawah, dan ruang terkait cerita.": ["The first level of the Findias dungeon, connected to outdoor routes, lower levels, and story rooms.", "핀디아스 던전 1층으로, 야외 통로와 아래층 및 스토리 방으로 이어집니다."],
    "Bagian A lantai satu penjara Murias. Jalur dari lapangan Area 021 masuk ke bagian ini.": ["Section A of the Murias prison's first floor. The field in Area 021 leads into this section.", "뮤리아스 포로수용소 1층 A구역입니다. 021번 필드에서 들어올 수 있습니다."],
    "Basement kedua penjara Murias dipakai untuk dialog dan kejadian terkait tahanan.": ["The second basement of the Murias prison is used for conversations and events involving prisoners.", "뮤리아스 포로수용소 지하 2층은 포로와 관련된 대화와 이벤트에 쓰입니다."],
    "Lantai bawah tanah pertama Pulau Roda. Jalur menghubungkan Area 002 dengan Area 076 dan peta ini punya varian Forgotten Ruins.": ["The first basement of Wagon Wheel Island links Areas 002 and 076 and has Forgotten Ruins variants.", "수레바퀴섬 지하 1층으로, 002번과 076번을 잇고 잊혀진 유적 변형에도 쓰입니다."],
    "Jalur rahasia yang dipakai dari beberapa lokasi, termasuk Pulau Tanpa Nama dan pos bajak laut.": ["A secret passage accessed from several locations, including Nameless Island and the pirate outpost.", "이름없는섬과 해적 주둔지 등 여러 장소에서 진입하는 비밀통로입니다."],
    "Peta arena yang digunakan ulang untuk beberapa konfrontasi, termasuk adegan dengan Nuada.": ["An arena reused for several confrontations, including scenes involving Nuada.", "누아다 관련 장면을 비롯해 여러 대치 상황에 쓰이는 전투 공간입니다."],
    "Arena ini dipakai untuk rangkaian Gua Goblin dan juga varian Forgotten Ruins.": ["This arena appears in the Goblin Cave sequence and in a Forgotten Ruins variant.", "고블린 동굴 이야기와 잊혀진 유적 변형에 등장하는 전투 공간입니다."],
    "Salah satu konfrontasi Tyr dan Brian berlangsung di ruang bos ini.": ["One of Tyr and Brian's confrontations takes place in this boss room.", "티르와 브리안의 대치 장면 중 하나가 이 보스룸에서 벌어집니다."],
    "Interior digunakan ulang untuk rumah Crad, tempat persembunyian, dan rumah warga dalam skrip berbeda.": ["Different scripts reuse this interior for Crad's house, a hideout, and a residence.", "스크립트에 따라 크래드의 집, 은신처, 민가로 재사용되는 실내입니다."],
    "Interior digunakan untuk penginapan Rion, rumah warga Besmura, dan percakapan lain.": ["This interior is used for the Rion inn, a Besmura residence, and other conversations.", "리온 여관, 베스무라 민가와 그 밖의 대화에 쓰이는 실내입니다."],
    "Interior digunakan untuk penginapan Falias dan Providence, dengan dialog NPC yang bergantung fase.": ["This interior is used for the Falias and Providence inns, with NPC dialogue depending on the story phase.", "팔리아스와 프로비던스의 여관에 쓰이는 실내이며 진행에 따라 NPC 대사가 달라집니다."],
    "Peta interior dipakai sebagai bengkel perlengkapan dan interior Rion pada fase lain.": ["The same map represents an equipment workshop and a Rion interior in different phases.", "진행에 따라 장비 공방이나 리온의 실내로 쓰이는 지도입니다."],
    "Interior dipakai sebagai gedung pusat Rion, rumah warga, dan ruang rahasia.": ["The interior represents the Rion central building, a residence, and a secret room.", "리온 중앙 건물, 민가, 비밀방에 쓰이는 실내입니다."],
    "Interior digunakan ulang untuk kapal House Weiss, kapal perang Republik, dan kapal pemberontak. Beberapa adegan melibatkan naik kapal atau pertarungan.": ["Reused for the House Weiss ship, a Republic warship, and a rebel ship. Some scenes involve boarding or combat.", "웨이즈가의 배, 공화국 군함, 반란군의 함에 쓰인 내부입니다. 일부 장면에는 승선이나 전투가 포함됩니다."],
    "Interior kapal Neved menyediakan pilihan untuk kembali atau melanjutkan.": ["The Neved ship interior offers the choice to return or continue.", "네베드 선박 내부에서는 돌아갈지 계속 진행할지 선택할 수 있습니다."],
    "Ruang peristiwa ini dipakai untuk adegan segel di kedalaman reruntuhan dan dialog Tyr dengan Brian.": ["This event room is used for seal scenes deep in the ruins and dialogue between Tyr and Brian.", "유적 깊은 곳의 봉인 장면과 티르·브리안의 대화에 쓰이는 이벤트룸입니다."],
    "Beberapa adegan di ruang ini berhubungan dengan Kefness dan kristal.": ["Several scenes in this room involve Kefness and the crystal.", "이 방에는 케프네스와 크리스탈에 관련된 장면이 여러 개 있습니다."],
    "Skrip Pencarian Guardian memakai peta gua ini dan memuat titik spawn musuh.": ["The Guardian search script uses this cave map and includes enemy spawn points.", "가디언 탐색 스크립트가 이 동굴 지도를 사용하며 적 출현 지점이 있습니다."],
    "Ruang peristiwa menjelang akhir cerita dengan adegan Kefness dan pertemuan lain.": ["A late-story event room used for a Kefness scene and other encounters.", "케프네스의 장면과 다른 만남에 쓰이는 후반 이벤트룸입니다."],
    "Pembuka Tyr · misi mencari Kefness": ["Tyr's opening · Find Kefness quest", "티르 도입부 · 케프네스 찾기 임무"],
    "Kilas balik Neved · Kefness di garnisun": ["Neved flashback · Kefness at the garrison", "네베드 회상 · 주둔지의 케프네스"],
    "Kilas balik Besmura · Lurain dan Nuada": ["Besmura flashback · Lurain and Nuada", "베스무라 회상 · 루레인과 누아다"],
    "Serangan di dermaga Tanah Suci": ["Attack at the Holy Land dock", "성지 선착장 습격"],
    "Kilas balik Providence · narasi pembuka Neved": ["Providence flashback · Neved opening narration", "프로비던스 회상 · 네베드 도입 내레이션"],
    "X {width} × Y {height} tile · {px} × {py} px": ["X {width} × Y {height} tiles · {px} × {py} px", "X {width} × Y {height} 타일 · {px} × {py} px"],
    "Garis putus-putus: batas peta asli · X0 Y0 di sudut kiri atas peta asli": ["Dashed line: original map boundary · X0 Y0 at its upper-left corner", "점선: 원본 지도 경계 · X0 Y0은 원본 지도 왼쪽 위"],
    "Arsir / penghalang asli · \\ perluasan dekoratif": ["Hatching / original obstacles · \\ decorative extension", "빗금 / 원본 장애물 · \\ 장식용 확장"],
    "Tidak ada bagian objek yang berada di perluasan.": ["No part of this object intersects the extension.", "확장 영역에 걸치는 오브젝트 부분이 없습니다."],
    "Cutscene pelabuhan": ["Harbor cutscene", "항구 컷신"],
    "Dermaga Pulau Roda": ["Wagon Wheel Island Dock", "수레바퀴섬 선착장"],
    "Memenuhi target dimensi": ["Meets the size target", "목표 크기 충족"],
    "Ukuran asli {original} · memenuhi target dimensi": ["Original {original} · meets the size target", "원본 {original} · 목표 크기 충족"],
    "Kamera {camera} × 240 px · target dasar {width} × {height} tile. Area pembuka tertentu punya margin tambahan.": ["Camera {camera} × 240 px · baseline target {width} × {height} tiles. Some opening areas have extra margins.", "카메라 {camera} × 240 px · 기본 목표 {width} × {height} 타일. 일부 도입부 구역에는 여유 공간을 더합니다."],
    "Periksa titik masuk, pintu keluar, dan jalur kamera cutscene untuk menemukan ruang kosong pada tepi atau di dalam peta.": ["Check entrances, exits, and cutscene camera paths for gaps along the edges or inside the map.", "입구와 출구, 컷신 카메라 경로를 확인하여 지도 가장자리와 내부의 빈 공간을 찾으세요."],
    "{count} dari {total} area mendapat rekomendasi perluasan. Area pembuka dan pelabuhan muncul lebih dulu.": ["Expansion is recommended for {count} of {total} areas. Opening and harbor areas are listed first.", "{total}개 구역 중 {count}개에 확장을 권장합니다. 도입부와 항구 구역이 먼저 표시됩니다."],
    "Lihat alternatif": ["View alternative", "대안 보기"],
    "Lihat alternatif Area {area}": ["View alternative for Area {area}", "{area}번 구역 대안 보기"],
    "Pilih rancangan": ["Choose a design", "디자인 선택"],
    "Rancangan saya": ["My draft", "내 초안"],
    "Alternatif perluasan": ["Expansion alternative", "확장 대안"],
    "Edit alternatif": ["Edit alternative", "대안 편집"],
    "Rancangan yang diedit": ["Design to edit", "편집할 디자인"],
    "Alternatif editan": ["Edited alternative", "편집한 대안"],
    "Alternatif Area {area} siap diedit.": ["The Area {area} alternative is ready to edit.", "{area}번 구역의 대안을 편집할 수 있습니다."],
    "Alternatif editan Area {area} dibuka kembali.": ["Reopened the edited alternative for Area {area}.", "{area}번 구역의 편집한 대안을 다시 열었습니다."],
    "Alternatif editan Area {area} tersimpan di browser.": ["The edited alternative for Area {area} is saved in this browser.", "{area}번 구역의 편집한 대안을 브라우저에 저장했습니다."],
    "Unduh semua rancangan saya": ["Download all my drafts", "내 초안 모두 다운로드"],
    "Diedit": ["Edited", "편집됨"],
    "Area saya": ["My areas", "내 구역"],
    "Cari area": ["Find an area", "구역 찾기"],
    "Nomor atau nama area": ["Area number or name", "구역 번호 또는 이름"],
    "Status area": ["Area status", "구역 상태"],
    "Sudah diedit": ["Edited", "편집됨"],
    "Belum diedit": ["Unedited", "미편집"],
    "Semua area": ["All areas", "모든 구역"],
    "Buka rancangan": ["Open draft", "초안 열기"],
    "Tidak ada area yang cocok.": ["No matching areas.", "일치하는 구역이 없습니다."],
    "Berkas": ["Files", "파일"],
    "Unduh semua JSON yang diedit": ["Download all edited JSON files", "편집한 JSON 모두 다운로드"],
    "Opsi unduhan rancangan": ["Draft download options", "초안 다운로드 옵션"],
    "{count} area diedit": ["{count} edited areas", "편집한 구역 {count}개"],
    "{count} area Final": ["{count} finalized areas", "완료한 구역 {count}개"],
    "Unduh semua JSON Final": ["Download all final JSON files", "완료한 JSON 모두 다운로드"],
    "Belum ada rancangan yang ditandai Final.": ["No drafts have been marked final.", "완료로 표시한 초안이 없습니다."],
    "{count} area belum diedit": ["{count} unedited areas", "편집하지 않은 구역 {count}개"],
    "Editor menyimpan perubahan otomatis per area di browser ini.": ["The editor automatically saves your changes for each area in this browser.", "편집기는 구역별 변경 사항을 이 브라우저에 자동으로 저장합니다."],
    "Isi ZIP": ["ZIP contents", "ZIP 구성"],
    "Tutup": ["Close", "닫기"],
    "JSON + PNG polos": ["JSON + plain PNG", "JSON + 일반 PNG"],
    "JSON + PNG berarsir dan penggaris": ["JSON + shaded PNG with rulers", "JSON + 빗금 및 눈금자가 있는 PNG"],
    "JSON + kedua jenis PNG": ["JSON + both PNG formats", "JSON + 두 종류의 PNG"],
    "Menyimpan perubahan…": ["Saving changes…", "변경 사항 저장 중…"],
    "Belum tersimpan. Simpan lagi atau unduh JSON.": ["Changes are unsaved. Try saving again or download the JSON.", "변경 사항이 저장되지 않았습니다. 다시 저장하거나 JSON을 다운로드하세요."],
    "Membaca rancangan yang tersimpan…": ["Reading saved drafts…", "저장된 초안을 읽는 중…"],
    "{count} rancangan dari {areas} area siap diunduh.": ["{count} drafts across {areas} areas are ready to download.", "{areas}개 구역의 초안 {count}개를 다운로드할 수 있습니다."],
    "Belum ada rancangan yang dikerjakan.": ["You haven’t edited any drafts yet.", "아직 편집한 초안이 없습니다."],
    "Rancangan di browser gagal dibaca.": ["Could not read the drafts in this browser.", "이 브라우저의 초안을 읽을 수 없습니다."],
    "Menyiapkan rancangan {index} dari {total}…": ["Preparing draft {index} of {total}…", "초안 {total}개 중 {index}번째 준비 중…"],
    "ZIP untuk {count} rancangan siap diunduh.": ["ZIP with {count} drafts ready to download.", "초안 {count}개가 담긴 ZIP을 다운로드할 수 있습니다."],
    "ZIP siap. {count} rancangan disertakan tanpa PNG.": ["ZIP ready. {count} drafts are included without PNGs.", "ZIP이 준비되었습니다. 초안 {count}개는 PNG 없이 포함되었습니다."],
    "alternatif-editan": ["edited-alternative", "edited-alternative"],
    "Unduh alternatif JSON": ["Download alternative JSON", "대안 JSON 다운로드"],
    "Pratinjau alternatif": ["Alternative preview", "대안 미리보기"],
    "Sisa pada alternatif · {recommendation}": ["Still needed in the alternative · {recommendation}", "대안에 더 필요한 타일 · {recommendation}"],
    "Area 096 hanya memiliki tile hitam pada data aslinya. Alternatif meneruskan latar itu.": ["Area 096 has only black tiles in its original data. The alternative continues that background.", "096번 구역의 원본 데이터에는 검은 타일만 있습니다. 대안은 그 배경을 이어 붙입니다."],
    "Prioritas peta pembuka": ["Opening map priorities", "도입부 우선 구역"],
    "Intro Tyr dan Brian": ["Tyr and Brian intro", "티르와 브리안 도입부"],
    "Pembuka di pos militer": ["Garrison opening", "주둔지 도입부"],
    "Intro Neved": ["Neved intro", "네베드 도입부"],
    "{count} dari {total} area perlu tambahan untuk kamera {width} × 240 px. Peta pembuka didahulukan, lalu daftar diurutkan dari kebutuhan paling besar.": ["{count} of {total} areas need expansion for a {width} × 240 px camera. Opening maps come first, followed by the largest expansions.", "{total}개 구역 중 {count}개에 {width} × 240 px 카메라 기준 확장이 필요합니다. 도입부 구역을 먼저 표시한 뒤 확장 규모가 큰 순서로 표시합니다."],
    "{count} dari {total} area perlu tambahan untuk kamera {width} × 240 px. Peta pembuka didahulukan. Geser kamera untuk memeriksa tepi dan cutscene.": ["{count} of {total} areas need expansion for a {width} × 240 px camera. Opening maps come first. Pan to check edges and cutscenes.", "{total}개 구역 중 {count}개에 {width} × 240 px 카메라 기준 확장이 필요합니다. 도입부 구역을 먼저 표시합니다. 카메라를 이동해 가장자리와 컷신을 확인하세요."],
    "Rekomendasi perluasan": ["Expansion recommendations", "확장 권장 사항"],
    "Tambahan tile per sisi": ["Extra tiles per side", "방향별 추가 타일"],
    "Ukuran asli": ["Original size", "원본 크기"],
    "Ukuran target": ["Target size", "목표 크기"],
    "Ukuran asli {original} → target {target}": ["Original {original} → target {target}", "원본 {original} → 목표 {target}"],
    "Ukuran asli {original} · cukup saat kamera di tengah": ["Original {original} · fits with the camera centered", "원본 {original} · 카메라 중앙에서 충분함"],
    "Cukup saat kamera di tengah": ["Fits with the camera centered", "카메라 중앙에서 충분함"],
    "Dihitung saat kamera multiscreen berada di tengah peta asli.": ["Measured with the multiscreen camera centered on the original map.", "멀티스크린 카메라를 원본 지도 중앙에 둔 기준입니다."],
    "Dihitung saat kamera multiscreen berada di tengah peta asli. Geser kamera ke titik masuk, pintu keluar, dan tepi untuk memeriksa ruang abu-abu.": ["Measured with the multiscreen camera centered on the original map. Pan to entrances, exits, and edges to check for gray gaps.", "멀티스크린 카메라를 원본 지도 중앙에 둔 기준입니다. 입구, 출구, 가장자리로 카메라를 이동해 회색 빈 공간을 확인하세요."],
    "Cek di kamera perangkat": ["Check in device preview", "기기 화면에서 확인"],
    "Hanya area yang perlu tambahan": ["Only areas that need expansion", "확장이 필요한 구역만"],
    "Rekomendasi semua area": ["Recommendations for all areas", "전체 구역 확장 권장 사항"],
    "{count} dari {total} area perlu tambahan untuk kamera {width} × 240 px. Daftar diurutkan dari kebutuhan paling besar.": ["{count} of {total} areas need expansion for a {width} × 240 px camera. Areas with the largest tile additions are listed first.", "{total}개 구역 중 {count}개가 {width} × 240 px 카메라에 맞춘 확장이 필요합니다. 추가할 타일이 가장 많은 구역부터 표시합니다."],
    "Ukuran dalam tile": ["Sizes in tiles", "타일 단위 크기"],
    "Peta asli · {recommendation}": ["Original map · {recommendation}", "원본 지도 · {recommendation}"],
    "Sisa pada rancangan · {recommendation}": ["Still needed in the draft · {recommendation}", "초안에 더 필요한 타일 · {recommendation}"],
  });
  const storageKey = "hl4-blueprint-language";
  const supported = ["id", "en", "ko"];
  const params = new URLSearchParams(location.search);
  let explicit = supported.includes(params.get("lang"));
  let current = explicit ? params.get("lang") : storedLanguage();
  const liveMessages = new Map();

  function storedLanguage() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (supported.includes(saved)) return saved;
    } catch { /* Storage may be disabled for local files. */ }
    return "id";
  }

  function t(source, values = {}, language = current) {
    const translated = language === "id" ? source
      : tables.messages[source]?.[language === "en" ? 0 : 1] ?? source;
    return translated.replace(/\{(\w+)\}/g, (match, key) => Object.hasOwn(values, key) ? values[key] : match);
  }

  function names(parts) {
    if (current === "ko") return parts;
    const index = current === "id" ? 0 : 1;
    return parts.map((name) => tables.names[name]?.[index] ?? name);
  }

  function link(path, hash, options = {}) {
    const query = new URLSearchParams(options);
    if (explicit || current !== "id") query.set("lang", current);
    return path + (query.size ? "?" + query : "") + hash;
  }

  function paintMessage(element, [source, values]) {
    element.textContent = t(source, typeof values === "function" ? values() : values);
  }

  function setMessage(element, source, values) {
    const entry = [source, values];
    liveMessages.set(element, entry);
    paintMessage(element, entry);
  }

  function mount(onChange) {
    const pickers = [...document.querySelectorAll("[data-language]")];
    const staticText = [];
    const root = document.documentElement;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (node.parentElement?.closest("script, style")) return NodeFilter.FILTER_REJECT;
        const source = node.data.trim().replace(/\s+/g, " ");
        return Object.hasOwn(tables.messages, source) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const {data} = node;
      staticText.push(() => {
        const translation = t(data.trim().replace(/\s+/g, " "));
        node.data = data.replace(/\S[\s\S]*\S|\S/, () => translation);
      });
    }
    for (const element of document.querySelectorAll("[aria-label], [placeholder], [title]")) {
      for (const attr of ["aria-label", "placeholder", "title"]) {
        const source = element.getAttribute(attr);
        if (source && Object.hasOwn(tables.messages, source)) {
          staticText.push(() => element.setAttribute(attr, t(source)));
        }
      }
    }
    function apply() {
      root.lang = current;
      for (const picker of pickers) picker.value = current;
      for (const translate of staticText) translate();
      for (const [element, entry] of liveMessages) paintMessage(element, entry);
    }
    for (const picker of pickers) picker.addEventListener("change", () => {
      current = picker.value;
      explicit = true;
      try { localStorage.setItem(storageKey, current); } catch { /* Links still carry the language. */ }
      const url = new URL(location.href);
      url.searchParams.set("lang", current);
      history.replaceState(history.state, "", url);
      apply();
      onChange();
    });
    apply();
  }

  return {t, names, link, mount, setMessage, get current() { return current; }};
})();
