# Heroes Lore 4 Blueprint

[Bahasa Indonesia](#bahasa-indonesia) · [English](#english) · [한국어](#한국어)

## Bahasa Indonesia

Atlas dan editor blueprint untuk **97 area** Heroes Lore 4. Gunakan editor untuk merancang perluasan dekoratif di tepi peta dan melihatnya dalam simulasi landscape. Koordinat X/Y mengacu pada peta asli.

### Mulai

1. Di GitHub, pilih **Code → Download ZIP**, lalu ekstrak seluruh folder. Kamu juga bisa mengklon repositori ini.
2. Buka `index.html` di browser untuk memilih area dan melihat koordinat tile. Pilih **Edit perluasan** untuk masuk ke editor, atau buka langsung `editor.html`.
3. Pilih **Bahasa Indonesia**, **English**, atau **한국어** di menu **Bahasa**. Pilihan tersimpan di browser.

### Edit dan pratinjau

- Rancangan baru mulai pada ukuran peta asli dengan **0 tile tambahan di keempat sisi**. Ubah angka pada sisi yang diinginkan, tarik pegangan tepi, atau seret bidang dengan alat **Tambah bidang**.
- Gunakan palet untuk mengecat tile dan menaruh objek. Objek tambahan bisa digeser, dibalik, diatur lapisan dan opasitasnya, atau dihapus. Saat titik acuan objek melewati batas, bagian objek yang masih masuk perluasan tetap terlihat dan bisa dipilih.
- **Unduh PNG polos** menyimpan gambar peta saja, meski arsir dan grid sedang tampil. Pilih **Unduh PNG berarsir + penggaris** untuk menambahkan arsir gelap, grid, ukuran dalam tile dan piksel, serta angka X/Y pada setiap petak. Titik X0 Y0 di sudut kiri atas peta asli. Kedua tombol tersedia di atlas untuk peta asli dan di editor untuk rancangan.
- **Penggunaan Area** di atlas menjelaskan fungsi tiap peta, termasuk catatan cerita yang bisa ditelusuri, NPC atau spawn musuh, dan area yang terhubung melalui skrip. Buka **Skrip 469 yang memakai peta ini** untuk melihat ID adegannya. Tangkapan yang tersedia ditampilkan di panel yang sama dengan sumber rekaman atau build. Area 092 ditandai karena belum ada skrip yang terpetakan.
- Tekan **P** untuk membandingkan peta asli dan rancangan. Pilih **Peta penuh** atau **Kamera + HUD 469**. Kamera bisa digeser dan memakai ukuran perangkat siap pakai atau ukuran sendiri. Ruang abu-abu menunjukkan bagian yang belum tertutup latar peta.
- Aktifkan **Arsir tile**, **Masuk / keluar**, dan **NPC / musuh** sesuai kebutuhan. Klik koordinat penanda untuk memusatkan kamera. Penanda berbasis data 469 tersedia di 96 area dan titik masuk atau keluar ditemukan di 93 area. Area 092 dapat dibuka sebagai peta. Rekaman gameplay tersedia untuk area 001, 003, 031, dan 032. Posisi serta kemunculan karakter bisa berubah sesuai adegan dan quest.
- Aktifkan **Sprite NPC 469** untuk melihat pose NPC dari aset game. Pilih adegan untuk memeriksa komposisi pada bagian cerita tertentu.
- Di halaman blueprint, pilih perangkat di **Rekomendasi perluasan** untuk melihat tambahan tile per sisi dan ukuran target di semua 97 area. Kamera 20:9 berukuran 534 × 240 piksel logis dan membutuhkan sekitar 34 × 15 tile. Pembanding Hero5 memiliki 67 peta, dengan peta terkecil 18 × 16 tile dan median lebar/tinggi 56 × 41 tile. Target kerja 36 × 20 tile memberi ruang dekoratif di sekitar kamera Hero4. Area pembuka tertentu punya margin tambahan. Geser **Kamera + HUD 469** mengikuti pintu dan cutscene untuk memeriksa ruang kosong di posisi lain.
- Di **Unduh massal area rekomendasi**, pilih peta asli, hasil rekomendasi, atau keduanya. ZIP mencakup semua area yang direkomendasikan untuk perangkat terpilih. Pilih PNG polos, PNG berarsir dengan penggaris, kedua jenis PNG, atau JSON saja. `daftar-rekomendasi.json` mencatat ukuran dan tambahan tile per sisi. Folder `asli/json` berisi data peta asli untuk referensi dan `rekomendasi/json` berisi rancangan yang bisa dibuka lewat **Buka JSON** di editor.
- **Lihat alternatif** membandingkan peta asli dengan rancangan dekoratif untuk 61 area pada acuan 20:9. Klik **Edit alternatif** untuk membuka salinan langsung di kanvas. Perubahan tersimpan di browser dalam **Alternatif editan**, dan **Rancangan saya** membuka kembali rancangan yang kamu buat sendiri. Unduh JSON dari kanvas untuk mengekspor hasil edit. Tile luar memakai aset dari area yang sama dan seluruhnya dekoratif.

### Pintasan dan simpan

| Pintasan | Fungsi |
| --- | --- |
| **V**, **H**, **Spasi + seret** | Pilih atau geser objek, pilih alat geser kanvas, atau geser kanvas langsung |
| **B**, **O**, **I**, **G**, **E** | Kuas tile, taruh objek, ambil contoh, tambah bidang, dan hapus |
| **M**, **Ctrl+C**, **Ctrl+V** | Pilih blok tile dan objek, salin, lalu tempel |
| **Ctrl+H**, **R** | Saat blok sudah disalin, cerminkan kiri–kanan, atas–bawah, lalu normal. Gunakan **R** untuk rotasi bebas |
| **P**, **T** | Buka atau tutup pratinjau, serta tampilkan atau sembunyikan penanda masuk dan keluar |
| **Delete**, **Ctrl+Z**, **Ctrl+Shift+Z** | Hapus objek terpilih, urungkan, dan ulangi |

Editor otomatis menyimpan perubahan per area. Buka **Area saya** di atlas atau editor untuk mencari berdasarkan nomor atau nama, menyaring **Sudah diedit** atau **Belum diedit**, dan langsung melanjutkan rancangan sendiri atau alternatif yang diedit. Gunakan alamat dan profil browser yang sama untuk membuka simpanan.

Untuk menyalin antararea, tekan **M**, seret untuk memilih tile dan objek, lalu tekan **Ctrl+C**. Buka area tujuan dan pilih **Tempel blok** atau tekan **Ctrl+V**, lalu klik posisi di sisi perluasan. Editor menampilkan nomor area sumber dan menyimpan blok terakhir di browser. Tekstur, arah, layer, dan opasitas ikut disalin.

Di menu **Berkas**, pilih **Unduh semua JSON yang diedit** untuk mengambil satu ZIP. **Opsi unduhan rancangan** menyertakan pilihan PNG polos atau PNG berarsir dengan penggaris. Untuk memulihkan rancangan, ekstrak ZIP lalu pilih berkas area lewat **Buka JSON**.

Label hijau **Diedit** menandai area yang punya rancangan perluasan tersimpan. Penanda tampil di pilihan area dan tabel rekomendasi. Bagian atas halaman menampilkan jumlah area diedit dan belum diedit.

## English

A map atlas and blueprint editor for **97 areas** in Heroes Lore 4. Use the editor to design decorative extensions along the map edges and inspect them in a simulated landscape view. X/Y coordinates are measured from the original map.

### Getting started

1. On GitHub, select **Code → Download ZIP**, then extract the whole folder. You can also clone this repository.
2. Open `index.html` in a browser to choose an area and inspect tile coordinates. Select **Edit expansion** to open the editor, or open `editor.html` directly.
3. Choose **Bahasa Indonesia**, **English**, or **한국어** from the **Language** menu. The browser remembers your choice.

### Editing and previewing

- New drafts start at the original map size with **0 added tiles on all four sides**. Enter a size for an edge, drag an edge handle, or drag a selection with **Fill region**.
- Use the palette to paint tiles and place objects. You can move and flip added objects, change their layer and opacity, or delete them. If an object's anchor crosses a boundary, the portion inside the extension stays visible and selectable.
- **Download plain PNG** saves the map artwork even when the view shows a grid or tile shading. Choose **Download shaded PNG with rulers** for dark hatching, a grid, tile and pixel dimensions, and per-tile X/Y labels. X0 Y0 marks the upper-left corner of the original map. Both buttons are available in the atlas for original maps and in the editor for drafts.
- **Uses of Area** in the atlas describes each map's role, including traceable story notes, NPC or enemy spawn points, and areas connected by scripts. Expand **469 scripts that use this map** for scene IDs. Available screenshots appear in the same panel with their recording or build source. Area 092 is flagged because no script has been mapped to it.
- Press **P** to compare the original map and your draft. Choose **Full map** or **Camera + 469 HUD**. Pan the camera and use a device preset or a custom screen size. Gray space shows where the map background has yet to be filled.
- Toggle **Tile shading**, **Entrances / exits**, and **NPCs / enemies** as needed. Click a marker's coordinates to center the camera. Markers drawn from 469 data are available in 96 areas. Entrances or exits were identified in 93 areas. Area 092 can be opened as a map. Gameplay recordings are available for areas 001, 003, 031, and 032. Character positions and appearances can vary by scene and quest.
- Enable **469 NPC sprites** to see poses assembled from game assets. Choose a scene to inspect its character placement.
- On the blueprint page, choose a device under **Expansion recommendations** to inspect every side and the target size for all 97 areas. The 20:9 camera is 534 × 240 logical pixels and covers approximately 34 × 15 tiles. The Hero5 reference has 67 maps, with a smallest map of 18 × 16 tiles and median width and height of 56 × 41 tiles. The 36 × 20 design target leaves room for scenery around the Hero4 camera. Some opening scenes use extra margins. Pan **Camera + 469 HUD** along entrances, exits, and cutscene routes to inspect gaps.
- Under **Bulk downloads for recommended areas**, choose the original maps, recommended expansions, or both. The ZIP covers every recommended area for the selected device. Choose plain PNGs, shaded PNGs with rulers, both PNG versions, or JSON only. `daftar-rekomendasi.json` lists map dimensions and added tiles on each side. `asli/json` contains original map data for reference, and `rekomendasi/json` contains drafts that can be imported via **Open JSON** in the editor.
- **View alternative** compares the original map with a decorative design for 61 areas at the 20:9 reference. Click **Edit alternative** to open a copy on the canvas. The browser saves changes under **Edited alternative**, and **My draft** opens your own design again. Download JSON from the canvas to export your edits. Expanded tiles use assets from the same area and are decorative.

### Shortcuts and saving

| Shortcut | Action |
| --- | --- |
| **V**, **H**, **Space + drag** | Select or move objects, choose the pan tool, or pan the canvas directly |
| **B**, **O**, **I**, **G**, **E** | Use the tile brush, place objects, sample, fill a region, and erase |
| **M**, **Ctrl+C**, **Ctrl+V** | Select a tile and object block, copy it, then paste it |
| **Ctrl+H**, **R** | With a copied block, cycle through left–right mirror, top–bottom mirror, and the original orientation. Use **R** to rotate freely |
| **P**, **T** | Open or close the preview, and show or hide entrance and exit markers |
| **Delete**, **Ctrl+Z**, **Ctrl+Shift+Z** | Delete the selected object, undo, and redo |

The editor automatically saves changes for each area. Reopen the same address in the same browser profile to continue. Use **Download all edited JSON files** in the atlas or editor for a single ZIP with every edited draft, including edited alternatives. Use **Draft download options** to include plain PNGs or shaded PNGs with rulers. To restore a draft, extract the ZIP and choose the area file with **Open JSON**.

Use **My areas** in the atlas or editor to search by area number or name, filter by edit status, and reopen a draft or an edited alternative. The **Files** menu contains the bulk JSON download and the export options. Green **Edited** labels and the counters at the top update when a draft is saved in another tab.

To copy between areas, press **M**, drag over the tiles and objects, then press **Ctrl+C**. Open the destination area, choose **Paste block** or press **Ctrl+V**, and click in the extension. The editor displays the source area and keeps the most recently copied block in the browser. Textures, orientation, layers, and opacity are copied with it.

## 한국어

영웅서기 4의 **97개 구역**을 볼 수 있는 지도 도감과 설계도 편집기입니다. 지도 가장자리의 장식용 배경을 확장하고 가로 화면 시뮬레이션에서 확인할 수 있습니다. X/Y 좌표는 원본 지도를 기준으로 합니다.

### 시작하기

1. GitHub에서 **Code → Download ZIP**을 선택한 뒤 전체 폴더의 압축을 풉니다. 저장소를 복제해도 됩니다.
2. 브라우저에서 `index.html`을 열어 구역을 고르고 타일 좌표를 확인합니다. **확장 편집**을 선택하거나 `editor.html`을 직접 열면 편집기를 사용할 수 있습니다.
3. **언어** 메뉴에서 **Bahasa Indonesia**, **English**, **한국어**를 선택할 수 있습니다. 선택한 언어는 브라우저에 저장됩니다.

### 편집 및 미리보기

- 새 초안은 원본 지도 크기로 시작하며 **네 방향 모두 추가 타일이 0개**입니다. 원하는 방향에 값을 입력하거나 경계 손잡이를 끌어 확장할 수 있습니다. **영역 채우기** 도구로 원하는 범위를 끌어 채울 수도 있습니다.
- 팔레트에서 타일을 골라 칠하고 오브젝트를 배치합니다. 추가한 오브젝트를 이동하거나 반전할 수 있으며, 레이어와 불투명도를 조절하거나 삭제할 수도 있습니다. 오브젝트의 기준점이 경계를 넘어가도 확장 영역 안에 걸친 부분은 표시되며 선택할 수 있습니다.
- **지도만 PNG로 다운로드**는 화면에 격자나 타일 음영이 표시된 상태에서도 지도 그림만 저장합니다. **음영 및 눈금자 PNG 다운로드**에는 진한 빗금, 격자, 타일 및 픽셀 크기와 타일별 X/Y 눈금이 포함됩니다. 원본 지도의 왼쪽 위가 X0 Y0입니다. 두 버튼은 지도 도감의 원본 지도와 편집기의 초안에서 사용할 수 있습니다.
- 지도 도감의 **구역의 용도**에서 지도 역할, 확인된 스토리, NPC 및 적 출현 지점과 스크립트로 이어진 구역을 볼 수 있습니다. **이 지도를 사용하는 469 스크립트**를 펼치면 장면 ID가 표시됩니다. 확인된 스크린샷에는 녹화나 빌드 출처가 함께 표시됩니다. 092번은 연결된 스크립트가 확인되지 않은 구역입니다.
- **P**를 눌러 원본 지도와 초안을 비교합니다. **전체 지도** 또는 **카메라 + 469 HUD**를 선택하세요. 카메라를 이동하고 기기별 화면 크기나 사용자 지정 크기를 적용할 수 있습니다. 회색은 지도 배경이 비어 있는 부분입니다.
- 필요한 경우 **타일 음영**, **입구 / 출구**, **NPC / 적**을 켭니다. 표시 지점의 좌표를 클릭하면 카메라가 해당 위치로 이동합니다. 469 데이터에서 가져온 표시 지점은 96개 구역에서 볼 수 있으며, 입구 또는 출구는 93개 구역에서 확인되었습니다. 092번 구역은 지도로 열 수 있습니다. 플레이 녹화는 001, 003, 031, 032번 구역에서 볼 수 있습니다. 캐릭터의 등장 여부와 위치는 장면과 퀘스트에 따라 달라질 수 있습니다.
- **469 NPC 스프라이트**를 켜면 게임 리소스로 구성한 NPC 자세를 볼 수 있습니다. 장면을 선택해 등장인물의 배치를 확인합니다.
- 설계도 페이지의 **확장 권장 사항**에서 기기를 선택하면 97개 구역의 방향별 추가 타일 수와 목표 크기를 확인할 수 있습니다. 20:9 카메라의 논리 크기는 534 × 240픽셀로 약 34 × 15타일을 표시합니다. 참고한 영웅서기 5의 지도는 67개이며 가장 작은 지도는 18 × 16타일, 너비와 높이의 중앙값은 56 × 41타일입니다. 영웅서기 4의 36 × 20타일 설계 목표에는 카메라 주변의 장식 공간이 포함됩니다. 일부 도입부 구역에는 여유 공간을 더합니다. **카메라 + 469 HUD**에서 출입구와 컷신 경로를 따라 이동하며 빈 곳을 확인하세요.
- **권장 구역 일괄 다운로드**에서 원본 지도, 권장 확장안 또는 둘 다 선택합니다. ZIP에는 선택한 기기에 맞는 모든 권장 구역이 들어 있습니다. 지도만 PNG, 음영 및 눈금자 PNG, 두 종류의 PNG 또는 JSON만 선택할 수 있습니다. `daftar-rekomendasi.json`에는 크기와 방향별 추가 타일 수가 들어 있습니다. `asli/json`의 원본 지도 데이터는 참고용이며, `rekomendasi/json`의 초안은 편집기에서 **JSON 열기**로 불러올 수 있습니다.
- **대안 보기**에서 20:9 기준 61개 구역의 원본 지도와 장식용 확장안을 비교할 수 있습니다. **대안 편집**을 누르면 캔버스에서 사본을 편집할 수 있습니다. 변경 사항은 브라우저의 **편집한 대안**에 저장되며, **내 초안**을 선택하면 직접 만든 디자인을 다시 열 수 있습니다. 편집 결과는 캔버스에서 JSON으로 내보낼 수 있습니다. 추가 타일은 같은 구역의 에셋을 쓰며 장식용입니다.

### 단축키 및 저장

| 단축키 | 기능 |
| --- | --- |
| **V**, **H**, **스페이스바 + 드래그** | 오브젝트 선택 또는 이동, 캔버스 이동 도구 선택, 캔버스 바로 이동 |
| **B**, **O**, **I**, **G**, **E** | 타일 브러시, 오브젝트 배치, 샘플 채취, 영역 채우기, 지우기 |
| **M**, **Ctrl+C**, **Ctrl+V** | 타일 및 오브젝트 블록 선택, 복사, 붙여넣기 |
| **Ctrl+H**, **R** | 복사한 블록을 좌우 대칭, 상하 대칭, 원래 방향 순서로 전환합니다. **R**로 자유롭게 회전합니다 |
| **P**, **T** | 미리보기 열기 또는 닫기, 입구 및 출구 표시 전환 |
| **Delete**, **Ctrl+Z**, **Ctrl+Shift+Z** | 선택한 오브젝트 삭제, 실행 취소, 다시 실행 |

편집기는 구역별 변경 사항을 자동으로 저장합니다. 같은 브라우저 프로필에서 같은 주소를 열면 이어서 작업할 수 있습니다. 지도 도감 또는 편집기에서 **편집한 JSON 모두 다운로드**를 선택하면 직접 편집한 대안을 포함하여 작업한 초안을 하나의 ZIP으로 내려받을 수 있습니다. **초안 다운로드 옵션**에서 일반 PNG 또는 빗금 및 눈금자가 있는 PNG를 함께 받을 수 있습니다. 초안을 복원하려면 ZIP을 푼 뒤 **JSON 열기**에서 해당 구역 파일을 선택하세요.

도감이나 편집기의 **내 구역**에서 구역 번호와 이름으로 검색하고, 편집 상태를 기준으로 필터링하거나 초안과 편집한 대안을 다시 열 수 있습니다. **파일** 메뉴에서 JSON 일괄 다운로드와 내보내기 옵션을 선택합니다. 다른 탭에 초안을 저장하면 초록색 **편집됨** 표시와 상단의 구역 수가 갱신됩니다.

다른 구역으로 복사하려면 **M**을 누르고 드래그하여 타일과 오브젝트를 선택한 뒤 **Ctrl+C**를 누르세요. 대상 구역에서 **블록 붙여넣기** 또는 **Ctrl+V**를 선택하고 확장 영역을 클릭합니다. 편집기는 원본 구역 번호를 표시하고 마지막으로 복사한 블록을 브라우저에 보관합니다. 텍스처, 방향, 레이어, 불투명도도 함께 복사됩니다.
