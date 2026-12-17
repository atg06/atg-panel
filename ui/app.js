/* ATG Panel UI logic (one classic script: the page and the tests rely on its global names). */
/* ================= language (TR / EN) ================= */
let LANG = 'tr';
try { LANG = localStorage.getItem('atgpanel.lang') || 'tr'; } catch { LANG = 'tr'; }   // Turkish first; English only when picked
if (LANG !== 'tr') LANG = 'en';
const PLTR = { 'SYSTEM': 'Sistem', 'CLOCK': 'Hız', 'POWER': 'Güç', 'TELEMETRY': 'Telemetri', 'FRAME MS': 'Kare ms', 'FRAME TIME MS': 'Kare süresi ms', 'FRAME TIME': 'Kare süresi', 'TEMP': 'Sıcaklık', 'LOAD': 'Yük', 'FAN': 'Fan', 'DISK': 'Disk', 'DOWNLOAD': 'İndirme', 'UPLOAD': 'Gönderme', 'DL': 'İnd', 'UL': 'Gön', 'PERFORMANCE': 'Performans', 'HARDWARE': 'Donanım', 'GPU TEMP': 'GPU sıcaklık', 'GPU LOAD': 'GPU yük', 'GPU CLOCK': 'GPU hız', 'CPU TEMP': 'CPU sıcaklık', 'CPU LOAD': 'CPU yük', 'CPU & MEMORY': 'CPU ve bellek', '1% LOW': '%1 düşük', 'BAT': 'Pil', 'TIME': 'Süre', 'NET': 'Ağ', 'CPU LOAD': 'CPU yük', 'GPU LOAD': 'GPU yük', 'CPU POWER': 'CPU güç', 'GPU POWER': 'GPU güç', 'PROCESSOR': 'İşlemci', 'GRAPHICS': 'Ekran kartı', 'MEMORY': 'Bellek', 'STORAGE': 'Depolama', 'NETWORK': 'Ağ', 'WATT': 'Watt', 'VOLT': 'Volt', 'MS': 'ms', 'CPU LOAD': 'CPU yük', 'GPU LOAD': 'GPU yük', 'CPU POWER': 'CPU güç', 'GPU POWER': 'GPU güç', '0.1% LOW': '%0,1 düşük', 'SENSORS': 'Sensörler', 'LIVE': 'Canlı', 'COMMAND CENTER': 'Komuta merkezi', 'GAMER HUD': 'Oyuncu HUD', 'PORTRAIT STACK': 'Dikey yığın', 'MEMORY & DISK': 'Bellek ve disk', 'NETWORK & GAME': 'Ağ ve oyun', 'FRAME': 'Kare', 'VCORE': 'Vcore', 'VDIMM': 'Vdimm', 'MEMORY': 'Bellek', 'NETWORK': 'Ağ', 'STORAGE': 'Depolama' };
const SENT_ACR = new Set(['CPU', 'GPU', 'RAM', 'VRAM', 'FPS', 'SSD', 'HUD', 'ATG', 'RPM', 'AIO', 'DL', 'UL', 'LED', 'USB', 'W', 'GB', 'MB', 'DDR']), SENT_UNIT = { MHZ: 'MHz', GHZ: 'GHz', MS: 'ms' };
/* labels read as sentences: an ALL CAPS label from an old layout becomes "Frame time"; acronyms (CPU, GPU, VRAM) and units stay */
function sentL(s) {
  if (!s || typeof s !== 'string' || !/[A-Za-z]{2,}/.test(s) || /[a-zà-ÿığüşöç]/.test(s) && !/\b[A-Z]{5,}\b/.test(s)) return s;
  const ws = String(s).split(' '), out = ws.map((w) => { const c = w.replace(/[^A-Za-zİıĞğÜüŞşÖöÇç0-9]/g, ''); if (SENT_UNIT[c]) return w.replace(c, SENT_UNIT[c]); if (c.length >= 3 && c === c.toLocaleUpperCase('tr-TR') && /^[A-Za-zİıĞğÜüŞşÖöÇç]+$/.test(c) && !SENT_ACR.has(c)) return w.toLocaleLowerCase(LANG === 'tr' ? 'tr-TR' : 'en'); return w; });
  const c0 = ws[0].replace(/[^A-Za-zİıĞğÜüŞşÖöÇç0-9]/g, ''); let r = out.join(' ');
  if (!SENT_ACR.has(c0) && /^[a-zçğıöşü]/.test(r)) r = r.charAt(0) + r.slice(1);
  return r;
}
function tl(x) { if (!x) return x; if (LANG === 'tr') { const v = PLTR[String(x).trim().toUpperCase()]; if (v) return v; } return sentL(String(x)); }   // panel labels follow the chosen language, and read as sentences
try { document.documentElement.lang = LANG; } catch {}
const TR = {
  'Layout name': 'Düzen adı', 'Saved layouts': 'Kayıtlı düzenler', 'Saved…': 'Kayıtlılar…', 'Save': 'Kaydet', 'Templates': 'Şablonlar', 'Templates…': 'Şablonlar…',
  'Screen': 'Ekran', 'Edit': 'Düzenle', 'Preview': 'Önizleme', 'Undo': 'Geri al', 'Export': 'Dışa aktar', 'Import': 'İçe aktar', 'Panel window': 'Panel',
  'Opens the panel in its own window. Drag it to your case screen and press F for fullscreen.': 'Paneli kendi penceresinde açar. Kasa ekranına sürükleyip tam ekran için F\'ye basın.',
  'SIMULATED': 'DEMO', 'LIVE': 'CANLI', 'Reading your real sensors': 'Gerçek sensörleriniz okunuyor',
  'Opened as a file: values are simulated. Start ATG Panel (the app, or node bin/atg-panel.js) for real sensors.': 'Dosya olarak açıldı: değerler simüle. Gerçek sensörler için ATG Panel uygulamasını (ya da node bin/atg-panel.js) başlatın.',
  
  'FPS needs Intel PresentMon. Start with: atg-panel --presentmon PATH_TO_PresentMon.exe': 'FPS için Intel PresentMon gerekir. Şöyle başlatın: atg-panel --presentmon PresentMon.exe_YOLU',
  'FPS source: ': 'FPS kaynağı: ',
  'Widget': 'Öğe', 'Theme': 'Tema', 'Rules': 'Kurallar', 'Session': 'Oturum', 'Gallery': 'Galeri',
  'Select a part on the screen, or add one above.': 'Ekranda bir parça seçin ya da yukarıdan ekleyin.',
  'No widgets yet.': 'Henüz öğe yok.',
  'Big number': 'Büyük sayı', 'Ring gauge': 'Halka gösterge', 'Bar': 'Çubuk', 'Graph': 'Grafik', 'Stat tile': 'Bilgi karesi', 'Text': 'Metin', 'Clock': 'Saat', 'ATG signature': 'ATG imzası', 'Image / logo': 'Görsel / logo', 
  'Data': 'Veri', 'Label': 'Etiket', 'Colour': 'Renk', 'Centre value': 'Ortada değer', 'Align': 'Hizala', 'Text size': 'Yazı boyutu', 'Range': 'Aralık', 'Image': 'Görsel',
  'Position and size': 'Konum ve boyut', 'Duplicate': 'Çoğalt', 'Forward': 'Öne', 'Back': 'Arkaya', 'Delete': 'Sil',
  'left': 'sol', 'center': 'orta', 'right': 'sağ',
  'auto': 'otomatik', 'primary': 'ana', 'secondary': 'ikincil', 'accent': 'vurgu', 'ok': 'iyi', 'warn': 'uyarı', 'bad': 'kötü', 'text': 'yazı', 'muted': 'soluk', 'bg': 'arka plan', 'surface': 'yüzey',
  'FPS': 'FPS', 'Frame time': 'Kare süresi', 'GPU temperature': 'GPU sıcaklığı', 'GPU load': 'GPU yükü', 'GPU memory': 'GPU belleği', 'GPU clock': 'GPU saati', 'GPU power': 'GPU gücü', 'CPU load': 'CPU yükü', 'RAM': 'RAM',
  'FPS 1% low': 'FPS %1 düşük', 'FPS 0.1% low': 'FPS %0,1 düşük', 'CPU temperature': 'CPU sıcaklığı', 'CPU power': 'CPU gücü', 'Fan speed': 'Fan hızı', 'Disk used': 'Disk doluluğu', 
  'Palette presets': 'Hazır paletler', 'Choose preset…': 'Hazır palet seç…', 'Generate harmonious palette': 'Uyumlu palet üret',
  'Analogous': 'Komşu renkler', 'Complementary': 'Zıt renkler', 'Triadic': 'Üçlü', 'Split-complementary': 'Bölünmüş zıt', 'Tetradic': 'Dörtlü', 'Monochrome': 'Tek renk',
  'analogous': 'komşu renkler', 'complementary': 'zıt renkler', 'triadic': 'üçlü', 'split': 'bölünmüş', 'tetradic': 'dörtlü', 'monochrome': 'tek renk',
  'Dark': 'Koyu', 'Light': 'Açık', 'Generate': 'Üret', 'Surprise me': 'Şaşırt beni', 'Fix contrast': 'Kontrastı düzelt', 'Colours': 'Renkler',
  'Palette from a picture': 'Resimden palet',
  'Pick your wallpaper or a photo of your case. The colours are extracted and tuned for readable contrast. The picture is not uploaded anywhere.': 'Duvar kağıdınızı ya da kasa fotoğrafınızı seçin. Renkler çıkarılır ve okunur kontrasta ayarlanır. Resim hiçbir yere yüklenmez.',
  'Style': 'Stil', 'Font': 'Yazı tipi', 'Background': 'Arka plan', 'Glow': 'Parlama', 'Corner radius': 'Köşe yuvarlaklığı',
  'Clean': 'Sade', 'Mono': 'Mono', 'Condensed': 'Dar', 'Rounded': 'Yuvarlak', 'Serif': 'Serif',
  'smooth': 'düz', 'segments': 'LED bölmeli', 'carbon': 'karbon', 'scan': 'tarama', 'stars': 'yıldızlar', 'Animations': 'Animasyonlar', 'Low power mode': 'Düşük güç modu', 'Turns off animated backgrounds, glow and blur and updates every 2 seconds. On by default in the in-game overlay.': 'Hareketli arka planı, parlamayı ve bulanıklığı kapatır, 2 saniyede bir günceller. Oyun içi overlay\'de varsayılan olarak açıktır.',
  'solid': 'düz', 'gradient': 'degrade', 'grid': 'ızgara', 'aurora': 'aurora', 'flow': 'akış', 'pulse': 'nabız', 'image': 'resim',
  'Animation speed': 'Animasyon hızı', 'Image / GIF': 'Resim / GIF', 'Dim': 'Karart',
  'Editor': 'Düzenleyici', 'Snap (px)': 'Yapışma (px)', 'Show grid': 'Izgarayı göster', 'Game backdrop': 'Oyun arka planı', 'Overlay position': 'Overlay konumu', 'Use as in-game overlay': 'Oyun içi overlay olarak kullan', 'Use this layout as an in-game overlay: choose where it sits on the game screen.': 'Bu düzeni oyun içi overlay olarak kullan: oyun ekranında nerede duracağını seç.', 'Offset X (px)': 'Kayma X (px)', 'Offset Y (px)': 'Kayma Y (px)', 'Opacity': 'Saydamlık', 'Dark background': 'Koyu arka plan', 'Overlay position…': 'Overlay konumu…', 'In the game: Ctrl+Alt+E, then drag and use the mouse wheel. Ctrl+Alt+E again locks it.': 'Oyunda: Ctrl+Alt+E, sonra sürükle ve fare tekerleğini kullan. Ctrl+Alt+E tekrar kilitler.', 'Drag to move · wheel to resize · Ctrl+Alt+E to lock': 'Sürükle: taşı · tekerlek: boyut · Ctrl+Alt+E: kilitle',
  'Round AIO 480×480': 'Yuvarlak AIO 480×480', 'Square LCD 480×480': 'Kare LCD 480×480', '3.5" LCD 480×320': '3,5" LCD 480×320', '5-7" LCD 800×480': '5-7" LCD 800×480', 'Bar LCD 1280×400': 'Şerit LCD 1280×400', 'Full HD 1920×1080': 'Full HD 1920×1080', 'Overlay 1080p (transparent)': 'Overlay 1080p (şeffaf)',
  'Neon Ring (round AIO)': 'Neon Halka (yuvarlak AIO)', 'Gamer HUD (800×480)': 'Oyuncu HUD (800×480)', 'Ember Dashboard (1280×400)': 'Ember Pano (1280×400)', 'Stealth Carbon (round AIO)': 'Gizli Karbon (yuvarlak AIO)',
  
  'Give the layout a name first': 'Önce düzene bir ad verin', 'Saved "': 'Kaydedildi: "', 'Save failed: ': 'Kaydedilemedi: ', 'Nothing to undo': 'Geri alınacak bir şey yok',
  'Template loaded. Ctrl+Z to go back.': 'Şablon yüklendi. Geri dönmek için Ctrl+Z.', 'Imported': 'İçe aktarıldı', 'Import failed: ': 'İçe aktarma başarısız: ',
  'not an ATG Panel layout': 'ATG Panel düzeni değil', 'Contrast adjusted': 'Kontrast ayarlandı', 'Could not autosave: ': 'Otomatik kayıt başarısız: ',
  'Image too large (max about 1 MB)': 'Görsel çok büyük (en çok yaklaşık 1 MB)', 'Image too large (max about 2.5 MB)': 'Görsel çok büyük (en çok yaklaşık 2,5 MB)',
  'Palette extracted from picture': 'Palet resimden çıkarıldı', 'Could not read the picture': 'Resim okunamadı',
  'Contrast: ': 'Kontrast: ', ' · muted ': ' · soluk ', ' · primary ': ' · ana ',
  /* rules / alerts / auto profile */
  'Alerts': 'Uyarılar', 'Alert rules': 'Uyarı kuralları', 'Add rule': 'Kural ekle', 'Test': 'Dene', 'Banner': 'Şerit', 'Beep': 'Bip', 
  'Layout': 'Düzen', 'none': 'yok',
  'City': 'Şehir', 'Set': 'Ayarla', 'Start': 'Başlat', 'Stop': 'Durdur', 'Recording': 'Kayıt sürüyor', 'Close': 'Kapat', 'Delete': 'Sil',
  /* session */
  'Session summary': 'Oturum özeti', '1% low': '%1 düşük', 'Max GPU temp': 'En yüksek GPU sıcaklığı', 'Max CPU temp': 'En yüksek CPU sıcaklığı', 'Spikes': 'Sıçrama', 'Max GPU power': 'En yüksek GPU gücü',
  
  
  
  
  
  
  
  
  
  /* gallery */
  'Download': 'İndir', 'Load': 'Yükle', 'Paste layout JSON': 'Düzen JSON\'u yapıştır', 'Use': 'Kullan',
  
  'Language': 'Dil',
  'Copied': 'Kopyalandı', 'Could not copy': 'Kopyalanamadı',
  "(keep the editor layout)": "(editördeki düzen kalsın)",
  "Add game": "Oyun ekle",
  "Banner text (optional)": "Şerit yazısı (isteğe bağlı)",
  "Community gallery": "Topluluk galerisi",
  "Cooling check": "Soğutma kontrolü",
  "Copy as text": "Metin olarak kopyala",
  "Could not read hardware info": "Donanım bilgisi okunamadı",
  "Detailed info is only available on Windows. Showing basic values.": "Ayrıntılı bilgi yalnızca Windows'ta var. Temel değerler gösteriliyor.",
  "Driver": "Sürücü",
  "Empty gallery.": "Galeri boş.",
  "Enabled": "Açık",
  "Export history": "Geçmişi dışa aktar",
  "Game session": "Oyun oturumu",
  "History": "Geçmiş",
  "Import from a link": "Bağlantıdan içe aktar",
  "Import pasted": "Yapıştırılanı içe aktar",
  "In the panel window a session starts by itself when a game starts drawing FPS and ends 15 s after it stops. Here you can also start and stop one by hand.": "Panel penceresinde oyun FPS üretmeye başlayınca oturum kendiliğinden başlar, durduktan 15 sn sonra biter. Buradan elle de başlatıp durdurabilirsiniz.",
  "Layouts must be saved (Save button) to appear here. Works in the panel window and on phones, not in the editor.": "Düzenlerin burada görünmesi için kaydedilmesi (Kaydet düğmesi) gerekir. Panel penceresinde ve telefonlarda çalışır, editörde değil.",
  "Line colours: FPS and GPU temperature": "Çizgi renkleri: FPS ve GPU sıcaklığı",
  "Link to a gallery index.json (see the gallery folder in the repository). Share your own layout with the Export button.": "Bir galeri index.json bağlantısı (depodaki gallery klasörüne bakın). Kendi düzeninizi Dışa aktar düğmesiyle paylaşın.",
  "Loading…": "Yükleniyor…",
  "No cooling problems found.": "Soğutma sorunu bulunmadı.",
  "No sessions yet.": "Henüz oturum yok.",
  "Otherwise": "Aksi halde",
  "Paste the link to a layout .json (for example a raw GitHub link). It is checked and cleaned before use; nothing is run.": "Bir düzen .json bağlantısı yapıştırın (örneğin GitHub raw bağlantısı). Kullanılmadan önce kontrol edilip temizlenir; hiçbir şey çalıştırılmaz.",
  "Per-game layouts": "Oyuna özel düzenler",
  "Pulse": "Nabız",
  "Recording…": "Kayıt sürüyor…",
  "Run the Windows version for module details": "Modül ayrıntıları için Windows sürümünü çalıştırın",
  "Sample data (not your PC)": "Örnek veri (bilgisayarınız değil)",
  "Simulate overheating": "Aşırı ısınmayı simüle et",
  "Stop and summarise": "Durdur ve özetle",
  "Test (3 s)": "Dene (3 sn)",
  "Video memory": "Ekran kartı belleği",
  "View": "Görüntüle",
  "Watches temperatures, fans and clocks and warns about airflow or dust problems. Rules that need a sensor you do not have are skipped.": "Sıcaklık, fan ve saat hızlarını izler; hava akışı veya toz sorunlarında uyarır. Olmayan bir sensör gerektiren kurallar atlanır.",
  "When a value crosses its limit, widgets showing it pulse. You can also show a banner or play a beep. Browsers only allow sound after you click once in the panel window.": "Bir değer sınırı aşınca onu gösteren öğeler yanıp söner. İsterseniz şerit gösterilir ya da bip çalar. Tarayıcılar sesi ancak panel penceresine bir kez tıkladıktan sonra çalar.",
  "When this program is drawing FPS, the panel window switches to the chosen saved layout, and back after the game closes. Use the exe name, for example eldenring.exe. Detected now:": "Bu program FPS üretirken panel penceresi seçilen kayıtlı düzene geçer, oyun kapanınca geri döner. exe adını yazın, örneğin eldenring.exe. Şu an algılanan:",
  "cores": "çekirdek",
  "threads": "iş parçacığı",
  "unavailable": "yok",
  "Heat rise per minute (°C)": "Dakikada ısı artışı (°C)",
  "Fans maxed at (% of peak)": "Fan sınırı (zirvenin %)",
  "Throttle temp (°C)": "Kısılma sıcaklığı (°C)",
  "Clock drop (%)": "Saat düşüşü (%)",
  "Idle temp limit (°C)": "Boşta sıcaklık sınırı (°C)",
  
  "Overheating simulation started": "Aşırı ısınma simülasyonu başladı",
  "Session too short to summarise": "Oturum özetlemek için çok kısa",
  "Stutter: your 1% low is far below your average FPS. Close background apps, then check Stutter Doctor.": "Takılma var: %1 düşük FPS ortalamanın çok altında. Arka plan uygulamalarını kapatın, sonra Stutter Doctor'a bakın.",
  "The GPU ran hot (90 °C or more). Check case airflow and the fan curve.": "Ekran kartı sıcak çalıştı (90 °C ve üstü). Kasa hava akışını ve fan eğrisini kontrol edin.",
  "CPU bottleneck likely: the CPU was busy while the GPU had room. Lower CPU-heavy settings or close background apps.": "İşlemci darboğazı olası: ekran kartı boştayken işlemci doluydu. İşlemciyi yoran ayarları düşürün ya da arka plan uygulamalarını kapatın.",
  "RAM got close to full. Close other programs.": "RAM neredeyse doldu. Diğer programları kapatın.",
  "Video memory was nearly full. Lower the texture quality.": "Ekran kartı belleği neredeyse doldu. Doku kalitesini düşürün.",
  "Frame time spikes found (more than 1 per minute).": "Kare süresi sıçramaları bulundu (dakikada 1'den fazla).",
  "Looks smooth: no problems found.": "Akıcı görünüyor: sorun bulunmadı.",
  "Heat is building up: temperatures keep rising at a steady load.": "Isı birikiyor: yük sabitken sıcaklık artmaya devam ediyor.",
  "Fans maxed out and still hot: check case airflow and dust.": "Fanlar sonuna kadar çalışıyor ve hâlâ sıcak: kasa hava akışını ve tozu kontrol edin.",
  "The GPU is throttling from heat.": "Ekran kartı ısıdan dolayı kısılıyor.",
  "Hot at idle: check the cooler contact, dust and case airflow.": "Boşta bile sıcak: soğutucu temasını, tozu ve hava akışını kontrol edin.",
  "GPU heat may be warming the CPU: check airflow between them.": "Ekran kartının ısısı işlemciyi ısıtıyor olabilir: aradaki hava akışını kontrol edin.",
  'ATG Nova HUD': "ATG Nova HUD",
  'Cockpit': "Kokpit", 'Yoğun sensör paneli': 'Yoğun sensör paneli', 'Sensör ızgarası (1024×600)': 'Sensör ızgarası (1024×600)',
  'Corner Compact (1080p)': "Köşe Kompakt (1080p)",
  'Corner Detailed (1080p)': "Köşe Detaylı (1080p)",
  'Corner': "Köşe",
  'Size': "Boyut",
  'Top left': "Sol üst",
  'Top right': "Sağ üst",
  'Bottom left': "Sol alt",
  'Bottom right': "Sağ alt",
  'Small': "Küçük",
  'Medium': "Orta",
  'Large': "Büyük",
  'Label inline': "Etiket yanda",
  'Clean ring': "Sade halka",
  'Inner ring data': "İç halka verisi",
  'Inner label': "İç etiket",
  'Inner colour': "İç renk",
  'Filled': "Dolu",
  'glass': "cam",
  'angled': "köşeli",
  'nebula': "nebula",
  'Fit layout to screen': "Yerleşimi ekrana sığdır",
  'Layout fitted to new screen. Ctrl+Z to undo': "Yerleşim yeni ekrana uyduruldu. Geri almak için Ctrl+Z",
  '3.5" Compact (480×320)': "3.5\" Kompakt (480×320)",
  '2.4" Tiny (320×240)': "2.4\" Mini (320×240)",
  'Square Mini (240×240)': "Kare Mini (240×240)",
  '4.3" Strip (480×272)': "4.3\" Şerit (480×272)",
};
Object.assign(TR, {
 
  'FPS needs PresentMon (--presentmon)': 'FPS için PresentMon gerekli (--presentmon)', 'Needs PresentMon (--presentmon)': 'PresentMon gerekli (--presentmon)', 'No GPU data. Settings > Helpers': 'GPU verisi yok: NVIDIA sürücüsü veya LibreHardwareMonitor gerekli', 'Needs LibreHardwareMonitor. Settings > Helpers': 'LibreHardwareMonitor gerekli (--lhm)', 'Network speed not available': 'Ağ hızı alınamadı', 'Not available on this computer': 'Bu bilgisayarda alınamıyor',
  'Second monitor': 'İkinci monitör', 'This browser cannot pick a screen.': 'Bu tarayıcı ekran seçemiyor.', 'Only one screen found.': 'Yalnızca tek ekran bulundu.', 'The pop-up was blocked.': 'Açılır pencere engellendi.', 'Screen access was not allowed.': 'Ekran erişimine izin verilmedi.', 'Drag the panel window to your monitor and press F': 'Panel penceresini monitörüne sürükle ve F’ye bas', 'Panel opened on screen: ': 'Panel şu ekranda açıldı: ', 'Click it once to go fullscreen.': 'Tam ekran için bir kez tıkla.', 'Click anywhere for fullscreen': 'Tam ekran için herhangi bir yere tıkla',
  'Opens the panel on another screen (second monitor) and goes fullscreen. If your browser cannot do this, the panel opens in a window you can drag.': 'Paneli başka bir ekranda (ikinci monitör) açar ve tam ekran yapar. Tarayıcı yapamazsa sürükleyebileceğin bir pencerede açılır.',
  'Built-in gallery': 'Dahili galeri', 'Built-in gallery needs the local server (atg-panel). Use the links below here.': 'Dahili galeri yerel sunucu (atg-panel) ister. Burada aşağıdaki bağlantıları kullan.', 'Built-in gallery could not be loaded: ': 'Dahili galeri yüklenemedi: ',
  'ATG Nova Ember': 'ATG Nova Kor', 'Command Center (monitor)': 'Komuta Merkezi (monitör)', 'Portrait Stack (monitor)': 'Dikey Yığın (monitör)', 'Monitor 2560×1440': 'Monitör 2560×1440', 'Monitor 4K 3840×2160': 'Monitör 4K 3840×2160', 'Monitor portrait 1080×1920': 'Monitör dikey 1080×1920',
  'Crimson': 'Kızıl', 'Emerald': 'Zümrüt', 'Gold & Black': 'Altın & Siyah', 'Rose': 'Gül', 'Sunset': 'Gün batımı', 'Lava': 'Lav', 'Warm Mono': 'Sıcak mono',
  'System': 'Sistem', 'Processor': 'İşlemci', 'Memory (RAM)': 'Bellek (RAM)', 'Graphics card': 'Ekran kartı', 'Motherboard': 'Anakart', 'Disks': 'Diskler', 'Operating system': 'İşletim sistemi',
  'Sample data (not your PC)': 'Örnek veri (sizin PC değil)', 'Copy as text': 'Metin olarak kopyala', 'Copied': 'Kopyalandı', 'Could not copy': 'Kopyalanamadı', 'Loading…': 'Yükleniyor…',
  'Could not read hardware info': 'Donanım bilgisi okunamadı', 'cores': 'çekirdek', 'threads': 'iş parçacığı', 'Total': 'Toplam', 'Slot': 'Yuva', 'Speed': 'Hız', 'Driver': 'Sürücü', 'Video memory': 'Ekran belleği',
  'Detailed info is only available on Windows. Showing basic values.': 'Ayrıntılı bilgi yalnızca Windows\'ta var. Temel değerler gösteriliyor.',
  'Your RAM runs slower than its rating. XMP/EXPO may be off in BIOS, so you may be missing speed.': 'RAM\'iniz etiket hızından yavaş çalışıyor. BIOS\'ta XMP/EXPO kapalı olabilir, hız kaybediyor olabilirsiniz.',
  'RAM runs at its rated speed.': 'RAM etiket hızında çalışıyor.', 'Windows reports at most 4 GB here': 'Windows burada en fazla 4 GB gösterir', 'unavailable': 'yok', 'Run the Windows version for module details': 'Modül ayrıntıları için Windows sürümünü çalıştırın',
});
const t = (s) => (LANG === 'tr' && Object.prototype.hasOwnProperty.call(TR, s) ? TR[s] : s);
document.documentElement.lang = LANG;
function trNode(n) {
  if (n.__en === undefined || (n.nodeValue !== n.__tr && n.nodeValue !== n.__en)) n.__en = n.nodeValue;
  const k = n.__en.trim();
  const par = n.parentNode; if (par && par.nodeName === 'OPTION' && !par.hasAttribute('value')) par.setAttribute('value', k);
  const out = k && LANG === 'tr' && Object.prototype.hasOwnProperty.call(TR, k) ? n.__en.replace(k, TR[k]) : n.__en;
  n.__tr = out; if (n.nodeValue !== out) n.nodeValue = out;
}
function trDom(root) {
  if (!root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n; const nodes = []; while ((n = w.nextNode())) { const p = n.parentNode && n.parentNode.nodeName; if (p !== 'SCRIPT' && p !== 'STYLE' && p !== 'TEXTAREA' && !(n.parentNode.closest && n.parentNode.closest('[translate="no"]'))) nodes.push(n); }   // file, folder and program names are never translated
  nodes.forEach(trNode);
  const els = root.nodeType === 1 ? [root, ...root.querySelectorAll('[title],[placeholder]')] : [...root.querySelectorAll('[title],[placeholder]')];
  els.filter((e) => !(e.closest && e.closest('[translate="no"]'))).forEach((e) => ['title', 'placeholder'].forEach((a) => {
    if (!e.hasAttribute(a)) return; const dk = 'data-en-' + a;
    if (!e.hasAttribute(dk) || (e.getAttribute(a) !== e.__trv && e.getAttribute(a) !== e.getAttribute(dk))) e.setAttribute(dk, e.getAttribute(a));
    const en = e.getAttribute(dk), out = t(en); e.__trv = out; if (e.getAttribute(a) !== out) e.setAttribute(a, out);
  }));
}
function trAll() { ['header', '#left', '#right'].forEach((s) => trDom(document.querySelector(s))); }
(function initLang() {
  let raf = 0, busy = false;
  const run = () => { raf = 0; busy = true; try { trAll(); } finally { busy = false; } };
  const kick = () => { if (!busy && !raf) raf = requestAnimationFrame(run); };
  window.addEventListener('DOMContentLoaded', () => {
    const sel = document.getElementById('lang'); if (sel) { sel.value = LANG; }
    const obs = new MutationObserver(kick);
    ['header', '#left', '#right'].forEach((s) => { const e = document.querySelector(s); if (e) obs.observe(e, { childList: true, subtree: true }); });
    run();
    if (sel) sel.onchange = () => {
      LANG = sel.value === 'tr' ? 'tr' : 'en'; try { localStorage.setItem('atgpanel.lang', LANG); } catch {}
      document.documentElement.lang = LANG;
      try { if (typeof renderAll === 'function') renderAll(); } catch {}
      if (typeof pollLive === 'function' && !LIVE) { /* demo mode has no fps note */ }
      try { if (typeof renderProps === 'function' && typeof L !== 'undefined' && L) { renderProps(); renderTheme(); renderLayers(); } } catch {}
      run();
    };
  });
})();

const TOKEN = (document.querySelector('meta[name="atg-token"]') || {}).content || '';   // the server writes the token into the page's <meta>; opened from disk it stays the placeholder text
const LIVE = /^[0-9a-f]{32}$/.test(TOKEN);
const QS = new URLSearchParams(location.search);
const PANEL = QS.has('panel') || location.pathname.startsWith('/p/');   // /p/<token> is the read-only phone link
const OVERLAY = QS.has('overlay');
const PHONE = location.pathname.startsWith('/p/');
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rid = () => Math.random().toString(36).slice(2, 8);

/* ================= colour utilities ================= */
const hex2rgb = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16)); };
const lumi = (hex) => { const [r, g, b] = hex2rgb(hex).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = lumi(a), y = lumi(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
function hex2hsl(hex) {
  let [r, g, b] = hex2rgb(hex).map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0;
  const l = (mx + mn) / 2, s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  return [h, s * 100, l * 100];
}
function h2hex(h, s, l) {
  h = ((h % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => { const k = (n + h / 30) % 12; const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(255 * c).toString(16).padStart(2, '0'); };
  return '#' + f(0) + f(8) + f(4);
}
function ensureContrast(fg, bg, min) {
  let [h, s, l] = hex2hsl(fg); const dark = lumi(bg) < 0.4; let n = 0;
  while (contrast(h2hex(h, s, l), bg) < min && n++ < 60) l = clamp(l + (dark ? 2 : -2), 0, 100);
  return h2hex(h, s, l);
}
const ROLES = ['bg', 'surface', 'text', 'muted', 'primary', 'secondary', 'accent', 'ok', 'warn', 'bad'];
function genPalette(base, scheme, dark) {
  const [h, s0] = hex2hsl(base); const sat = clamp(s0, 55, 95);
  const off = { analogous: [30, -30], complementary: [180, 20], triadic: [120, 240], split: [150, 210], tetradic: [90, 180], monochrome: [0, 0] }[scheme] || [30, -30];
  const pl = dark ? 62 : 44;
  const p = {
    bg: dark ? h2hex(h, 32, 7) : h2hex(h, 32, 96),
    surface: dark ? h2hex(h, 28, 12) : '#ffffff',
    text: dark ? h2hex(h, 18, 94) : h2hex(h, 28, 10),
    muted: dark ? h2hex(h, 14, 66) : h2hex(h, 12, 36),
    primary: h2hex(h, sat, pl),
    secondary: scheme === 'monochrome' ? h2hex(h, sat - 10, pl - 14) : h2hex(h + off[0], sat, pl),
    accent: scheme === 'monochrome' ? h2hex(h, sat - 25, pl + 14) : h2hex(h + off[1], sat, pl + 4),
    ok: h2hex(152, 68, dark ? 56 : 38), warn: h2hex(42, 88, dark ? 58 : 42), bad: h2hex(356, 82, dark ? 62 : 46),
  };
  return fixPalette(tuneStatus(p));
}
const hdist = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
function tuneStatus(p) {
  const q = { ...p }, dark = lumi(q.bg) < 0.4;
  const a = hex2hsl(q.primary), b = hex2hsl(q.secondary);
  const S = clamp((a[1] + b[1]) / 2 * 0.9, 48, 84), Lm = clamp((a[2] + b[2]) / 2, dark ? 54 : 36, dark ? 66 : 46);
  const near = (h, r) => hdist(a[0], h) < r || hdist(b[0], h) < r;
  let okH = 152; if (near(152, 34)) okH = (hdist(a[0], 130) > hdist(a[0], 176) ? 130 : 176);          // theme is green: ok shifts away from it
  let warnH = 41, warnL = Lm + (dark ? 3 : 2); if (near(41, 22)) { warnH = 52; warnL += 6; }            // theme is amber/gold
  let badH = 355, badS = S, badL = Lm - (dark ? 1 : 0); if (near(355, 40)) { badH = 4; badS = clamp(S + 14, 60, 96); badL = Math.max(dark ? 52 : 36, Lm - 8); }   // theme is red/pink: bad turns deeper, more saturated
  q.ok = h2hex(okH, S, Lm - (dark ? 2 : 0)); q.warn = h2hex(warnH, S, warnL); q.bad = h2hex(badH, badS, badL);
  ['ok', 'warn', 'bad'].forEach((k) => q[k] = ensureContrast(q[k], q.bg, 3));
  return q;
}
function fixPalette(p) {
  const q = { ...p };
  q.text = ensureContrast(q.text, q.bg, 7);
  q.muted = ensureContrast(q.muted, q.bg, 4.5);
  ['primary', 'secondary', 'accent', 'ok', 'warn', 'bad'].forEach((k) => q[k] = ensureContrast(q[k], q.bg, 3));
  return q;
}
const gRand = {};
const PRESETS = {
  Synthwave: { bg: '#14102b', surface: '#1e1842', text: '#f3e9ff', muted: '#9a8fc2', primary: '#ff3ea5', secondary: '#00e5ff', accent: '#ffd23f', ok: '#3dffb0', warn: '#ffb86b', bad: '#ff4d6d' },
  Nord: { bg: '#2e3440', surface: '#3b4252', text: '#eceff4', muted: '#9aa5b8', primary: '#88c0d0', secondary: '#81a1c1', accent: '#b48ead', ok: '#a3be8c', warn: '#ebcb8b', bad: '#bf616a' },
  Dracula: { bg: '#1e1f29', surface: '#282a36', text: '#f8f8f2', muted: '#8f93b3', primary: '#bd93f9', secondary: '#ff79c6', accent: '#8be9fd', ok: '#50fa7b', warn: '#f1fa8c', bad: '#ff5555' },
  Gruvbox: { bg: '#1d2021', surface: '#282828', text: '#ebdbb2', muted: '#a89984', primary: '#fabd2f', secondary: '#83a598', accent: '#d3869b', ok: '#b8bb26', warn: '#fe8019', bad: '#fb4934' },
  Ocean: { bg: '#08141f', surface: '#0f2233', text: '#e6f4ff', muted: '#7fa3bd', primary: '#2ec4ff', secondary: '#4be1c3', accent: '#8c7bff', ok: '#35e0a1', warn: '#ffc857', bad: '#ff6b6b' },
  Ember: { bg: '#170d0b', surface: '#241512', text: '#ffeee6', muted: '#b08f84', primary: '#ff7a3d', secondary: '#ffb347', accent: '#ff4d6d', ok: '#8bd450', warn: '#ffc247', bad: '#ff4545' },
  Mono: { bg: '#0b0b0c', surface: '#151517', text: '#f2f2f2', muted: '#8a8a90', primary: '#ffffff', secondary: '#bdbdc4', accent: '#8a8a90', ok: '#d0d0d0', warn: '#a0a0a0', bad: '#ff5d5d' },
  Cockpit: { bg: '#05080e', surface: '#0e1522', text: '#eef4ff', muted: '#7d8ca8', primary: '#ffb02e', secondary: '#ff6a3d', accent: '#4fd1ff', ok: '#37e0a0', warn: '#ffcf5a', bad: '#ff4d5e' },
  Stealth: { bg: '#0c0c0e', surface: '#17171a', text: '#f0f0f2', muted: '#8a8a93', primary: '#ff2e4d', secondary: '#ff2e4d', accent: '#d9d9e0', ok: '#9fd8b0', warn: '#ffc766', bad: '#ff2e4d' },
  Crimson: { bg: '#12070a', surface: '#1f0d12', text: '#ffecee', muted: '#b78a92', primary: '#ff3350', secondary: '#ff7a45', accent: '#ffc2a1', ok: '#5fd68a', warn: '#ffc247', bad: '#ff8a3d' },
  Emerald: { bg: '#06120d', surface: '#0d1f17', text: '#e9fff4', muted: '#7fae98', primary: '#2ee59d', secondary: '#b7f23a', accent: '#ffd166', ok: '#5ff08f', warn: '#ffc247', bad: '#ff5c5c' },
  'Gold & Black': { bg: '#0b0905', surface: '#17130a', text: '#fff6e0', muted: '#a8997a', primary: '#ffc233', secondary: '#ff9f1c', accent: '#fff0b8', ok: '#9be564', warn: '#ffe08a', bad: '#ff5448' },
  Rose: { bg: '#150a10', surface: '#22111a', text: '#ffeaf2', muted: '#b88a9e', primary: '#ff5c9a', secondary: '#ff9cc0', accent: '#c9a0ff', ok: '#67e0a0', warn: '#ffc062', bad: '#ff4a5f' },
  Sunset: { bg: '#140a12', surface: '#211020', text: '#fff0e8', muted: '#b690a0', primary: '#ff8a3d', secondary: '#ff4f8b', accent: '#ffcf5c', ok: '#6fdc8c', warn: '#ffd166', bad: '#ff4545' },
  Lava: { bg: '#0e0605', surface: '#1b0d0a', text: '#fff0ea', muted: '#ad8578', primary: '#ff4a1c', secondary: '#ff9500', accent: '#ffd400', ok: '#7bd96a', warn: '#ffd400', bad: '#ff2a55' },
  'Warm Mono': { bg: '#0d0a08', surface: '#181310', text: '#f6efe6', muted: '#9a8e80', primary: '#f2e3cc', secondary: '#c9ad86', accent: '#8f7b5e', ok: '#cfd8a8', warn: '#e8b86b', bad: '#ff6b4a' },
  Matcha: { bg: '#f3f6ef', surface: '#ffffff', text: '#1f2a1b', muted: '#5d6b57', primary: '#3f8f4f', secondary: '#5f8f43', accent: '#b87400', ok: '#3f8f4f', warn: '#b87400', bad: '#cf3f3f' },
};
const FONTS = {
  Clean: 'system-ui,"Segoe UI",Roboto,sans-serif',
  Mono: 'ui-monospace,"Cascadia Mono",Consolas,monospace',
  Condensed: '"Arial Narrow","Roboto Condensed",Impact,sans-serif',
  Rounded: '"Trebuchet MS","Segoe UI",sans-serif',
  Serif: 'Georgia,"Times New Roman",serif',
  Bahnschrift: 'Bahnschrift,"DIN Alternate","DIN Next","Barlow Semi Condensed","Segoe UI Variable Display","Segoe UI",system-ui,sans-serif',
};

/* ================= sensors ================= */
const SRC = {
  fps: { label: 'FPS', unit: '', min: 0, max: 240 },
  frametime: { label: 'Frame time', unit: 'ms', min: 0, max: 20 },
  gpu_temp: { label: 'GPU temperature', unit: '°C', min: 20, max: 100, warn: 85, bad: 90 },
  gpu_load: { label: 'GPU load', unit: '%', min: 0, max: 100, warn: 75, bad: 92 },
  gpu_vram: { label: 'GPU memory', unit: '%', min: 0, max: 100, warn: 75, bad: 92 },
  gpu_clock: { label: 'GPU clock', unit: 'MHz', min: 0, max: 3000 },
  gpu_power: { label: 'GPU power', unit: 'W', min: 0, max: 500 },
  cpu_load: { label: 'CPU load', unit: '%', min: 0, max: 100, warn: 75, bad: 92 },
  ram: { label: 'RAM', unit: '%', min: 0, max: 100, warn: 78, bad: 92 },
  fps_1low: { label: 'FPS 1% low', unit: '', min: 0, max: 240 },
  fps_01low: { label: 'FPS 0.1% low', unit: '', min: 0, max: 240 },
  cpu_temp: { label: 'CPU temperature', unit: '°C', min: 20, max: 105, warn: 85, bad: 95 },
  cpu_power: { label: 'CPU power', unit: 'W', min: 0, max: 250 },
  fan_rpm: { label: 'Fan speed', unit: 'RPM', min: 0, max: 3000 },
  disk: { label: 'Disk used', unit: '%', min: 0, max: 100, warn: 85, bad: 95 },
  disk_temp: { label: 'Disk temperature', unit: '°C', min: 20, max: 80, warn: 55, bad: 65 },
  net_down_mbps: { label: 'Download speed', unit: 'Mbps', min: 0, max: 1000 },
  net_up_mbps: { label: 'Upload speed', unit: 'Mbps', min: 0, max: 500 },
  battery: { label: 'Battery', unit: '%', min: 0, max: 100 },
  play_time: { label: 'Time played', unit: LANG === 'tr' ? 'dk' : 'min', min: 0, max: 600 },
  cpu_clock: { label: 'CPU clock', unit: 'MHz', min: 0, max: 6500 },
  cpu_vcore: { label: 'CPU voltage', unit: 'V', min: 0.6, max: 1.6 },
  ram_vdimm: { label: 'Memory voltage', unit: 'V', min: 1.0, max: 1.6 },
};
const vals = {}, hist = {};
let curApp = null;
Object.keys(SRC).forEach((k) => { vals[k] = null; hist[k] = []; });
const fd = (v, d = 1) => new Intl.NumberFormat(LANG === 'tr' ? 'tr-TR' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false }).format(v);   // fixed decimals, Turkish comma
const fmtV = (k, v) => v == null ? '–' : (k === 'frametime' ? fd(v, 1) : (k === 'cpu_vcore' || k === 'ram_vdimm') ? fd(v, 2) : String(Math.round(v)));
let simT = 0;
function simStep() {
  simT += 0.5; const t = simT, n = (a) => (Math.random() - .5) * a;
  const load = clamp(72 + 20 * Math.sin(t / 9) + n(6), 20, 100);
  const spike = Math.random() < 0.04;
  const fps = clamp(168 - (load - 70) * 1.1 + n(8) - (spike ? 55 : 0), 24, 240);
  vals.fps = fps; vals.frametime = 1000 / fps;
  vals.gpu_load = load; vals.gpu_temp = clamp(52 + load * 0.34 + n(1.5), 30, 92);
  vals.gpu_vram = clamp(54 + 6 * Math.sin(t / 30) + n(1), 20, 100); vals.gpu_clock = clamp(2300 + n(80) - (load > 90 ? 120 : 0), 800, 3000);
  vals.gpu_power = clamp(110 + load * 3.1 + n(8), 40, 500); vals.cpu_load = clamp(34 + 18 * Math.sin(t / 5) + n(8), 3, 100); vals.ram = clamp(41 + 3 * Math.sin(t / 40) + n(.5), 10, 100);
  vals.fps_1low = fps * 0.72 + n(3); vals.fps_01low = fps * 0.55 + n(3);
  vals.cpu_temp = clamp(48 + vals.cpu_load * 0.4 + n(1.5), 28, 100); vals.cpu_power = clamp(40 + vals.cpu_load * 1.6 + n(4), 10, 250);
  vals.fan_rpm = clamp(900 + vals.gpu_temp * 14 + n(30), 500, 3000); vals.disk = 61 + n(.1);
  vals.disk_temp = clamp(41 + vals.gpu_load * 0.06 + n(.5), 25, 80); vals.cpu_vcore = clamp(1.05 + vals.cpu_load * 0.003 + n(.01), 0.7, 1.5); vals.ram_vdimm = 1.35 + n(.003);
  vals.net_down_mbps = clamp(180 + 120 * Math.sin(t / 7) + n(40), 0, 1000); vals.net_up_mbps = clamp(22 + 10 * Math.sin(t / 11) + n(6), 0, 500);
  curApp = 'game.exe'; simHeatHook();
}
async function pollLive() {
  try {
    const r = await fetch('/api/sensors', { headers: { 'x-token': TOKEN } }); const j = await r.json(); if (!pollOk) pollOk = Date.now();
    Object.keys(SRC).forEach((k) => { if (!SRC[k].local) vals[k] = (j[k] == null ? null : +j[k]); });
    curApp = j.fpsApp || null;
    $('fpsNote').textContent = vals.fps == null ? t('FPS needs Intel PresentMon. Start with: atg-panel --presentmon PATH_TO_PresentMon.exe') : t('FPS source: ') + (j.fpsApp || 'PresentMon');
  } catch {}
}
function pushHist() { window.__histT = performance.now(); Object.keys(SRC).forEach((k) => { if (vals[k] != null) { hist[k].push(vals[k]); if (hist[k].length > 90) hist[k].shift(); } }); }

/* ================= model ================= */
const DEV = {
  'aio-round': { name: 'Round AIO 480×480', w: 480, h: 480, round: true },
  'square-480': { name: 'Square LCD 480×480', w: 480, h: 480 },
  'lcd-480x320': { name: '3.5" LCD 480×320', w: 480, h: 320 },
  'usb-480x272': { name: '4.3" LCD 480×272', w: 480, h: 272 },
  'lcd-320x240': { name: '2.4" LCD 320×240', w: 320, h: 240 },
  'lcd-240x240': { name: 'Square LCD 240×240', w: 240, h: 240 },
  'wide-800': { name: '5-7" LCD 800×480', w: 800, h: 480 },
  'wide-1024': { name: '7" LCD 1024×600', w: 1024, h: 600 },
  'bar-1280': { name: 'Bar LCD 1280×400', w: 1280, h: 400 },
  'bar-1920': { name: 'Bar LCD 1920×480 (8.8")', w: 1920, h: 480 },
  'fhd': { name: 'Full HD 1920×1080', w: 1920, h: 1080 },
  'qhd-1440': { name: 'Monitor 2560×1440', w: 2560, h: 1440, mon: true },
  'uhd-4k': { name: 'Monitor 4K 3840×2160', w: 3840, h: 2160, mon: true },
  'portrait-1080': { name: 'Monitor portrait 1080×1920', w: 1080, h: 1920, mon: true },
  'overlay': { name: 'Overlay 1080p (transparent)', w: 1920, h: 1080, overlay: true },
  'overlay-1440': { name: 'Overlay 1440p (transparent)', w: 2560, h: 1440, overlay: true },
  'overlay-4k': { name: 'Overlay 4K (transparent)', w: 3840, h: 2160, overlay: true },
};
/* ATG handwritten signature (original artwork, see assets/) */
const ATG_SIG_D = 'M236.2,218.4C236.2,218.2 237.9,218.9 236.2,218.4C234.5,217.9 229.5,216.3 226.0,215.5C222.5,214.8 218.8,214.2 215.0,213.8C211.2,213.4 207.3,213.2 203.4,213.1C199.4,213.0 195.3,213.0 191.2,213.4C187.1,213.7 183.0,214.5 178.9,215.4C174.8,216.3 170.7,217.5 166.6,218.8C162.6,220.2 158.6,221.8 154.7,223.5C150.8,225.3 146.9,227.3 143.2,229.6C139.5,231.8 135.9,234.3 132.5,237.0C129.1,239.8 125.9,242.7 122.9,246.0C119.9,249.2 117.1,252.7 114.7,256.5C112.2,260.3 110.1,264.4 108.4,268.7C106.7,273.0 105.4,278.1 104.7,282.4C104.0,286.7 104.0,290.6 104.3,294.5C104.5,298.4 105.3,302.1 106.3,305.6C107.4,309.1 109.0,312.4 110.7,315.4C112.5,318.4 114.7,321.2 117.1,323.6C119.4,325.9 122.1,328.0 124.9,329.7C127.6,331.5 130.5,332.9 133.5,334.0C136.4,335.1 139.5,335.9 142.5,336.4C145.6,337.0 148.6,337.2 151.7,337.3C154.8,337.4 157.9,337.1 161.0,336.9C164.1,336.8 167.2,336.7 170.4,336.3C173.6,335.8 176.8,335.1 180.0,334.1C183.3,333.2 186.5,331.9 189.7,330.4C193.0,328.9 196.9,326.6 199.3,325.1C201.8,323.6 202.7,322.7 204.2,321.3C205.8,319.8 207.4,318.2 208.9,316.4C210.4,314.6 211.9,312.6 213.3,310.6C214.8,308.5 216.2,306.2 217.6,303.8C219.0,301.5 220.3,299.0 221.6,296.4C223.0,293.7 224.2,291.0 225.5,288.2C226.7,285.3 227.9,282.4 229.1,279.3C230.2,276.3 231.3,273.2 232.3,270.0C233.4,266.7 234.3,263.4 235.2,260.1C236.0,256.7 236.9,253.3 237.7,249.9C238.5,246.4 239.2,242.9 239.9,239.4C240.6,235.9 241.1,232.3 241.7,228.8C242.4,225.2 243.3,219.9 243.6,218.1C243.9,216.3 243.8,218.1 243.6,218.1C243.4,218.1 242.6,217.9 242.4,217.9C242.2,217.9 242.8,216.1 242.4,217.9C242.0,219.7 241.1,225.0 240.3,228.4C239.4,231.9 238.4,235.4 237.5,238.8C236.5,242.3 235.5,245.7 234.5,249.0C233.5,252.4 232.4,255.7 231.3,258.9C230.2,262.2 229.0,265.3 227.9,268.4C226.7,271.5 225.6,274.6 224.4,277.5C223.3,280.5 222.1,283.4 220.9,286.2C219.7,288.9 218.4,291.6 217.2,294.1C215.9,296.6 214.6,299.1 213.3,301.3C212.0,303.6 210.6,305.7 209.2,307.7C207.9,309.7 206.5,311.5 205.1,313.2C203.7,314.8 202.3,316.3 200.9,317.6C199.5,318.9 198.9,319.5 196.7,320.9C194.4,322.3 190.6,324.5 187.6,325.9C184.6,327.3 181.6,328.5 178.6,329.4C175.6,330.3 172.6,330.9 169.7,331.3C166.8,331.7 163.8,332.0 161.1,331.8C158.3,331.5 155.6,330.6 153.1,329.7C150.7,328.8 148.3,327.5 146.3,326.2C144.2,324.9 142.3,323.4 140.7,321.8C139.0,320.2 137.6,318.4 136.4,316.7C135.2,314.9 134.2,313.1 133.3,311.2C132.5,309.4 131.8,307.5 131.2,305.6C130.6,303.6 130.2,301.7 129.9,299.6C129.5,297.5 129.3,295.3 129.2,293.0C129.1,290.6 129.0,288.4 129.3,285.6C129.6,282.8 130.2,279.3 131.0,276.2C131.8,273.2 132.8,270.1 134.1,267.2C135.4,264.2 136.9,261.3 138.7,258.4C140.5,255.6 142.6,252.8 144.9,250.1C147.2,247.4 149.8,244.8 152.5,242.4C155.2,240.0 158.2,237.7 161.4,235.6C164.5,233.4 167.8,231.4 171.2,229.7C174.6,227.9 178.1,226.2 181.7,224.8C185.3,223.4 189.0,222.3 192.7,221.2C196.4,220.0 200.1,218.9 203.8,218.2C207.5,217.5 211.2,217.1 214.9,217.0C218.6,216.8 222.2,217.0 225.7,217.4C229.2,217.9 234.1,219.2 235.8,219.6C237.5,219.9 235.8,219.8 235.8,219.6C235.9,219.4 236.1,218.6 236.2,218.4Z M229.5,217.6C225.0,218.8 229.3,223.1 229.2,225.9C229.1,228.8 229.0,231.7 228.8,234.6C228.7,237.5 228.5,240.5 228.3,243.5C228.1,246.5 227.9,249.6 227.7,252.6C227.5,255.7 227.2,258.7 227.0,261.7C226.8,264.8 226.5,267.8 226.3,270.8C226.0,273.8 225.7,276.8 225.5,279.7C225.2,282.7 224.9,285.6 224.6,288.4C224.4,291.2 224.1,294.0 223.8,296.7C223.5,299.4 223.3,302.0 223.0,304.5C222.7,307.1 222.4,309.5 222.2,311.8C221.9,314.2 221.7,316.3 221.4,318.5C221.2,320.6 220.6,322.4 220.6,324.9C220.6,327.4 220.3,330.8 221.5,333.3C222.7,335.8 225.1,338.7 227.5,340.1C229.9,341.5 233.4,341.6 235.9,341.5C238.4,341.5 240.4,340.3 242.5,339.9C244.6,339.5 246.3,339.6 248.4,339.1C250.5,338.7 252.8,338.1 255.2,337.1C257.5,336.2 260.1,334.9 262.7,333.3C265.4,331.7 268.1,329.8 271.0,327.5C273.9,325.2 276.9,322.6 280.0,319.6C283.1,316.6 286.3,313.2 289.7,309.4C293.0,305.7 296.4,301.5 300.0,297.0C303.5,292.4 307.1,287.3 310.8,281.9C314.6,276.5 320.6,267.3 322.5,264.3C324.4,261.4 322.7,264.4 322.5,264.3C322.3,264.2 321.7,263.8 321.5,263.7C321.3,263.6 323.5,260.8 321.5,263.7C319.5,266.6 313.6,275.8 309.7,281.1C305.8,286.4 301.9,291.2 298.2,295.5C294.5,299.9 290.9,303.9 287.5,307.4C284.0,311.0 280.7,314.1 277.5,316.9C274.3,319.6 271.3,322.0 268.4,324.0C265.5,326.1 262.8,327.7 260.3,329.1C257.8,330.5 255.4,331.6 253.3,332.5C251.2,333.3 249.2,334.0 247.5,334.2C245.8,334.5 244.0,334.7 243.0,334.0C242.0,333.4 241.3,331.4 241.5,330.2C241.7,329.1 243.2,327.6 244.1,327.1C245.0,326.6 246.4,327.2 247.0,327.2C247.5,327.2 247.2,328.0 247.4,327.1C247.6,326.2 247.8,323.7 248.0,321.6C248.3,319.6 248.6,317.2 248.8,314.9C249.1,312.5 249.4,310.0 249.7,307.4C249.9,304.9 250.2,302.2 250.5,299.5C250.8,296.7 251.1,293.9 251.4,291.0C251.7,288.1 251.9,285.2 252.2,282.2C252.5,279.2 252.8,276.2 253.0,273.1C253.3,270.1 253.6,267.0 253.8,263.9C254.1,260.8 254.3,257.7 254.5,254.6C254.8,251.5 255.0,248.3 255.2,245.3C255.4,242.2 255.6,239.1 255.7,236.1C255.9,233.0 256.1,230.0 256.2,227.1C256.3,224.1 260.9,220.0 256.5,218.4C252.0,216.8 234.1,216.3 229.5,217.6ZM229.5,218.0a13.5,13.5 0 1,0 27.0,0a13.5,13.5 0 1,0 -27.0,0Z M342.0,89.6C337.3,92.2 341.7,100.5 341.5,106.1C341.2,111.8 341.0,117.7 340.7,123.6C340.4,129.6 340.1,135.7 339.8,141.9C339.5,148.0 339.2,154.3 338.8,160.6C338.4,166.9 338.0,173.2 337.7,179.6C337.3,185.9 336.9,192.3 336.4,198.6C336.0,204.9 335.6,211.2 335.2,217.5C334.8,223.7 334.3,229.9 333.9,236.0C333.5,242.0 333.0,248.0 332.6,253.8C332.2,259.7 331.8,265.4 331.4,270.9C331.0,276.4 330.6,281.8 330.2,286.9C329.8,292.1 329.4,297.0 329.1,301.7C328.7,306.4 328.3,311.4 328.1,315.0C327.9,318.6 327.6,320.4 328.0,323.1C328.4,325.8 329.1,328.7 330.2,331.2C331.3,333.7 333.0,336.1 334.8,338.0C336.7,339.9 339.0,341.4 341.2,342.5C343.5,343.7 346.0,344.3 348.3,344.7C350.6,345.1 352.9,345.1 355.2,345.1C357.4,345.0 359.5,344.6 361.7,344.4C363.8,344.2 365.9,344.2 368.1,343.9C370.4,343.6 372.7,343.2 375.0,342.5C377.4,341.9 379.8,341.0 382.3,339.9C384.8,338.8 387.4,337.5 389.9,336.0C392.5,334.4 395.1,332.6 397.7,330.6C400.4,328.6 404.0,325.4 405.7,323.8C407.4,322.3 407.3,322.2 408.1,321.4C408.9,320.6 409.7,319.8 410.4,319.0C411.2,318.1 412.0,317.3 412.8,316.4C413.5,315.6 414.3,314.7 415.1,313.9C415.9,313.0 416.7,312.1 417.4,311.2C418.2,310.3 418.9,309.3 419.6,308.4C420.3,307.4 421.0,306.4 421.8,305.4C422.5,304.4 423.2,303.4 423.9,302.4C424.6,301.4 425.3,300.4 426.0,299.3C426.7,298.3 427.4,297.2 428.1,296.2C428.8,295.1 429.5,294.0 430.2,292.9C430.8,291.8 431.5,290.6 432.2,289.5C432.9,288.5 434.1,286.9 434.5,286.4C434.9,285.8 434.6,286.5 434.5,286.4C434.3,286.2 433.7,285.8 433.5,285.6C433.4,285.5 433.9,285.1 433.5,285.6C433.1,286.2 432.0,287.8 431.2,288.8C430.4,289.9 429.5,290.8 428.6,291.7C427.8,292.7 426.9,293.7 426.1,294.6C425.2,295.5 424.4,296.5 423.5,297.4C422.7,298.3 421.9,299.2 421.0,300.1C420.2,301.0 419.4,301.9 418.5,302.8C417.7,303.7 416.9,304.5 416.1,305.4C415.3,306.2 414.4,307.1 413.6,307.9C412.9,308.8 412.1,309.7 411.4,310.5C410.6,311.4 409.8,312.2 409.1,313.1C408.3,313.9 407.6,314.7 406.8,315.5C406.0,316.3 405.3,317.1 404.5,317.9C403.8,318.7 403.9,318.7 402.3,320.2C400.7,321.6 397.2,324.7 394.7,326.6C392.2,328.6 389.7,330.2 387.3,331.7C384.9,333.1 382.6,334.3 380.3,335.3C378.0,336.3 375.8,337.1 373.7,337.7C371.6,338.3 369.5,338.7 367.6,338.9C365.7,339.0 363.7,339.1 362.1,338.6C360.5,338.1 359.0,337.0 357.9,336.0C356.8,334.9 356.0,333.5 355.4,332.3C354.9,331.1 354.8,329.8 354.8,328.6C354.7,327.5 355.0,326.5 355.1,325.6C355.3,324.7 355.5,324.1 355.6,323.2C355.7,322.4 355.7,321.8 355.8,320.8C355.8,319.7 355.7,319.8 355.9,317.0C356.1,314.2 356.6,308.4 356.9,303.8C357.3,299.1 357.6,294.1 358.0,289.0C358.4,283.9 358.8,278.5 359.2,273.0C359.6,267.4 360.0,261.7 360.5,255.9C360.9,250.0 361.3,244.0 361.7,237.9C362.2,231.8 362.6,225.6 363.0,219.4C363.5,213.1 363.9,206.8 364.3,200.4C364.7,194.1 365.1,187.7 365.5,181.3C365.9,174.9 366.3,168.5 366.7,162.2C367.1,155.9 367.4,149.5 367.7,143.3C368.1,137.1 368.4,131.0 368.7,124.9C368.9,118.9 369.2,113.0 369.4,107.2C369.6,101.5 374.6,93.4 370.0,90.4C365.4,87.5 346.8,86.9 342.0,89.6ZM342.0,90.0a14.0,14.0 0 1,0 28.0,0a14.0,14.0 0 1,0 -28.0,0Z M262.2,201.0C262.3,201.3 259.3,201.5 262.2,201.0C265.1,200.5 273.2,198.9 279.5,198.0C285.7,197.1 292.6,196.4 299.8,195.7C307.1,195.0 314.8,194.3 322.9,193.6C331.0,192.9 339.6,192.2 348.5,191.6C357.4,191.0 366.7,190.5 376.3,189.9C385.9,189.4 395.9,188.8 406.1,188.3C416.3,187.8 426.9,187.2 437.7,186.8C448.4,186.4 459.5,186.0 470.7,185.7C481.9,185.4 493.4,185.2 505.0,185.1C516.6,184.9 528.5,184.9 540.4,184.9C552.2,185.0 564.3,185.1 576.4,185.3C588.5,185.5 600.8,185.8 613.0,186.2C625.2,186.6 640.9,187.4 649.8,187.7C658.7,188.1 660.9,188.2 666.4,188.2C671.8,188.3 677.2,188.2 682.5,187.9C687.8,187.6 693.0,187.2 698.1,186.7C703.2,186.1 708.2,185.5 713.2,184.6C718.1,183.8 722.9,182.8 727.6,181.7C732.3,180.6 736.9,179.4 741.4,178.0C745.8,176.6 750.2,175.1 754.4,173.4C758.7,171.7 762.8,169.9 766.7,167.9C770.7,166.0 774.6,163.9 778.3,161.7C781.9,159.4 785.5,157.1 788.9,154.6C792.3,152.0 795.5,149.4 798.6,146.6C801.7,143.8 804.6,140.9 807.3,137.8C810.1,134.7 813.3,130.7 815.1,128.1C816.9,125.6 817.3,124.3 818.1,122.5C818.9,120.7 819.5,118.9 820.0,117.1C820.4,115.3 820.6,113.6 820.7,111.9C820.8,110.2 820.8,108.6 820.5,107.0C820.3,105.4 820.0,103.9 819.4,102.5C818.9,101.1 818.1,99.8 817.2,98.6C816.4,97.4 815.4,96.4 814.3,95.5C813.3,94.6 812.1,93.8 810.9,93.2C809.7,92.6 808.4,92.1 807.1,91.8C805.8,91.5 804.5,91.3 803.2,91.3C801.9,91.4 800.5,91.5 799.2,91.9C797.9,92.2 796.7,92.7 795.4,93.2C794.1,93.8 792.2,94.8 791.5,95.1C790.9,95.4 791.4,94.8 791.5,95.1C791.7,95.4 792.3,96.6 792.5,96.9C792.6,97.2 791.9,97.2 792.5,96.9C793.1,96.6 794.9,95.5 796.1,95.1C797.2,94.8 798.5,94.7 799.6,94.7C800.7,94.7 801.8,94.9 802.8,95.2C803.8,95.4 804.7,95.8 805.6,96.2C806.4,96.7 807.2,97.2 807.9,97.8C808.7,98.4 809.3,99.1 809.9,99.9C810.4,100.6 810.9,101.4 811.3,102.3C811.7,103.2 812.1,104.1 812.4,105.0C812.7,106.0 813.0,107.0 813.1,108.1C813.3,109.1 813.3,110.3 813.3,111.5C813.2,112.7 813.0,114.0 812.7,115.3C812.3,116.7 811.9,118.1 811.2,119.5C810.6,120.9 810.5,121.6 808.9,123.9C807.3,126.1 804.3,129.9 801.8,132.8C799.2,135.7 796.5,138.4 793.6,141.0C790.7,143.7 787.6,146.2 784.4,148.5C781.2,150.9 777.9,153.1 774.4,155.3C770.9,157.4 767.2,159.4 763.4,161.2C759.7,163.1 755.7,164.8 751.7,166.4C747.6,168.0 743.4,169.5 739.1,170.8C734.8,172.2 730.4,173.4 725.9,174.4C721.3,175.5 716.7,176.4 711.9,177.2C707.1,178.0 702.3,178.7 697.3,179.2C692.3,179.8 687.3,180.2 682.1,180.4C677.0,180.7 671.7,180.8 666.4,180.7C661.1,180.7 659.0,180.6 650.2,180.3C641.3,179.9 625.5,179.1 613.2,178.7C601.0,178.3 588.7,178.0 576.6,177.8C564.4,177.6 552.3,177.5 540.4,177.4C528.4,177.4 516.6,177.4 504.9,177.6C493.3,177.7 481.8,177.9 470.5,178.2C459.3,178.5 448.2,178.9 437.4,179.3C426.6,179.7 416.0,180.2 405.7,180.8C395.4,181.4 385.4,182.1 375.8,182.9C366.2,183.7 356.9,184.7 348.0,185.6C339.1,186.6 330.5,187.6 322.4,188.7C314.3,189.7 306.6,190.9 299.3,192.0C292.1,193.2 285.4,194.6 279.1,195.7C272.8,196.9 264.7,198.5 261.8,199.0C258.9,199.6 261.7,198.7 261.8,199.0C261.9,199.3 262.1,200.7 262.2,201.0Z M520.2,213.4C520.2,213.2 521.4,213.7 520.2,213.4C518.9,213.1 515.2,212.0 512.6,211.5C510.0,211.0 507.4,210.7 504.7,210.4C502.0,210.2 499.2,209.9 496.3,209.9C493.4,210.0 490.3,210.0 487.3,210.6C484.4,211.2 481.4,212.3 478.5,213.6C475.7,214.8 472.8,216.4 470.0,218.1C467.3,219.9 464.5,221.9 462.0,224.2C459.4,226.4 456.9,228.9 454.6,231.6C452.4,234.3 450.2,237.2 448.2,240.3C446.3,243.4 444.5,246.8 442.9,250.3C441.4,253.8 440.0,257.5 438.9,261.3C437.8,265.1 436.9,269.1 436.4,273.3C435.8,277.4 435.5,281.9 435.5,286.0C435.5,290.1 435.9,294.0 436.6,297.8C437.4,301.5 438.5,305.1 439.9,308.5C441.3,311.8 443.1,315.0 445.1,317.8C447.2,320.6 449.5,323.2 452.0,325.5C454.4,327.7 457.2,329.6 459.9,331.3C462.7,332.9 465.7,334.2 468.6,335.2C471.6,336.2 474.6,336.9 477.6,337.4C480.6,337.8 483.7,338.0 486.7,338.0C489.7,338.0 492.6,337.7 495.6,337.4C498.6,337.2 501.6,337.0 504.6,336.5C507.7,335.9 510.7,335.1 513.7,333.9C516.8,332.8 519.8,331.5 522.8,329.8C525.7,328.1 529.2,325.7 531.5,324.0C533.9,322.2 535.1,320.9 536.7,319.1C538.3,317.4 539.9,315.5 541.3,313.6C542.8,311.6 544.2,309.5 545.6,307.3C546.9,305.1 548.2,302.7 549.4,300.3C550.6,297.9 551.7,295.4 552.8,292.8C553.9,290.2 554.9,287.5 555.9,284.7C556.9,282.0 557.9,279.1 558.7,276.2C559.6,273.3 560.4,270.3 561.1,267.2C561.8,264.2 562.5,261.0 563.1,257.9C563.7,254.7 564.2,251.4 564.7,248.2C565.2,244.9 565.7,241.6 566.1,238.3C566.6,235.0 566.9,231.6 567.3,228.2C567.7,224.9 568.4,219.8 568.6,218.1C568.8,216.4 568.8,218.1 568.6,218.1C568.4,218.1 567.6,217.9 567.4,217.9C567.2,217.9 567.7,216.2 567.4,217.9C567.1,219.6 566.4,224.7 565.8,228.0C565.2,231.3 564.4,234.6 563.7,237.9C563.0,241.1 562.3,244.4 561.5,247.6C560.7,250.7 560.0,253.9 559.1,257.0C558.3,260.0 557.4,263.1 556.6,266.0C555.7,269.0 554.8,271.9 554.0,274.8C553.1,277.6 552.2,280.4 551.2,283.1C550.3,285.7 549.3,288.4 548.2,290.9C547.2,293.4 546.1,295.8 544.9,298.1C543.7,300.4 542.5,302.6 541.3,304.7C540.0,306.8 538.7,308.7 537.3,310.6C536.0,312.4 534.5,314.1 533.0,315.7C531.6,317.3 530.6,318.4 528.5,320.0C526.3,321.6 523.1,323.9 520.3,325.4C517.6,327.0 514.8,328.2 512.0,329.3C509.2,330.3 506.5,331.0 503.7,331.6C500.9,332.1 498.2,332.5 495.5,332.4C492.9,332.3 490.2,331.6 487.8,330.8C485.3,330.0 483.0,328.8 480.9,327.5C478.8,326.3 476.9,324.8 475.2,323.3C473.4,321.7 471.9,320.0 470.5,318.2C469.1,316.5 467.9,314.6 466.9,312.7C465.8,310.8 465.0,308.9 464.2,306.9C463.4,304.8 462.8,302.7 462.2,300.6C461.7,298.4 461.3,296.1 461.0,293.7C460.7,291.2 460.5,288.9 460.5,286.0C460.5,283.1 460.7,279.4 461.0,276.3C461.3,273.2 461.8,270.2 462.4,267.3C463.1,264.4 463.8,261.6 464.7,258.8C465.6,256.1 466.6,253.5 467.7,251.0C468.8,248.5 470.1,246.0 471.4,243.7C472.7,241.4 474.2,239.2 475.7,237.1C477.2,235.0 478.9,233.0 480.6,231.1C482.3,229.3 484.1,227.5 486.0,225.9C487.9,224.3 489.8,222.9 491.8,221.4C493.9,219.9 495.8,218.3 498.0,217.1C500.2,215.9 502.6,214.7 505.0,214.1C507.4,213.5 509.9,213.3 512.4,213.4C514.9,213.5 518.6,214.4 519.8,214.6C521.1,214.8 519.8,214.8 519.8,214.6C519.9,214.4 520.1,213.6 520.2,213.4Z M554.5,218.3C550.1,221.5 554.8,230.8 554.9,236.9C554.9,243.1 555.0,249.1 555.0,255.1C555.0,261.1 555.0,267.0 555.0,272.8C554.9,278.6 554.8,284.4 554.7,290.0C554.6,295.6 554.4,301.2 554.3,306.6C554.1,312.0 553.9,317.4 553.7,322.6C553.4,327.8 553.2,332.9 552.9,337.8C552.6,342.8 552.3,347.7 551.9,352.4C551.6,357.1 551.2,361.6 550.8,366.1C550.4,370.5 550.0,374.8 549.5,378.9C549.1,383.0 548.6,387.0 548.1,390.8C547.7,394.6 547.1,398.3 546.6,401.7C546.1,405.1 545.6,408.3 545.0,411.5C544.4,414.7 543.9,417.8 543.2,420.7C542.5,423.7 541.6,426.4 540.6,429.1C539.6,431.9 538.4,434.5 537.1,437.1C535.7,439.7 534.3,442.2 532.6,444.5C531.0,446.9 529.1,449.2 527.2,451.4C525.2,453.6 523.1,455.6 520.8,457.5C518.6,459.4 516.2,461.2 513.7,462.8C511.1,464.3 508.5,465.8 505.7,466.9C502.9,468.1 500.0,469.1 497.1,469.7C494.1,470.3 491.0,470.6 488.0,470.5C484.9,470.4 481.9,469.9 478.9,469.2C475.9,468.5 472.9,467.6 469.9,466.4C467.0,465.1 463.6,463.3 461.3,461.9C459.0,460.5 457.8,459.3 456.3,458.0C454.8,456.7 453.4,455.3 452.3,453.9C451.2,452.5 450.3,451.1 449.5,449.7C448.7,448.2 448.1,446.8 447.7,445.4C447.3,444.0 447.0,442.6 446.9,441.3C446.8,440.0 446.8,438.6 447.0,437.4C447.2,436.1 447.5,434.9 448.0,433.8C448.5,432.6 449.1,431.5 449.8,430.5C450.6,429.5 451.5,428.5 452.5,427.6C453.6,426.7 454.7,425.9 456.0,425.3C457.4,424.6 458.8,424.0 460.4,423.5C462.1,423.1 463.8,422.7 465.7,422.6C467.6,422.4 470.9,422.6 471.9,422.6C473.0,422.6 471.9,423.5 471.9,422.6C472.0,421.7 472.0,418.3 472.1,417.4C472.1,416.5 473.2,417.4 472.1,417.4C470.9,417.4 467.4,417.4 465.2,417.6C463.1,417.8 461.0,418.2 459.1,418.7C457.2,419.3 455.4,420.0 453.7,420.8C452.1,421.7 450.6,422.7 449.3,423.8C448.0,424.9 446.8,426.2 445.8,427.5C444.8,428.9 444.0,430.3 443.4,431.9C442.8,433.4 442.3,435.0 442.1,436.7C441.8,438.3 441.8,440.0 441.9,441.7C442.1,443.4 442.4,445.2 442.9,446.9C443.4,448.6 444.2,450.3 445.1,452.0C446.0,453.7 447.1,455.4 448.4,457.0C449.7,458.6 451.2,460.2 452.9,461.8C454.6,463.3 456.2,464.6 458.7,466.1C461.2,467.7 464.9,469.6 468.0,471.0C471.2,472.3 474.5,473.3 477.8,474.1C481.0,474.8 484.4,475.2 487.7,475.5C491.0,475.8 494.3,475.8 497.7,475.8C501.0,475.8 504.4,475.7 507.8,475.3C511.2,474.8 514.7,474.2 518.1,473.3C521.5,472.4 524.9,471.2 528.2,469.8C531.5,468.3 534.8,466.6 537.9,464.7C541.0,462.7 544.1,460.4 547.0,457.9C549.9,455.4 552.7,452.7 555.2,449.7C557.7,446.6 560.1,443.3 562.2,439.8C564.2,436.3 566.1,432.5 567.6,428.6C569.1,424.7 570.1,420.3 571.0,416.5C571.9,412.7 572.3,409.6 572.9,405.9C573.5,402.2 574.1,398.3 574.7,394.3C575.2,390.3 575.7,386.1 576.2,381.8C576.7,377.5 577.1,373.1 577.6,368.5C578.0,363.9 578.4,359.2 578.8,354.4C579.1,349.5 579.5,344.5 579.8,339.4C580.1,334.3 580.4,329.1 580.6,323.8C580.8,318.5 581.1,313.0 581.2,307.5C581.4,301.9 581.6,296.3 581.7,290.5C581.8,284.8 581.9,279.0 581.9,273.0C582.0,267.1 582.0,261.1 582.0,255.0C582.0,248.9 581.9,242.8 581.9,236.6C581.8,230.3 586.1,220.8 581.5,217.7C576.9,214.7 558.9,215.1 554.5,218.3ZM554.5,218.0a13.5,13.5 0 1,0 27.0,0a13.5,13.5 0 1,0 -27.0,0Z M471.6,423.2C471.5,424.3 469.5,422.8 471.6,423.2C473.7,423.6 480.1,424.6 484.2,425.8C488.3,427.0 492.2,428.6 496.3,430.4C500.3,432.2 504.4,434.3 508.6,436.6C512.8,438.8 517.0,441.4 521.4,444.0C525.8,446.6 530.4,449.4 535.1,452.3C539.9,455.2 544.8,458.2 550.0,461.2C555.2,464.1 560.6,467.2 566.3,470.1C572.0,473.1 577.9,476.0 584.3,478.8C590.6,481.5 597.2,484.2 604.3,486.7C611.3,489.1 618.7,491.4 626.6,493.4C634.5,495.4 642.7,497.2 651.4,498.6C660.2,500.0 669.4,501.1 679.2,501.8C688.9,502.4 701.4,502.5 710.0,502.6C718.6,502.7 723.8,502.4 730.7,502.2C737.5,502.0 744.2,501.8 750.9,501.4C757.6,501.1 764.3,500.6 770.8,500.0C777.4,499.4 783.9,498.8 790.3,497.9C796.7,497.1 803.0,496.1 809.2,494.9C815.5,493.8 821.6,492.6 827.7,491.2C833.8,489.8 839.7,488.2 845.6,486.5C851.5,484.8 857.3,483.0 863.0,481.0C868.7,479.0 874.3,476.9 879.8,474.6C885.3,472.2 890.6,469.7 895.9,467.1C901.2,464.5 906.3,461.6 911.4,458.7C916.5,455.7 921.5,452.6 926.4,449.3C931.2,446.0 938.2,440.5 940.6,438.8C943.0,437.0 940.8,439.1 940.6,438.8C940.4,438.5 939.6,437.5 939.4,437.2C939.2,436.9 941.7,435.5 939.4,437.2C937.0,438.9 930.1,444.4 925.2,447.7C920.4,450.9 915.5,454.1 910.4,456.9C905.4,459.8 900.2,462.5 894.9,465.0C889.6,467.5 884.2,469.8 878.7,471.9C873.2,474.0 867.6,476.0 861.9,477.8C856.3,479.7 850.5,481.3 844.6,482.9C838.8,484.4 832.8,485.8 826.8,487.0C820.8,488.3 814.6,489.4 808.4,490.4C802.3,491.3 796.0,492.2 789.6,493.0C783.3,493.7 776.9,494.4 770.4,495.0C763.9,495.6 757.3,496.1 750.7,496.4C744.0,496.8 737.3,497.1 730.5,497.2C723.8,497.4 718.5,497.7 710.0,497.4C701.6,497.1 689.2,496.6 679.7,495.7C670.1,494.7 661.2,493.3 652.7,491.7C644.2,490.1 636.2,488.1 628.6,485.9C621.0,483.8 613.9,481.3 607.2,478.8C600.4,476.2 594.1,473.4 588.0,470.6C581.9,467.8 576.2,464.8 570.6,461.8C565.1,458.9 559.9,455.8 554.8,452.8C549.8,449.9 544.9,446.8 540.2,444.0C535.4,441.1 530.9,438.3 526.3,435.7C521.8,433.1 517.3,430.5 512.9,428.3C508.4,426.1 504.0,424.0 499.6,422.4C495.1,420.8 490.6,419.4 486.0,418.5C481.5,417.5 474.7,417.1 472.4,416.8C470.1,416.5 472.5,415.7 472.4,416.8C472.2,417.9 471.8,422.1 471.6,423.2Z';
const TYPES = {
  number: { name: 'Big number', w: 200, h: 110, src: 'fps', label: 'FPS' },
  gauge: { name: 'Ring gauge', w: 150, h: 150, src: 'gpu_temp', label: 'GPU', opts: { center: true } },
  bar: { name: 'Bar', w: 240, h: 40, src: 'cpu_load', label: 'CPU' },
  graph: { name: 'Graph', w: 300, h: 110, src: 'frametime', label: 'Frame time' },
  tile: { name: 'Stat tile', w: 150, h: 90, src: 'gpu_load', label: 'GPU load' },
  text: { name: 'Text', w: 200, h: 40, label: 'My rig', role: 'text' },
  clock: { name: 'Clock', w: 200, h: 80, role: 'text' },
  sig: { name: 'ATG signature', w: 150, h: 44, label: 'ATG', role: 'primary' },
  image: { name: 'Image / logo', w: 100, h: 100 },
  media: { name: 'Pictures / video / slideshow', w: 320, h: 200 },
  web: { name: 'Web page', w: 400, h: 260 },
  launch: { name: 'App shortcuts', w: 320, h: 70 },
  stopwatch: { name: 'Stopwatch', w: 220, h: 90 },
  notes: { name: 'Notes', w: 280, h: 160 },
  twitch: { name: 'Twitch chat', w: 320, h: 260 },
  calendar: { name: 'Calendar', w: 300, h: 180 },
  ring2: { name: 'Dual ring', w: 260, h: 260, src: 'cpu_load', label: 'CPU', opts: { src2: 'cpu_temp', label2: 'TEMP', center: true } },
  frame: { name: 'Frame', w: 240, h: 160, label: '', role: 'primary' },
  hwname: { name: 'CPU / GPU name', w: 300, h: 60, label: 'Processor', role: 'primary', opts: { part: 'cpu' } },
};
let L, mode = 'edit', sel = null, drag = null, scale = 1, EDITOK = false, msel = new Set();
const undo = [];
let lastSnap = 0;
const snap = (force) => { const now = Date.now(); if (!force && now - lastSnap < 700) return; lastSnap = now; undo.push(JSON.stringify(L)); if (undo.length > 60) undo.shift(); };
const byId = (id) => L.widgets.find((w) => w.id === id);
function mk(type, x, y, w, h, extra = {}) { const T = TYPES[type]; return { id: rid(), type, x, y, w, h, src: T.src, label: T.label, role: T.role || 'auto', fs: 1, opts: { ...(T.opts || {}) }, ...extra }; }
const mkTheme = (preset, font, bg, glow = .5, radius = 14) => ({ pal: { ...PRESETS[preset] }, font, bg, glow, radius });

/* Kokpit palette (OZ-025): gunmetal surfaces, warm text, ice / violet / ember data colours, no blue ground. Status colours are the only extras. */
const KP = { bg: '#151518', surface: '#1C1C20', line: '#2B2B31', text: '#ECEAE4', muted: '#9C988F', ice: '#2FD3F5', violet: '#9D7BFF', ember: '#FFA83A', ok: '#67D58F', warn: '#FFD25E', bad: '#FF5D4D' };
const kpTheme = (primary, secondary, accent, bg = 'solid', glow = .2, radius = 8) => ({ pal: { bg: KP.bg, surface: KP.surface, text: KP.text, muted: KP.muted, primary: KP[primary], secondary: KP[secondary], accent: KP[accent], ok: KP.ok, warn: KP.warn, bad: KP.bad }, font: 'Bahnschrift', bg, glow, radius });
const mkGen = (base, scheme, dark, font, bg, glow = .5, radius = 14, over = {}) => ({ pal: fixPalette(tuneStatus({ ...genPalette(base, scheme, dark), ...over })), font, bg, glow, radius });

/* ---- corner overlay (group of widgets tagged opts.og, moved/scaled as one) ---- */
const OVL_MUL = { S: .8, M: 1, L: 1.3 };
const OVL_DEV = { '1920x1080': 'overlay', '2560x1440': 'overlay-1440', '3840x2160': 'overlay-4k' };
function ovlGroup(kind) {
  if (kind === 'detailed') return { w: 340, h: 156, items: [
    ['number', 0, 0, 156, 90, { src: 'fps', label: 'FPS' }],
    ['number', 168, 0, 172, 30, { src: 'gpu_temp', label: 'GPU', opts: { inline: true } }],
    ['number', 168, 30, 172, 30, { src: 'cpu_temp', label: 'CPU', opts: { inline: true } }],
    ['number', 168, 60, 172, 30, { src: 'fps_1low', label: '1% low', opts: { inline: true } }],
    ['graph', 0, 98, 340, 58, { src: 'frametime', label: 'Frame ms', fs: 1.15 }],
  ] };
  return { w: 640, h: 44, items: [
    ['number', 0, 0, 140, 44, { src: 'fps', label: 'FPS', opts: { inline: true } }],
    ['number', 156, 0, 170, 44, { src: 'gpu_temp', label: 'GPU', opts: { inline: true } }],
    ['number', 342, 0, 170, 44, { src: 'cpu_temp', label: 'CPU', opts: { inline: true } }],
    ['number', 528, 0, 112, 44, { src: 'fps_1low', label: '1%', opts: { inline: true } }],
  ] };
}
function ovlTemplate(W, H, corner = 'TL', size = 'M', kind = 'compact') {
  const s = H / 1080, m = Math.round(24 * H / 1080), g = ovlGroup(kind), x0 = m, y0 = m;
  return { name: kind === 'detailed' ? 'Corner Detailed' : 'Corner Compact', device: OVL_DEV[W + 'x' + H] || 'overlay', theme: kind === 'detailed' ? kpTheme('ice', 'violet', 'ember', 'solid', .3, 8) : kpTheme('ember', 'ice', 'violet', 'solid', .3, 8), snap: 2, backdrop: true, anim: true, ovl: { ...OVL_DEF(), anchor: { TL: 'tl', TR: 'tr', BL: 'bl', BR: 'br' }[corner] || 'tl', scale: OVL_MUL[size] || 1 }, widgets:
    g.items.map(([type, x, y, w, h, ex]) => mk(type, Math.round(x0 + x * s), Math.round(y0 + y * s), Math.round(w * s), Math.round(h * s), { ...ex, opts: { ...(TYPES[type].opts || {}), ...(ex.opts || {}), og: true } })) };
}
/* ---- in-game position: L.ovl = {anchor, mx, my, scale, opacity, bg}. The group (og widgets, or every widget on an overlay device) is
   moved/scaled as one by a CSS transform on #ovg, computed from the group's bounding box, so stored widget coordinates never change. ---- */
const OVPICK_ALL = ['fps', 'fps_1low', 'frametime', 'gpu_temp', 'gpu_load', 'gpu_power', 'gpu_clock', 'gpu_vram', 'cpu_temp', 'cpu_load', 'cpu_clock', 'ram', 'net_down_mbps', 'battery', 'play_time', 'clock'];
const OVPICK_DEF = ['fps', 'gpu_temp', 'cpu_temp', 'fps_1low'];
const ANCH = ['tl', 'tc', 'tr', 'ml', 'c', 'mr', 'bl', 'bc', 'br'];
const OVL_DEF = () => ({ anchor: 'tl', mx: 0, my: 0, scale: 1, opacity: 1, bg: true });   // the dark plate is on by default (OZ-026)
const cleanOvl = (o) => { const d = OVL_DEF(); if (!o || typeof o !== 'object') return null; return { anchor: ANCH.includes(o.anchor) ? o.anchor : d.anchor, mx: Math.round(num(o.mx, -1920, 1920, 0)), my: Math.round(num(o.my, -1080, 1080, 0)), scale: Math.round(num(o.scale, 0.5, 3, 1) * 100) / 100, opacity: Math.round(num(o.opacity, 0.2, 1, 1) * 100) / 100, bg: o.bg !== false, ...(Array.isArray(o.pick) ? { pick: o.pick.filter((k) => OVPICK_ALL.includes(k)).slice(0, 12) } : {}), ...(o.graph === true ? { graph: true } : {}) }; };
const isOvlLayout = (l) => !!l && (!!(DEV[l.device] || {}).overlay || (l.widgets || []).some((w) => w.opts && w.opts.og));
const OVNAME = { fps: 'FPS', fps_1low: '1% low', frametime: 'Frame time', gpu_temp: 'GPU temperature', gpu_load: 'GPU load', gpu_power: 'GPU power', gpu_clock: 'GPU clock', gpu_vram: 'VRAM', cpu_temp: 'CPU temperature', cpu_load: 'CPU load', cpu_clock: 'CPU clock', ram: 'RAM', net_down_mbps: 'Download speed', battery: 'Battery', play_time: 'Time played', clock: 'Clock' };
const OVLAB = { fps: 'FPS', fps_1low: '1%', frametime: 'MS', gpu_temp: 'GPU', gpu_load: 'GPU', gpu_power: 'GPU', gpu_clock: 'GPU', gpu_vram: 'VRAM', cpu_temp: 'CPU', cpu_load: 'CPU', cpu_clock: 'CPU', ram: 'RAM', net_down_mbps: 'NET', battery: 'BAT', play_time: 'TIME', clock: '' };
function buildIngame(l) {   // the overlay window never shows the big panel: it shows the small in-game layout in the panel's colours, with the values the player picked
  const o = TEMPLATES['Corner Compact (1080p)'](), ig = (l && l.ingame) || {}, pick = Array.isArray(ig.pick) && ig.pick.length ? ig.pick : OVPICK_DEF;
  if (pick.join() !== OVPICK_DEF.join() || ig.graph) {
    const s = 1, m = 24; let x = 0; const ws = [];
    pick.forEach((k) => { const w = k === 'clock' ? 120 : k === 'fps' ? 140 : 160; ws.push(k === 'clock' ? mk('clock', m + x, m, w, 44, { role: 'text', opts: { inline: true, og: true } }) : mk('number', m + x, m, w, 44, { src: k, label: OVLAB[k] || '', opts: { inline: true, og: true } })); x += w + 14; });
    if (ig.graph) ws.push(mk('graph', m, m + 52, Math.max(320, x - 14), 60, { src: 'frametime', label: 'Frame ms', fs: 1.1, opts: { og: true } }));
    o.widgets = ws;
  }
  if (l && l.theme && l.theme.pal) { o.theme = { ...o.theme, pal: { ...l.theme.pal } }; if (l.theme.font) o.theme.font = l.theme.font; }
  o.ovl = cleanOvl({ ...(o.ovl || OVL_DEF()), ...((l && l.ingame) || {}) }) || OVL_DEF(); o.name = 'In game'; return o;
}
function ovlWidgets(l = L) { const og = l.widgets.filter((w) => w.opts && w.opts.og); return og.length ? og : (DEV[l.device].overlay || l.ovl ? l.widgets : []); }
function ovlRescale(f) {
  const og = L.widgets.filter((w) => w.opts && w.opts.og); if (!og.length || f === 1) return;
  const bx = Math.min(...og.map((w) => w.x)), by = Math.min(...og.map((w) => w.y));
  og.forEach((w) => { w.x = Math.round(bx + (w.x - bx) * f); w.y = Math.round(by + (w.y - by) * f); w.w = Math.max(8, Math.round(w.w * f)); w.h = Math.max(8, Math.round(w.h * f)); });
}
function ovlXform(l = L) {
  const o = l.ovl, ws = ovlWidgets(l); if (!o || !ws.length) return null;
  const d = DEV[l.device], k = d.h / 1080, m = Math.round(24 * k);
  const bx = Math.min(...ws.map((w) => w.x)), by = Math.min(...ws.map((w) => w.y)), bw = Math.max(...ws.map((w) => w.x + w.w)) - bx, bh = Math.max(...ws.map((w) => w.y + w.h)) - by;
  const gw = bw * o.scale, gh = bh * o.scale, col = o.anchor === 'c' ? 'c' : o.anchor[1], row = o.anchor === 'c' ? 'm' : o.anchor[0];
  let x0 = col === 'l' ? m + o.mx * k : col === 'r' ? d.w - m - gw - o.mx * k : (d.w - gw) / 2 + o.mx * k;
  let y0 = row === 't' ? m + o.my * k : row === 'b' ? d.h - m - gh - o.my * k : (d.h - gh) / 2 + o.my * k;
  x0 = clamp(x0, Math.min(0, d.w - gw), Math.max(0, d.w - gw)); y0 = clamp(y0, Math.min(0, d.h - gh), Math.max(0, d.h - gh));
  return { x0, y0, s: o.scale, bx, by, bw, bh, gw, gh, k, m, W: d.w, H: d.h };
}
let OVX = null, ovMove = false, ovFreeze = false;
function applyOvl(g = $('ovg'), l = L) {   // moves/scales one HUD group; the real overlay stage and the settings preview both go through here
  const real = g === $('ovg'); if (!g) { OVX = null; return; }
  if (real && ovFreeze) return;
  const x = ovlXform(l); if (real) OVX = x; if (!x) return;
  g.style.transform = `translate(${x.x0}px,${x.y0}px) scale(${x.s}) translate(${-x.bx}px,${-x.by}px)`; g.style.opacity = l.ovl.opacity;
  const b = g.querySelector('.ovbg'); if (b) { b.style.cssText = `left:${x.bx - 10}px;top:${x.by - 8}px;width:${x.bw + 20}px;height:${x.bh + 16}px;border-radius:${Math.round(l.theme.radius * 0.8)}px`; b.style.display = l.ovl.bg || (real && ovMove) ? '' : 'none'; }
}
/* ---- the in-game HUD is ONE component (OZ-026): hudGroup() builds the plate + parts of a layout's overlay group. The real overlay window
   (renderAll, on the stage) and the "In game" preview in settings (hudMount, in a scaled box) both call it, so they look the same. ---- */
function withLay(lay, fn) { const k = L; L = lay; try { return fn(); } finally { L = k; } }
function wEl(w, i, lay) { const el = document.createElement('div'); el.className = 'w' + (lay === L && w.id === sel ? ' sel' : ''); el.dataset.id = w.id; el.dataset.t = w.type; el.dataset.pg = w.opts && w.opts.pg ? 1 : 0; el.style.setProperty('--i', i); el.style.zIndex = i + 1; el.innerHTML = '<div class="in"></div><div class="h"></div>'; return el; }
function hudGroup(parent, lay) {
  const grp = ovlWidgets(lay); if (!lay.ovl || !grp.length) return null;
  const g = document.createElement('div'); g.className = 'ovg'; g.innerHTML = '<div class="ovbg"></div>'; parent.appendChild(g);
  lay.widgets.forEach((w, i) => { if (!grp.includes(w)) return; const el = wEl(w, i, lay); g.appendChild(el); withLay(lay, () => place(w, el)); });
  return g;
}
const hudLayout = () => (isOvlLayout(L) ? L : buildIngame(L));
let HUDPV = null;
function hudMount(box, lay) {
  const d = DEV[lay.device] || DEV.overlay, st = document.createElement('div'); st.className = 'hudstage'; st.style.width = d.w + 'px'; st.style.height = d.h + 'px';
  const T = lay.theme, P = T.pal; ROLES.forEach((r) => st.style.setProperty('--' + r, P[r])); st.style.setProperty('--font', FONTS[T.font] || FONTS.Clean); st.style.setProperty('--radius', T.radius + 'px'); st.style.setProperty('--glow', T.glow);
  box.replaceChildren(st); box.style.aspectRatio = d.w + '/' + d.h; hudGroup(st, lay);
  const fitH = () => { const k = box.clientWidth / d.w; if (k > 0) st.style.transform = `scale(${k})`; };
  fitH(); if (HUDPV && HUDPV.ro) HUDPV.ro.disconnect();
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fitH) : null; if (ro) ro.observe(box);
  HUDPV = { box, st, lay, ro };
}
function hudRefresh() { if (!HUDPV || !HUDPV.st.isConnected) return; HUDPV.st.querySelectorAll('.w').forEach((el) => { const w = HUDPV.lay.widgets.find((x) => x.id === el.dataset.id); if (w) withLay(HUDPV.lay, () => { el.firstChild.innerHTML = inner(w); }); }); }

/* ---- parametric templates: pick a layout class from the screen shape, scale a design space to the screen ---- */
const aspectClass = (W, H, round) => (round ? 'square' : H / W > 1.5 ? 'portrait' : W / H < 1.3 ? 'square' : W / H >= 2.5 ? 'wide' : W <= 560 ? 'small' : W >= 1600 ? 'monitor' : 'normal');
function dsp(dw, dh, W, H, stretch) {
  const s = Math.min(W / dw, H / dh);
  // stretch: spare room on one axis is shared out (cards get taller/wider) so a panel window is filled, not letterboxed
  const sx = stretch ? Math.min(W / dw, s * 1.4) : s, sy = stretch ? Math.min(H / dh, s * 1.9) : s, ox = (W - dw * sx) / 2, oy = (H - dh * sy) / 2;
  return (type, x, y, w, h, extra = {}) => mk(type, Math.round(ox + x * sx), Math.round(oy + y * sy), Math.max(4, Math.round(w * sx)), Math.max(4, Math.round(h * sy)), extra);
}
function devFor(dk, def) { const k = DEV[dk] && !DEV[dk].overlay ? dk : def; return { k, d: DEV[k] }; }
const IN = (extra = {}) => ({ align: 'center', inline: true, ...extra });
const parametric = (name, def, theme, build, extra = {}) => (dk) => {
  const { k, d } = devFor(dk, def); let cls = aspectClass(d.w, d.h, d.round);
  if (cls === 'portrait' && !build.portrait) cls = 'square'; if (cls === 'monitor' && !build.monitor) cls = 'normal';
  return { name, device: k, theme: theme(cls), snap: 2, ...(d.w <= 560 ? { anim: false } : {}), ...extra, widgets: build(cls, d) };
};

/* ---- fit a layout to another screen ---- */
function fitLayout(oldKey, newKey) {
  const a = DEV[oldKey], b = DEV[newKey]; if (!a || !b || !L.widgets.length) return;
  const s = Math.min(b.w / a.w, b.h / a.h), ox = (b.w - a.w * s) / 2, oy = (b.h - a.h * s) / 2;
  L.widgets.forEach((w) => { w.x = Math.round(ox + w.x * s); w.y = Math.round(oy + w.y * s); w.w = Math.max(8, Math.round(w.w * s)); w.h = Math.max(8, Math.round(w.h * s)); });
  clampInside(b);
}
function clampInside(b) {
  let maxd = 0; const cx = b.w / 2, cy = b.h / 2, R = Math.min(b.w, b.h) / 2 * 0.97;
  if (b.round) {
    L.widgets.forEach((w) => [[w.x, w.y], [w.x + w.w, w.y], [w.x, w.y + w.h], [w.x + w.w, w.y + w.h]].forEach(([x, y]) => { maxd = Math.max(maxd, Math.hypot(x - cx, y - cy)); }));
    if (maxd > R) { const f = R / maxd; L.widgets.forEach((w) => { w.x = Math.round(cx + (w.x - cx) * f); w.y = Math.round(cy + (w.y - cy) * f); w.w = Math.max(8, Math.round(w.w * f)); w.h = Math.max(8, Math.round(w.h * f)); }); }
  }
  L.widgets.forEach((w) => { w.x = clamp(w.x, 0, Math.max(0, b.w - w.w)); w.y = clamp(w.y, 0, Math.max(0, b.h - w.h)); });
}
function fitToScreen() {
  const b = DEV[L.device], ws = L.widgets; if (!ws.length) return;
  const x0 = Math.min(...ws.map((w) => w.x)), y0 = Math.min(...ws.map((w) => w.y)), x1 = Math.max(...ws.map((w) => w.x + w.w)), y1 = Math.max(...ws.map((w) => w.y + w.h));
  const m = b.round ? 0.06 : 0.02, tw = b.w * (1 - 2 * m), th = b.h * (1 - 2 * m), s = Math.min(tw / (x1 - x0), th / (y1 - y0));
  const ox = (b.w - (x1 - x0) * s) / 2, oy = (b.h - (y1 - y0) * s) / 2;
  ws.forEach((w) => { w.x = Math.round(ox + (w.x - x0) * s); w.y = Math.round(oy + (w.y - y0) * s); w.w = Math.max(8, Math.round(w.w * s)); w.h = Math.max(8, Math.round(w.h * s)); });
  clampInside(b);
}


function atgWidgets(cls, d) {
  const G = (P, x, y, sz, src, label) => P('tile', x, y + sz * .18, sz, sz * .6, { src, label, role: 'hot', fs: 1.7, opts: { style: 'angled' } });   // number + bar (rings are for round AIO screens only)
  const B = (P, x, y, w, h, src, label) => P('bar', x, y, w, h, { src, label, role: 'primary' });
  const F = (P, x, y, w, h, fs) => P('number', x, y, w, h, { src: 'fps', label: 'FPS', fs: fs || 1.25, role: 'text', opts: { align: 'center' } });
  const LOW = (P, x, y, w, h) => P('number', x, y, w, h, { src: 'fps_1low', label: '1% LOW', role: 'muted', opts: IN() });
  if (cls === 'wide') { const P = dsp(1280, 400, d.w, d.h); return [
    G(P, 36, 64, 270, 'cpu_temp', 'CPU'),
    B(P, 330, 104, 220, 44, 'cpu_load', 'CPU load'), B(P, 330, 170, 220, 44, 'ram', 'RAM'), B(P, 330, 236, 220, 44, 'cpu_power', 'CPU power'),
    F(P, 560, 92, 160, 150, 1.3), LOW(P, 570, 252, 140, 34),
    B(P, 730, 104, 220, 44, 'gpu_load', 'GPU load'), B(P, 730, 170, 220, 44, 'gpu_vram', 'VRAM'), B(P, 730, 236, 220, 44, 'gpu_power', 'GPU power'),
    G(P, 974, 64, 270, 'gpu_temp', 'GPU'), P('clock', 1100, 12, 152, 32, { role: 'muted', opts: { align: 'right' } }),
  ]; }
  if (cls === 'portrait') { const P = dsp(1080, 1920, d.w, d.h); return [
    P('clock', 760, 44, 260, 80, { role: 'muted', opts: { align: 'right' } }),
    F(P, 240, 180, 600, 420, 1.3), LOW(P, 340, 610, 400, 70),
    G(P, 70, 760, 440, 'cpu_temp', 'CPU'), G(P, 570, 760, 440, 'gpu_temp', 'GPU'),
    B(P, 90, 1270, 400, 80, 'cpu_load', 'CPU load'), B(P, 590, 1270, 400, 80, 'gpu_load', 'GPU load'),
    B(P, 90, 1400, 400, 80, 'ram', 'RAM'), B(P, 590, 1400, 400, 80, 'gpu_vram', 'VRAM'),
  ]; }
  if (cls === 'square') { const P = dsp(480, 480, d.w, d.h); const r = d.round; return [
    G(P, r ? 70 : 50, r ? 50 : 30, r ? 340 : 380, 'gpu_temp', 'GPU'), F(P, 150, r ? 370 : 380, 180, r ? 70 : 90, 1),
  ]; }
  if (cls === 'small') { const P = dsp(480, 320, d.w, d.h); return [
    G(P, 14, 40, 170, 'cpu_temp', 'CPU'), F(P, 186, 70, 108, 110, 1.1), G(P, 296, 40, 170, 'gpu_temp', 'GPU'),
    B(P, 24, 240, 200, 40, 'cpu_load', 'CPU load'), B(P, 256, 240, 200, 40, 'gpu_load', 'GPU load'),
  ]; }
  const P = dsp(800, 480, d.w, d.h); return [
    P('clock', 640, 16, 132, 30, { role: 'muted', opts: { align: 'right' } }),
    G(P, 30, 70, 230, 'cpu_temp', 'CPU'), F(P, 290, 100, 220, 160, 1.3), LOW(P, 300, 268, 200, 36), G(P, 540, 70, 230, 'gpu_temp', 'GPU'),
    B(P, 40, 318, 210, 42, 'cpu_load', 'CPU load'), B(P, 550, 318, 210, 42, 'gpu_load', 'GPU load'),
    B(P, 40, 400, 210, 42, 'ram', 'RAM'), B(P, 295, 400, 210, 42, 'gpu_power', 'GPU power'), B(P, 550, 400, 210, 42, 'gpu_vram', 'VRAM'),
  ];
}
atgWidgets.portrait = true;
const atgTheme = (base) => () => mkGen(base, 'analogous', true, 'Clean', 'solid', .12, 12);
function hwShort(part) {
  let h = null; try { h = hwData; } catch {}
  if (!h && LIVE && !hwShort.req) { hwShort.req = 1; fetch('/api/hwinfo', { headers: { 'x-token': TOKEN } }).then((r) => r.json()).then((j) => { try { hwData = j; } catch {} }).catch(() => {}); }
  const raw = h ? (part === 'gpu' ? (h.gpus && h.gpus[0] && h.gpus[0].name) : (h.cpu && h.cpu.name)) : null;
  if (!raw) return LIVE ? '–' : (part === 'gpu' ? 'RTX 4090' : 'Core i9');   // sample names only in demo mode, never on a real PC
  return String(raw).replace(/\((R|TM|sample)\)/gi, '').replace(/\b(CPU|Processor|Graphics)\b/gi, '').replace(/@.*$/, '').replace(/^(Intel|AMD)\s+/i, '').replace(/^NVIDIA\s+(GeForce\s+)?|^AMD\s+Radeon\s+/i, '').replace(/\d+-Core/i, '').replace(/\s+/g, ' ').trim();
}
/* ---- two looks the user picked from real sensor panels (our own layout, no logos):
   'Dark HUD': navy with cyan/pink rings around a big FPS centre; 'White cards': light grey, white rounded cards, donut gauges ---- */
function hudWidgets(cls, d) {
  if (cls === 'normal') { const P = dsp(800, 480, d.w, d.h), Ni = (x, y, w, h, src, label, role) => P('number', x, y, w, h, { src, label, role: role || 'primary', opts: IN({ align: 'left' }) }); return [
    P('frame', 10, 8, 780, 54, { role: 'primary' }), P('clock', 26, 13, 170, 44, { role: 'secondary' }), Ni(380, 16, 190, 36, 'fan_rpm', 'FAN'), Ni(590, 16, 190, 36, 'disk', 'DISK', 'secondary'),
    P('frame', 10, 72, 248, 400, { label: 'CPU', role: 'primary' }), P('hwname', 26, 96, 220, 46, { label: 'Processor', role: 'primary', opts: { part: 'cpu' } }),
    P('tile', 30, 190, 208, 121, { src: 'cpu_temp', label: 'CPU °C', role: 'hot', fs: 1.3, opts: { style: 'angled' } }),
    P('bar', 26, 368, 216, 40, { src: 'cpu_load', label: 'CPU load', role: 'secondary' }), P('bar', 26, 418, 216, 40, { src: 'ram', label: 'RAM', role: 'secondary' }),
    P('number', 322, 128, 156, 112, { src: 'fps', label: 'FPS', fs: 1.3, role: 'secondary', opts: { align: 'center' } }),
    Ni(310, 336, 180, 32, 'fps_1low', '1% LOW'), P('graph', 276, 376, 248, 92, { src: 'frametime', label: 'Frame time', role: 'secondary' }),
    P('frame', 542, 72, 248, 400, { label: 'GPU', role: 'primary' }), P('hwname', 558, 96, 220, 46, { label: 'Graphics', role: 'primary', opts: { part: 'gpu' } }),
    P('tile', 562, 190, 208, 121, { src: 'gpu_temp', label: 'GPU °C', role: 'hot', fs: 1.3, opts: { style: 'angled' } }),
    P('bar', 558, 368, 216, 40, { src: 'gpu_load', label: 'GPU load', role: 'secondary' }), P('bar', 558, 418, 216, 40, { src: 'gpu_vram', label: 'VRAM', role: 'secondary' }),
  ]; }
  if (cls !== 'wide') return atgWidgets(cls, d);
  const P = dsp(1920, 480, d.w, d.h), Ni = (x, y, w, h, src, label, role) => P('number', x, y, w, h, { src, label, role: role || 'primary', opts: IN({ align: 'left' }) });
  return [
    P('frame', 16, 12, 640, 96, { role: 'primary' }), P('clock', 36, 22, 250, 78, { role: 'secondary' }), Ni(330, 34, 300, 50, 'fan_rpm', 'FAN'),
    P('tile', 1270, 14, 152, 90, { src: 'disk', label: 'DISK', role: 'secondary', opts: { style: 'angled' } }), P('tile', 1430, 14, 152, 90, { src: 'disk_temp', label: 'SSD °C', role: 'hot', opts: { style: 'angled' } }),
    P('tile', 1590, 14, 152, 90, { src: 'net_down_mbps', label: 'DL', opts: { style: 'angled' }, role: 'primary' }), P('tile', 1750, 14, 152, 90, { src: 'net_up_mbps', label: 'UL', opts: { style: 'angled' }, role: 'secondary' }),
    P('frame', 16, 120, 690, 346, { label: 'CPU', role: 'primary' }),
    P('hwname', 40, 158, 300, 66, { label: 'Processor', role: 'primary', opts: { part: 'cpu' } }), Ni(40, 232, 300, 50, 'cpu_power', 'POWER'),
    P('graph', 40, 290, 300, 96, { src: 'cpu_load', label: 'CPU load', role: 'secondary' }), P('bar', 40, 404, 300, 46, { src: 'ram', label: 'RAM', role: 'secondary' }),
    P('tile', 370, 199, 316, 183, { src: 'cpu_temp', label: 'CPU °C', role: 'hot', fs: 1.3, opts: { style: 'angled' } }),
    P('number', 850, 140, 220, 150, { src: 'fps', label: 'FPS', fs: 1.35, role: 'secondary', opts: { align: 'center' } }),
    Ni(870, 296, 180, 40, 'fps_1low', '1% LOW', 'primary'), Ni(870, 336, 180, 40, 'frametime', 'MS', 'primary'),
    P('frame', 1214, 120, 690, 346, { label: 'GPU', role: 'primary' }),
    P('tile', 1234, 199, 316, 183, { src: 'gpu_temp', label: 'GPU °C', role: 'hot', fs: 1.3, opts: { style: 'angled' } }),
    P('hwname', 1580, 158, 300, 66, { label: 'Graphics', role: 'primary', opts: { part: 'gpu' } }), Ni(1580, 232, 300, 50, 'gpu_clock', 'CLOCK'),
    P('graph', 1580, 290, 300, 96, { src: 'gpu_load', label: 'GPU load', role: 'secondary' }), P('bar', 1580, 404, 300, 46, { src: 'gpu_vram', label: 'VRAM', role: 'secondary' }),
  ];
}
hudWidgets.portrait = true;
/* White cards for tall windows (rotated monitors): one column of wide cards, two small cards per row */
function cardsTall(d) {
  const P = dsp(800, 1320, d.w, d.h, true), C = (x, y, w, h, label) => P('frame', x, y, w, h, { label: label || '', role: 'muted', opts: { style: 'card' } });
  const Side = (x, y, src, label, role) => P('number', x, y, 124, 70, { src, label, role: role || 'text', fs: 0.82, opts: { align: 'center' } });
  const B = (x, y, w, src, label) => P('bar', x, y, w, 38, { src, label, role: 'primary' });
  const Ns = (x, y, w, h, src, label, role) => P('number', x, y, w, h, { src, label, role: role || 'text', opts: IN({ align: 'left' }) });
  const hw = (y0, part, a, b, c, e, tile, lbl, g1, g2) => [C(10, y0, 780, 300, lbl), P('hwname', 34, y0 + 52, 730, 34, { label: '', role: 'muted', opts: { part } }),
    Side(40, y0 + 100, a[0], a[1], 'hot'), Side(40, y0 + 190, b[0], b[1]), P('tile', 290, y0 + 125, 220, 118, { src: tile, label: lbl, role: 'primary', fs: 1.3, opts: { style: 'angled' } }), Side(636, y0 + 100, c[0], c[1]), Side(636, y0 + 190, e[0], e[1])];
  return [
    ...hw(10, 'cpu', ['cpu_temp', 'TEMP'], ['cpu_power', 'WATT'], ['cpu_vcore', 'VOLT'], ['ram', 'RAM'], 'cpu_load', 'CPU'),
    ...hw(320, 'gpu', ['gpu_temp', 'TEMP'], ['gpu_power', 'WATT'], ['gpu_clock', 'MHZ'], ['gpu_vram', 'VRAM'], 'gpu_load', 'GPU'),
    C(10, 630, 780, 150), P('graph', 30, 642, 740, 126, { src: 'cpu_load', label: 'CPU load', role: 'primary' }),
    C(10, 790, 385, 190, 'FPS'), P('number', 24, 832, 150, 130, { src: 'fps', label: '', fs: 1.1, role: 'text', opts: { align: 'center' } }), P('graph', 180, 832, 200, 130, { src: 'frametime', label: 'Frame time', role: 'primary' }),
    C(405, 790, 385, 190), P('clock', 425, 806, 345, 158, { role: 'text', opts: { align: 'center' } }),
    C(10, 990, 385, 190, 'Memory'), B(30, 1040, 345, 'ram', 'RAM'), B(30, 1100, 345, 'gpu_vram', 'VRAM'),
    C(405, 990, 385, 190, 'Storage'), B(425, 1040, 345, 'disk', 'DISK'), Ns(425, 1096, 345, 40, 'disk_temp', 'SSD °C', 'hot'),
    C(10, 1190, 385, 120, 'GPU'), B(30, 1226, 345, 'gpu_load', 'GPU load'), B(30, 1266, 345, 'gpu_power', 'GPU power'),
    C(405, 1190, 385, 120, 'Network'), P('number', 420, 1226, 170, 76, { src: 'net_down_mbps', label: 'DL', role: 'text', opts: { align: 'center' } }), P('number', 600, 1226, 170, 76, { src: 'net_up_mbps', label: 'UL', role: 'text', opts: { align: 'center' } }),
  ];
}
function cardWidgets(cls, d) {
  if (d.win) { const r = d.w / d.h; if (r < 0.85) return cardsTall(d); cls = r >= 2.2 ? 'wide' : 'normal'; }   // pure aspect-ratio switch: tall -> stacked cards, 4:3..21:9 -> grid (stretched), very wide -> one row
  if (cls === 'normal') { const P = dsp(800, 480, d.w, d.h, d.win), C = (x, y, w, h, label) => P('frame', x, y, w, h, { label: label || '', role: 'muted', opts: { style: 'card' } });
    const Sd = (x, y, src, label, role) => P('number', x, y, 96, 62, { src, label, role: role || 'text', fs: 0.8, opts: { align: 'center' } });
    const Bb = (x, y, w, src, label) => P('bar', x, y, w, 34, { src, label, role: 'primary' }); return [
    C(10, 10, 385, 300, 'CPU'), P('hwname', 30, 56, 340, 28, { label: '', role: 'muted', opts: { part: 'cpu' } }), Sd(24, 110, 'cpu_temp', 'TEMP', 'hot'), Sd(24, 200, 'cpu_power', 'WATT'), P('tile', 124, 126, 168, 97, { src: 'cpu_load', label: 'CPU', role: 'primary', fs: 1.3, opts: { style: 'angled' } }), Sd(290, 110, 'ram', 'RAM'), Sd(290, 200, 'cpu_vcore', 'VOLT'),
    C(405, 10, 385, 300, 'GPU'), P('hwname', 425, 56, 340, 28, { label: '', role: 'muted', opts: { part: 'gpu' } }), Sd(419, 110, 'gpu_temp', 'TEMP', 'hot'), Sd(419, 200, 'gpu_power', 'WATT'), P('tile', 519, 126, 168, 97, { src: 'gpu_load', label: 'GPU', role: 'primary', fs: 1.3, opts: { style: 'angled' } }), Sd(685, 110, 'gpu_clock', 'MHZ'), Sd(685, 200, 'gpu_vram', 'VRAM'),
    C(10, 320, 250, 150, 'FPS'), P('number', 20, 356, 110, 104, { src: 'fps', label: '', role: 'text', opts: { align: 'center' } }), P('graph', 134, 360, 116, 100, { src: 'frametime', label: 'Frame time', role: 'primary' }),
    C(270, 320, 260, 150, 'Memory'), Bb(288, 364, 224, 'ram', 'RAM'), Bb(288, 412, 224, 'gpu_vram', 'VRAM'),
    C(540, 320, 250, 150), P('clock', 556, 340, 218, 110, { role: 'text', opts: { align: 'center' } }),
  ]; }
  if (cls !== 'wide') return atgWidgets(cls, d);
  const P = dsp(1920, 480, d.w, d.h, d.win), C = (x, y, w, h, label) => P('frame', x, y, w, h, { label: label || '', role: 'muted', opts: { style: 'card' } });
  const Ns = (x, y, w, h, src, label, role) => P('number', x, y, w, h, { src, label, role: role || 'text', opts: IN({ align: 'left' }) });
  const Side = (x, y, src, label, role) => P('number', x, y, 124, 70, { src, label, role: role || 'text', fs: 0.82, opts: { align: 'center' } });
  const B = (x, y, w, src, label) => P('bar', x, y, w, 38, { src, label, role: 'primary' });
  return [
    C(12, 12, 420, 140), P('clock', 32, 24, 380, 116, { role: 'text', opts: { align: 'center' } }),
    C(12, 164, 420, 150, 'System'), Ns(32, 208, 180, 46, 'ram', 'RAM'), Ns(232, 208, 180, 46, 'disk', 'DISK'), Ns(32, 256, 180, 46, 'fan_rpm', 'FAN'), Ns(232, 256, 180, 46, 'fps_1low', '1% LOW'),
    C(12, 326, 420, 142, 'FPS'), P('number', 26, 366, 180, 92, { src: 'fps', label: '', fs: 1.1, role: 'text', opts: { align: 'center' } }), P('graph', 214, 366, 202, 92, { src: 'frametime', label: 'Frame time', role: 'primary' }),
    C(446, 12, 500, 300, 'CPU'), P('hwname', 470, 64, 452, 34, { label: '', role: 'muted', opts: { part: 'cpu' } }),
    Side(470, 110, 'cpu_temp', 'TEMP', 'hot'), Side(470, 200, 'cpu_power', 'WATT'), P('tile', 596, 135, 204, 118, { src: 'cpu_load', label: 'CPU', role: 'primary', fs: 1.3, opts: { style: 'angled' } }), Side(812, 110, 'cpu_vcore', 'VOLT'), Side(812, 200, 'ram', 'RAM'),
    C(446, 324, 500, 144), P('graph', 466, 336, 460, 120, { src: 'cpu_load', label: 'CPU load', role: 'primary' }),
    C(960, 12, 500, 300, 'GPU'), P('hwname', 984, 64, 452, 34, { label: '', role: 'muted', opts: { part: 'gpu' } }),
    Side(984, 110, 'gpu_temp', 'TEMP', 'hot'), Side(984, 200, 'gpu_power', 'WATT'), P('tile', 1110, 135, 204, 118, { src: 'gpu_load', label: 'GPU', role: 'primary', fs: 1.3, opts: { style: 'angled' } }), Side(1326, 110, 'gpu_clock', 'MHZ'), Side(1326, 200, 'gpu_vram', 'VRAM'),
    C(960, 324, 500, 144), B(980, 340, 460, 'gpu_load', 'GPU load'), B(980, 380, 460, 'gpu_vram', 'VRAM'), B(980, 420, 460, 'gpu_power', 'GPU power'),
    C(1474, 12, 434, 150, 'Memory'), B(1494, 56, 394, 'ram', 'RAM'), B(1494, 104, 394, 'gpu_vram', 'VRAM'),
    C(1474, 174, 434, 140, 'Storage'), B(1494, 218, 394, 'disk', 'DISK'), Ns(1494, 262, 394, 40, 'disk_temp', 'SSD °C', 'hot'),
    C(1474, 326, 434, 142, 'Network'), P('number', 1494, 368, 190, 80, { src: 'net_down_mbps', label: 'DL', role: 'text', opts: { align: 'center' } }), P('number', 1704, 368, 190, 80, { src: 'net_up_mbps', label: 'UL', role: 'text', opts: { align: 'center' } }),
  ];
}
cardWidgets.portrait = true;
const hudTheme = () => kpTheme('ice', 'violet', 'ember', 'solid', .2, 4);   // gunmetal ground, no blue grid (new telemetry-cockpit direction)
const cardTheme = () => ({ pal: { bg: '#D9D6CE', surface: '#ECEAE4', text: '#151518', muted: '#5E5B54', primary: '#0B7F96', secondary: '#6A4FD0', accent: '#B8680A', ok: '#2E8F57', warn: '#B8680A', bad: '#C23B2E' }, font: 'Bahnschrift', bg: 'solid', glow: 0, radius: 12 });
/* GALLERY-DATA:BEGIN (generated by tools/make-gallery.py from gallery/*.json; edit the JSON files, never this block) */
const GAL = {"atg-nova-ember":{"device":"wide-800","name":"ATG Nova Ember","rules":[],"snap":2,"theme":{"bg":"solid","font":"Bahnschrift","glow":0.2,"pal":{"accent":"#2FD3F5","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#FFA83A","secondary":"#9D7BFF","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1,"h":34,"label":"ATG","opts":{},"role":"primary","type":"sig","w":92,"x":16,"y":6},{"fs":1,"h":22,"label":"Nova Ember","opts":{},"role":"muted","type":"text","w":200,"x":116,"y":14},{"fs":1,"h":40,"label":"","opts":{"align":"right"},"role":"text","type":"clock","w":150,"x":640,"y":6},{"fs":1,"h":296,"label":"CPU","opts":{},"role":"primary","type":"frame","w":250,"x":10,"y":48},{"fs":1,"h":26,"label":"","opts":{"part":"cpu"},"role":"muted","type":"hwname","w":222,"x":24,"y":74},{"fs":1,"h":84,"label":"Load","opts":{"align":"left"},"role":"primary","src":"cpu_load","type":"number","w":222,"x":24,"y":98},{"fs":1,"h":30,"label":"Temp","opts":{"align":"left","inline":true},"role":"hot","src":"cpu_temp","type":"number","w":222,"x":24,"y":186},{"fs":1,"h":30,"label":"Vcore","opts":{"align":"left","inline":true},"role":"muted","src":"cpu_vcore","type":"number","w":222,"x":24,"y":216},{"fs":1,"h":34,"label":"Power","opts":{},"role":"secondary","src":"cpu_power","type":"bar","w":218,"x":26,"y":252},{"fs":1,"h":34,"label":"RAM","opts":{},"role":"secondary","src":"ram","type":"bar","w":218,"x":26,"y":292},{"fs":1,"h":296,"label":"GPU","opts":{},"role":"secondary","type":"frame","w":250,"x":540,"y":48},{"fs":1,"h":26,"label":"","opts":{"part":"gpu"},"role":"muted","type":"hwname","w":222,"x":554,"y":74},{"fs":1,"h":84,"label":"Load","opts":{"align":"left"},"role":"secondary","src":"gpu_load","type":"number","w":222,"x":554,"y":98},{"fs":1,"h":30,"label":"Temp","opts":{"align":"left","inline":true},"role":"hot","src":"gpu_temp","type":"number","w":222,"x":554,"y":186},{"fs":1,"h":30,"label":"MHz","opts":{"align":"left","inline":true},"role":"muted","src":"gpu_clock","type":"number","w":222,"x":554,"y":216},{"fs":1,"h":34,"label":"Power","opts":{},"role":"secondary","src":"gpu_power","type":"bar","w":218,"x":556,"y":252},{"fs":1,"h":34,"label":"VRAM","opts":{},"role":"secondary","src":"gpu_vram","type":"bar","w":218,"x":556,"y":292},{"fs":1.35,"h":146,"label":"FPS","opts":{"align":"center"},"role":"text","src":"fps","type":"number","w":256,"x":272,"y":54},{"fs":1,"h":30,"label":"1% low","opts":{"align":"center","inline":true},"role":"secondary","src":"fps_1low","type":"number","w":236,"x":282,"y":204},{"fs":1,"h":30,"label":"0.1% low","opts":{"align":"center","inline":true},"role":"primary","src":"fps_01low","type":"number","w":236,"x":282,"y":234},{"fs":1,"h":70,"label":"Frame ms","opts":{},"role":"primary","src":"frametime","type":"graph","w":244,"x":278,"y":272},{"fs":1,"h":120,"label":"System","opts":{},"role":"accent","type":"frame","w":780,"x":10,"y":352},{"fs":1,"h":84,"label":"Fan","opts":{"style":"angled"},"role":"accent","src":"fan_rpm","type":"tile","w":144,"x":24,"y":380},{"fs":1,"h":84,"label":"Disk","opts":{"style":"angled"},"role":"primary","src":"disk","type":"tile","w":144,"x":174,"y":380},{"fs":1,"h":84,"label":"SSD °C","opts":{"style":"angled"},"role":"hot","src":"disk_temp","type":"tile","w":144,"x":324,"y":380},{"fs":1,"h":84,"label":"Download","opts":{"style":"angled"},"role":"primary","src":"net_down_mbps","type":"tile","w":144,"x":474,"y":380},{"fs":1,"h":84,"label":"Upload","opts":{"style":"angled"},"role":"secondary","src":"net_up_mbps","type":"tile","w":152,"x":624,"y":380}]},"atg-nova-hud-1280x400":{"device":"bar-1280","name":"ATG Nova HUD","rules":[],"snap":2,"theme":{"bg":"solid","font":"Bahnschrift","glow":0.2,"pal":{"accent":"#FFA83A","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#2FD3F5","secondary":"#9D7BFF","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1,"h":32,"label":"ATG","opts":{},"role":"primary","type":"sig","w":100,"x":16,"y":4},{"fs":1,"h":22,"label":"Nova HUD","opts":{},"role":"muted","type":"text","w":200,"x":124,"y":10},{"fs":1,"h":36,"label":"","opts":{"align":"right"},"role":"text","type":"clock","w":144,"x":1120,"y":2},{"fs":1,"h":352,"label":"CPU","opts":{},"role":"primary","type":"frame","w":340,"x":10,"y":40},{"fs":1,"h":28,"label":"","opts":{"part":"cpu"},"role":"muted","type":"hwname","w":308,"x":26,"y":68},{"fs":1,"h":100,"label":"Load","opts":{"align":"left"},"role":"primary","src":"cpu_load","type":"number","w":308,"x":26,"y":96},{"fs":1,"h":32,"label":"Temp","opts":{"align":"left","inline":true},"role":"hot","src":"cpu_temp","type":"number","w":308,"x":26,"y":200},{"fs":1,"h":32,"label":"Vcore","opts":{"align":"left","inline":true},"role":"muted","src":"cpu_vcore","type":"number","w":308,"x":26,"y":232},{"fs":1,"h":36,"label":"Power","opts":{},"role":"secondary","src":"cpu_power","type":"bar","w":304,"x":28,"y":272},{"fs":1,"h":36,"label":"RAM","opts":{},"role":"secondary","src":"ram","type":"bar","w":304,"x":28,"y":316},{"fs":1,"h":352,"label":"GPU","opts":{},"role":"secondary","type":"frame","w":340,"x":930,"y":40},{"fs":1,"h":28,"label":"","opts":{"part":"gpu"},"role":"muted","type":"hwname","w":308,"x":946,"y":68},{"fs":1,"h":100,"label":"Load","opts":{"align":"left"},"role":"secondary","src":"gpu_load","type":"number","w":308,"x":946,"y":96},{"fs":1,"h":32,"label":"Temp","opts":{"align":"left","inline":true},"role":"hot","src":"gpu_temp","type":"number","w":308,"x":946,"y":200},{"fs":1,"h":32,"label":"MHz","opts":{"align":"left","inline":true},"role":"muted","src":"gpu_clock","type":"number","w":308,"x":946,"y":232},{"fs":1,"h":36,"label":"Power","opts":{},"role":"secondary","src":"gpu_power","type":"bar","w":304,"x":948,"y":272},{"fs":1,"h":36,"label":"VRAM","opts":{},"role":"secondary","src":"gpu_vram","type":"bar","w":304,"x":948,"y":316},{"fs":1.3,"h":170,"label":"FPS","opts":{"align":"center"},"role":"text","src":"fps","type":"number","w":556,"x":362,"y":44},{"fs":1,"h":30,"label":"1% low","opts":{"align":"center","inline":true},"role":"secondary","src":"fps_1low","type":"number","w":176,"x":366,"y":218},{"fs":1,"h":30,"label":"0.1% low","opts":{"align":"center","inline":true},"role":"primary","src":"fps_01low","type":"number","w":176,"x":552,"y":218},{"fs":1,"h":30,"label":"Frame time","opts":{"align":"center","inline":true},"role":"accent","src":"frametime","type":"number","w":176,"x":738,"y":218},{"fs":1,"h":92,"label":"Frame ms","opts":{},"role":"primary","src":"frametime","type":"graph","w":548,"x":366,"y":258},{"fs":1,"h":30,"label":"DL","opts":{"align":"center","inline":true},"role":"primary","src":"net_down_mbps","type":"number","w":176,"x":366,"y":358},{"fs":1,"h":30,"label":"UL","opts":{"align":"center","inline":true},"role":"secondary","src":"net_up_mbps","type":"number","w":176,"x":552,"y":358},{"fs":1,"h":30,"label":"Fan","opts":{"align":"center","inline":true},"role":"accent","src":"fan_rpm","type":"number","w":176,"x":738,"y":358}]},"atg-nova-hud-1440p":{"device":"qhd-1440","name":"ATG Nova HUD","rules":[],"snap":2,"theme":{"bg":"solid","font":"Bahnschrift","glow":0.2,"pal":{"accent":"#FFA83A","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#2FD3F5","secondary":"#9D7BFF","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1,"h":75,"label":"ATG","opts":{},"role":"primary","type":"sig","w":227,"x":40,"y":19},{"fs":1,"h":43,"label":"Nova HUD","opts":{},"role":"muted","type":"text","w":400,"x":285,"y":37},{"fs":1,"h":80,"label":"","opts":{"align":"right"},"role":"text","type":"clock","w":440,"x":2080,"y":16},{"fs":1,"h":747,"label":"CPU","opts":{},"role":"primary","type":"frame","w":773,"x":32,"y":117},{"fs":1,"h":59,"label":"","opts":{"part":"cpu"},"role":"muted","type":"hwname","w":709,"x":64,"y":171},{"fs":1.1,"h":253,"label":"Load","opts":{"align":"left"},"role":"primary","src":"cpu_load","type":"number","w":709,"x":64,"y":229},{"fs":1,"h":67,"label":"Temp","opts":{"align":"left","inline":true},"role":"hot","src":"cpu_temp","type":"number","w":709,"x":64,"y":496},{"fs":1,"h":67,"label":"Vcore","opts":{"align":"left","inline":true},"role":"muted","src":"cpu_vcore","type":"number","w":709,"x":64,"y":568},{"fs":1.4,"h":77,"label":"Power","opts":{},"role":"secondary","src":"cpu_power","type":"bar","w":699,"x":69,"y":661},{"fs":1.4,"h":77,"label":"RAM","opts":{},"role":"secondary","src":"ram","type":"bar","w":699,"x":69,"y":763},{"fs":1,"h":747,"label":"GPU","opts":{},"role":"secondary","type":"frame","w":773,"x":1755,"y":117},{"fs":1,"h":59,"label":"","opts":{"part":"gpu"},"role":"muted","type":"hwname","w":709,"x":1787,"y":171},{"fs":1.1,"h":253,"label":"Load","opts":{"align":"left"},"role":"secondary","src":"gpu_load","type":"number","w":709,"x":1787,"y":229},{"fs":1,"h":67,"label":"Temp","opts":{"align":"left","inline":true},"role":"hot","src":"gpu_temp","type":"number","w":709,"x":1787,"y":496},{"fs":1,"h":67,"label":"MHz","opts":{"align":"left","inline":true},"role":"muted","src":"gpu_clock","type":"number","w":709,"x":1787,"y":568},{"fs":1.4,"h":77,"label":"Power","opts":{},"role":"secondary","src":"gpu_power","type":"bar","w":699,"x":1792,"y":661},{"fs":1.4,"h":77,"label":"VRAM","opts":{},"role":"secondary","src":"gpu_vram","type":"bar","w":699,"x":1792,"y":763},{"fs":1.5,"h":440,"label":"FPS","opts":{"align":"center"},"role":"text","src":"fps","type":"number","w":880,"x":840,"y":128},{"fs":1,"h":67,"label":"1% low","opts":{"align":"center","inline":true},"role":"secondary","src":"fps_1low","type":"number","w":267,"x":853,"y":573},{"fs":1,"h":67,"label":"0.1% low","opts":{"align":"center","inline":true},"role":"primary","src":"fps_01low","type":"number","w":293,"x":1133,"y":573},{"fs":1,"h":67,"label":"Frame time","opts":{"align":"center","inline":true},"role":"accent","src":"frametime","type":"number","w":267,"x":1440,"y":573},{"fs":1.4,"h":77,"label":"RAM","opts":{},"role":"secondary","src":"ram","type":"bar","w":843,"x":859,"y":677},{"fs":1.4,"h":77,"label":"VRAM","opts":{},"role":"secondary","src":"gpu_vram","type":"bar","w":843,"x":859,"y":768},{"fs":1,"h":517,"label":"Telemetry","opts":{},"role":"accent","type":"frame","w":2496,"x":32,"y":891},{"fs":1,"h":413,"label":"Frame ms","opts":{},"role":"primary","src":"frametime","type":"graph","w":1253,"x":69,"y":952},{"fs":1,"h":200,"label":"Fan","opts":{"style":"angled"},"role":"accent","src":"fan_rpm","type":"tile","w":349,"x":1373,"y":947},{"fs":1,"h":200,"label":"Disk","opts":{"style":"angled"},"role":"primary","src":"disk","type":"tile","w":349,"x":1741,"y":947},{"fs":1,"h":200,"label":"SSD °C","opts":{"style":"angled"},"role":"hot","src":"disk_temp","type":"tile","w":387,"x":2109,"y":947},{"fs":1,"h":200,"label":"Download","opts":{"style":"angled"},"role":"primary","src":"net_down_mbps","type":"tile","w":349,"x":1373,"y":1163},{"fs":1,"h":200,"label":"Upload","opts":{"style":"angled"},"role":"secondary","src":"net_up_mbps","type":"tile","w":349,"x":1741,"y":1163},{"fs":1,"h":200,"label":"CPU W","opts":{"style":"angled"},"role":"muted","src":"cpu_power","type":"tile","w":387,"x":2109,"y":1163}]},"atg-nova-hud-800x480":{"device":"wide-800","name":"ATG Nova HUD","rules":[],"snap":2,"theme":{"bg":"solid","font":"Bahnschrift","glow":0.2,"pal":{"accent":"#FFA83A","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#2FD3F5","secondary":"#9D7BFF","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1,"h":34,"label":"ATG","opts":{},"role":"primary","type":"sig","w":92,"x":16,"y":6},{"fs":1,"h":22,"label":"Nova HUD","opts":{},"role":"muted","type":"text","w":200,"x":116,"y":14},{"fs":1,"h":40,"label":"","opts":{"align":"right"},"role":"text","type":"clock","w":150,"x":640,"y":6},{"fs":1,"h":296,"label":"CPU","opts":{},"role":"primary","type":"frame","w":250,"x":10,"y":48},{"fs":1,"h":26,"label":"","opts":{"part":"cpu"},"role":"muted","type":"hwname","w":222,"x":24,"y":74},{"fs":1,"h":84,"label":"Load","opts":{"align":"left"},"role":"primary","src":"cpu_load","type":"number","w":222,"x":24,"y":98},{"fs":1,"h":30,"label":"Temp","opts":{"align":"left","inline":true},"role":"hot","src":"cpu_temp","type":"number","w":222,"x":24,"y":186},{"fs":1,"h":30,"label":"Vcore","opts":{"align":"left","inline":true},"role":"muted","src":"cpu_vcore","type":"number","w":222,"x":24,"y":216},{"fs":1,"h":34,"label":"Power","opts":{},"role":"secondary","src":"cpu_power","type":"bar","w":218,"x":26,"y":252},{"fs":1,"h":34,"label":"RAM","opts":{},"role":"secondary","src":"ram","type":"bar","w":218,"x":26,"y":292},{"fs":1,"h":296,"label":"GPU","opts":{},"role":"secondary","type":"frame","w":250,"x":540,"y":48},{"fs":1,"h":26,"label":"","opts":{"part":"gpu"},"role":"muted","type":"hwname","w":222,"x":554,"y":74},{"fs":1,"h":84,"label":"Load","opts":{"align":"left"},"role":"secondary","src":"gpu_load","type":"number","w":222,"x":554,"y":98},{"fs":1,"h":30,"label":"Temp","opts":{"align":"left","inline":true},"role":"hot","src":"gpu_temp","type":"number","w":222,"x":554,"y":186},{"fs":1,"h":30,"label":"MHz","opts":{"align":"left","inline":true},"role":"muted","src":"gpu_clock","type":"number","w":222,"x":554,"y":216},{"fs":1,"h":34,"label":"Power","opts":{},"role":"secondary","src":"gpu_power","type":"bar","w":218,"x":556,"y":252},{"fs":1,"h":34,"label":"VRAM","opts":{},"role":"secondary","src":"gpu_vram","type":"bar","w":218,"x":556,"y":292},{"fs":1.35,"h":146,"label":"FPS","opts":{"align":"center"},"role":"text","src":"fps","type":"number","w":256,"x":272,"y":54},{"fs":1,"h":30,"label":"1% low","opts":{"align":"center","inline":true},"role":"secondary","src":"fps_1low","type":"number","w":236,"x":282,"y":204},{"fs":1,"h":30,"label":"0.1% low","opts":{"align":"center","inline":true},"role":"primary","src":"fps_01low","type":"number","w":236,"x":282,"y":234},{"fs":1,"h":70,"label":"Frame ms","opts":{},"role":"primary","src":"frametime","type":"graph","w":244,"x":278,"y":272},{"fs":1,"h":120,"label":"System","opts":{},"role":"accent","type":"frame","w":780,"x":10,"y":352},{"fs":1,"h":84,"label":"Fan","opts":{"style":"angled"},"role":"accent","src":"fan_rpm","type":"tile","w":144,"x":24,"y":380},{"fs":1,"h":84,"label":"Disk","opts":{"style":"angled"},"role":"primary","src":"disk","type":"tile","w":144,"x":174,"y":380},{"fs":1,"h":84,"label":"SSD °C","opts":{"style":"angled"},"role":"hot","src":"disk_temp","type":"tile","w":144,"x":324,"y":380},{"fs":1,"h":84,"label":"Download","opts":{"style":"angled"},"role":"primary","src":"net_down_mbps","type":"tile","w":144,"x":474,"y":380},{"fs":1,"h":84,"label":"Upload","opts":{"style":"angled"},"role":"secondary","src":"net_up_mbps","type":"tile","w":152,"x":624,"y":380}]},"atg-nova-hud-round":{"anim":false,"device":"aio-round","name":"ATG Nova HUD","rules":[],"snap":2,"theme":{"bg":"solid","font":"Bahnschrift","glow":0.2,"pal":{"accent":"#FFA83A","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#2FD3F5","secondary":"#9D7BFF","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1,"h":436,"label":"CPU","opts":{"center":false,"role2":"secondary","src2":"gpu_temp"},"role":"primary","src":"gpu_load","type":"ring2","w":436,"x":22,"y":22},{"fs":1.2,"h":124,"label":"FPS","opts":{"align":"center"},"role":"text","src":"fps","type":"number","w":220,"x":130,"y":134},{"fs":1.1,"h":34,"label":"GPU","opts":{"align":"center","inline":true},"role":"secondary","src":"gpu_temp","type":"number","w":180,"x":150,"y":264},{"fs":1.1,"h":34,"label":"CPU","opts":{"align":"center","inline":true},"role":"primary","src":"cpu_load","type":"number","w":180,"x":150,"y":300},{"fs":1,"h":28,"label":"ATG","opts":{"align":"center"},"role":"primary","type":"sig","w":100,"x":190,"y":404}]},"cockpit":{"device":"bar-1280","name":"Cockpit","rules":[],"snap":2,"theme":{"bg":"carbon","font":"Bahnschrift","glow":0.2,"pal":{"accent":"#9D7BFF","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#FFA83A","secondary":"#2FD3F5","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1,"h":30,"label":"ATG","opts":{},"role":"primary","type":"sig","w":100,"x":24,"y":8},{"fs":1,"h":22,"label":"Cockpit","opts":{},"role":"muted","type":"text","w":170,"x":132,"y":13},{"fs":1,"h":274,"label":"GPU","opts":{},"role":"primary","type":"frame","w":396,"x":16,"y":40},{"fs":1.3,"h":78,"label":"GPU temp","opts":{"style":"angled"},"role":"hot","src":"gpu_temp","type":"tile","w":372,"x":28,"y":62},{"fs":1.3,"h":78,"label":"GPU load","opts":{"style":"angled"},"role":"primary","src":"gpu_load","type":"tile","w":372,"x":28,"y":146},{"fs":1.3,"h":78,"label":"GPU clock","opts":{"style":"angled"},"role":"primary","src":"gpu_clock","type":"tile","w":372,"x":28,"y":230},{"fs":1,"h":274,"label":"CPU & memory","opts":{},"role":"secondary","type":"frame","w":396,"x":868,"y":40},{"fs":1.3,"h":78,"label":"CPU temp","opts":{"style":"angled"},"role":"secondary","src":"cpu_temp","type":"tile","w":372,"x":880,"y":62},{"fs":1.3,"h":78,"label":"CPU load","opts":{"style":"angled"},"role":"secondary","src":"cpu_load","type":"tile","w":372,"x":880,"y":146},{"fs":1.3,"h":78,"label":"RAM","opts":{"style":"angled"},"role":"secondary","src":"ram","type":"tile","w":372,"x":880,"y":230},{"fs":1.3,"h":100,"label":"FPS","opts":{"align":"center"},"role":"text","src":"fps","type":"number","w":176,"x":552,"y":90},{"fs":1,"h":30,"label":"1% low","opts":{"align":"center","inline":true},"role":"secondary","src":"fps_1low","type":"number","w":160,"x":560,"y":196},{"fs":1,"h":30,"label":"0.1% low","opts":{"align":"center","inline":true},"role":"primary","src":"fps_01low","type":"number","w":160,"x":560,"y":228},{"fs":1,"h":72,"label":"","opts":{},"role":"secondary","type":"frame","w":1248,"x":16,"y":322},{"fs":1,"h":56,"label":"","opts":{"align":"left"},"role":"text","type":"clock","w":160,"x":30,"y":330},{"fs":1,"h":64,"label":"Frame ms","opts":{},"role":"primary","src":"frametime","type":"graph","w":540,"x":210,"y":326},{"fs":1,"h":34,"label":"DL","opts":{"align":"left","inline":true},"role":"primary","src":"net_down_mbps","type":"number","w":220,"x":780,"y":342},{"fs":1,"h":34,"label":"UL","opts":{"align":"left","inline":true},"role":"secondary","src":"net_up_mbps","type":"number","w":220,"x":1010,"y":342}]},"command-center":{"device":"qhd-1440","name":"Command Center","rules":[],"snap":4,"theme":{"bg":"grid","font":"Bahnschrift","glow":0.2,"pal":{"accent":"#9D7BFF","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#2FD3F5","secondary":"#FFA83A","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1,"h":67,"label":"ATG","opts":{},"role":"primary","type":"sig","w":200,"x":53,"y":19},{"fs":1,"h":40,"label":"Command center","opts":{},"role":"muted","type":"text","w":480,"x":272,"y":37},{"fs":2,"h":973,"label":"Hardware","opts":{},"role":"primary","type":"frame","w":600,"x":40,"y":107},{"fs":1.2,"h":133,"label":"GPU temp","opts":{"style":"angled"},"role":"primary","src":"gpu_temp","type":"tile","w":547,"x":67,"y":168},{"fs":1.2,"h":133,"label":"GPU load","opts":{"style":"angled"},"role":"primary","src":"gpu_load","type":"tile","w":547,"x":67,"y":312},{"fs":1.2,"h":133,"label":"GPU power","opts":{"style":"angled"},"role":"secondary","src":"gpu_power","type":"tile","w":547,"x":67,"y":456},{"fs":1.2,"h":133,"label":"CPU temp","opts":{"style":"angled"},"role":"secondary","src":"cpu_temp","type":"tile","w":547,"x":67,"y":600},{"fs":1.2,"h":133,"label":"CPU load","opts":{"style":"angled"},"role":"primary","src":"cpu_load","type":"tile","w":547,"x":67,"y":744},{"fs":1.2,"h":133,"label":"RAM","opts":{"style":"angled"},"role":"accent","src":"ram","type":"tile","w":547,"x":67,"y":888},{"fs":2,"h":973,"label":"Performance","opts":{},"role":"secondary","type":"frame","w":1227,"x":667,"y":107},{"fs":1.55,"h":507,"label":"FPS","opts":{"align":"center"},"role":"text","src":"fps","type":"number","w":1120,"x":720,"y":173},{"fs":1,"h":75,"label":"1% low","opts":{"align":"center","inline":true},"role":"secondary","src":"fps_1low","type":"number","w":360,"x":720,"y":693},{"fs":1,"h":75,"label":"0.1% low","opts":{"align":"center","inline":true},"role":"primary","src":"fps_01low","type":"number","w":387,"x":1093,"y":693},{"fs":1,"h":75,"label":"Frame ms","opts":{"align":"center","inline":true},"role":"accent","src":"frametime","type":"number","w":360,"x":1493,"y":693},{"fs":1,"h":253,"label":"Frame time","opts":{},"role":"primary","src":"frametime","type":"graph","w":1147,"x":707,"y":800},{"fs":2,"h":573,"label":"GPU","opts":{},"role":"secondary","type":"frame","w":600,"x":1920,"y":107},{"fs":2,"h":373,"label":"CPU","opts":{},"role":"primary","type":"frame","w":600,"x":1920,"y":707},{"fs":2,"h":293,"label":"Live","opts":{},"role":"secondary","type":"frame","w":2480,"x":40,"y":1107},{"fs":1,"h":200,"label":"","opts":{"align":"left"},"role":"text","type":"clock","w":413,"x":80,"y":1160},{"fs":1,"h":69,"label":"DL","opts":{"align":"left","inline":true},"role":"primary","src":"net_down_mbps","type":"number","w":400,"x":533,"y":1181},{"fs":1,"h":69,"label":"UL","opts":{"align":"left","inline":true},"role":"secondary","src":"net_up_mbps","type":"number","w":400,"x":533,"y":1267},{"fs":1,"h":200,"label":"VRAM","opts":{"style":"angled"},"role":"primary","src":"gpu_vram","type":"tile","w":293,"x":987,"y":1155},{"fs":1,"h":200,"label":"Fan","opts":{"style":"angled"},"role":"accent","src":"fan_rpm","type":"tile","w":293,"x":1301,"y":1155},{"fs":1,"h":200,"label":"CPU W","opts":{"style":"angled"},"role":"secondary","src":"cpu_power","type":"tile","w":293,"x":1616,"y":1155},{"fs":1,"h":200,"label":"Disk","opts":{"style":"angled"},"role":"hot","src":"disk","type":"tile","w":293,"x":1931,"y":1155},{"fs":1,"h":200,"label":"SSD °C","opts":{"style":"angled"},"role":"secondary","src":"disk_temp","type":"tile","w":253,"x":2245,"y":1155},{"fs":1.05,"h":170,"label":"GPU load","opts":{"align":"center"},"role":"primary","src":"gpu_load","type":"number","w":540,"x":1950,"y":150},{"fs":1.35,"h":54,"label":"VRAM","opts":{},"role":"secondary","src":"gpu_vram","type":"bar","w":540,"x":1950,"y":336},{"fs":1.35,"h":54,"label":"Temp","opts":{},"role":"secondary","src":"gpu_temp","type":"bar","w":540,"x":1950,"y":404},{"fs":1.35,"h":54,"label":"Power","opts":{},"role":"secondary","src":"gpu_power","type":"bar","w":540,"x":1950,"y":472},{"fs":1,"h":112,"label":"Load","opts":{},"role":"primary","src":"gpu_load","type":"graph","w":540,"x":1950,"y":548},{"fs":0.95,"h":112,"label":"CPU load","opts":{"align":"center"},"role":"secondary","src":"cpu_load","type":"number","w":540,"x":1950,"y":744},{"fs":1.25,"h":48,"label":"Temp","opts":{},"role":"secondary","src":"cpu_temp","type":"bar","w":540,"x":1950,"y":868},{"fs":1.25,"h":48,"label":"Power","opts":{},"role":"secondary","src":"cpu_power","type":"bar","w":540,"x":1950,"y":928},{"fs":1.25,"h":48,"label":"RAM","opts":{},"role":"secondary","src":"ram","type":"bar","w":540,"x":1950,"y":988}]},"compact-3-5in":{"anim":false,"device":"lcd-480x320","name":"3.5\" Compact","rules":[],"snap":4,"theme":{"bg":"solid","font":"Bahnschrift","glow":0.2,"pal":{"accent":"#FFA83A","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#2FD3F5","secondary":"#9D7BFF","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1.15,"h":124,"label":"FPS","opts":{},"role":"text","src":"fps","type":"number","w":220,"x":16,"y":12},{"fs":1.15,"h":124,"label":"GPU °C","opts":{},"role":"hot","src":"gpu_temp","type":"number","w":216,"x":248,"y":12},{"fs":1.1,"h":80,"label":"GPU","opts":{},"role":"hot","src":"gpu_load","type":"tile","w":144,"x":16,"y":150},{"fs":1.1,"h":80,"label":"CPU","opts":{},"role":"hot","src":"cpu_load","type":"tile","w":144,"x":168,"y":150},{"fs":1.1,"h":80,"label":"RAM","opts":{},"role":"hot","src":"ram","type":"tile","w":144,"x":320,"y":150},{"fs":1.15,"h":52,"label":"VRAM","opts":{},"role":"secondary","src":"gpu_vram","type":"bar","w":448,"x":16,"y":248}]},"corner-compact":{"anim":true,"backdrop":true,"device":"overlay","name":"Corner Compact","ovl":{"anchor":"tl","bg":true,"mx":0,"my":0,"opacity":1,"scale":1},"rules":[],"snap":2,"theme":{"bg":"solid","font":"Bahnschrift","glow":0.3,"pal":{"accent":"#9D7BFF","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#FFA83A","secondary":"#2FD3F5","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1,"h":44,"label":"FPS","opts":{"inline":true,"og":true},"role":"hot","src":"fps","type":"number","w":140,"x":24,"y":24},{"fs":1,"h":44,"label":"GPU","opts":{"inline":true,"og":true},"role":"hot","src":"gpu_temp","type":"number","w":170,"x":180,"y":24},{"fs":1,"h":44,"label":"CPU","opts":{"inline":true,"og":true},"role":"hot","src":"cpu_temp","type":"number","w":170,"x":366,"y":24},{"fs":1,"h":44,"label":"1%","opts":{"inline":true,"og":true},"role":"hot","src":"fps_1low","type":"number","w":112,"x":552,"y":24}]},"corner-detailed":{"anim":true,"backdrop":true,"device":"overlay","name":"Corner Detailed","ovl":{"anchor":"tl","bg":true,"mx":0,"my":0,"opacity":1,"scale":1},"rules":[],"snap":2,"theme":{"bg":"solid","font":"Bahnschrift","glow":0.3,"pal":{"accent":"#FFA83A","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#2FD3F5","secondary":"#9D7BFF","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1,"h":90,"label":"FPS","opts":{"og":true},"role":"hot","src":"fps","type":"number","w":156,"x":24,"y":24},{"fs":1,"h":30,"label":"GPU","opts":{"inline":true,"og":true},"role":"hot","src":"gpu_temp","type":"number","w":172,"x":192,"y":24},{"fs":1,"h":30,"label":"CPU","opts":{"inline":true,"og":true},"role":"hot","src":"cpu_temp","type":"number","w":172,"x":192,"y":54},{"fs":1,"h":30,"label":"1% low","opts":{"inline":true,"og":true},"role":"hot","src":"fps_1low","type":"number","w":172,"x":192,"y":84},{"fs":1.15,"h":58,"label":"Frame ms","opts":{"og":true},"role":"hot","src":"frametime","type":"graph","w":340,"x":24,"y":122}]},"dense-sensor-panel-1920x480":{"device":"bar-1920","name":"Yoğun sensör paneli","rules":[],"snap":2,"theme":{"bg":"solid","font":"Bahnschrift","glow":0.12,"pal":{"accent":"#FFA83A","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#2FD3F5","secondary":"#9D7BFF","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":4},"widgets":[{"fs":1,"h":472,"label":"","opts":{"fill":false},"role":"muted","type":"frame","w":1912,"x":4,"y":4},{"fs":1,"h":456,"label":"CPU","opts":{},"role":"primary","type":"frame","w":458,"x":12,"y":12},{"fs":1,"h":24,"label":"","opts":{"part":"cpu"},"role":"muted","type":"hwname","w":430,"x":26,"y":42},{"fs":1,"h":92,"label":"","opts":{},"role":"muted","type":"frame","w":214,"x":24,"y":70},{"fs":1,"h":92,"label":"","opts":{},"role":"muted","type":"frame","w":214,"x":244,"y":70},{"fs":1,"h":84,"label":"Load","opts":{"align":"center"},"role":"primary","src":"cpu_load","type":"number","w":206,"x":28,"y":74},{"fs":1,"h":84,"label":"Temp","opts":{"align":"center"},"role":"hot","src":"cpu_temp","type":"number","w":206,"x":250,"y":74},{"fs":1.18,"h":29,"label":"Power","opts":{"align":"left","inline":true},"role":"text","src":"cpu_power","type":"number","w":206,"x":28,"y":170},{"fs":1.18,"h":29,"label":"Vcore","opts":{"align":"left","inline":true},"role":"text","src":"cpu_vcore","type":"number","w":206,"x":28,"y":200},{"fs":1.18,"h":29,"label":"Vdimm","opts":{"align":"left","inline":true},"role":"text","src":"ram_vdimm","type":"number","w":206,"x":28,"y":230},{"fs":1.18,"h":29,"label":"RAM","opts":{"align":"left","inline":true},"role":"text","src":"ram","type":"number","w":206,"x":250,"y":170},{"fs":1.18,"h":29,"label":"Disk","opts":{"align":"left","inline":true},"role":"text","src":"disk","type":"number","w":206,"x":250,"y":200},{"fs":1.18,"h":29,"label":"SSD °C","opts":{"align":"left","inline":true},"role":"text","src":"disk_temp","type":"number","w":206,"x":250,"y":230},{"fs":1,"h":30,"label":"Power","opts":{},"role":"secondary","src":"cpu_power","type":"bar","w":206,"x":28,"y":264},{"fs":1,"h":30,"label":"RAM","opts":{},"role":"secondary","src":"ram","type":"bar","w":206,"x":250,"y":264},{"fs":1,"h":30,"label":"Temp","opts":{},"role":"secondary","src":"cpu_temp","type":"bar","w":206,"x":28,"y":300},{"fs":1,"h":30,"label":"Disk","opts":{},"role":"secondary","src":"disk","type":"bar","w":206,"x":250,"y":300},{"fs":1,"h":118,"label":"CPU load","opts":{},"role":"primary","src":"cpu_load","type":"graph","w":206,"x":28,"y":338},{"fs":1,"h":118,"label":"CPU °C","opts":{},"role":"hot","src":"cpu_temp","type":"graph","w":206,"x":250,"y":338},{"fs":1,"h":456,"label":"GPU","opts":{},"role":"secondary","type":"frame","w":458,"x":482,"y":12},{"fs":1,"h":24,"label":"","opts":{"part":"gpu"},"role":"muted","type":"hwname","w":430,"x":496,"y":42},{"fs":1,"h":92,"label":"","opts":{},"role":"muted","type":"frame","w":214,"x":494,"y":70},{"fs":1,"h":92,"label":"","opts":{},"role":"muted","type":"frame","w":214,"x":714,"y":70},{"fs":1,"h":84,"label":"Load","opts":{"align":"center"},"role":"secondary","src":"gpu_load","type":"number","w":206,"x":498,"y":74},{"fs":1,"h":84,"label":"Temp","opts":{"align":"center"},"role":"hot","src":"gpu_temp","type":"number","w":206,"x":720,"y":74},{"fs":1.18,"h":29,"label":"Power","opts":{"align":"left","inline":true},"role":"text","src":"gpu_power","type":"number","w":206,"x":498,"y":170},{"fs":1.18,"h":29,"label":"MHz","opts":{"align":"left","inline":true},"role":"text","src":"gpu_clock","type":"number","w":206,"x":498,"y":200},{"fs":1.18,"h":29,"label":"VRAM","opts":{"align":"left","inline":true},"role":"text","src":"gpu_vram","type":"number","w":206,"x":498,"y":230},{"fs":1.18,"h":29,"label":"Fan","opts":{"align":"left","inline":true},"role":"text","src":"fan_rpm","type":"number","w":206,"x":720,"y":170},{"fs":1.18,"h":29,"label":"Frame time","opts":{"align":"left","inline":true},"role":"text","src":"frametime","type":"number","w":206,"x":720,"y":200},{"fs":1.18,"h":29,"label":"FPS","opts":{"align":"left","inline":true},"role":"text","src":"fps","type":"number","w":206,"x":720,"y":230},{"fs":1,"h":30,"label":"VRAM","opts":{},"role":"secondary","src":"gpu_vram","type":"bar","w":206,"x":498,"y":264},{"fs":1,"h":30,"label":"Power","opts":{},"role":"secondary","src":"gpu_power","type":"bar","w":206,"x":720,"y":264},{"fs":1,"h":30,"label":"Temp","opts":{},"role":"secondary","src":"gpu_temp","type":"bar","w":206,"x":498,"y":300},{"fs":1,"h":30,"label":"Clock","opts":{},"role":"secondary","src":"gpu_clock","type":"bar","w":206,"x":720,"y":300},{"fs":1,"h":118,"label":"GPU load","opts":{},"role":"secondary","src":"gpu_load","type":"graph","w":206,"x":498,"y":338},{"fs":1,"h":118,"label":"GPU °C","opts":{},"role":"hot","src":"gpu_temp","type":"graph","w":206,"x":720,"y":338},{"fs":1,"h":456,"label":"Performance","opts":{},"role":"accent","type":"frame","w":458,"x":952,"y":12},{"fs":1,"h":216,"label":"","opts":{},"role":"muted","type":"frame","w":434,"x":964,"y":46},{"fs":1.25,"h":208,"label":"FPS","opts":{"align":"center"},"role":"text","src":"fps","type":"number","w":426,"x":968,"y":50},{"fs":1.18,"h":28,"label":"1% low","opts":{"align":"center","inline":true},"role":"secondary","src":"fps_1low","type":"number","w":138,"x":968,"y":270},{"fs":1.18,"h":28,"label":"0.1% low","opts":{"align":"center","inline":true},"role":"primary","src":"fps_01low","type":"number","w":150,"x":1112,"y":270},{"fs":1.18,"h":28,"label":"Frame time","opts":{"align":"center","inline":true},"role":"accent","src":"frametime","type":"number","w":130,"x":1268,"y":270},{"fs":1,"h":148,"label":"Frame ms","opts":{},"role":"primary","src":"frametime","type":"graph","w":426,"x":968,"y":308},{"fs":1,"h":456,"label":"System","opts":{},"role":"muted","type":"frame","w":486,"x":1422,"y":12},{"fs":1,"h":76,"label":"","opts":{"align":"left"},"role":"text","type":"clock","w":230,"x":1438,"y":46},{"fs":1,"h":80,"label":"ATG","opts":{},"role":"primary","type":"sig","w":196,"x":1698,"y":42},{"fs":1,"h":32,"label":"CPU","opts":{},"role":"secondary","src":"cpu_load","type":"bar","w":222,"x":1438,"y":134},{"fs":1,"h":32,"label":"GPU","opts":{},"role":"secondary","src":"gpu_load","type":"bar","w":222,"x":1674,"y":134},{"fs":1,"h":32,"label":"RAM","opts":{},"role":"secondary","src":"ram","type":"bar","w":222,"x":1438,"y":172},{"fs":1,"h":32,"label":"VRAM","opts":{},"role":"secondary","src":"gpu_vram","type":"bar","w":222,"x":1674,"y":172},{"fs":1,"h":32,"label":"Disk","opts":{},"role":"secondary","src":"disk","type":"bar","w":222,"x":1438,"y":210},{"fs":1,"h":32,"label":"SSD °C","opts":{},"role":"secondary","src":"disk_temp","type":"bar","w":222,"x":1674,"y":210},{"fs":1,"h":32,"label":"CPU °C","opts":{},"role":"secondary","src":"cpu_temp","type":"bar","w":222,"x":1438,"y":248},{"fs":1,"h":32,"label":"GPU °C","opts":{},"role":"secondary","src":"gpu_temp","type":"bar","w":222,"x":1674,"y":248},{"fs":1,"h":72,"label":"Download","opts":{"align":"left"},"role":"primary","src":"net_down_mbps","type":"number","w":222,"x":1438,"y":294},{"fs":1,"h":72,"label":"Upload","opts":{"align":"left"},"role":"secondary","src":"net_up_mbps","type":"number","w":222,"x":1674,"y":294},{"fs":1,"h":82,"label":"DL","opts":{},"role":"primary","src":"net_down_mbps","type":"graph","w":222,"x":1438,"y":374},{"fs":1,"h":82,"label":"UL","opts":{},"role":"secondary","src":"net_up_mbps","type":"graph","w":222,"x":1674,"y":374}]},"dense-sensor-panel-800x480":{"device":"wide-800","name":"Yoğun sensör paneli","rules":[],"snap":2,"theme":{"bg":"solid","font":"Bahnschrift","glow":0.12,"pal":{"accent":"#FFA83A","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#2FD3F5","secondary":"#9D7BFF","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":4},"widgets":[{"fs":1,"h":476,"label":"","opts":{"fill":false},"role":"muted","type":"frame","w":796,"x":2,"y":2},{"fs":1,"h":228,"label":"CPU","opts":{},"role":"primary","type":"frame","w":392,"x":8,"y":8},{"fs":1,"h":20,"label":"","opts":{"part":"cpu"},"role":"muted","type":"hwname","w":372,"x":18,"y":30},{"fs":1,"h":66,"label":"Load","opts":{"align":"center"},"role":"primary","src":"cpu_load","type":"number","w":181,"x":18,"y":52},{"fs":1,"h":66,"label":"Temp","opts":{"align":"center"},"role":"hot","src":"cpu_temp","type":"number","w":181,"x":209,"y":52},{"fs":1.18,"h":24,"label":"Power","opts":{"align":"left","inline":true},"role":"text","src":"cpu_power","type":"number","w":181,"x":18,"y":120},{"fs":1.18,"h":24,"label":"Vcore","opts":{"align":"left","inline":true},"role":"text","src":"cpu_vcore","type":"number","w":181,"x":18,"y":144},{"fs":1.18,"h":24,"label":"Vdimm","opts":{"align":"left","inline":true},"role":"text","src":"ram_vdimm","type":"number","w":181,"x":18,"y":168},{"fs":1.18,"h":24,"label":"RAM","opts":{"align":"left","inline":true},"role":"text","src":"ram","type":"number","w":181,"x":209,"y":120},{"fs":1.18,"h":24,"label":"Disk","opts":{"align":"left","inline":true},"role":"text","src":"disk","type":"number","w":181,"x":209,"y":144},{"fs":1.18,"h":24,"label":"SSD °C","opts":{"align":"left","inline":true},"role":"text","src":"disk_temp","type":"number","w":181,"x":209,"y":168},{"fs":1,"h":34,"label":"Power","opts":{},"role":"secondary","src":"cpu_power","type":"bar","w":181,"x":18,"y":196},{"fs":1,"h":34,"label":"RAM","opts":{},"role":"secondary","src":"ram","type":"bar","w":181,"x":209,"y":196},{"fs":1,"h":228,"label":"GPU","opts":{},"role":"secondary","type":"frame","w":384,"x":408,"y":8},{"fs":1,"h":20,"label":"","opts":{"part":"gpu"},"role":"muted","type":"hwname","w":364,"x":418,"y":30},{"fs":1,"h":66,"label":"Load","opts":{"align":"center"},"role":"secondary","src":"gpu_load","type":"number","w":177,"x":418,"y":52},{"fs":1,"h":66,"label":"Temp","opts":{"align":"center"},"role":"hot","src":"gpu_temp","type":"number","w":177,"x":605,"y":52},{"fs":1.18,"h":24,"label":"Power","opts":{"align":"left","inline":true},"role":"text","src":"gpu_power","type":"number","w":177,"x":418,"y":120},{"fs":1.18,"h":24,"label":"MHz","opts":{"align":"left","inline":true},"role":"text","src":"gpu_clock","type":"number","w":177,"x":418,"y":144},{"fs":1.18,"h":24,"label":"VRAM","opts":{"align":"left","inline":true},"role":"text","src":"gpu_vram","type":"number","w":177,"x":418,"y":168},{"fs":1.18,"h":24,"label":"Fan","opts":{"align":"left","inline":true},"role":"text","src":"fan_rpm","type":"number","w":177,"x":605,"y":120},{"fs":1.18,"h":24,"label":"Frame time","opts":{"align":"left","inline":true},"role":"text","src":"frametime","type":"number","w":177,"x":605,"y":144},{"fs":1.18,"h":24,"label":"FPS","opts":{"align":"left","inline":true},"role":"text","src":"fps","type":"number","w":177,"x":605,"y":168},{"fs":1,"h":34,"label":"VRAM","opts":{},"role":"secondary","src":"gpu_vram","type":"bar","w":177,"x":418,"y":196},{"fs":1,"h":34,"label":"Power","opts":{},"role":"secondary","src":"gpu_power","type":"bar","w":177,"x":605,"y":196},{"fs":1,"h":228,"label":"Performance","opts":{},"role":"accent","type":"frame","w":392,"x":8,"y":244},{"fs":1,"h":116,"label":"","opts":{},"role":"muted","type":"frame","w":178,"x":16,"y":268},{"fs":1.1,"h":112,"label":"FPS","opts":{"align":"center"},"role":"text","src":"fps","type":"number","w":174,"x":18,"y":270},{"fs":1.18,"h":28,"label":"1% low","opts":{"align":"left","inline":true},"role":"secondary","src":"fps_1low","type":"number","w":188,"x":204,"y":278},{"fs":1.18,"h":28,"label":"0.1% low","opts":{"align":"left","inline":true},"role":"primary","src":"fps_01low","type":"number","w":188,"x":204,"y":312},{"fs":1.18,"h":28,"label":"Frame time","opts":{"align":"left","inline":true},"role":"accent","src":"frametime","type":"number","w":188,"x":204,"y":346},{"fs":1,"h":72,"label":"Frame ms","opts":{},"role":"primary","src":"frametime","type":"graph","w":372,"x":18,"y":392},{"fs":1,"h":228,"label":"System","opts":{},"role":"muted","type":"frame","w":384,"x":408,"y":244},{"fs":1,"h":48,"label":"","opts":{"align":"left"},"role":"text","type":"clock","w":150,"x":418,"y":268},{"fs":1,"h":50,"label":"ATG","opts":{},"role":"primary","type":"sig","w":124,"x":658,"y":266},{"fs":1,"h":34,"label":"RAM","opts":{},"role":"secondary","src":"ram","type":"bar","w":176,"x":418,"y":326},{"fs":1,"h":34,"label":"VRAM","opts":{},"role":"secondary","src":"gpu_vram","type":"bar","w":176,"x":606,"y":326},{"fs":1,"h":34,"label":"Disk","opts":{},"role":"secondary","src":"disk","type":"bar","w":176,"x":418,"y":366},{"fs":1,"h":34,"label":"SSD °C","opts":{},"role":"secondary","src":"disk_temp","type":"bar","w":176,"x":606,"y":366},{"fs":1,"h":34,"label":"DL","opts":{},"role":"secondary","src":"net_down_mbps","type":"bar","w":176,"x":418,"y":406},{"fs":1,"h":34,"label":"UL","opts":{},"role":"secondary","src":"net_up_mbps","type":"bar","w":176,"x":606,"y":406},{"fs":1.18,"h":24,"label":"Fan","opts":{"align":"left","inline":true},"role":"text","src":"fan_rpm","type":"number","w":176,"x":418,"y":442},{"fs":1.18,"h":24,"label":"CPU W","opts":{"align":"left","inline":true},"role":"text","src":"cpu_power","type":"number","w":176,"x":606,"y":442}]},"ember-dashboard":{"device":"bar-1280","name":"Ember Dashboard","rules":[],"snap":4,"theme":{"bg":"gradient","font":"Bahnschrift","glow":0.2,"pal":{"accent":"#9D7BFF","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#FFA83A","secondary":"#2FD3F5","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1,"h":30,"label":"ATG","opts":{},"role":"primary","type":"sig","w":100,"x":24,"y":8},{"fs":1,"h":22,"label":"Ember","opts":{},"role":"muted","type":"text","w":170,"x":132,"y":13},{"fs":1,"h":352,"label":"Performance","opts":{},"role":"primary","type":"frame","w":304,"x":16,"y":40},{"fs":1.35,"h":150,"label":"FPS","opts":{},"role":"text","src":"fps","type":"number","w":276,"x":30,"y":66},{"fs":1,"h":32,"label":"1% low","opts":{"align":"left","inline":true},"role":"secondary","src":"fps_1low","type":"number","w":272,"x":32,"y":220},{"fs":1,"h":118,"label":"Frame ms","opts":{},"role":"primary","src":"frametime","type":"graph","w":272,"x":32,"y":262},{"fs":0.95,"h":121,"label":"GPU","opts":{"align":"center"},"role":"primary","src":"gpu_load","type":"number","w":232,"x":330,"y":43},{"fs":1,"h":35,"label":"Load","opts":{},"role":"secondary","src":"gpu_load","type":"bar","w":204,"x":344,"y":172},{"fs":1,"h":35,"label":"Temp","opts":{},"role":"secondary","src":"gpu_temp","type":"bar","w":204,"x":344,"y":214},{"fs":0.95,"h":121,"label":"CPU","opts":{"align":"center"},"role":"primary","src":"cpu_load","type":"number","w":232,"x":566,"y":43},{"fs":1,"h":35,"label":"Load","opts":{},"role":"secondary","src":"cpu_load","type":"bar","w":204,"x":580,"y":172},{"fs":1,"h":35,"label":"Temp","opts":{},"role":"secondary","src":"cpu_temp","type":"bar","w":204,"x":580,"y":214},{"fs":0.95,"h":121,"label":"VRAM","opts":{"align":"center"},"role":"primary","src":"gpu_vram","type":"number","w":232,"x":802,"y":43},{"fs":1,"h":35,"label":"VRAM","opts":{},"role":"secondary","src":"gpu_vram","type":"bar","w":204,"x":816,"y":172},{"fs":1,"h":35,"label":"RAM","opts":{},"role":"secondary","src":"ram","type":"bar","w":204,"x":816,"y":214},{"fs":1,"h":106,"label":"GPU W","opts":{"style":"angled"},"role":"primary","src":"gpu_power","type":"tile","w":166,"x":336,"y":276},{"fs":1,"h":106,"label":"CPU W","opts":{"style":"angled"},"role":"secondary","src":"cpu_power","type":"tile","w":166,"x":512,"y":276},{"fs":1,"h":106,"label":"Clock","opts":{"style":"angled"},"role":"accent","src":"gpu_clock","type":"tile","w":166,"x":688,"y":276},{"fs":1,"h":106,"label":"Fan","opts":{"style":"angled"},"role":"primary","src":"fan_rpm","type":"tile","w":170,"x":864,"y":276},{"fs":1,"h":352,"label":"System","opts":{},"role":"secondary","type":"frame","w":212,"x":1052,"y":40},{"fs":1,"h":70,"label":"","opts":{"align":"center"},"role":"text","type":"clock","w":184,"x":1066,"y":64},{"fs":1,"h":70,"label":"Download","opts":{"style":"angled"},"role":"primary","src":"net_down_mbps","type":"tile","w":184,"x":1066,"y":146},{"fs":1,"h":70,"label":"Upload","opts":{"style":"angled"},"role":"secondary","src":"net_up_mbps","type":"tile","w":184,"x":1066,"y":224},{"fs":1,"h":78,"label":"Disk","opts":{"style":"angled"},"role":"accent","src":"disk","type":"tile","w":184,"x":1066,"y":302}]},"gamer-hud":{"device":"wide-800","name":"Gamer HUD","rules":[],"snap":2,"theme":{"bg":"grid","font":"Bahnschrift","glow":0.2,"pal":{"accent":"#9D7BFF","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#2FD3F5","secondary":"#FFA83A","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1,"h":30,"label":"ATG","opts":{},"role":"primary","type":"sig","w":92,"x":24,"y":8},{"fs":1,"h":22,"label":"Gamer HUD","opts":{},"role":"muted","type":"text","w":150,"x":124,"y":15},{"fs":1,"h":40,"label":"","opts":{"align":"right"},"role":"text","type":"clock","w":152,"x":636,"y":6},{"fs":1,"h":236,"label":"Performance","opts":{},"role":"primary","type":"frame","w":400,"x":12,"y":48},{"fs":1.35,"h":148,"label":"FPS","opts":{"align":"left"},"role":"text","src":"fps","type":"number","w":236,"x":28,"y":72},{"fs":1,"h":34,"label":"1% low","opts":{"align":"left","inline":true},"role":"secondary","src":"fps_1low","type":"number","w":138,"x":268,"y":90},{"fs":1,"h":34,"label":"0.1% low","opts":{"align":"left","inline":true},"role":"primary","src":"fps_01low","type":"number","w":138,"x":268,"y":130},{"fs":1,"h":34,"label":"Frame ms","opts":{"align":"left","inline":true},"role":"accent","src":"frametime","type":"number","w":138,"x":268,"y":170},{"fs":1,"h":50,"label":"","opts":{},"role":"primary","src":"frametime","type":"graph","w":372,"x":28,"y":226},{"fs":0.95,"h":122,"label":"GPU","opts":{"align":"center"},"role":"primary","src":"gpu_load","type":"number","w":234,"x":420,"y":59},{"fs":1,"h":35,"label":"Load","opts":{},"role":"secondary","src":"gpu_load","type":"bar","w":206,"x":434,"y":189},{"fs":1,"h":35,"label":"Temp","opts":{},"role":"secondary","src":"gpu_temp","type":"bar","w":206,"x":434,"y":232},{"fs":1,"h":104,"label":"Clock","opts":{"style":"angled"},"role":"primary","src":"gpu_clock","type":"tile","w":128,"x":660,"y":56},{"fs":1,"h":104,"label":"Power","opts":{"style":"angled"},"role":"secondary","src":"gpu_power","type":"tile","w":128,"x":660,"y":170},{"fs":0.95,"h":100,"label":"CPU","opts":{"align":"center"},"role":"primary","src":"cpu_load","type":"number","w":192,"x":10,"y":295},{"fs":1,"h":30,"label":"Load","opts":{},"role":"secondary","src":"cpu_load","type":"bar","w":169,"x":22,"y":402},{"fs":1,"h":30,"label":"Temp","opts":{},"role":"secondary","src":"cpu_temp","type":"bar","w":169,"x":22,"y":439},{"fs":1,"h":86,"label":"VRAM","opts":{"style":"angled"},"role":"hot","src":"gpu_vram","type":"tile","w":182,"x":214,"y":294},{"fs":1,"h":86,"label":"RAM","opts":{"style":"angled"},"role":"secondary","src":"ram","type":"tile","w":182,"x":408,"y":294},{"fs":1,"h":86,"label":"Fan","opts":{"style":"angled"},"role":"accent","src":"fan_rpm","type":"tile","w":186,"x":602,"y":294},{"fs":1,"h":86,"label":"CPU W","opts":{"style":"angled"},"role":"secondary","src":"cpu_power","type":"tile","w":182,"x":214,"y":390},{"fs":1,"h":86,"label":"Download","opts":{"style":"angled"},"role":"primary","src":"net_down_mbps","type":"tile","w":182,"x":408,"y":390},{"fs":1,"h":86,"label":"Disk","opts":{"style":"angled"},"role":"hot","src":"disk","type":"tile","w":186,"x":602,"y":390}]},"neon-ring":{"device":"aio-round","name":"Neon Ring","rules":[],"snap":2,"theme":{"bg":"solid","font":"Bahnschrift","glow":0.3,"pal":{"accent":"#2FD3F5","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#FFA83A","secondary":"#9D7BFF","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1,"h":428,"label":"GPU","opts":{"center":false,"clean":true},"role":"primary","src":"gpu_temp","type":"gauge","w":428,"x":26,"y":26},{"fs":1.2,"h":132,"label":"FPS","opts":{"align":"center"},"role":"text","src":"fps","type":"number","w":240,"x":120,"y":136},{"fs":0.95,"h":52,"label":"GPU °C","opts":{"align":"center"},"role":"primary","src":"gpu_temp","type":"number","w":116,"x":124,"y":286},{"fs":0.95,"h":52,"label":"CPU %","opts":{"align":"center"},"role":"secondary","src":"cpu_load","type":"number","w":116,"x":240,"y":286},{"fs":1,"h":28,"label":"ATG","opts":{"align":"center"},"role":"primary","type":"sig","w":100,"x":190,"y":392}]},"portrait-stack":{"device":"portrait-1080","name":"Portrait Stack","rules":[],"snap":4,"theme":{"bg":"gradient","font":"Bahnschrift","glow":0.2,"pal":{"accent":"#FFA83A","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#9D7BFF","secondary":"#2FD3F5","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1,"h":64,"label":"ATG","opts":{},"role":"primary","type":"sig","w":200,"x":40,"y":30},{"fs":1,"h":34,"label":"Portrait stack","opts":{},"role":"muted","type":"text","w":300,"x":256,"y":52},{"fs":1,"h":100,"label":"","opts":{"align":"right"},"role":"text","type":"clock","w":280,"x":760,"y":24},{"fs":1.7,"h":650,"label":"Performance","opts":{},"role":"primary","type":"frame","w":1020,"x":30,"y":130},{"fs":1.45,"h":420,"label":"FPS","opts":{"align":"left"},"role":"text","src":"fps","type":"number","w":620,"x":70,"y":170},{"fs":1,"h":62,"label":"1% low","opts":{"align":"left","inline":true},"role":"secondary","src":"fps_1low","type":"number","w":330,"x":700,"y":230},{"fs":1,"h":62,"label":"0.1% low","opts":{"align":"left","inline":true},"role":"primary","src":"fps_01low","type":"number","w":330,"x":700,"y":310},{"fs":1,"h":62,"label":"Frame ms","opts":{"align":"left","inline":true},"role":"accent","src":"frametime","type":"number","w":330,"x":700,"y":390},{"fs":1,"h":160,"label":"Frame ms","opts":{},"role":"primary","src":"frametime","type":"graph","w":940,"x":70,"y":600},{"fs":0.95,"h":260,"label":"GPU","opts":{"align":"center"},"role":"primary","src":"gpu_load","type":"number","w":500,"x":30,"y":844},{"fs":1.5,"h":62,"label":"Load","opts":{},"role":"secondary","src":"gpu_load","type":"bar","w":440,"x":60,"y":1118},{"fs":1.5,"h":62,"label":"Temp","opts":{},"role":"secondary","src":"gpu_temp","type":"bar","w":440,"x":60,"y":1194},{"fs":0.95,"h":260,"label":"CPU","opts":{"align":"center"},"role":"primary","src":"cpu_load","type":"number","w":500,"x":550,"y":844},{"fs":1.5,"h":62,"label":"Load","opts":{},"role":"secondary","src":"cpu_load","type":"bar","w":440,"x":580,"y":1118},{"fs":1.5,"h":62,"label":"Temp","opts":{},"role":"secondary","src":"cpu_temp","type":"bar","w":440,"x":580,"y":1194},{"fs":1,"h":150,"label":"Clock","opts":{"style":"angled"},"role":"primary","src":"gpu_clock","type":"tile","w":500,"x":30,"y":1320},{"fs":1,"h":150,"label":"Power","opts":{"style":"angled"},"role":"secondary","src":"gpu_power","type":"tile","w":500,"x":550,"y":1320},{"fs":1,"h":150,"label":"VRAM","opts":{"style":"angled"},"role":"accent","src":"gpu_vram","type":"tile","w":500,"x":30,"y":1490},{"fs":1,"h":150,"label":"RAM","opts":{"style":"angled"},"role":"primary","src":"ram","type":"tile","w":500,"x":550,"y":1490},{"fs":1.2,"h":50,"label":"CPU","opts":{},"role":"secondary","src":"cpu_load","type":"bar","w":1000,"x":40,"y":1668},{"fs":1.2,"h":50,"label":"GPU","opts":{},"role":"secondary","src":"gpu_load","type":"bar","w":1000,"x":40,"y":1734},{"fs":1.2,"h":50,"label":"CPU W","opts":{},"role":"secondary","src":"cpu_power","type":"bar","w":1000,"x":40,"y":1800},{"fs":1.2,"h":46,"label":"Disk","opts":{},"role":"secondary","src":"disk","type":"bar","w":1000,"x":40,"y":1866}]},"sensor-grid-1024x600":{"device":"wide-1024","name":"Sensör ızgarası","rules":[],"snap":2,"theme":{"bg":"grid","font":"Bahnschrift","glow":0.1,"pal":{"accent":"#9D7BFF","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#FFA83A","secondary":"#2FD3F5","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":3},"widgets":[{"fs":1,"h":36,"label":"ATG","opts":{},"role":"primary","type":"sig","w":92,"x":8,"y":4},{"fs":1,"h":22,"label":"Sensors","opts":{},"role":"muted","type":"text","w":260,"x":108,"y":12},{"fs":1,"h":38,"label":"","opts":{"align":"right"},"role":"text","type":"clock","w":148,"x":868,"y":4},{"fs":1,"h":300,"label":"CPU","opts":{},"role":"primary","type":"frame","w":246,"x":8,"y":46},{"fs":1,"h":38,"label":"Load","opts":{"style":"segments"},"role":"secondary","src":"cpu_load","type":"bar","w":222,"x":20,"y":76},{"fs":1,"h":38,"label":"Temp","opts":{"style":"segments"},"role":"secondary","src":"cpu_temp","type":"bar","w":222,"x":20,"y":120},{"fs":1,"h":38,"label":"Power","opts":{"style":"segments"},"role":"secondary","src":"cpu_power","type":"bar","w":222,"x":20,"y":164},{"fs":1,"h":38,"label":"Vcore","opts":{"style":"segments"},"role":"secondary","src":"cpu_vcore","type":"bar","w":222,"x":20,"y":208},{"fs":1,"h":38,"label":"Fan","opts":{"style":"segments"},"role":"secondary","src":"fan_rpm","type":"bar","w":222,"x":20,"y":252},{"fs":1,"h":38,"label":"Vdimm","opts":{"style":"segments"},"role":"secondary","src":"ram_vdimm","type":"bar","w":222,"x":20,"y":296},{"fs":1,"h":300,"label":"GPU","opts":{},"role":"secondary","type":"frame","w":246,"x":262,"y":46},{"fs":1,"h":38,"label":"Load","opts":{"style":"segments"},"role":"secondary","src":"gpu_load","type":"bar","w":222,"x":274,"y":76},{"fs":1,"h":38,"label":"Temp","opts":{"style":"segments"},"role":"secondary","src":"gpu_temp","type":"bar","w":222,"x":274,"y":120},{"fs":1,"h":38,"label":"Power","opts":{"style":"segments"},"role":"secondary","src":"gpu_power","type":"bar","w":222,"x":274,"y":164},{"fs":1,"h":38,"label":"Clock","opts":{"style":"segments"},"role":"secondary","src":"gpu_clock","type":"bar","w":222,"x":274,"y":208},{"fs":1,"h":38,"label":"VRAM","opts":{"style":"segments"},"role":"secondary","src":"gpu_vram","type":"bar","w":222,"x":274,"y":252},{"fs":1,"h":38,"label":"Frame ms","opts":{"style":"segments"},"role":"secondary","src":"frametime","type":"bar","w":222,"x":274,"y":296},{"fs":1,"h":300,"label":"Memory & disk","opts":{},"role":"accent","type":"frame","w":246,"x":516,"y":46},{"fs":1,"h":38,"label":"RAM","opts":{"style":"segments"},"role":"secondary","src":"ram","type":"bar","w":222,"x":528,"y":76},{"fs":1,"h":38,"label":"VRAM","opts":{"style":"segments"},"role":"secondary","src":"gpu_vram","type":"bar","w":222,"x":528,"y":120},{"fs":1,"h":38,"label":"Disk","opts":{"style":"segments"},"role":"secondary","src":"disk","type":"bar","w":222,"x":528,"y":164},{"fs":1,"h":38,"label":"SSD °C","opts":{"style":"segments"},"role":"secondary","src":"disk_temp","type":"bar","w":222,"x":528,"y":208},{"fs":1,"h":38,"label":"CPU","opts":{"style":"segments"},"role":"secondary","src":"cpu_load","type":"bar","w":222,"x":528,"y":252},{"fs":1,"h":38,"label":"GPU","opts":{"style":"segments"},"role":"secondary","src":"gpu_load","type":"bar","w":222,"x":528,"y":296},{"fs":1,"h":300,"label":"Network & game","opts":{},"role":"primary","type":"frame","w":246,"x":770,"y":46},{"fs":1,"h":38,"label":"Download","opts":{"style":"segments"},"role":"secondary","src":"net_down_mbps","type":"bar","w":222,"x":782,"y":76},{"fs":1,"h":38,"label":"Upload","opts":{"style":"segments"},"role":"secondary","src":"net_up_mbps","type":"bar","w":222,"x":782,"y":120},{"fs":1,"h":38,"label":"FPS","opts":{"style":"segments"},"role":"secondary","src":"fps","type":"bar","w":222,"x":782,"y":164},{"fs":1,"h":38,"label":"1% low","opts":{"style":"segments"},"role":"secondary","src":"fps_1low","type":"bar","w":222,"x":782,"y":208},{"fs":1,"h":38,"label":"0.1% low","opts":{"style":"segments"},"role":"secondary","src":"fps_01low","type":"bar","w":222,"x":782,"y":252},{"fs":1,"h":38,"label":"GPU °C","opts":{"style":"segments"},"role":"secondary","src":"gpu_temp","type":"bar","w":222,"x":782,"y":296},{"fs":1,"h":238,"label":"FPS","opts":{},"role":"primary","type":"frame","w":246,"x":8,"y":354},{"fs":1.15,"h":124,"label":"FPS","opts":{"align":"center"},"role":"text","src":"fps","type":"number","w":230,"x":16,"y":376},{"fs":1.18,"h":24,"label":"1% low","opts":{"align":"center","inline":true},"role":"secondary","src":"fps_1low","type":"number","w":230,"x":16,"y":506},{"fs":1.18,"h":24,"label":"0.1% low","opts":{"align":"center","inline":true},"role":"primary","src":"fps_01low","type":"number","w":230,"x":16,"y":531},{"fs":1.18,"h":24,"label":"Frame time","opts":{"align":"center","inline":true},"role":"accent","src":"frametime","type":"number","w":230,"x":16,"y":556},{"fs":1,"h":238,"label":"CPU","opts":{},"role":"primary","type":"frame","w":246,"x":262,"y":354},{"fs":1,"h":100,"label":"CPU load","opts":{},"role":"primary","src":"cpu_load","type":"graph","w":226,"x":272,"y":380},{"fs":1,"h":100,"label":"CPU °C","opts":{},"role":"hot","src":"cpu_temp","type":"graph","w":226,"x":272,"y":486},{"fs":1,"h":238,"label":"GPU","opts":{},"role":"secondary","type":"frame","w":246,"x":516,"y":354},{"fs":1,"h":100,"label":"GPU load","opts":{},"role":"secondary","src":"gpu_load","type":"graph","w":226,"x":526,"y":380},{"fs":1,"h":100,"label":"GPU °C","opts":{},"role":"hot","src":"gpu_temp","type":"graph","w":226,"x":526,"y":486},{"fs":1,"h":238,"label":"Network","opts":{},"role":"accent","type":"frame","w":246,"x":770,"y":354},{"fs":1,"h":100,"label":"Download","opts":{},"role":"primary","src":"net_down_mbps","type":"graph","w":226,"x":780,"y":380},{"fs":1,"h":100,"label":"Upload","opts":{},"role":"secondary","src":"net_up_mbps","type":"graph","w":226,"x":780,"y":486}]},"stealth-carbon":{"device":"aio-round","name":"Stealth Carbon","rules":[],"snap":2,"theme":{"bg":"carbon","font":"Bahnschrift","glow":0.2,"pal":{"accent":"#FFA83A","bad":"#FF5D4D","bg":"#151518","muted":"#9C988F","ok":"#67D58F","primary":"#9D7BFF","secondary":"#2FD3F5","surface":"#1C1C20","text":"#ECEAE4","warn":"#FFD25E"},"radius":8},"widgets":[{"fs":1,"h":436,"label":"","opts":{"center":false,"role2":"secondary","src2":"gpu_temp"},"role":"primary","src":"gpu_load","type":"ring2","w":436,"x":22,"y":22},{"fs":1.25,"h":124,"label":"FPS","opts":{"align":"center"},"role":"text","src":"fps","type":"number","w":220,"x":130,"y":128},{"fs":1.1,"h":36,"label":"GPU","opts":{"align":"center","inline":true},"role":"secondary","src":"gpu_temp","type":"number","w":104,"x":136,"y":262},{"fs":1.1,"h":36,"label":"Load","opts":{"align":"center","inline":true},"role":"primary","src":"gpu_load","type":"number","w":104,"x":240,"y":262},{"fs":1,"h":30,"label":"CPU","opts":{"align":"center","inline":true},"role":"muted","src":"cpu_temp","type":"number","w":104,"x":136,"y":300},{"fs":1,"h":30,"label":"1% low","opts":{"align":"center","inline":true},"role":"accent","src":"fps_1low","type":"number","w":104,"x":240,"y":300},{"fs":1,"h":30,"label":"ATG","opts":{"align":"center"},"role":"primary","type":"sig","w":100,"x":190,"y":404}]}};
/* GALLERY-DATA:END */
/* Built-in templates. The gallery is the source (OZ-026): every template with a file in gallery/ is that file (GAL, generated by tools/make-gallery.py),
   so the template list and the gallery can never drift apart. Ring gauges exist only on the round AIO templates; everything else is number + bar + graph. */
const galLay = (stem) => { const l = JSON.parse(JSON.stringify(GAL[stem])); l.widgets.forEach((w) => { w.id = rid(); }); return l; };
function galFit(l, dk) {   // same kind of screen, other size: scale uniformly and centre
  const d = DEV[dk], s = DEV[l.device]; if (!d || d.overlay || dk === l.device || !!d.round !== !!s.round) return l;
  const k = Math.min(d.w / s.w, d.h / s.h), ox = (d.w - s.w * k) / 2, oy = (d.h - s.h * k) / 2;
  l.device = dk; l.widgets.forEach((w) => { w.x = Math.round(ox + w.x * k); w.y = Math.round(oy + w.y * k); w.w = Math.max(4, Math.round(w.w * k)); w.h = Math.max(4, Math.round(w.h * k)); });
  return l;
}
const galTpl = (stem, alt = {}) => (dk) => { const d = DEV[dk], st = d && !d.overlay ? (d.round && alt.round) || (d.h > d.w * 1.5 && alt.portrait) || (d.w <= 560 && alt.small) || stem : stem; return galFit(galLay(st), dk); };
const novaStem = (dk) => { const d = DEV[dk]; if (!d || d.overlay) return 'atg-nova-hud-800x480'; if (d.round) return 'atg-nova-hud-round'; if (d.h > d.w * 1.5) return 'portrait-stack'; if (d.w / d.h >= 2.5) return 'atg-nova-hud-1280x400'; return d.w >= 1600 ? 'atg-nova-hud-1440p' : 'atg-nova-hud-800x480'; };
const novaTpl = (name, themeStem) => (dk) => { const l = galFit(galLay(novaStem(dk)), dk); l.name = name; if (themeStem) l.theme = JSON.parse(JSON.stringify(GAL[themeStem].theme)); return l; };
const TEMPLATES = {
  'Dark HUD': parametric('Dark HUD', 'bar-1920', hudTheme, hudWidgets),
  'White cards': parametric('White cards', 'bar-1920', cardTheme, cardWidgets),
  'Simple': parametric('Simple', 'wide-800', () => kpTheme('ice', 'violet', 'ember', 'solid', .12, 8), atgWidgets),
  'ATG Nova HUD': novaTpl('ATG Nova HUD'),
  'ATG Nova Ember': novaTpl('ATG Nova Ember', 'atg-nova-ember'),
  'Neon Ring (round AIO)': () => galLay('neon-ring'),
  'Gamer HUD (800×480)': () => galLay('gamer-hud'),
  'Corner Compact (1080p)': () => ovlTemplate(1920, 1080, 'TL', 'M', 'compact'),
  'Corner Detailed (1080p)': () => ovlTemplate(1920, 1080, 'TL', 'M', 'detailed'),
  'Ember Dashboard (1280×400)': () => galLay('ember-dashboard'),
  'Cockpit': galTpl('cockpit', { round: 'stealth-carbon', small: 'compact-3-5in', portrait: 'portrait-stack' }),
  'Stealth Carbon (round AIO)': () => galLay('stealth-carbon'),
  '3.5" Compact (480×320)': () => galLay('compact-3-5in'),
  '2.4" Tiny (320×240)': () => ({ name: '2.4 Tiny', device: 'lcd-320x240', anim: false, theme: kpTheme('ember', 'ice', 'violet', 'solid', .2, 6), snap: 2, widgets: [
    mk('number', 10, 8, 150, 100, { src: 'fps', label: 'FPS', fs: 1.2, role: 'text' }),
    mk('number', 164, 8, 146, 100, { src: 'gpu_temp', label: 'GPU °C', fs: 1.2 }),
    mk('tile', 10, 118, 98, 62, { src: 'gpu_load', label: 'GPU', fs: 1.3 }),
    mk('tile', 111, 118, 98, 62, { src: 'cpu_load', label: 'CPU', fs: 1.3 }),
    mk('tile', 212, 118, 98, 62, { src: 'ram', label: 'RAM', fs: 1.3 }),
    mk('bar', 10, 190, 300, 42, { src: 'gpu_vram', label: 'VRAM', fs: 1.25 }),
  ] }),
  'Square Mini (240×240)': () => ({ name: 'Square Mini', device: 'lcd-240x240', anim: false, theme: kpTheme('violet', 'ice', 'ember', 'solid', .2, 6), snap: 2, widgets: [
    mk('number', 20, 14, 200, 112, { src: 'fps', label: 'FPS', fs: 1.25, opts: { align: 'center' }, role: 'text' }),
    mk('tile', 14, 134, 100, 92, { src: 'gpu_temp', label: 'GPU °C', fs: 1.1, opts: { style: 'angled' }, role: 'primary' }),
    mk('tile', 126, 134, 100, 92, { src: 'gpu_load', label: 'GPU', fs: 1.1, opts: { style: 'angled' }, role: 'secondary' }),
  ] }),
  '4.3" Strip (480×272)': () => ({ name: '4.3 Strip', device: 'usb-480x272', anim: false, theme: kpTheme('ice', 'ember', 'violet', 'gradient', .2, 8), snap: 4, widgets: [
    mk('number', 14, 10, 206, 108, { src: 'fps', label: 'FPS', fs: 1.15, role: 'text' }),
    mk('graph', 14, 128, 206, 130, { src: 'frametime', label: 'Frame ms' }),
    mk('tile', 232, 10, 114, 80, { src: 'gpu_temp', label: 'GPU °C', fs: 1.1 }),
    mk('tile', 356, 10, 110, 80, { src: 'gpu_load', label: 'GPU %', fs: 1.1 }),
    mk('tile', 232, 100, 114, 80, { src: 'cpu_temp', label: 'CPU °C', fs: 1.1 }),
    mk('tile', 356, 100, 110, 80, { src: 'cpu_load', label: 'CPU %', fs: 1.1 }),
    mk('bar', 232, 196, 234, 52, { src: 'gpu_vram', label: 'VRAM', fs: 1.1 }),
  ] }),
  'Command Center (monitor)': galTpl('command-center', { portrait: 'portrait-stack' }),
  'Portrait Stack (monitor)': galTpl('portrait-stack'),
  'Yoğun sensör paneli': (dk) => { const d = DEV[dk]; return galFit(galLay(d && !d.overlay && !d.round && d.w / d.h >= 2.5 ? 'dense-sensor-panel-1920x480' : 'dense-sensor-panel-800x480'), dk); },
  'Sensör ızgarası (1024×600)': () => galLay('sensor-grid-1024x600'),
};

function useLayout(l) {
  L = l; L.theme = L.theme || mkTheme('Synthwave', 'Clean', 'aurora'); if (!L.ovl && DEV[L.device] && DEV[L.device].overlay) L.ovl = OVL_DEF();
  L.widgets.forEach((w) => { w.opts = w.opts || {}; w.fs = w.fs || 1; if (w.type === 'hwname') { const o = [[470, 48, 452, 40, 64, 34], [984, 48, 452, 40, 64, 34], [30, 44, 340, 32, 56, 28], [425, 44, 340, 32, 56, 28]].find((r) => w.x === r[0] && w.y === r[1] && w.w === r[2] && w.h === r[3]); if (o) { w.y = o[4]; w.h = o[5]; } } });   // OLD_HW: layouts saved by older versions put the CPU/GPU name under the label pill (overlap); move exactly those old positions
  sel = null; applyDevice(); renderAll(); renderProps(); renderTheme(); renderLayers();
  $('lname').value = L.name || ''; $('dev').value = L.device; $('fpsNote').style.display = LIVE ? '' : 'none';
}
let saveT;
let lastEdit = 0;
function save() { if (PANEL) return; lastEdit = Date.now(); clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem('atgpanel.current', JSON.stringify(L)); } catch (e) { toast(t('Could not autosave: ') + e.message); } pushBundle(); }, 250); }
const getSaved = () => { try { return JSON.parse(localStorage.getItem('atgpanel.layouts') || '{}'); } catch { return {}; } };
const getProfiles = () => { try { const p = JSON.parse(localStorage.getItem('atgpanel.profiles') || 'null'); return p && Array.isArray(p.rules) ? p : { rules: [], fallback: '' }; } catch { return { rules: [], fallback: '' }; } };
const setProfiles = (p) => { try { localStorage.setItem('atgpanel.profiles', JSON.stringify(p)); } catch {} pushBundle(); };
function refreshSaved() { const s = getSaved(); $('saved').innerHTML = '<option value="">Saved…</option>' + Object.keys(s).map((k) => `<option>${esc(k)}</option>`).join(''); }
function toast(msg) { const e = $('toast'); e.textContent = t(msg); e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); }

/* ================= rendering ================= */
const stage = $('stage'), wl = $('wl');
function applyDevice() {
  const d = DEV[L.device] || DEV['aio-round'];
  stage.style.width = d.w + 'px'; stage.style.height = d.h + 'px';
  stage.classList.toggle('round', !!d.round);
  applyTheme(); fit();
}
function fit() {
  if (!L) return; const d = DEV[L.device]; const A = $('area').getBoundingClientRect();
  const pad = PANEL ? 0 : 56;
  scale = Math.min((A.width - pad) / d.w, (A.height - pad) / d.h, PANEL ? 99 : 2);
  stage.style.transform = `translate(-50%,-50%) scale(${scale})`;
  if (PANEL) floorText();
}
// Readability floor for the desktop window: no text is drawn smaller than ~12 screen px (the design grid is scaled to the window, so tiny design fonts become unreadable on small windows).
let floorRaf = 0;
function floorText() {
  cancelAnimationFrame(floorRaf);
  floorRaf = requestAnimationFrame(() => {
    const wl = document.getElementById('wl'); if (!wl || !scale) return;
    const min = (el) => (el.classList && el.classList.contains('nohint') ? 11 : 12) / scale;
    wl.querySelectorAll('[style*="font-size"]').forEach((el) => { const m = /(^|;)\s*font-size:\s*([\d.]+)px/.exec(el.getAttribute('style') || ''); if (!m) return; const px = parseFloat(m[2]), lo = min(el); if (px < lo) el.style.fontSize = lo.toFixed(2) + 'px'; });
    wl.querySelectorAll('svg text[font-size]').forEach((el) => { const px = parseFloat(el.getAttribute('font-size')), lo = 11 / scale; if (px < lo) el.setAttribute('font-size', lo.toFixed(2)); });
    wl.querySelectorAll('.lbl').forEach((el) => { if (el.scrollWidth > el.clientWidth + 1) { el.style.whiteSpace = 'normal'; el.style.textOverflow = 'clip'; el.style.lineHeight = '1.1'; } el.style.overflowWrap = 'anywhere'; });
    wl.querySelectorAll('.nohint').forEach((el) => { el.style.whiteSpace = 'normal'; el.style.overflowWrap = 'anywhere'; el.style.lineHeight = '1.15'; });
  });
}
if (PANEL) new MutationObserver(() => floorText()).observe(document.getElementById('wl') || document.body, { childList: true, subtree: true });
let starRaf = 0;
function stopStars() { cancelAnimationFrame(starRaf); starRaf = 0; }
function startStars() {
  const d = DEV[L.device], P = L.theme.pal, cv = document.createElement('canvas'); $('bgl').appendChild(cv);
  cv.width = Math.min(d.w, 1920); cv.height = Math.round(cv.width * d.h / d.w); const g = cv.getContext('2d');
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const N = Math.round(cv.width * cv.height / 4200), cols = [P.text, P.primary, P.secondary, P.accent, P.primary];
  const st = Array.from({ length: N }, () => ({ x: rnd() * cv.width, y: rnd() * cv.height, r: .8 + rnd() * rnd() * 2.6, ph: rnd() * 6.28, sp: .5 + rnd() * 1.6, c: cols[Math.floor(rnd() * cols.length)] }));
  const draw = (ts) => {
    g.clearRect(0, 0, cv.width, cv.height);
    for (const q of st) { const a = .3 + .7 * (.5 + .5 * Math.sin(ts / 1000 * q.sp + q.ph)); g.globalAlpha = a; g.fillStyle = q.c; if (q.r > 1.6) { g.shadowColor = q.c; g.shadowBlur = 8; } else g.shadowBlur = 0; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.2832); g.fill(); }
    g.globalAlpha = 1;
  };
  if (!ANIM()) { draw(0); return; }
  let last = 0; const loop = (ts) => { if (!ANIM()) { starRaf = 0; draw(0); return; } starRaf = requestAnimationFrame(loop); if (ts - last < 50) return; last = ts; draw(ts); }; starRaf = requestAnimationFrame(loop);
}
function applyTheme() {
  const T = L.theme, P = T.pal, d = DEV[L.device];
  const s = stage.style;
  ROLES.forEach((r) => s.setProperty('--' + r, P[r]));
  if (PANEL && /^#[0-9a-f]{6}$/i.test(String(P.bg || ''))) $('area').style.background = P.bg;   // no black bars around the stage: the window takes the theme colour
  { const hx = /^#([0-9a-f]{6})$/i.exec(String(P.bg || '')); stage.classList.toggle('lightbg', !!hx && (parseInt(hx[1].slice(0, 2), 16) * .3 + parseInt(hx[1].slice(2, 4), 16) * .59 + parseInt(hx[1].slice(4), 16) * .11) / 255 > .55); }
  s.setProperty('--font', FONTS[T.font] || FONTS.Clean); s.setProperty('--radius', T.radius + 'px'); s.setProperty('--glow', T.glow);
  const b = $('bgl').style; b.background = ''; b.backgroundColor = ''; b.backgroundImage = ''; b.backgroundSize = '';
  const bgEl = $('bgl'); bgEl.className = ''; stopStars(); bgEl.innerHTML = ''; stage.classList.toggle('noanim', !ANIM());
  s.setProperty('--bgspeed', (T.bgSpeed || (T.bg === 'pulse' ? 6 : 14)) + 's');
  if (d.overlay || OVERLAY) { b.background = 'transparent'; }
  else if (T.bg === 'carbon') { bgEl.className = 'carbon'; }
  else if (T.bg === 'scan') { bgEl.className = 'scan'; }
  else if (T.bg === 'nebula') { bgEl.className = 'nebula'; startStars(); }
  else if (T.bg === 'stars') { b.background = 'radial-gradient(80% 70% at 50% 115%,color-mix(in srgb,var(--primary) 28%,var(--bg)),var(--bg) 72%)'; startStars(); }
  else if (T.bg === 'flow') { bgEl.className = 'flow'; b.background = 'linear-gradient(120deg,var(--bg),color-mix(in srgb,var(--primary) 45%,var(--bg)),var(--bg),color-mix(in srgb,var(--secondary) 45%,var(--bg)),var(--bg))'; }
  else if (T.bg === 'pulse') { bgEl.className = 'pulse'; b.background = 'var(--bg)'; }
  else if (T.bg === 'image' && T.bgImg) { const dim = clamp(T.bgDim ?? 0.45, 0, 0.9); b.background = `linear-gradient(rgba(0,0,0,${dim}),rgba(0,0,0,${dim})),url("${T.bgImg}") center/cover no-repeat`; }
  else if (T.bg === 'gradient') b.background = 'linear-gradient(160deg,var(--bg) 0%,var(--surface) 100%)';
  else if (T.bg === 'grid') { b.backgroundColor = 'var(--bg)'; b.backgroundImage = 'linear-gradient(color-mix(in srgb,var(--muted) 13%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--muted) 13%,transparent) 1px,transparent 1px)'; b.backgroundSize = '24px 24px'; }
  else if (T.bg === 'aurora') b.background = 'radial-gradient(60% 50% at 18% 12%,color-mix(in srgb,var(--primary) 38%,transparent),transparent),radial-gradient(55% 55% at 88% 92%,color-mix(in srgb,var(--secondary) 34%,transparent),transparent),var(--bg)';
  else b.background = 'var(--bg)';
  const bd = $('backdrop').style;
  bd.background = (d.overlay || L.ovl) && L.backdrop ? 'radial-gradient(70% 60% at 30% 30%,#3b5a3a,transparent),linear-gradient(180deg,#6a8fb8 0%,#a9c3d6 45%,#4a5b3a 46%,#2b3524 100%)' : '';
  const g = $('gridl').style, sn = L.snap || 8;
  g.backgroundImage = 'linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px)'; const gs = Math.max(sn, 8); g.backgroundSize = gs + 'px ' + gs + 'px';
  stage.classList.toggle('showgrid', L.showGrid !== false);
}
const colorFor = (w, v) => {
  const P = L.theme.pal;
  if (w.role === 'hot') { const s = SRC[w.src]; return s && v != null && s.warn != null ? (v >= s.bad ? P.bad : v >= s.warn ? P.warn : P.primary) : P.primary; }
  if (w.role && w.role !== 'auto') return P[w.role] || P.primary;
  const s = SRC[w.src];
  if (s && s.warn != null && v != null) return v >= s.bad ? P.bad : v >= s.warn ? P.warn : P.ok;
  return P.primary;
};
const rng = (w) => { const s = SRC[w.src] || { min: 0, max: 100 }; return [w.min ?? s.min, w.max ?? s.max]; };
const pctOf = (w, v) => { if (v == null) return 0; const [a, b] = rng(w); return clamp((v - a) / (b - a || 1), 0, 1); };
const arc = (cx, cy, r, a0, a1) => { const p = (a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`; };
const glowF = (col, k = 1) => L.theme.glow > 0 ? `filter:drop-shadow(0 0 ${(L.theme.glow * 7 * k).toFixed(1)}px ${col})` : '';
const lightBg = () => { const h = String(L.theme.pal.bg || '#000').replace('#', ''); if (h.length < 6) return false; const n = parseInt(h.slice(0, 6), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; };
const glowT = (col) => L.theme.glow > 0 ? `text-shadow:0 0 ${(L.theme.glow * 16).toFixed(0)}px color-mix(in srgb,${col} 65%,transparent)` : '';

const dvals = {};
let LOWP = (() => { try { const v = localStorage.getItem('atgpanel.lowpower'); return v == null ? OVERLAY : v === '1'; } catch { return OVERLAY; } })();
const ANIM = () => !!L && L.anim !== false && !LOWP;
function applyLowPower() { document.body.classList.toggle('lowpower', LOWP); try { window.__ribKick && window.__ribKick(); window.__monKick && window.__monKick(); window.__storyKick && window.__storyKick(); } catch {} animKick(); }
/* ---- heartbeat: ONE timer for every small periodic job (signature line, second page, in-game sync, game detection, extras).
   Jobs run at their own interval in normal mode, at LOW_MULT times that in low power mode, and not at all while the window is hidden. ---- */
const HB = (() => {
  const BASE = 500, LOW_MULT = 3, jobs = []; let timer = 0;
  const run = (j, now) => { j.last = now; try { const r = j.fn(); if (r && r.catch) r.catch(() => {}); } catch {} };
  const beat = () => { timer = 0; if (!document.hidden) { const now = performance.now(); for (const j of jobs) if (now - j.last >= j.every * (LOWP ? LOW_MULT : 1) - BASE / 5) run(j, now); } arm(); };
  const arm = () => { if (!timer) timer = setTimeout(beat, document.hidden ? 2000 : BASE); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { clearTimeout(timer); timer = 0; beat(); } });
  return { add(fn, every) { jobs.push({ fn, every, last: performance.now() }); arm(); }, jobs };
})();
/* animation frames: one loop that stops completely in low power mode and is started again when it is switched off */
let animOn = false;
function animKick() { if (!animOn && !LOWP && typeof animLoop === 'function') { animOn = true; requestAnimationFrame(animLoop); } }
const DV = (k) => { const v = vals[k]; if (!ANIM() || v == null) return v; return dvals[k] == null ? v : dvals[k]; };
function easeStep() {
  if (!ANIM()) return false; let ch = false;
  for (const k in vals) {
    const v = vals[k]; if (v == null) { dvals[k] = null; continue; }
    const d = dvals[k]; if (d == null) { dvals[k] = v; ch = true; continue; }
    const diff = v - d;
    if (Math.abs(diff) > Math.max(0.002 * Math.abs(v), 0.01)) { dvals[k] = d + diff * 0.22; ch = true; } else if (d !== v) { dvals[k] = v; ch = true; }
  }
  return ch;
}
let lastAnim = 0;
function animLoop(ts) { if (LOWP) { animOn = false; return; } requestAnimationFrame(animLoop); if (ts - lastAnim < 33) return; lastAnim = ts; if (document.hidden || drag) return; if (easeStep()) updateAll(); }
/* A source this computer cannot deliver must say so, never show a silently empty widget. */
const NEED = {
  fps: 'FPS needs PresentMon. Settings > Helpers', frametime: 'Needs PresentMon. Settings > Helpers', fps_1low: 'Needs PresentMon. Settings > Helpers', fps_01low: 'Needs PresentMon. Settings > Helpers',
  gpu_temp: 'No GPU data. Settings > Helpers', gpu_load: 'No GPU data. Settings > Helpers', gpu_vram: 'No GPU data. Settings > Helpers', gpu_clock: 'No GPU data. Settings > Helpers', gpu_power: 'No GPU data. Settings > Helpers',
  cpu_temp: 'Needs LibreHardwareMonitor. Settings > Helpers', cpu_power: 'Needs LibreHardwareMonitor. Settings > Helpers', fan_rpm: 'Needs LibreHardwareMonitor. Settings > Helpers', cpu_vcore: 'Needs LibreHardwareMonitor. Settings > Helpers', ram_vdimm: 'Needs LibreHardwareMonitor. Settings > Helpers', disk_temp: 'Needs LibreHardwareMonitor. Settings > Helpers',
  net_down_mbps: 'Network speed not available', net_up_mbps: 'Network speed not available', cpu_load: 'Not available on this computer', ram: 'Not available on this computer', disk: 'Not available on this computer',
};
const TRN = (k) => t(k);
let pollOk = 0;
const NEED_TYPES = ['number', 'gauge', 'bar', 'graph', 'tile', 'ring2'];
function noDataShadowed(w) {
  const ws = (L && L.widgets) || [], i = ws.indexOf(w); if (i < 0) return false;
  const area = (a) => a.w * a.h;
  for (let j = 0; j < i; j++) {
    const o = ws[j]; if (!o.src || !NEED[o.src] || !NEED_TYPES.includes(o.type) || o.type === 'gauge' || o.type === 'ring2' || vals[o.src] != null) continue;
    const ix = Math.min(w.x + w.w, o.x + o.w) - Math.max(w.x, o.x), iy = Math.min(w.y + w.h, o.y + o.h) - Math.max(w.y, o.y);
    if (ix > 0 && iy > 0 && ix * iy > 0.4 * Math.min(area(w), area(o))) return true;
  }
  return false;
}
function hintOwner(w) { const ws = (L && L.widgets) || [], miss = (o) => o.src && NEED[o.src] && vals[o.src] == null && NEED_TYPES.includes(o.type); const pick = ws.find((o) => miss(o) && (o.type === 'ring2' || o.type === 'gauge')) || ws.find(miss); return pick ? pick === w : true; }
function noData(w) {
  if (noDataShadowed(w)) return '';
  const fs = Math.min(w.fs || 1, 1.15), lf = Math.max(9, Math.min(w.h * 0.17, 20 * capK())) * fs, hf = Math.max(8, Math.min(w.h * 0.11, w.w * 0.06, 13)) * fs;
  return `<div class="lbl" style="font-size:${lf}px;opacity:.55">${esc(tl(w.label || ''))}</div><div class="val nodata" style="font-size:${Math.min(w.h * 0.2, w.w * 0.12) * fs}px;color:var(--muted);opacity:.28">–</div><div class="lbl" style="font-size:${hf}px;white-space:normal;line-height:1.15;text-transform:none;letter-spacing:0;color:var(--muted);opacity:.9">${hintOwner(w) ? esc(t(NEED[w.src])) : ''}</div>`;
}
/* no value yet (no game running, sensor missing): one small quiet dash with the label, never an empty skeleton, track or ring */
const capK = () => { const d = DEV[L && L.device]; return d ? Math.max(1, d.h / 600) : 1; };   // label size caps grow with big screens (1440p, 4K)
function quiet(w, inl) {
  const fs = Math.min(w.fs || 1, 1.15), lab = esc(tl(w.label || ''));
  if (inl) return `<div style="display:flex;align-items:baseline;gap:.45em;white-space:nowrap;font-size:${Math.min(w.h * 0.64, w.w * 0.34) * fs}px"><span class="lbl" style="font-size:.52em;color:var(--text);opacity:.7">${lab}</span><span class="val q" style="font-size:.8em">–</span></div>`;
  const lf = (w.type === 'bar' ? Math.max(10, Math.min(w.h * 0.36, 22 * capK())) : Math.max(9, Math.min(w.h * 0.17, 20 * capK()))) * fs, vf = Math.max(12, Math.min(w.h * 0.2, w.w * 0.12, 30)) * fs;   // a bar keeps the label size it has with data
  return `<div class="lbl" style="font-size:${lf}px">${lab}</div><div class="val q" style="font-size:${vf}px">–</div>`;
}
function inner(w) {
  const ND = !!(w.src && NEED[w.src] && LIVE && pollOk && Date.now() - pollOk > 6000 && vals[w.src] == null);
  if (ND && NEED_TYPES.includes(w.type) && w.type !== 'gauge' && w.type !== 'ring2') return OVERLAY ? quiet(w) : noData(w);
  const s = SRC[w.src] || {}, v = w.src ? DV(w.src) : null, col = colorFor(w, v), fs = w.fs || 1;
  if (v == null && w.src && ['bar', 'graph', 'tile', 'gauge', 'ring2'].includes(w.type)) {
    const q = quiet(w), ring = w.type === 'gauge' || w.type === 'ring2';
    if (ring && w.opts.center === false) return '';   // centre text is switched off: nothing may land on the widgets sitting inside the ring
    return ring ? `<div class="gwrap qring">${q}${ND && !OVERLAY && hintOwner(w) ? `<div class="nohint" style="font-size:${Math.max(8, Math.min(w.h * 0.06, w.w * 0.05, 12))}px">${esc(t(NEED[w.src]))}</div>` : ''}</div>` : q;
  }
  const unit = s.unit || '', txt = fmtV(w.src, v), lab = esc(tl(w.label || ''));
  switch (w.type) {
    case 'number': {
      if (w.opts.inline) {
        if (v == null) return quiet(w, true);
        const vi = Math.min(w.h * 0.64, w.w * 0.34) * fs, sh = lightBg() ? '' : `text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 8px rgba(0,0,0,.75),0 0 ${Math.round(L.theme.glow * 14)}px color-mix(in srgb,${col} 55%,transparent)`;
        return `<div style="display:flex;align-items:baseline;gap:.45em;white-space:nowrap;font-size:${vi}px;${sh}"><span class="lbl" style="font-size:.52em;color:var(--text);opacity:.85">${lab}</span><span class="val" style="font-size:1em;color:${col}">${txt}<small style="font-size:.5em">${esc(unit)}</small></span></div>`;
      }
      const vf = Math.min(w.h * 0.6, w.w * 0.36) * fs, lf = Math.max(9, Math.min(Math.max(9, Math.min(w.h * 0.17, 20 * capK())) * fs, w.h * 0.15, w.h * 0.97 - vf));
      if (v == null) return quiet(w);
      return `<div class="lbl" style="font-size:${lf}px">${lab}</div><div class="val" style="font-size:${vf}px;color:${col};${glowT(col)}">${txt}<small>${esc(unit)}</small></div>`;
    }
    case 'gauge': {
      const p = pctOf(w, v), a1 = 135 + 270 * p, N = 54, tk = [];
      for (let i = 0; i <= N; i++) {
        const an = (135 + 270 * i / N) * Math.PI / 180, major = i % 9 === 0, r0 = major ? 43 : 44.7, on = v != null && i / N <= p + 1e-6;
        tk.push(`<line x1="${(50 + r0 * Math.cos(an)).toFixed(2)}" y1="${(50 + r0 * Math.sin(an)).toFixed(2)}" x2="${(50 + 48.4 * Math.cos(an)).toFixed(2)}" y2="${(50 + 48.4 * Math.sin(an)).toFixed(2)}" stroke="${on ? col : 'color-mix(in srgb,var(--muted) 34%,transparent)'}" stroke-width="${major ? 1.15 : 0.6}" stroke-linecap="round"/>`);
      }
      const cln = !!w.opts.clean; if (cln) { const keep = tk.filter((_, i) => i % 9 === 0); tk.length = 0; tk.push(...keep); }
      const he = a1 * Math.PI / 180, hx = (50 + 38 * Math.cos(he)).toFixed(2), hy = (50 + 38 * Math.sin(he)).toFixed(2);
      const t = w.opts.center !== false ? `<text x="50" y="${w.label ? 54.5 : 58}" text-anchor="middle" font-size="${(v == null ? 13 : 19) * fs}" font-weight="800" fill="${v == null ? 'var(--muted)' : 'var(--text)'}" ${v == null ? 'opacity=".5"' : ''} style="font-family:var(--font);font-variant-numeric:tabular-nums">${txt}</text>${v == null ? '' : `<text x="50" y="${w.label ? 63.5 : 67}" text-anchor="middle" font-size="${6.6 * fs}" font-weight="700" fill="var(--muted)" style="font-family:var(--font)">${esc(unit)}</text>`}${w.label ? `<text x="50" y="73" text-anchor="middle" font-size="${6 * fs}" font-weight="500" letter-spacing=".1" fill="var(--muted)" style="font-family:var(--font)">${lab.toUpperCase()}</text>` : ''}` : '';
      const hint = ND && hintOwner(w) ? `<div class="nohint" style="font-size:${Math.max(8, Math.min(w.h * 0.06, w.w * 0.05, 12))}px">${esc(TRN(NEED[w.src]))}</div>` : '';
      return `<div class="gwrap"><svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" ${v == null ? 'style="opacity:.62"' : ''}><defs><linearGradient id="gg${w.id}" gradientUnits="userSpaceOnUse" x1="14" y1="86" x2="86" y2="18"><stop offset="0" stop-color="var(--secondary)"/><stop offset="1" stop-color="${col}"/></linearGradient><radialGradient id="gd${w.id}"><stop offset="0" stop-color="${col}" stop-opacity=".17"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs>${v == null ? '' : `<circle cx="50" cy="50" r="31" fill="url(#gd${w.id})"/>`}${tk.join('')}<path d="${arc(50, 50, 38, 135, 405)}" fill="none" stroke="color-mix(in srgb,var(--muted) 18%,transparent)" stroke-width="4.4" stroke-linecap="round"/>${cln ? '' : `<path d="${arc(50, 50, 31, 135, 405)}" fill="none" stroke="color-mix(in srgb,var(--muted) 14%,transparent)" stroke-width=".7"/>`}${p > 0.005 ? `<path d="${arc(50, 50, 38, 135, a1)}" fill="none" stroke="url(#gg${w.id})" stroke-width="${cln ? 5.2 : 4.4}" stroke-linecap="round" style="${glowF(col, cln ? .55 : 1)}"/>${cln ? '' : `<path d="${arc(50, 50, 31, 135, a1)}" fill="none" stroke="${col}" stroke-width="1" stroke-linecap="round" opacity=".7" style="${glowF(col, .8)}"/>`}<circle class="gpulse" cx="${hx}" cy="${hy}" r="${cln ? 2.4 : 2.1}" fill="${cln ? col : `color-mix(in srgb,${col} 62%,#fff)`}" style="${glowF(col, cln ? .6 : .9)}"/>` : ''}${t}</svg>${hint}</div>`;
    }
    case 'bar': {
      const p = pctOf(w, v) * 100, f = Math.max(10, Math.min(w.h * 0.36, 22 * capK())) * fs, trkH = Math.max(5, w.h * 0.2), mt = Math.max(3, w.h * 0.1);
      const head = `<div style="display:flex;justify-content:space-between;align-items:baseline;font-size:${f}px"><span class="lbl" style="font-size:${f}px">${lab}</span><b style="color:var(--text)">${txt}<span style="color:var(--muted);font-weight:600;font-size:.75em"> ${esc(unit)}</span></b></div>`;
      if (w.opts.style === 'segments') {
        const n = clamp(Math.round(w.w / 11), 8, 44), onN = Math.round(p / 100 * n);
        return head + `<div class="leds" style="height:${Math.max(7, w.h * 0.26)}px;margin-top:${mt}px">${Array.from({ length: n }, (_, i) => i < onN ? `<i class="on" style="background:${col};color:${col}"></i>` : '<i></i>').join('')}</div>`;
      }
      return head + `<div class="trk tk" style="height:${trkH}px;margin-top:${mt}px"><i style="width:${p}%;background:linear-gradient(90deg,color-mix(in srgb,${col} 45%,var(--secondary)),${col});${glowF(col, .6)}"></i></div>`;
    }
    case 'graph': {
      const h = hist[w.src] || [], [a, b] = rng(w); const n = 90;
      const pts = h.map((x, i) => `${((i + n - h.length) / (n - 1)) * 100},${40 - clamp((x - a) / (b - a || 1), 0, 1) * 38 - 1}`);
      const line = pts.join(' '), area = pts.length > 1 ? `0,40 ${line} 100,40` : '';
      const lf = Math.max(9, Math.min(w.h * 0.16, 18 * capK())) * fs;
      return `<div style="display:flex;justify-content:space-between;align-items:baseline"><span class="lbl" style="font-size:${lf}px">${lab}</span><b style="font-size:${lf * 1.5}px;color:${col}">${txt}<span style="color:var(--muted);font-size:.6em"> ${esc(unit)}</span></b></div><svg viewBox="0 0 100 40" preserveAspectRatio="none" style="flex:1;min-height:0;width:100%"><defs><linearGradient id="g${w.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".45"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>${area ? `<polygon points="${area}" fill="url(#g${w.id})"/>` : ''}${[10, 20, 30].map((y) => `<line x1="0" x2="100" y1="${y}" y2="${y}" stroke="color-mix(in srgb,var(--muted) 16%,transparent)" stroke-width="1" vector-effect="non-scaling-stroke" stroke-dasharray="2 4"/>`).join('')}${line ? `<polyline points="${line}" fill="none" stroke="${col}" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round" style="${glowF(col, .7)}"/>${(() => { const q = pts[pts.length - 1].split(','); return `<polyline points="${q[0]},${q[1]} ${(+q[0] - 0.01).toFixed(2)},${q[1]}" fill="none" stroke="${col}" stroke-opacity=".28" stroke-width="15" stroke-linecap="round" vector-effect="non-scaling-stroke"/><polyline points="${q[0]},${q[1]} ${(+q[0] - 0.01).toFixed(2)},${q[1]}" fill="none" stroke="color-mix(in srgb,${col} 62%,#fff)" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke" style="${glowF(col, .9)}"/>`; })()}` : ''}</svg>`;
    }
    case 'tile': {
      const p = pctOf(w, v) * 100, lf = Math.max(9, Math.min(w.h * 0.17, 16 * capK())) * fs, vf = Math.min(w.h * 0.32, w.w * 0.2) * fs;
      const ang = w.opts.style === 'angled';
      return `<div class="in tile${ang ? ' ang' : ''}" style="width:100%;height:100%;--ac:${col}"><div class="lbl" style="font-size:${lf}px">${lab}</div><div class="val" style="font-size:${vf}px;color:${col};${glowT(col)}">${txt}<small>${esc(unit)}</small></div><div class="trk" style="height:5px"><i style="width:${p}%;background:${col}"></i></div></div>`;
    }
    case 'ring2': {
      const o = w.opts, s2 = o.src2 && SRC[o.src2] ? o.src2 : null, v2 = s2 ? DV(s2) : null, P = L.theme.pal;
      const c2 = o.role2 && P[o.role2] ? P[o.role2] : (s2 && SRC[s2].warn != null && v2 != null ? (v2 >= SRC[s2].bad ? P.bad : v2 >= SRC[s2].warn ? P.warn : P.ok) : P.secondary);
      const p1 = pctOf(w, v), p2 = s2 ? pctOf({ src: s2 }, v2) : 0, A1 = 135 + 270 * p1, A2 = 135 + 270 * p2, N = 60, tk = [];
      for (let i = 0; i <= N; i++) {
        const an = (135 + 270 * i / N) * Math.PI / 180, major = i % 10 === 0, r0 = major ? 44.4 : 45.8, on = v != null && i / N <= p1 + 1e-6;
        tk.push(`<line x1="${(50 + r0 * Math.cos(an)).toFixed(2)}" y1="${(50 + r0 * Math.sin(an)).toFixed(2)}" x2="${(50 + 49 * Math.cos(an)).toFixed(2)}" y2="${(50 + 49 * Math.sin(an)).toFixed(2)}" stroke="${on ? col : 'color-mix(in srgb,var(--muted) 30%,transparent)'}" stroke-width="${major ? 1 : .55}" stroke-linecap="round"/>`);
      }
      const dot = (r, a, c) => { const q = a * Math.PI / 180; return `<circle class="gpulse" cx="${(50 + r * Math.cos(q)).toFixed(2)}" cy="${(50 + r * Math.sin(q)).toFixed(2)}" r="2" fill="color-mix(in srgb,${c} 60%,#fff)" style="${glowF(c, .7)}"/>`; };
      const F = 'style="font-family:var(--font);font-variant-numeric:tabular-nums"';
      const ctr = o.center !== false ? `${w.label ? `<text x="50" y="40.5" text-anchor="middle" font-size="${5.6 * fs}" font-weight="500" letter-spacing=".1" fill="var(--muted)" ${F}>${esc(tl(w.label))}</text>` : ''}<text x="50" y="${s2 ? 56 : 59}" text-anchor="middle" font-size="${(v == null ? 12 : 17) * fs}" font-weight="800" fill="${v == null ? 'var(--muted)' : 'var(--text)'}" ${F}>${txt}</text>${v == null ? '' : `<text x="50" y="${s2 ? 63 : 67}" text-anchor="middle" font-size="${5.4 * fs}" font-weight="700" fill="var(--muted)" ${F}>${esc(unit)}</text>`}${s2 ? `<text x="50" y="72.5" text-anchor="middle" font-size="${7.4 * fs}" font-weight="800" fill="${c2}" ${F}>${fmtV(s2, v2)}${esc(SRC[s2].unit)}</text>${o.label2 ? `<text x="50" y="78.5" text-anchor="middle" font-size="${4.4 * fs}" font-weight="700" letter-spacing=".8" fill="var(--muted)" ${F}>${esc(tl(o.label2))}</text>` : ''}` : ''}` : '';
      const hint2 = ND && hintOwner(w) ? `<div class="nohint" style="font-size:${Math.max(8, Math.min(w.h * 0.06, w.w * 0.05, 12))}px">${esc(t(NEED[w.src]))}</div>` : '';
      return `<div class="gwrap"><svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" ${v == null ? 'style="opacity:.62"' : ''}><defs><linearGradient id="rg${w.id}" gradientUnits="userSpaceOnUse" x1="14" y1="86" x2="86" y2="18"><stop offset="0" stop-color="var(--secondary)"/><stop offset="1" stop-color="${col}"/></linearGradient><radialGradient id="rd${w.id}"><stop offset="0" stop-color="${col}" stop-opacity=".15"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs>${v == null ? '' : `<circle cx="50" cy="50" r="30" fill="url(#rd${w.id})"/>`}${tk.join('')}<path d="${arc(50, 50, 40.5, 135, 405)}" fill="none" stroke="color-mix(in srgb,var(--muted) 17%,transparent)" stroke-width="4" stroke-linecap="round"/>${s2 ? `<path d="${arc(50, 50, 32, 135, 405)}" fill="none" stroke="color-mix(in srgb,var(--muted) 14%,transparent)" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="26" fill="none" stroke="color-mix(in srgb,var(--muted) 18%,transparent)" stroke-width=".5" stroke-dasharray="1.2 2.4"/>` : ''}${p1 > .005 ? `<path d="${arc(50, 50, 40.5, 135, A1)}" fill="none" stroke="url(#rg${w.id})" stroke-width="4" stroke-linecap="round" style="${glowF(col, .55)}"/>${dot(40.5, A1, col)}` : ''}${s2 && p2 > .005 ? `<path d="${arc(50, 50, 32, 135, A2)}" fill="none" stroke="${c2}" stroke-width="3" stroke-linecap="round" style="${glowF(c2, .5)}"/>${dot(32, A2, c2)}` : ''}${ctr}</svg>${hint2}</div>`;
    }
    case 'hwname': {
      const nm = hwShort(w.opts.part === 'gpu' ? 'gpu' : 'cpu'), lf = Math.max(9, Math.min(w.h * 0.22, 18 * capK())) * fs, vf = Math.min(w.h * 0.5, w.w * 0.13) * fs;
      return `${w.label ? `<div class="lbl" style="font-size:${lf}px">${esc(tl(w.label))}</div>` : ''}<div class="val" style="font-size:${vf}px;color:${colorFor(w, null)};overflow:hidden;text-overflow:ellipsis">${esc(nm)}</div>`;
    }
    case 'frame': {
      if (w.opts.style === 'card') {
        const lf = Math.max(9, Math.min(13, w.h * 0.1)) * fs, R = Math.min(L.theme.radius * 1.2, w.h / 4);
        return `<div style="position:absolute;inset:0;border-radius:${R}px;background:var(--surface);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--muted) 30%,transparent),inset 0 2px 0 #fff8,0 3px 10px rgba(0,0,0,.10)">${w.label ? `<div style="position:absolute;left:12px;right:12px;top:8px;height:${lf * 2}px;border-radius:99px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--muted) 38%,transparent);display:flex;align-items:center;padding-left:${lf}px;font:600 ${lf}px var(--font);letter-spacing:.02em;color:var(--text)">${esc(tl(w.label))}</div>` : ''}</div>`;
      }
      const W = Math.max(8, Math.round(w.w)), H = Math.max(8, Math.round(w.h)), c = Math.round(Math.min(16, H / 3, W / 3)), col = colorFor(w, null), lf = Math.max(8, 10.5 * fs), b = Math.min(18, W / 4, H / 2.5);
      const pts = [[c, .75], [W - .75, .75], [W - .75, H - c], [W - c, H - .75], [.75, H - .75], [.75, c]].map((q) => q.join(',')).join(' ');
      const ty = H > 24 ? 7 : 2;
      const lab = w.label ? `<rect x="${c + 6}" y="${ty}" width="3" height="${lf}" fill="${col}"/><text x="${c + 14}" y="${ty + lf - 1.5}" font-size="${lf}" font-weight="500" letter-spacing=".2" fill="var(--muted)" style="font-family:var(--font)">${esc(tl(w.label))}</text>` : '';
      return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="none" style="display:block"><polygon points="${pts}" fill="${w.opts.fill === false ? 'none' : 'color-mix(in srgb,var(--surface) 30%,transparent)'}" stroke="color-mix(in srgb,${col} 38%,transparent)" stroke-width="1"/><path d="M.75,${c + b} V${c} L${c},.75 H${c + b} M${W - .75},${H - c - b} V${H - c} L${W - c},${H - .75} H${W - c - b} M${W - b},.75 H${W - .75} V${b} M.75,${H - b} V${H - .75} H${b}" fill="none" stroke="${col}" stroke-width="1.8" stroke-linecap="square" style="${glowF(col, .45)}"/>${lab}</svg>`;
    }
    case 'text': return `<div class="val" style="font-size:${Math.min(w.h * 0.55, 60) * fs}px;color:${colorFor(w, null)};${glowT(colorFor(w, null))};font-weight:700">${lab}</div>`;
    case 'clock': { const d = new Date(), c = colorFor(w, null); return `<div class="val" style="font-size:${Math.min(w.h * 0.55, w.w * 0.28) * fs}px;color:${c};${glowT(c)}">${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</div><div class="lbl" style="font-size:${Math.max(9, w.h * 0.17) * fs}px">${d.toLocaleDateString(LANG === 'tr' ? 'tr-TR' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' })}</div>`; }
    case 'sig': { const c1 = L.theme.pal.primary, c2 = L.theme.pal.secondary, c3 = L.theme.pal.accent, gid = 'sg' + w.id; return `<svg viewBox="95 80 880 430" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="${glowF(c1, .7)}"><defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="100" y1="0" x2="960" y2="0"><stop offset="0" stop-color="${c1}"/><stop offset=".55" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient></defs><path fill="url(#${gid})" d="${ATG_SIG_D}"/></svg>`; }
    case 'media': case 'web': case 'launch': case 'stopwatch': case 'notes': case 'twitch': case 'calendar': try { return xInner(w, fs); } catch { return ''; }   // extras load after the first paint
    case 'image': return w.img ? `<img src="${esc(w.img)}" style="width:100%;height:100%;object-fit:contain">` : `<div class="lbl" style="text-align:center">no image</div>`;
  }
  return '';
}
const ALIGNABLE = ['number', 'text', 'clock', 'sig'];
function place(w, el) {
  el.style.left = w.x + 'px'; el.style.top = w.y + 'px'; el.style.width = w.w + 'px'; el.style.height = w.h + 'px';
  const a = ALIGNABLE.includes(w.type) ? (w.opts.align || 'left') : 'left', c = el.firstChild;
  c.style.alignItems = ALIGNABLE.includes(w.type) ? (a === 'center' ? 'center' : a === 'right' ? 'flex-end' : 'flex-start') : ''; c.style.textAlign = a;
  c.innerHTML = inner(w);
}
function renderAll() {
  wl.innerHTML = '';
  const grp = L.ovl ? ovlWidgets() : [], g = grp.length ? hudGroup(wl, L) : null; if (g) g.id = 'ovg';
  L.widgets.forEach((w, i) => { if (grp.includes(w)) return; const el = wEl(w, i, L); wl.appendChild(el); place(w, el); });
  ovFreeze = false; applyOvl();
  stage.classList.toggle('edit', mode === 'edit' && !PANEL && EDITOK);
}
function updateAll() { if (drag) return; hudRefresh(); if (PHONE) phoneDraw(); wl.querySelectorAll('.w').forEach((el) => { const w = byId(el.dataset.id); if (w) el.firstChild.innerHTML = inner(w); }); }
function refreshEl(w) { const el = wl.querySelector(`[data-id="${w.id}"]`); if (el) place(w, el); applyOvl(); }

/* ================= interaction ================= */
stage.addEventListener('pointerdown', (e) => {
  if (mode !== 'edit' || PANEL || !EDITOK) return;
  const wEl = e.target.closest('.w'); if (!wEl) { select(null); return; }
  const w = byId(wEl.dataset.id);
  if (e.shiftKey) { if (msel.has(w.id)) msel.delete(w.id); else msel.add(w.id); if (!msel.size) msel.add(w.id); paintSel(); e.preventDefault(); return; }
  const keep = msel.size > 1 && msel.has(w.id); select(w.id); if (!keep) msel = new Set([w.id]); else msel.add(w.id); paintSel(); snap(true);
  const ing = !!(L.ovl && OVX && ovlWidgets().includes(w)); ovFreeze = ing; drag = { gs: ing ? OVX.s : 1, id: w.id, resize: !!e.target.closest('.h'), sx: e.clientX, sy: e.clientY, ox: w.x, oy: w.y, ow: w.w, oh: w.h, el: wEl, grp: msel.size > 1 && !e.target.closest('.h') ? [...msel].filter((i) => i !== w.id).map((i) => { const o = byId(i); return o && { w: o, ox: o.x, oy: o.y }; }).filter(Boolean) : [] };
  wEl.setPointerCapture(e.pointerId); e.preventDefault();
});
stage.addEventListener('pointermove', (e) => {
  if (!drag) return; const w = byId(drag.id); const sn = e.altKey ? 1 : (L.snap || 8); const q = (v) => Math.round(v / sn) * sn;
  const gk = drag.gs || 1, dx = (e.clientX - drag.sx) / scale / gk, dy = (e.clientY - drag.sy) / scale / gk;
  if (drag.resize) { w.w = Math.max(20, q(drag.ow + dx)); w.h = Math.max(16, q(drag.oh + dy)); drawGuides([], []); }
  else {
    let nx = drag.ox + dx, ny = drag.oy + dy, gx = [], gy = [];
    if (!e.altKey && L.magnet !== false) { const m = magnet(w, nx, ny, drag.grp.map((g) => g.w.id)); nx = m.x == null ? q(nx) : m.x; ny = m.y == null ? q(ny) : m.y; gx = m.gx; gy = m.gy; } else { nx = q(nx); ny = q(ny); }
    const ddx = nx - drag.ox, ddy = ny - drag.oy; w.x = nx; w.y = ny; drag.grp.forEach((g) => { g.w.x = g.ox + ddx; g.w.y = g.oy + ddy; place(g.w, wl.querySelector(`[data-id="${g.w.id}"]`)); });
    drawGuides(gx, gy);
  }
  place(w, drag.el);
});
const endDrag = () => { if (drag) { drawGuides([], []); drag = null; ovFreeze = false; applyOvl(); save(); renderProps(); } };
stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);

function select(id) { sel = id; if (!id) msel = new Set(); wl.querySelectorAll('.w').forEach((el) => el.classList.toggle('sel', el.dataset.id === id)); renderProps(); renderLayers(); if (id) document.querySelector('[data-p=widget]').click(); }
function addWidget(type) {
  snap(true); const T = TYPES[type], d = DEV[L.device];
  const w = mk(type, Math.round((d.w - T.w) / 2 / 8) * 8, Math.round((d.h - T.h) / 2 / 8) * 8, T.w, T.h);
  if (type === 'image') w.img = ''; L.widgets.push(w); renderAll(); select(w.id); save();
}
function delWidget(id) { snap(true); L.widgets = L.widgets.filter((w) => w.id !== id); if (sel === id) sel = null; renderAll(); renderProps(); renderLayers(); save(); }
function dupWidget(id) { const w = byId(id); if (!w) return; snap(true); const c = JSON.parse(JSON.stringify(w)); c.id = rid(); c.x += 16; c.y += 16; L.widgets.push(c); renderAll(); select(c.id); save(); }
function moveLayer(id, dir) { const i = L.widgets.findIndex((w) => w.id === id), j = i + dir; if (j < 0 || j >= L.widgets.length) return; snap(true); [L.widgets[i], L.widgets[j]] = [L.widgets[j], L.widgets[i]]; renderAll(); renderLayers(); save(); }
function doUndo() { const s = undo.pop(); if (!s) return toast('Nothing to undo'); L = JSON.parse(s); sel = null; applyDevice(); renderAll(); renderProps(); renderTheme(); renderLayers(); $('lname').value = L.name || ''; $('dev').value = L.device; save(); }

document.addEventListener('keydown', (e) => {
  const tag = (e.target.tagName || '').toLowerCase(); const typing = tag === 'input' || tag === 'select' || tag === 'textarea';
  if ((e.key === 'e' || e.key === 'E') && !typing && PANEL && !PHONE && !OVERLAY && !e.ctrlKey && !e.altKey && !e.metaKey) { location.search = ''; return; }
  if (e.key === 'f' && !typing && PANEL) { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); return; }
  if (typing || PANEL || !EDITOK) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); doUndo(); return; }
  if (!sel) return; const w = byId(sel); if (!w) return;
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); delWidget(sel); }
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); dupWidget(sel); }
  else if (e.key === 'Escape') select(null);
  else if (e.key.startsWith('Arrow')) { e.preventDefault(); snap(); const st = e.shiftKey ? 10 : 1; if (e.key === 'ArrowLeft') w.x -= st; if (e.key === 'ArrowRight') w.x += st; if (e.key === 'ArrowUp') w.y -= st; if (e.key === 'ArrowDown') w.y += st; refreshEl(w); renderProps(); save(); }
});

/* ================= panels ================= */
const NUMERIC = ['x', 'y', 'w', 'h', 'min', 'max'];
function renderProps() {
  const el = $('p-widget'), w = sel && byId(sel);
  if (!w) { el.innerHTML = '<div class="empty">Select a part on the screen, or add one above.</div>'; return; }
  const T = TYPES[w.type], F = (l, h) => `<label class="f"><span>${l}</span>${h}</label>`;
  const hasSrc = ['number', 'gauge', 'bar', 'graph', 'tile', 'ring2'].includes(w.type), hasRange = ['gauge', 'bar', 'graph', 'tile'].includes(w.type);
  let h = `<div class="ptitle">${T.name}</div>`;
  if (hasSrc) h += F('Data', `<select data-k="src">${Object.keys(SRC).map((k) => `<option value="${k}" ${w.src === k ? 'selected' : ''}>${SRC[k].label}</option>`).join('')}</select>`);
  if (w.type !== 'clock' && w.type !== 'image') h += F(w.type === 'text' || w.type === 'sig' ? 'Text' : 'Label', `<input type="text" data-k="label" value="${esc(w.label)}">`);
  if (w.type !== 'image') h += F('Colour', `<select data-k="role">${['auto', 'primary', 'secondary', 'accent', 'ok', 'warn', 'bad', 'text', 'muted'].map((r) => `<option ${w.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select>`);
  if (w.type === 'ring2') h += F('Inner ring data', `<select data-k="src2">${Object.keys(SRC).map((k) => `<option value="${k}" ${w.opts.src2 === k ? 'selected' : ''}>${SRC[k].label}</option>`).join('')}</select>`) + F('Inner label', `<input type="text" data-k="label2" value="${esc(w.opts.label2 || '')}">`) + F('Inner colour', `<select data-k="role2">${['auto', 'primary', 'secondary', 'accent', 'ok', 'warn', 'bad', 'text', 'muted'].map((r) => `<option ${(w.opts.role2 || 'auto') === r ? 'selected' : ''}>${r}</option>`).join('')}</select>`);
  if (w.type === 'gauge' || w.type === 'ring2') h += F('Centre value', `<input type="checkbox" data-k="center" ${w.opts.center !== false ? 'checked' : ''}>`);
  if (ALIGNABLE.includes(w.type)) h += F('Align', `<select data-k="align">${['left', 'center', 'right'].map((r) => `<option ${(w.opts.align || 'left') === r ? 'selected' : ''}>${r}</option>`).join('')}</select>`);
  if (w.type === 'gauge') h += F('Clean ring', `<input type="checkbox" data-k="clean" ${w.opts.clean ? 'checked' : ''}>`);
  if (w.type === 'number') h += F('Label inline', `<input type="checkbox" data-k="inline" ${w.opts.inline ? 'checked' : ''}>`);
  if (w.type === 'tile') h += F('Style', `<select data-k="tstyle">${['glass', 'angled'].map((r) => `<option ${(w.opts.style || 'glass') === r ? 'selected' : ''}>${r}</option>`).join('')}</select>`);
  if (w.type === 'frame') h += F('Filled', `<input type="checkbox" data-k="fill" ${w.opts.fill !== false ? 'checked' : ''}>`);
  if (w.type === 'bar') h += F('Style', `<select data-k="bstyle">${['smooth', 'segments'].map((r) => `<option ${(w.opts.style || 'smooth') === r ? 'selected' : ''}>${r}</option>`).join('')}</select>`);
  if (w.type !== 'image') h += F('Text size', `<input type="range" min="0.4" max="2.2" step="0.05" data-k="fs" value="${w.fs}">`);
  if (hasRange) { const [a, b] = rng(w); h += F('Range', `<span style="display:flex;gap:6px;flex:1"><input type="number" data-k="min" value="${a}"><input type="number" data-k="max" value="${b}"></span>`); }
  if (w.type === 'image') h += F('Image', `<input type="file" id="imgf" accept="image/*" style="flex:1;min-width:0">`);
  h += `<h3 style="margin:14px 0 4px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--ui-mu)">Position and size</h3><div class="row2"><label class="f" style="margin:0"><span style="width:auto">X</span><input type="number" data-k="x" value="${w.x}"></label><label class="f" style="margin:0"><span style="width:auto">Y</span><input type="number" data-k="y" value="${w.y}"></label></div><div class="row2"><label class="f" style="margin:0"><span style="width:auto">W</span><input type="number" data-k="w" value="${w.w}"></label><label class="f" style="margin:0"><span style="width:auto">H</span><input type="number" data-k="h" value="${w.h}"></label></div>`;
  h += `<div class="row2" style="margin-top:12px"><button class="sec sm" data-a="dup">Duplicate</button><button class="sec sm" data-a="up">Forward</button><button class="sec sm" data-a="down">Back</button><button class="danger sm" data-a="del">Delete</button></div>`;
  if (L.ovl && ovlWidgets().includes(w)) h += `<div class="row2"><button class="sec sm" id="goOvl">Overlay position…</button></div>`;
  el.innerHTML = h;
  if ($('goOvl')) $('goOvl').onclick = () => { document.querySelector('[data-p=theme]').click(); const e2 = $('ovlSec'); if (e2 && e2.closest('details')) e2.closest('details').open = true; if (e2) e2.scrollIntoView({ block: 'center' }); };
  el.querySelectorAll('[data-k]').forEach((inp) => inp.addEventListener('input', () => {
    snap(); const k = inp.dataset.k;
    if (k === 'center') w.opts.center = inp.checked;
    else if (k === 'align') w.opts.align = inp.value;
    else if (k === 'bstyle') w.opts.style = inp.value;
    else if (k === 'clean') w.opts.clean = inp.checked;
    else if (k === 'tstyle') w.opts.style = inp.value;
    else if (k === 'fill') w.opts.fill = inp.checked;
    else if (k === 'src2') w.opts.src2 = inp.value;
    else if (k === 'label2') w.opts.label2 = inp.value;
    else if (k === 'role2') w.opts.role2 = inp.value;
    else if (k === 'inline') w.opts.inline = inp.checked;
    else if (NUMERIC.includes(k)) { const v = parseFloat(inp.value); if (isNaN(v)) return; w[k] = v; }
    else if (k === 'fs') w.fs = parseFloat(inp.value);
    else { w[k] = inp.value; if (k === 'src' && SRC[inp.value] && (!w.label || Object.values(SRC).some((s) => s.label === w.label) || w.label === T.label)) { w.label = SRC[inp.value].label.replace('GPU temperature', 'GPU °C'); w.min = w.max = undefined; } }
    refreshEl(w); save(); if (k === 'src') renderProps(); renderLayers();
  }));
  el.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => { const a = b.dataset.a; if (a === 'dup') dupWidget(w.id); else if (a === 'del') delWidget(w.id); else moveLayer(w.id, a === 'up' ? 1 : -1); });
  const f = $('imgf'); if (f) f.onchange = () => { const file = f.files[0]; if (!file) return; if (file.size > 1.2e6) return toast('Image too large (max about 1 MB)'); const r = new FileReader(); r.onload = () => { snap(true); w.img = r.result; refreshEl(w); save(); }; r.readAsDataURL(file); };
}
function renderLayers() {
  $('layers').innerHTML = [...L.widgets].reverse().map((w) => `<div class="layer ${w.id === sel ? 'on' : ''}" data-id="${w.id}"><span>${esc(t(TYPES[w.type].name))}${w.label && w.type !== 'clock' && w.type !== 'image' ? ': ' + esc(w.label) : ''}</span><button data-up title="Forward">▲</button><button data-dn title="Back">▼</button></div>`).join('') || '<div class="note">No widgets yet.</div>';
  $('layers').querySelectorAll('.layer').forEach((r) => {
    r.onclick = (e) => { if (e.target.closest('[data-up]')) moveLayer(r.dataset.id, 1); else if (e.target.closest('[data-dn]')) moveLayer(r.dataset.id, -1); else select(r.dataset.id); };
  });
}
const ANCH_ARROW = { tl: '↖', tc: '↑', tr: '↗', ml: '←', c: '●', mr: '→', bl: '↙', bc: '↓', br: '↘' };
function ovlHtml() {
  const o = L.ovl, ok = ovlWidgets().length > 0 || DEV[L.device].overlay;
  if (!ok) return '';
  if (!o) return `<h3>Overlay position</h3><div class="empty" style="padding:4px 0">Use this layout as an in-game overlay: choose where it sits on the game screen.</div><div class="row2"><button class="sec sm" id="ovOn">Use as in-game overlay</button></div>`;
  return `<h3 id="ovlSec">Overlay position</h3>
    <div style="display:grid;grid-template-columns:repeat(3,38px);gap:4px;margin:4px 0 8px" id="ovGrid">${ANCH.map((a) => `<button class="${o.anchor === a ? '' : 'sec'} sm" data-oa="${a}" title="${a}" style="padding:6px 0">${ANCH_ARROW[a]}</button>`).join('')}</div>
    <label class="f"><span>Offset X (px)</span><input type="number" id="ovX" min="-1920" max="1920" step="4" value="${o.mx}"></label>
    <label class="f"><span>Offset Y (px)</span><input type="number" id="ovY" min="-1080" max="1080" step="4" value="${o.my}"></label>
    <label class="f"><span>Size</span><input type="range" id="ovS" min="0.5" max="3" step="0.05" value="${o.scale}"></label>
    <label class="f"><span>Opacity</span><input type="range" id="ovO" min="0.2" max="1" step="0.05" value="${o.opacity}"></label>
    <label class="f"><span>Dark background</span><input type="checkbox" id="ovB" ${o.bg ? 'checked' : ''}></label>
    <div class="empty" style="padding:4px 0">${t('In the game: Ctrl+Alt+E, then drag and use the mouse wheel. Ctrl+Alt+E again locks it.')}</div>`;
}
function bindOvl(el) {
  const upd = (patch, hard) => { if (!L.ovl) return; if (hard) snap(true); Object.assign(L.ovl, patch); L.ovl = cleanOvl(L.ovl); applyOvl(); save(); };
  if ($('ovOn')) $('ovOn').onclick = () => { snap(true); L.ovl = OVL_DEF(); if (!L.backdrop) L.backdrop = true; applyTheme(); renderAll(); renderTheme(); save(); };
  el.querySelectorAll('[data-oa]').forEach((b) => b.onclick = () => { upd({ anchor: b.dataset.oa, mx: 0, my: 0 }, true); renderTheme(); });
  if ($('ovX')) $('ovX').oninput = (e) => upd({ mx: +e.target.value || 0 });
  if ($('ovY')) $('ovY').oninput = (e) => upd({ my: +e.target.value || 0 });
  if ($('ovS')) $('ovS').oninput = (e) => upd({ scale: +e.target.value });
  if ($('ovO')) $('ovO').oninput = (e) => upd({ opacity: +e.target.value });
  if ($('ovB')) $('ovB').onchange = (e) => upd({ bg: e.target.checked }, true);
}
function renderTheme() {
  const T = L.theme, P = T.pal, el = $('p-theme');
  const roleRow = (r) => `<label><input type="color" data-r="${r}" value="${P[r]}"><span>${r}</span></label>`;
  const cr = (a, b, min) => { const c = contrast(P[a], P[b]); return `<span class="note" style="color:${c >= min ? '#3ecf8e' : '#ff8a5d'}">${c.toFixed(1)}:1</span>`; };
  el.innerHTML = `
    <div class="swatches">${ROLES.map((r) => `<i style="background:${P[r]}" title="${r}"></i>`).join('')}</div>
    <h3>Palette presets</h3>
    <div class="row2"><select id="preset"><option value="">Choose preset…</option>${Object.keys(PRESETS).map((k) => `<option>${k}</option>`).join('')}</select></div>
    <h3>Generate harmonious palette</h3>
    <div class="row2"><input type="color" id="gBase" value="${P.primary}" style="width:44px;flex:none;height:32px;border:0;background:none;padding:0"><select id="gScheme"><option value="analogous">Analogous</option><option value="complementary">Complementary</option><option value="triadic">Triadic</option><option value="split">Split-complementary</option><option value="tetradic">Tetradic</option><option value="monochrome">Monochrome</option></select></div>
    <div class="row2"><select id="gMode"><option value="dark">Dark</option><option value="light">Light</option></select><button id="gGo">Generate</button></div>
    <div class="row2"><button class="sec sm" id="gRand">Surprise me</button><button class="sec sm" id="gFix">Fix contrast</button></div>
    <h3>Palette from a picture</h3>
    <div class="note" style="margin-bottom:6px">Pick your wallpaper or a photo of your case. The colours are extracted and tuned for readable contrast. The picture is not uploaded anywhere.</div>
    <div class="row2"><input type="file" id="pImg" accept="image/*" style="min-width:0"></div>
    <h3>Colours</h3>
    <div class="pal">${ROLES.map(roleRow).join('')}</div>
    <div class="note" style="margin-top:6px">${t('Contrast: ')}${t('text')} ${cr('text', 'bg', 7)}${t(' · muted ')}${cr('muted', 'bg', 4.5)}${t(' · primary ')}${cr('primary', 'bg', 3)}</div>
    <h3>Style</h3>
    <label class="f"><span>Font</span><select id="tFont">${Object.keys(FONTS).map((k) => `<option ${T.font === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
    <label class="f"><span>Background</span><select id="tBg">${['solid', 'gradient', 'grid', 'aurora', 'carbon', 'scan', 'stars', 'nebula', 'flow', 'pulse', 'image'].map((k) => `<option ${T.bg === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
    ${T.bg === 'flow' || T.bg === 'pulse' ? `<label class="f"><span>Animation speed</span><input type="range" id="tSpd" min="2" max="40" step="1" value="${T.bgSpeed || (T.bg === 'pulse' ? 6 : 14)}"></label>` : ''}
    ${T.bg === 'image' ? `<label class="f"><span>Image / GIF</span><input type="file" id="tBgImg" accept="image/png,image/jpeg,image/gif,image/webp" style="flex:1;min-width:0"></label><label class="f"><span>Dim</span><input type="range" id="tDim" min="0" max="0.9" step="0.05" value="${T.bgDim ?? 0.45}"></label>` : ''}
    <label class="f"><span>Glow</span><input type="range" id="tGlow" min="0" max="1" step="0.05" value="${T.glow}"></label>
    <label class="f"><span>Corner radius</span><input type="range" id="tRad" min="0" max="40" step="1" value="${T.radius}"></label>
    <h3>Editor</h3>
    <div class="row2"><button class="sec sm" id="tFit">Fit layout to screen</button></div>
    <label class="f"><span>Snap (px)</span><select id="tSnap">${[1, 2, 4, 8, 16].map((k) => `<option ${(L.snap || 8) === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
    <label class="f"><span>Animations</span><input type="checkbox" id="tAnim" ${L.anim !== false ? 'checked' : ''}></label>
    <label class="f"><span>Low power mode</span><input type="checkbox" id="tLow" ${LOWP ? 'checked' : ''}></label>
    <div class="note">${t('Turns off animated backgrounds, glow and blur and updates every 2 seconds. On by default in the in-game overlay.')}</div>
    <label class="f"><span>Show grid</span><input type="checkbox" id="tGrid" ${L.showGrid !== false ? 'checked' : ''}></label>
    ${DEV[L.device].overlay ? `<label class="f"><span>Game backdrop</span><input type="checkbox" id="tBack" ${L.backdrop ? 'checked' : ''}></label>` : ''}
  `;
  const set = () => { applyTheme(); renderAll(); save(); };
  el.querySelectorAll('[data-r]').forEach((i) => i.addEventListener('input', () => { snap(); P[i.dataset.r] = i.value; applyTheme(); updateAll(); renderAll(); save(); el.querySelector('.swatches').innerHTML = ROLES.map((r) => `<i style="background:${P[r]}"></i>`).join(''); }));
  $('preset').onchange = (e) => { if (!e.target.value) return; snap(true); T.pal = { ...PRESETS[e.target.value] }; set(); renderTheme(); };
  const gen = (base, scheme, dark) => { snap(true); T.pal = genPalette(base, scheme, dark); set(); renderTheme(); };
  $('gGo').onclick = () => gen($('gBase').value, $('gScheme').value, $('gMode').value === 'dark');
  $('gRand').onclick = () => { const schemes = ['analogous', 'complementary', 'triadic', 'split', 'tetradic', 'monochrome']; let hu = 0; for (let n = 0; n < 12; n++) { hu = Math.random() * 360; if (!gRand.last || hdist(hu, gRand.last) > 55) break; } gRand.last = hu; gen(h2hex(hu, 80, 58), schemes[Math.floor(Math.random() * schemes.length)], $('gMode').value === 'dark'); };
  $('gFix').onclick = () => { snap(true); T.pal = fixPalette(T.pal); set(); renderTheme(); toast('Contrast adjusted'); };
  $('tFont').onchange = (e) => { snap(true); T.font = e.target.value; set(); };
  $('tBg').onchange = (e) => { snap(true); T.bg = e.target.value; set(); renderTheme(); };
  if ($('tSpd')) $('tSpd').oninput = (e) => { T.bgSpeed = +e.target.value; applyTheme(); save(); };
  if ($('tDim')) $('tDim').oninput = (e) => { T.bgDim = +e.target.value; applyTheme(); save(); };
  if ($('tBgImg')) $('tBgImg').onchange = (e) => { const f = e.target.files[0]; if (!f) return; if (f.size > 2.5e6) return toast(t('Image too large (max about 2.5 MB)')); const r = new FileReader(); r.onload = () => { snap(true); T.bgImg = r.result; applyTheme(); save(); }; r.readAsDataURL(f); };
  $('pImg').onchange = (e) => { const f = e.target.files[0]; if (!f) return; const url = URL.createObjectURL(f); const im = new Image(); im.onload = () => { try { const p = paletteFromImage(im, $('gMode').value === 'dark'); snap(true); T.pal = p; set(); renderTheme(); toast(t('Palette extracted from picture')); } catch (er) { toast(t('Could not read the picture')); } URL.revokeObjectURL(url); }; im.onerror = () => { toast(t('Could not read the picture')); URL.revokeObjectURL(url); }; im.src = url; };
  $('tGlow').oninput = (e) => { T.glow = +e.target.value; set(); };
  $('tRad').oninput = (e) => { T.radius = +e.target.value; set(); };
  $('tFit').onclick = () => { snap(true); fitToScreen(); renderAll(); renderProps(); save(); toast('Layout fitted to new screen. Ctrl+Z to undo'); };
  $('tSnap').onchange = (e) => { L.snap = +e.target.value; set(); };
  $('tLow').onchange = (e) => { LOWP = e.target.checked; try { localStorage.setItem('atgpanel.lowpower', LOWP ? '1' : '0'); } catch {} applyLowPower(); set(); };
  $('tAnim').onchange = (e) => { L.anim = e.target.checked; set(); };
  $('tGrid').onchange = (e) => { L.showGrid = e.target.checked; set(); };
  if ($('tBack')) $('tBack').onchange = (e) => { L.backdrop = e.target.checked; set(); };
  if (typeof renderOvs === 'function') renderOvs();
}

/* ================= header wiring ================= */
$('lib').innerHTML = Object.keys(TYPES).map((k) => `<button data-t="${k}">${TYPES[k].name}</button>`).join('');
$('lib').onclick = (e) => { const b = e.target.closest('button'); if (b) addWidget(b.dataset.t); };
$('dev').innerHTML = Object.keys(DEV).map((k) => `<option value="${k}">${DEV[k].name}</option>`).join('');
$('dev').onchange = (e) => { snap(true); const oldKey = L.device, od = DEV[L.device], nd = DEV[e.target.value]; L.device = e.target.value; if (od && nd && od.overlay && nd.overlay && L.widgets.some((w) => w.opts && w.opts.og)) ovlRescale(nd.h / od.h); else if (od && nd && od !== nd) { fitLayout(oldKey, e.target.value); toast('Layout fitted to new screen. Ctrl+Z to undo'); } applyDevice(); renderAll(); renderTheme(); save(); };
$('tpl').innerHTML = '<option value="">Templates…</option>' + Object.keys(TEMPLATES).map((k) => `<option>${k}</option>`).join('');
$('tpl').onchange = (e) => { if (!e.target.value) return; snap(true); const l = TEMPLATES[e.target.value](L.device); useLayout(l); save(); e.target.value = ''; toast('Template loaded. Ctrl+Z to go back.'); };
$('lname').oninput = (e) => { L.name = e.target.value; save(); };
$('bSave').onclick = () => { const n = (L.name || '').trim(); if (!n) return toast('Give the layout a name first'); const s = getSaved(); s[n] = JSON.parse(JSON.stringify(L)); try { localStorage.setItem('atgpanel.layouts', JSON.stringify(s)); refreshSaved(); toast('Saved "' + n + '"'); } catch (e) { toast('Save failed: ' + e.message); } };
$('saved').onchange = (e) => { const s = getSaved(); if (!e.target.value || !s[e.target.value]) return; snap(true); useLayout(JSON.parse(JSON.stringify(s[e.target.value]))); save(); e.target.value = ''; };
$('bUndo').onclick = doUndo;
$('bExp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(L, null, 2)], { type: 'application/json' })); a.download = (L.name || 'atg-panel-layout').replace(/[^\w-]+/g, '_') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
$('bImp').onclick = () => $('file').click();
$('file').onchange = () => { const f = $('file').files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const l = sanitizeLayout(JSON.parse(r.result)); snap(true); useLayout(l); save(); toast('Imported'); } catch (e) { toast(t('Import failed: ') + t(e.message)); } }; r.readAsText(f); $('file').value = ''; };
$('bMon').onclick = async () => {
  const d = DEV[L.device]; try { localStorage.setItem('atgpanel.current', JSON.stringify(L)); } catch {} pushBundle();
  const base = location.href.split('?')[0] + '?panel=1&fs=1';
  const fallback = (why) => { window.open(base.replace('&fs=1', ''), 'atgpanel', `popup,width=${Math.min(d.w, 1000)},height=${Math.min(d.h, 700)}`); toast(why + ' ' + t('Drag the panel window to your monitor and press F')); };
  if (!('getScreenDetails' in window)) return fallback(t('This browser cannot pick a screen.'));
  try {
    const sd = await window.getScreenDetails(), others = sd.screens.filter((x) => x !== sd.currentScreen);
    if (!others.length) return fallback(t('Only one screen found.'));
    const same = (x) => Math.abs(x.width / x.height - d.w / d.h) < 0.05 ? 0 : 1; others.sort((a, b) => same(a) - same(b) || Math.abs(a.width - d.w) - Math.abs(b.width - d.w));
    const x = others[0], w = window.open(base, 'atgpanel', `popup,left=${x.availLeft},top=${x.availTop},width=${Math.min(x.availWidth, 1280)},height=${Math.min(x.availHeight, 720)}`);
    if (!w) return fallback(t('The pop-up was blocked.'));
    toast(t('Panel opened on screen: ') + (x.label || x.width + '×' + x.height) + '. ' + t('Click it once to go fullscreen.'));
  } catch { fallback(t('Screen access was not allowed.')); }
};
$('bPanel').onclick = () => { const d = DEV[L.device]; try { localStorage.setItem('atgpanel.current', JSON.stringify(L)); } catch {} pushBundle(); window.open(location.href.split('?')[0] + '?panel=1&fix=' + d.w + 'x' + d.h, 'atgpanel', `popup,width=${d.w},height=${d.h}`); };
function setMode(m) { mode = m; $('mEdit').classList.toggle('on', m === 'edit'); $('mPrev').classList.toggle('on', m === 'preview'); stage.classList.toggle('edit', m === 'edit' && !PANEL); if (m === 'preview') select(null); }
$('mEdit').onclick = () => setMode('edit'); $('mPrev').onclick = () => setMode('preview');
document.querySelectorAll('#right .tabs button').forEach((b) => b.onclick = () => { document.querySelectorAll('#right .tabs button').forEach((x) => x.classList.toggle('on', x === b)); document.querySelectorAll('.pane').forEach((p) => p.classList.toggle('on', p.id === 'p-' + b.dataset.p)); });
$('mode').textContent = LIVE ? 'LIVE' : 'SIMULATED'; $('mode').className = 'pill ' + (LIVE ? 'live' : 'sim');
$('mode').title = LIVE ? 'Reading your real sensors' : 'Opened as a file: values are simulated. Start ATG Panel (the app, or node bin/atg-panel.js) for real sensors.';
window.addEventListener('resize', fit);
window.addEventListener('storage', (e) => { if (PANEL && !LIVE && e.key === 'atgpanel.current' && e.newValue) { try { useLayout(sanitizeLayout(JSON.parse(e.newValue))); } catch {} } });

/* ================= features: sanitize, palette, alerts, sessions, profiles, gallery ================= */
const BG_OK = ['solid', 'gradient', 'grid', 'aurora', 'flow', 'pulse', 'image', 'carbon', 'scan', 'stars', 'nebula'];
const ROLE_OK = ['auto', 'hot', 'primary', 'secondary', 'accent', 'ok', 'warn', 'bad', 'text', 'muted'];
const IMG_RE = /^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+\/=]+$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const ID_RE = /^[A-Za-z0-9]{1,12}$/;
const num = (v, a, b, d) => { v = +v; return isFinite(v) ? clamp(v, a, b) : d; };
const str = (v, n) => String(v ?? '').slice(0, n);
const okImg = (s) => typeof s === 'string' && s.length < 2.6e6 && IMG_RE.test(s);

// Every layout that comes from outside (file, URL, storage, server) goes through here, because colours and
// images end up inside HTML and style attributes.
function sanitizeLayout(l) {
  if (!l || typeof l !== 'object' || !Array.isArray(l.widgets) || !DEV[l.device]) throw new Error('not an ATG Panel layout');
  const used = new Set();
  const widgets = l.widgets.slice(0, 80).filter((w) => w && typeof w === 'object' && TYPES[w.type]).map((w) => {
    const o = w.opts && typeof w.opts === 'object' ? w.opts : {};
    let id = ID_RE.test(w.id) ? w.id : rid(); while (used.has(id)) id = rid(); used.add(id);
    const c = { id, type: w.type, x: num(w.x, -5000, 10000, 0), y: num(w.y, -5000, 10000, 0), w: num(w.w, 8, 5000, 100), h: num(w.h, 8, 5000, 50), label: str(w.label, 60), role: ROLE_OK.includes(w.role) ? w.role : 'auto', fs: num(w.fs, 0.3, 3, 1), opts: {} };
    if (w.src && SRC[w.src]) c.src = w.src;
    if (typeof o.center === 'boolean') c.opts.center = o.center;
    if (['left', 'center', 'right'].includes(o.align)) c.opts.align = o.align;
    if (['smooth', 'segments', 'glass', 'angled', 'card'].includes(o.style)) c.opts.style = o.style;
    if (typeof o.fill === 'boolean') c.opts.fill = o.fill;
    if (o.src2 && SRC[o.src2]) c.opts.src2 = o.src2;
    if (typeof o.label2 === 'string') c.opts.label2 = str(o.label2, 24);
    if (ROLE_OK.includes(o.role2)) c.opts.role2 = o.role2;
    if (typeof o.clean === 'boolean') c.opts.clean = o.clean;
    if (o.part === 'cpu' || o.part === 'gpu') c.opts.part = o.part;
    if (o.pg === 1) c.opts.pg = 1;
    if (typeof o.inline === 'boolean') c.opts.inline = o.inline;
    if (o.og === true) c.opts.og = true;
    if (w.min != null && isFinite(+w.min)) c.min = +w.min;
    if (w.max != null && isFinite(+w.max)) c.max = +w.max;
    if (w.type === 'image') c.img = okImg(w.img) ? w.img : '';
    return c;
  });
  const t0 = l.theme && typeof l.theme === 'object' ? l.theme : {}, p0 = t0.pal && typeof t0.pal === 'object' ? t0.pal : {};
  const pal = {}; ROLES.forEach((r) => { pal[r] = HEX_RE.test(p0[r]) ? p0[r] : PRESETS.Synthwave[r]; });
  const theme = { pal, font: FONTS[t0.font] ? t0.font : 'Clean', bg: BG_OK.includes(t0.bg) ? t0.bg : 'aurora', glow: num(t0.glow, 0, 1, 0.5), radius: num(t0.radius, 0, 40, 14) };
  if (t0.bgSpeed != null) theme.bgSpeed = num(t0.bgSpeed, 2, 40, 14);
  if (t0.bgDim != null) theme.bgDim = num(t0.bgDim, 0, 0.9, 0.45);
  if (okImg(t0.bgImg)) theme.bgImg = t0.bgImg;
  const out = { name: str(l.name, 60), device: l.device, theme, snap: [1, 2, 4, 8, 16].includes(+l.snap) ? +l.snap : 8, widgets };
  if (typeof l.showGrid === 'boolean') out.showGrid = l.showGrid;
  if (typeof l.backdrop === 'boolean') out.backdrop = l.backdrop;
  if (typeof l.anim === 'boolean') out.anim = l.anim;
  const ov = cleanOvl(l.ovl) || (['TL', 'TR', 'BL', 'BR'].includes(l.corner) ? { ...OVL_DEF(), anchor: { TL: 'tl', TR: 'tr', BL: 'bl', BR: 'br' }[l.corner] } : null);   // old layouts: corner/size were baked into the widgets
  if (ov) out.ovl = ov;
  const ig0 = cleanOvl(l.ingame); if (ig0) out.ingame = ig0;   // where the small in-game panel sits; the panel's own layout stays untouched
  out.rules = Array.isArray(l.rules) ? l.rules.slice(0, 20).filter((r) => r && SRC[r.src]).map((r) => { let id = ID_RE.test(r.id) ? r.id : rid(); return { id, src: r.src, op: r.op === '<' ? '<' : '>', val: num(r.val, -100000, 100000, 80), pulse: r.pulse !== false, banner: !!r.banner, beep: !!r.beep, notify: !!r.notify, hold: Math.round(num(r.hold, 0, 600, 0)), text: str(r.text, 80) }; }) : [];
  const c0 = l.cooling && typeof l.cooling === 'object' ? l.cooling : null;
  if (c0) out.cooling = { enabled: c0.enabled !== false, trendPerMin: num(c0.trendPerMin, 0.5, 30, 3), fanPct: num(c0.fanPct, 50, 100, 90), throttlePct: num(c0.throttlePct, 1, 50, 8), throttleTemp: num(c0.throttleTemp === 80 ? 88 : c0.throttleTemp, 40, 110, 88), idleTemp: num(c0.idleTemp, 30, 90, 55) };
  return out;
}

/* ---- palette from a picture ---- */
function paletteFromPixels(data, dark) {
  const px = []; for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 128) px.push([data[i], data[i + 1], data[i + 2]]);
  if (!px.length) throw new Error('empty image');
  const K = Math.min(6, px.length), d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  let cen = [px[0].slice()];
  while (cen.length < K) { let bi = 0, bd = -1; for (let i = 0; i < px.length; i++) { const d = Math.min(...cen.map((c) => d2(px[i], c))); if (d > bd) { bd = d; bi = i; } } cen.push(px[bi].slice()); }
  let cnt = new Array(K).fill(0);
  for (let it = 0; it < 10; it++) {
    const sum = cen.map(() => [0, 0, 0]); cnt = new Array(K).fill(0);
    for (const p of px) { let b = 0, bd = Infinity; for (let k = 0; k < K; k++) { const d = d2(p, cen[k]); if (d < bd) { bd = d; b = k; } } sum[b][0] += p[0]; sum[b][1] += p[1]; sum[b][2] += p[2]; cnt[b]++; }
    cen = cen.map((c, k) => cnt[k] ? sum[k].map((v) => v / cnt[k]) : c);
  }
  const toHex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const cl = cen.map((c, k) => { const [h, s, l] = hex2hsl(toHex(c)); return { h, s, l, frac: cnt[k] / px.length }; }).filter((c) => c.frac > 0);
  const hd = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
  const vivid = cl.filter((c) => c.s >= 25 && c.l >= 12 && c.l <= 88).sort((a, b) => Math.sqrt(b.frac) * b.s - Math.sqrt(a.frac) * a.s);
  const biggest = [...cl].sort((a, b) => b.frac - a.frac)[0];
  const prim = vivid[0] || { h: biggest.h, s: 60, l: 55 };
  const sec = vivid.find((c) => c !== prim && hd(c.h, prim.h) >= 30);
  const acc = vivid.find((c) => c !== prim && c !== sec && hd(c.h, prim.h) >= 30);
  const tone = (c) => h2hex(c.h, clamp(c.s, 55, 95), dark ? clamp(c.l, 54, 72) : clamp(c.l, 34, 50));
  const p = genPalette(tone(prim), 'analogous', dark);
  if (sec) p.secondary = tone(sec);
  if (acc) p.accent = tone(acc);
  return fixPalette(p);
}
function paletteFromImage(img, dark) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 64, 64);
  return paletteFromPixels(x.getImageData(0, 0, 64, 64).data, dark);
}

/* ---- bundle sync: editor -> server -> panel window, overlay and phones ---- */
let pbT;
function pushBundle() {
  if (!LIVE || PANEL) return; clearTimeout(pbT);
  pbT = setTimeout(() => { try { fetch('/api/layout', { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ v: 1, current: L, layouts: getSaved(), profiles: getProfiles() }) }).catch(() => {}); } catch {} }, 400);
}
/* ---- in-game move mode (Electron overlay only: window.atgOverlay comes from overlay/preload.js) ---- */
let ovDrag = null, ovT = 0;
function ovSetMove(on) {
  if (!OVERLAY || !L || !L.ovl || !$('ovg')) { if (on && window.atgOverlay && window.atgOverlay.saveOvl) { /* nothing to move */ } return; }
  if (on === ovMove) return; ovMove = on; document.body.classList.toggle('ovmove', on); ovFreeze = false;
  if (!$('ovhelp')) { const h = document.createElement('div'); h.id = 'ovhelp'; document.body.appendChild(h); }
  $('ovhelp').textContent = t('Drag to move · wheel to resize · Ctrl+Alt+E to lock');
  applyOvl();
  if (!on) { ovDrag = null; const o = JSON.parse(JSON.stringify(L.ovl)); pushOvl(o); try { window.atgOverlay.saveOvl(o); } catch {} }
}
function ovPoint(e) { return { x: e.clientX / scale, y: e.clientY / scale }; }
function ovFromTopLeft(x0, y0, gw = OVX.gw, gh = OVX.gh) {
  const X = { ...OVX, gw, gh }, o = L.ovl, W = X.W, H = X.H; x0 = clamp(x0, 0, Math.max(0, W - gw)); y0 = clamp(y0, 0, Math.max(0, H - gh)); const cx = x0 + gw / 2, cy = y0 + gh / 2;
  const col = cx < W / 3 ? 'l' : cx > W * 2 / 3 ? 'r' : 'c', row = cy < H / 3 ? 't' : cy > H * 2 / 3 ? 'b' : 'm';
  const a = row === 'm' && col === 'c' ? 'c' : row + col;
  o.anchor = a; const c = a === 'c' ? 'c' : a[1], r = a === 'c' ? 'm' : a[0];
  o.mx = Math.round((c === 'l' ? x0 - X.m : c === 'r' ? W - X.m - X.gw - x0 : x0 - (W - X.gw) / 2) / X.k);
  o.my = Math.round((r === 't' ? y0 - X.m : r === 'b' ? H - X.m - X.gh - y0 : y0 - (H - X.gh) / 2) / X.k);
  L.ovl = cleanOvl(o);
}
if (OVERLAY) {
  stage.addEventListener('pointerdown', (e) => { if (!ovMove || !OVX) return; const p = ovPoint(e); ovDrag = { px: p.x, py: p.y, x0: OVX.x0, y0: OVX.y0 }; stage.setPointerCapture(e.pointerId); e.preventDefault(); });
  stage.addEventListener('pointermove', (e) => { if (!ovMove || !ovDrag || !OVX) return; const p = ovPoint(e); ovFromTopLeft(ovDrag.x0 + p.x - ovDrag.px, ovDrag.y0 + p.y - ovDrag.py); applyOvl(); });
  const up = () => { if (ovDrag) { ovDrag = null; } }; stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', (e) => { if (!ovMove || !OVX) return; e.preventDefault(); const o = L.ovl, X = OVX; o.scale = clamp(Math.round(o.scale * (e.deltaY < 0 ? 1.06 : 1 / 1.06) * 100) / 100, 0.5, 3); const gw = X.bw * o.scale, gh = X.bh * o.scale; ovFromTopLeft(X.x0 + X.gw / 2 - gw / 2, X.y0 + X.gh / 2 - gh / 2, gw, gh); applyOvl(); }, { passive: false });
  if (window.atgOverlay && window.atgOverlay.onMoveMode) window.atgOverlay.onMoveMode((on) => ovSetMove(!!on));
}
/* write the new position into the layout that is active right now (per-game profile layout, fallback layout or current) */
async function pushOvl(o) {
  if (!LIVE || PHONE) return;
  try {
    const r = await fetch('/api/layout', { headers: { 'x-token': TOKEN }, cache: 'no-store' }); if (!r.ok) return;
    const b = await r.json(); if (!b || typeof b !== 'object') return;
    const k = activeKey.slice(2), tgt = activeKey && activeKey !== 'c' ? (b.layouts && b.layouts[k]) : b.current;
    if (!tgt) return; const fld = isOvlLayout(tgt) ? 'ovl' : 'ingame'; tgt[fld] = o;
    if (activeKey && activeKey !== 'c' && b.current && b.current.name && b.current.name === tgt.name) b.current[fld] = o;
    await fetch('/api/layout', { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify(b) });
    bundleStr = '';
  } catch {}
}
/* editor: adopt a position that was changed in the game (never overwrites a local edit that is still on its way to the server) */
let srvOvl = null;
async function syncOvl() {
  if (!LIVE || PANEL || document.hidden) return;
  try {
    const r = await fetch('/api/layout', { headers: { 'x-token': TOKEN }, cache: 'no-store' }); if (!r.ok) return;
    const b = await r.json(); if (!b || !b.current) return;
    const sv = getSaved(), now = { cur: JSON.stringify(b.current.ovl || null), l: {} };
    Object.entries(b.layouts || {}).forEach(([k, v]) => { now.l[k] = JSON.stringify(v && v.ovl || null); });
    if (srvOvl && Date.now() - lastEdit > 3000) {
      if (now.cur !== srvOvl.cur && b.current.ovl && L.ovl && now.cur !== JSON.stringify(L.ovl)) { const o = cleanOvl(b.current.ovl); if (o) { L.ovl = o; applyOvl(); renderTheme(); try { localStorage.setItem('atgpanel.current', JSON.stringify(L)); } catch {} } }
      let ch = false; Object.keys(now.l).forEach((k) => { if (sv[k] && srvOvl.l[k] !== now.l[k] && b.layouts[k].ovl) { const o = cleanOvl(b.layouts[k].ovl); if (o) { sv[k].ovl = o; ch = true; } } });
      if (ch) try { localStorage.setItem('atgpanel.layouts', JSON.stringify(sv)); } catch {}
    }
    if (srvOvl && Date.now() - lastEdit > 3000 && b.current.ingame && JSON.stringify(b.current.ingame) !== JSON.stringify(L.ingame || null) && JSON.stringify(b.current.ingame) !== srvOvl.ig) { const o = cleanOvl(b.current.ingame); if (o) { L.ingame = o; try { localStorage.setItem('atgpanel.current', JSON.stringify(L)); renderOvs(); } catch {} } }
    now.ig = JSON.stringify(b.current.ingame || null); srvOvl = now;
  } catch {}
}
HB.add(syncOvl, 3000);
let BUNDLE = null, bundleStr = '', activeKey = '';
async function pullBundle() {
  try {
    const r = await fetch('/api/layout', { headers: { 'x-token': TOKEN }, cache: 'no-store' }); if (!r.ok) return;
    const s = await r.text(); if (s === bundleStr || s === 'null') return; bundleStr = s;
    const b = JSON.parse(s), layouts = {};
    Object.entries(b.layouts || {}).slice(0, 40).forEach(([k, v]) => { try { layouts[str(k, 60)] = sanitizeLayout(v); } catch {} });
    const pr = b.profiles && Array.isArray(b.profiles.rules) ? b.profiles : { rules: [], fallback: '' };
    BUNDLE = { current: b.current ? sanitizeLayout(b.current) : null, layouts, profiles: { rules: pr.rules.slice(0, 30).map((x) => ({ proc: str(x && x.proc, 80), layout: str(x && x.layout, 60) })), fallback: str(pr.fallback, 60) } };
    const prev = activeKey; activeKey = '';
    applyKey(prev.startsWith('p:') && BUNDLE.layouts[prev.slice(2)] ? prev : null);
  } catch {}
}
function applyKey(k) {
  if (!BUNDLE) return; let l, key;
  if (k && k.startsWith('p:')) { l = BUNDLE.layouts[k.slice(2)]; key = k; }
  else { const fb = BUNDLE.profiles.fallback; if (fb && BUNDLE.layouts[fb]) { l = BUNDLE.layouts[fb]; key = 'f:' + fb; } else { l = BUNDLE.current; key = 'c'; } }
  if (!l || key === activeKey) return; activeKey = key; useLayout(JSON.parse(JSON.stringify(OVERLAY && !isOvlLayout(l) ? buildIngame(l) : l)));
}
let apCnt = 0, apApp = '', apLast = 0;
function autoProfileTick() {
  const bar = $('apApp'); if (bar) bar.textContent = curApp || '–';
  if (!PANEL || !LIVE || !BUNDLE) return;
  const now = Date.now(), app = (curApp || '').toLowerCase();
  const rule = app && BUNDLE.profiles.rules.find((r) => r.proc && r.proc.toLowerCase() === app && BUNDLE.layouts[r.layout]);
  if (rule) { apLast = now; if (apApp === app) apCnt++; else { apApp = app; apCnt = 1; } if (apCnt >= 3 && activeKey !== 'p:' + rule.layout) applyKey('p:' + rule.layout); }
  else { apCnt = 0; apApp = ''; if (activeKey.startsWith('p:') && now - apLast > 10000) applyKey(null); }
}

/* ---- alert rules ---- */
const RS = {}; let audioCtx = null;
function doBeep() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.type = 'sine'; o.frequency.value = 880; g.gain.value = 0.12; o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + 0.25);
  } catch {}
}
function evalRules() {
  if (!L) return; const rules = L.rules || [], now = Date.now(), srcs = new Set(); let msg = null, beep = false;
  rules.forEach((r) => {
    const st = RS[r.id] || (RS[r.id] = {}), v = vals[r.src];
    const raw = v != null && (r.op === '<' ? v < r.val : v > r.val); if (!raw) st.since = 0; else if (!st.since) st.since = now;
    const trig = (st.test && st.test > now) || (raw && now - st.since >= (r.hold || 0) * 1000);
    if (!trig) return;
    if (r.notify && now - (st.ln || 0) > 60000 && LIVE && !PANEL && !OVERLAY) { st.ln = now; fetch('/api/notify', { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ title: 'ATG Panel', body: r.text || (t(SRC[r.src].label) + ' ' + r.op + ' ' + r.val + (SRC[r.src].unit ? ' ' + SRC[r.src].unit : '')) }) }).catch(() => {}); }
    if (r.pulse) srcs.add(r.src);
    if (r.banner && !msg) msg = r.text || (t(SRC[r.src].label) + ' ' + r.op + ' ' + r.val);
    if (r.beep && now - (st.lb || 0) > 10000) { st.lb = now; beep = true; }
  });
  const ca = coolingTick(now); if (ca.length) { ['gpu_temp', 'cpu_temp'].forEach((k) => srcs.add(k)); if (typeof bgOn === 'function' && bgOn('cool')) evCard('cool' + ca[0], 'warn', t('Cooling'), t(VERDICTS[COOL_MSG[ca[0]]])); }
  const cn = $('coolNow'); if (cn) cn.textContent = ca.length ? ca.map((i) => t(VERDICTS[COOL_MSG[i]])).join(' · ') : t('No cooling problems found.');
  wl.querySelectorAll('.w').forEach((el) => { const w = byId(el.dataset.id); el.classList.toggle('alert', !!(w && w.src && srcs.has(w.src))); });
  const b = $('banner'); b.classList.toggle('on', !!msg); if (msg) { b.textContent = msg; const bw = (DEV[L.device] || {}).w || 800, bf = Math.max(8, Math.min(15, bw / 52)); b.style.fontSize = bf + 'px'; b.style.padding = Math.round(bf * 0.6) + 'px ' + Math.round(bf * 1.07) + 'px'; }
  if (beep) doBeep();
}

/* ---- game sessions ---- */
const VERDICTS = [
  'Stutter: your 1% low is far below your average FPS. Close background apps, then check Stutter Doctor.',
  'The GPU ran hot (90 °C or more). Check case airflow and the fan curve.',
  'CPU bottleneck likely: the CPU was busy while the GPU had room. Lower CPU-heavy settings or close background apps.',
  'RAM got close to full. Close other programs.',
  'Video memory was nearly full. Lower the texture quality.',
  'Frame time spikes found (more than 1 per minute).',
  'Looks smooth: no problems found.',
  'Heat is building up: temperatures keep rising at a steady load.',
  'Fans maxed out and still hot: check case airflow and dust.',
  'The GPU is throttling from heat.',
  'Hot at idle: check the cooler contact, dust and case airflow.',
  'GPU heat may be warming the CPU: check airflow between them.',
];
const COOL_MSG = [7, 8, 9, 10, 11];
let SES = null, sesList = [], sesApp = 0, sesNoApp = 0, sumT;
const CSV = { on: false, rows: [], last: 0, auto: (() => { try { return localStorage.getItem('atgpanel.csvauto') === '1'; } catch { return false; } })() };
function csvStart() { CSV.rows = []; CSV.last = 0; CSV.on = true; }
function csvStop() { CSV.on = false; }
function csvTick(now) {
  if (!CSV.on || now - CSV.last < 950) return; CSV.last = now;
  CSV.rows.push([new Date(now).toISOString(), ...Object.keys(SRC).map((k) => vals[k])]);
  if (CSV.rows.length > 7200) CSV.rows.shift();
  const b = $('csvDl'); if (b) b.disabled = false;
  const e = $('csvEl'); if (e) e.textContent = t('Logging…') + ' ' + CSV.rows.length + ' ' + t('rows');
}
function csvText() {
  const q = (v) => v == null || (typeof v === 'number' && !isFinite(v)) ? '' : typeof v === 'number' ? String(Math.round(v * 1000) / 1000) : String(v);
  return [['time', ...Object.keys(SRC)].join(','), ...CSV.rows.map((r) => r.map(q).join(','))].join('\n') + '\n';
}
function sesStart(auto) { SES = { t0: Date.now(), auto: !!auto, app: curApp, rows: [] }; culpritReset(); cool.seen = new Set(); if (CSV.auto && !CSV.on) csvStart(); renderSession(); }
function sesStop() { if (!SES) return; const S = SES; SES = null; if (CSV.auto) csvStop(); const s = summarize(S); try { if (s) gamesAdd(S, s); } catch {} if (s) s.culprits = culpritFinish(); if (s) { sesList.unshift(s); sesList = sesList.slice(0, 20); saveSessions(); showSummary(s); } else if (!S.auto) toast('Session too short to summarise'); renderSession(); }
function sessionTick() {
  const now = Date.now(); csvTick(now);
  if (PANEL && LIVE) {
    if (!SES) { if (vals.fps != null && vals.fps >= 10) { if (++sesApp >= 5) { sesApp = 0; if (bgOn('rec')) sesStart(true); } } else sesApp = 0; }
    else if (SES.auto) { if (vals.fps == null) { if (++sesNoApp >= 15) { sesNoApp = 0; sesStop(); } } else sesNoApp = 0; }
  }
  if (SES) { SES.rows.push([now, vals.fps, vals.frametime, vals.gpu_temp, vals.cpu_temp, vals.gpu_power, vals.cpu_power, vals.gpu_load, vals.cpu_load, vals.ram, vals.gpu_vram, vals.fps_1low]); if (SES.rows.length > 20000) SES.rows.shift(); culpritTick(); }
}
function summarize(S) {
  const cs = [...cool.seen];
  const R = S.rows; if (R.length < 2) return null; const dur = (R[R.length - 1][0] - R[0][0]) / 1000; if (dur < (S.auto ? 30 : 4)) return null;
  const col = (i) => R.map((r) => r[i]).filter((v) => v != null && isFinite(v));
  const avg = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null, mx = (a) => a.length ? Math.max(...a) : null;
  const fps = col(1), ft = col(2), l1 = col(11);
  const med = ft.length ? [...ft].sort((a, b) => a - b)[Math.floor(ft.length / 2)] : 0;
  let spikes = 0, inSp = false; ft.forEach((v) => { const s = med && v > med * 2.5; if (s && !inSp) spikes++; inSp = s; });
  const step = Math.max(1, Math.ceil(R.length / 300)), ds = (i) => R.filter((_, k) => k % step === 0).map((r) => (r[i] == null ? 0 : Math.round(r[i] * 10) / 10));
  const s = { id: rid(), t0: R[0][0], dur: Math.round(dur), app: str(S.app || '', 60), avg: avg(fps), low1: l1.length ? Math.min(...l1) : null, maxGpuT: mx(col(3)), maxCpuT: mx(col(4)), maxGpuP: mx(col(5)), maxCpuP: mx(col(6)), avgGpuLoad: avg(col(7)), avgCpuLoad: avg(col(8)), maxRam: mx(col(9)), maxVram: mx(col(10)), spikes, spm: spikes / (dur / 60), fps: ds(1), gt: ds(3) };
  const v = [];
  if (s.avg && s.low1 != null && s.low1 / s.avg < 0.6) v.push(0);
  if (s.maxGpuT != null && s.maxGpuT >= 90) v.push(1);
  if (s.avgCpuLoad != null && s.avgGpuLoad != null && s.avgCpuLoad > 85 && s.avgGpuLoad < 70) v.push(2);
  if (s.maxRam != null && s.maxRam > 90) v.push(3);
  if (s.maxVram != null && s.maxVram > 95) v.push(4);
  if (s.spm > 1) v.push(5);
  cs.forEach((i) => v.push(COOL_MSG[i]));
  s.verdict = v.length ? v : [6];
  return s;
}
function sanSes(s) {
  if (!s || typeof s !== 'object') return null; const n = (v) => (v == null || !isFinite(+v) ? null : +v), arr = (a) => Array.isArray(a) ? a.slice(0, 320).map((x) => +x || 0) : [];
  return { id: ID_RE.test(s.id) ? s.id : rid(), t0: n(s.t0) || 0, dur: n(s.dur) || 0, app: str(s.app, 60), avg: n(s.avg), low1: n(s.low1), maxGpuT: n(s.maxGpuT), maxCpuT: n(s.maxCpuT), maxGpuP: n(s.maxGpuP), maxCpuP: n(s.maxCpuP), avgGpuLoad: n(s.avgGpuLoad), avgCpuLoad: n(s.avgCpuLoad), maxRam: n(s.maxRam), maxVram: n(s.maxVram), spikes: n(s.spikes) || 0, spm: n(s.spm) || 0, culprits: culpritSan(s.culprits), fps: arr(s.fps), gt: arr(s.gt), verdict: (Array.isArray(s.verdict) ? s.verdict : []).filter((i) => Number.isInteger(i) && i >= 0 && i < VERDICTS.length) };
}
async function loadSessions() {
  try {
    if (LIVE) { const r = await fetch('/api/sessions', { headers: { 'x-token': TOKEN }, cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (Array.isArray(j)) { sesList = j.slice(0, 20).map(sanSes).filter(Boolean); return; } } }
    sesList = JSON.parse(localStorage.getItem('atgpanel.sessions') || '[]').slice(0, 20).map(sanSes).filter(Boolean);
  } catch {}
}
function saveSessions() {
  try { localStorage.setItem('atgpanel.sessions', JSON.stringify(sesList)); } catch {}
  if (LIVE && !PHONE) { try { fetch('/api/sessions', { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify(sesList) }).catch(() => {}); } catch {} }
}
const fx = (v, d = 0) => (v == null ? '–' : fd(+v, d));
const fxT = (v) => (v == null ? '–' : (+v).toFixed(0) + '°');
function spark(a, col, mn, mx) {
  if (!a || a.length < 2) return ''; mn = mn ?? Math.min(...a); mx = mx ?? Math.max(...a); const n = a.length;
  return `<polyline points="${a.map((v, i) => `${(i / (n - 1) * 100).toFixed(1)},${(38 - (v - mn) / ((mx - mn) || 1) * 36).toFixed(1)}`).join(' ')}" fill="none" stroke="${col}" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`;
}
function summaryHtml(s) {
  const P = L.theme.pal, m = Math.floor(s.dur / 60), sec = s.dur % 60;
  const cell = (v, l) => `<div><b>${v}</b><span>${t(l)}</span></div>`;
  if (SMALLSCR()) return `<h4>${t('Session summary')}${s.app ? ' · ' + esc(s.app) : ''}</h4>
    <div class="g">${cell(fx(s.avg), 'Avg FPS')}${cell(fx(s.low1), '1% low')}${cell(fxT(s.maxGpuT), 'Max GPU temp')}${cell(fxT(s.maxCpuT), 'Max CPU temp')}</div>
    <div style="font-size:11px;line-height:1.35">${esc(t(VERDICTS[s.verdict[0]]))}</div>`;
  return `<h4>${t('Session summary')}${s.app ? ' · ' + esc(s.app) : ''}</h4>
    <div class="g">${cell(fx(s.avg), 'Avg FPS')}${cell(fx(s.low1), '1% low')}${cell(fxT(s.maxGpuT), 'Max GPU temp')}${cell(fxT(s.maxCpuT), 'Max CPU temp')}</div>
    <div class="g">${cell(m + ':' + String(sec).padStart(2, '0'), 'Length')}${cell(fx(s.maxGpuP) + ' W', 'Max GPU power')}${cell(fx(s.spikes), 'Spikes')}${cell(fx(s.maxRam) + '%', 'Max RAM')}</div>
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" style="width:100%;height:70px;display:block;margin:6px 0">${spark(s.fps, P.primary, 0)}${spark(s.gt, P.bad, 20, 100)}</svg>
    <div style="font-size:12px;color:var(--muted);margin-bottom:4px">${t('Line colours: FPS and GPU temperature')}</div>
    ${culpritHtml(s.culprits, SMALLSCR())}
    ${s.verdict.map((i) => `<div style="margin-top:4px">• ${esc(t(VERDICTS[i]))}</div>`).join('')}
    ${SMALLSCR() ? '' : '<div class="shareslot"></div>'}`;
}
function SMALLSCR() { const d = DEV[L.device] || {}; return !!d.round || (d.w || 0) * (d.h || 0) <= 800 * 480 || (d.h || 0) < 420; }
function showSummary(s) {
  if (typeof bgOn === 'function' && !bgOn('summary')) return;
  const el = $('summary'); el.innerHTML = summaryHtml(s); const ss = el.querySelector('.shareslot'); if (ss) { ss.innerHTML = shareHtml(s); try { shareBind(ss, s); } catch (e) {} } el.classList.add('on'); clearTimeout(sumT); sumT = setTimeout(() => el.classList.remove('on'), 25000);
  el.onclick = () => { el.classList.remove('on'); clearTimeout(sumT); };
}
function renderSession() {
  const el = $('p-session'); if (!el) return;
  const rows = sesList.map((s, i) => `<div class="sesrow"><span>${esc(new Date(s.t0).toLocaleString())} · ${esc(s.app || '–')} · ${fx(s.avg)} FPS</span><button class="sec sm" data-v="${i}">${t('View')}</button><button class="sec sm" data-d="${i}">✕</button></div>`).join('') || `<div class="note">${t('No sessions yet.')}</div>`;
  el.innerHTML = `<h3>${t('Game session')}</h3>
    <div class="note">${t('In the panel window a session starts by itself when a game starts drawing FPS and ends 15 s after it stops. Here you can also start and stop one by hand.')}</div>
    <div class="row2"><button id="sStart" ${SES ? 'disabled' : ''}>${t('Start')}</button><button id="sStop" class="sec" ${SES ? '' : 'disabled'}>${t('Stop and summarise')}</button></div>
    <div class="note" id="sesEl">${SES ? t('Recording…') + ' ' + Math.round((Date.now() - SES.t0) / 1000) + ' s' : ''}</div>
    <h3>${t('Sensor log')}</h3>
    <div class="note">${t('Saves every sensor once per second so you can open it in Excel. Kept in memory only (up to 2 hours) until you download it.')}</div>
    <div class="row2"><button id="csvBtn" class="${CSV.on ? '' : 'sec'}">${CSV.on ? t('Stop logging') : t('Record sensor log (CSV)')}</button><button id="csvDl" class="sec" ${CSV.rows.length ? '' : 'disabled'}>${t('Download CSV')}</button></div>
    <label class="f"><span style="width:auto">${t('Start and stop with game sessions')}</span><input type="checkbox" id="csvAuto" ${CSV.auto ? 'checked' : ''}></label>
    <div class="note" id="csvEl">${CSV.on ? t('Logging…') + ' ' + CSV.rows.length + ' ' + t('rows') : ''}</div>
    <h3>${t('History')}</h3>${rows}
    <div class="row2"><button class="sec sm" id="sExp" ${sesList.length ? '' : 'disabled'}>${t('Export history')}</button></div>
    <div id="shareLast">${sesList.length ? '<h3>' + t('Share the latest session') + '</h3>' + shareHtml(sesList[0]) : ''}</div>`;
  if (sesList.length) { try { shareBind($('shareLast'), sesList[0]); } catch (e) {} }
  $('sStart').onclick = () => sesStart(false); $('sStop').onclick = sesStop;
  $('csvBtn').onclick = () => { if (CSV.on) csvStop(); else csvStart(); renderSession(); };
  $('csvDl').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csvText()], { type: 'text/csv' })); a.download = 'atg-panel-sensors.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  $('csvAuto').onchange = (e) => { CSV.auto = e.target.checked; try { localStorage.setItem('atgpanel.csvauto', CSV.auto ? '1' : '0'); } catch {} };
  $('sExp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(sesList, null, 2)], { type: 'application/json' })); a.download = 'atg-panel-sessions.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  el.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => showSummary(sesList[+b.dataset.v]));
  el.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => { sesList.splice(+b.dataset.d, 1); saveSessions(); renderSession(); });
}

/* ---- Rules tab: alerts, per-game profiles ---- */
function renderRules() {
  const el = $('p-rules'); if (!el || !L) return;
  const rules = L.rules = L.rules || [], P = getProfiles(), saved = Object.keys(getSaved());
  const CC = L.cooling = L.cooling || { ...COOL_DEF };
  const so = (sel) => Object.keys(SRC).map((k) => `<option value="${k}" ${sel === k ? 'selected' : ''}>${esc(t(SRC[k].label))}</option>`).join('');
  const lo = (sel) => '<option value="">' + esc(t('(keep the editor layout)')) + '</option>' + saved.map((k) => `<option ${sel === k ? 'selected' : ''}>${esc(k)}</option>`).join('');
  el.innerHTML = `<h3>${t('Alert rules')}</h3>
    <div class="note">${t('When a value crosses its limit, widgets showing it pulse. You can also show a banner or play a beep. Browsers only allow sound after you click once in the panel window.')}</div>
    ${rules.map((r, i) => `<div class="rrow" data-i="${i}">
      <div class="row2"><select data-f="src">${so(r.src)}</select><select data-f="op" style="max-width:54px"><option value=">" ${r.op === '>' ? 'selected' : ''}>&gt;</option><option value="<" ${r.op === '<' ? 'selected' : ''}>&lt;</option></select><input type="number" data-f="val" value="${r.val}"></div>
      <div class="row2" style="flex-wrap:wrap"><label><input type="checkbox" data-f="pulse" ${r.pulse ? 'checked' : ''}> ${t('Pulse')}</label><label><input type="checkbox" data-f="banner" ${r.banner ? 'checked' : ''}> ${t('Banner')}</label><label><input type="checkbox" data-f="beep" ${r.beep ? 'checked' : ''}> ${t('Beep')}</label><label><input type="checkbox" data-f="notify" ${r.notify ? 'checked' : ''}> ${t('Windows notification')}</label><label>${t('Only after')} <input type="number" data-f="hold" value="${r.hold || 0}" min="0" max="600" style="width:60px"> s</label></div>
      <div class="row2"><input type="text" data-f="text" value="${esc(r.text)}" placeholder="${esc(t('Banner text (optional)'))}"></div>
      <div class="row2"><button class="sec sm" data-a="test">${t('Test (3 s)')}</button><button class="danger sm" data-a="del">${t('Delete')}</button></div></div>`).join('')}
    <div class="row2"><button class="sec sm" id="rAdd">${t('Add rule')}</button></div>
    <h3>${t('Per-game layouts')}</h3>
    <div class="note">${t('When this program is drawing FPS, the panel window switches to the chosen saved layout, and back after the game closes. Use the exe name, for example eldenring.exe. Detected now:')} <b id="apApp">${esc(curApp || '–')}</b></div>
    ${P.rules.map((r, i) => `<div class="row2" data-pi="${i}"><input type="text" data-pf="proc" value="${esc(r.proc)}" placeholder="game.exe"><select data-pf="layout">${lo(r.layout)}</select><button class="sec sm" data-pd="${i}" style="flex:none">✕</button></div>`).join('')}
    <div class="row2"><button class="sec sm" id="pAdd">${t('Add game')}</button></div>
    <label class="f"><span>${t('Otherwise')}</span><select id="pFb">${lo(P.fallback)}</select></label>
    <div class="note">${t('Layouts must be saved (Save button) to appear here. Works in the panel window and on phones, not in the editor.')}</div>
    <h3>${t('Cooling check')}</h3>
    <div class="note">${t('Watches temperatures, fans and clocks and warns about airflow or dust problems. Rules that need a sensor you do not have are skipped.')}</div>
    <label class="f"><span>${t('Enabled')}</span><input type="checkbox" id="cEn" ${CC.enabled ? 'checked' : ''}></label>
    ${[['trendPerMin', 'Heat rise per minute (°C)'], ['fanPct', 'Fans maxed at (% of peak)'], ['throttleTemp', 'Throttle temp (°C)'], ['throttlePct', 'Clock drop (%)'], ['idleTemp', 'Idle temp limit (°C)']].map(([k, l]) => `<label class="f"><span style="width:150px">${t(l)}</span><input type="number" data-cc="${k}" value="${CC[k]}"></label>`).join('')}
    <div class="note" id="coolNow"></div>
    <div class="row2"><button class="sec sm" id="cSim">${t('Simulate overheating')}</button></div>`;
  el.querySelectorAll('.rrow').forEach((row) => {
    const r = rules[+row.dataset.i];
    row.querySelectorAll('[data-f]').forEach((inp) => { const f = inp.dataset.f; inp.addEventListener('input', () => { snap(); if (f === 'val') { const v = parseFloat(inp.value); if (!isNaN(v)) r.val = v; } else if (['pulse', 'banner', 'beep', 'notify'].includes(f)) r[f] = inp.checked; else if (f === 'hold') r.hold = Math.max(0, Math.min(600, parseInt(inp.value, 10) || 0)); else if (f === 'op') r.op = inp.value === '<' ? '<' : '>'; else if (f === 'src') r.src = inp.value; else r.text = inp.value.slice(0, 80); save(); }); });
    row.querySelector('[data-a=test]').onclick = () => { (RS[r.id] = RS[r.id] || {}).test = Date.now() + 3000; };
    row.querySelector('[data-a=del]').onclick = () => { snap(true); rules.splice(+row.dataset.i, 1); save(); renderRules(); };
  });
  $('cEn').onchange = (e) => { snap(true); CC.enabled = e.target.checked; save(); };
  el.querySelectorAll('[data-cc]').forEach((i) => i.addEventListener('input', () => { const v = parseFloat(i.value); if (!isNaN(v)) { snap(); CC[i.dataset.cc] = v; save(); } }));
  $('cSim').onclick = simulateHeat;
  $('rAdd').onclick = () => { if (rules.length >= 20) return; snap(true); rules.push({ id: rid(), src: 'gpu_temp', op: '>', val: 90, pulse: true, banner: true, beep: false, text: '' }); save(); renderRules(); };
  el.querySelectorAll('[data-pi]').forEach((row) => {
    const r = P.rules[+row.dataset.pi];
    row.querySelectorAll('[data-pf]').forEach((inp) => inp.addEventListener('change', () => { r[inp.dataset.pf] = inp.value; setProfiles(P); }));
    row.querySelector('[data-pd]').onclick = () => { P.rules.splice(+row.dataset.pi, 1); setProfiles(P); renderRules(); };
  });
  $('pAdd').onclick = () => { if (P.rules.length >= 30) return; P.rules.push({ proc: '', layout: '' }); setProfiles(P); renderRules(); };
  $('pFb').onchange = (e) => { P.fallback = e.target.value; setProfiles(P); };
}

/* ---- Gallery tab: import a layout from a link ---- */
async function importUrl(u) {
  u = String(u || '').trim(); const local = LIVE && /^\/gallery\/[a-z0-9-]+\.json$/.test(u);
  if (!local && !/^https:\/\//i.test(u)) throw new Error('Only https:// links are allowed');
  const r = await fetch(u, local ? {} : { credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error('Download failed (HTTP ' + r.status + ')');
  const txt = await r.text(); if (txt.length > 3e6) throw new Error('File too large (max 3 MB)');
  return sanitizeLayout(JSON.parse(txt));
}
function adopt(l) { snap(true); useLayout(l); save(); toast('Imported'); }
async function loadGalleryIndex(u) {
  u = String(u || '').trim(); const local = LIVE && u === '/gallery/index.json';
  if (!local && !/^https:\/\//i.test(u)) throw new Error('Only https:// links are allowed');
  const r = await fetch(u, local ? {} : { credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error('Download failed (HTTP ' + r.status + ')');
  const j = JSON.parse(await r.text()); if (!Array.isArray(j)) throw new Error('Not a gallery index');
  const base = local ? location.origin + '/gallery/index.json' : u;
  return j.slice(0, 80).map((e) => { try { const href = new URL(String(e.url || e.file), base).href; const ok = local ? /^\/gallery\/[a-z0-9-]+\.json$/.test(new URL(href).pathname) && new URL(href).origin === location.origin : /^https:\/\//.test(href); return ok ? { name: str(e.name, 60), author: str(e.author, 40), url: local ? new URL(href).pathname : href } : null; } catch { return null; } }).filter(Boolean);
}
function renderGallery() {
  const el = $('p-gallery'); if (!el) return; let gu = ''; try { gu = localStorage.getItem('atgpanel.galleryUrl') || ''; } catch {}
  el.innerHTML = `<h3>${t('Import from a link')}</h3>
    <div class="note">${t('Paste the link to a layout .json (for example a raw GitHub link). It is checked and cleaned before use; nothing is run.')}</div>
    <div class="row2"><input type="text" id="gUrl" placeholder="https://raw.githubusercontent.com/…/layout.json"><button id="gImp" style="flex:none">${t('Import')}</button></div>
    <h3>${t('Paste layout JSON')}</h3><textarea id="gTxt" placeholder="{ … }"></textarea>
    <div class="row2"><button class="sec sm" id="gPaste">${t('Import pasted')}</button></div>
    <h3>${t('Built-in gallery')}</h3><div id="gBuilt"><div class="note">${LIVE ? '…' : t('Built-in gallery needs the local server (atg-panel). Use the links below here.')}</div></div>
    <h3>${t('Community gallery')}</h3>
    <div class="note">${t('Link to a gallery index.json (see the gallery folder in the repository). Share your own layout with the Export button.')}</div>
    <div class="row2"><input type="text" id="gIdx" value="${esc(gu)}" placeholder="https://raw.githubusercontent.com/…/gallery/index.json"><button class="sec sm" id="gLoad" style="flex:none">${t('Load')}</button></div>
    <div id="gList"></div>`;
  const guard = async (fn) => { try { await fn(); } catch (e) { toast(t('Import failed: ') + t(e.message)); } };
  $('gImp').onclick = () => guard(async () => adopt(await importUrl($('gUrl').value)));
  $('gPaste').onclick = () => guard(async () => { const s = $('gTxt').value; if (s.length > 3e6) throw new Error('File too large (max 3 MB)'); adopt(sanitizeLayout(JSON.parse(s))); });
  const showList = (box, list) => { box.innerHTML = list.map((e, i) => `<div class="sesrow"><span>${esc(e.name)}${e.author ? ' · ' + esc(e.author) : ''}</span><button class="sec sm" data-gi="${i}">${t('Import')}</button></div>`).join('') || `<div class="note">${t('Empty gallery.')}</div>`;
    box.querySelectorAll('[data-gi]').forEach((b) => b.onclick = () => guard(async () => adopt(await importUrl(list[+b.dataset.gi].url)))); };
  $('gLoad').onclick = () => guard(async () => { const u = $('gIdx').value.trim(); const list = await loadGalleryIndex(u); try { localStorage.setItem('atgpanel.galleryUrl', u); } catch {} showList($('gList'), list); });
  if (LIVE) loadGalleryIndex('/gallery/index.json').then((l) => showList($('gBuilt'), l)).catch((e) => { $('gBuilt').innerHTML = `<div class="note">${esc(t('Built-in gallery could not be loaded: ') + t(e.message))}</div>`; });
}

/* ---- cooling check ---- */
const COOL_DEF = { enabled: true, trendPerMin: 3, fanPct: 90, throttlePct: 8, throttleTemp: 88, idleTemp: 55 };
const cool = { buf: [], maxFan: 0, maxClk: 0, last: 0, active: [], seen: new Set() };
let simHeatT = 0, simHeatStart = 0;
const heatVals = (e) => ({ gpu_load: 70, cpu_load: 40, gpu_temp: Math.min(99, 70 + 0.2 * e), cpu_temp: Math.min(99, 60 + 0.12 * e), fan_rpm: 2900, gpu_clock: 70 + 0.2 * e >= 88 ? 2000 : 2400 });
function simHeatHook() {
  if (!simHeatT) return; if (Date.now() > simHeatT) { simHeatT = 0; return; }
  Object.assign(vals, heatVals(60 + (Date.now() - simHeatStart) / 1000));
}
function simulateHeat() {
  const now = Date.now(); simHeatStart = now; simHeatT = now + 120000; cool.buf = []; cool.maxFan = 3000; cool.maxClk = 2400;
  for (let i = 0; i < 60; i++) { const h = heatVals(i); cool.buf.push({ t: now - (60 - i) * 1000, gt: h.gpu_temp, ct: h.cpu_temp, gl: h.gpu_load, cl: h.cpu_load, fan: h.fan_rpm, clk: h.gpu_clock }); }
  if (!L.cooling) L.cooling = { ...COOL_DEF }; L.cooling.enabled = true; renderRules(); toast('Overheating simulation started');
}
function coolingTick(now) {
  const C = L && L.cooling; cool.active = []; if (!C || !C.enabled) return cool.active;
  if (now - cool.last >= 900) {
    cool.last = now; cool.buf.push({ t: now, gt: vals.gpu_temp, ct: vals.cpu_temp, gl: vals.gpu_load, cl: vals.cpu_load, fan: vals.fan_rpm, clk: vals.gpu_clock });
    while (cool.buf.length && now - cool.buf[0].t > 120000) cool.buf.shift();
    if (vals.fan_rpm != null) cool.maxFan = Math.max(cool.maxFan, vals.fan_rpm);
    if (vals.gpu_clock != null) cool.maxClk = Math.max(cool.maxClk, vals.gpu_clock);
  }
  const w = cool.buf.filter((s) => now - s.t <= 60000); if (w.length < 5) return cool.active;
  const span = (w[w.length - 1].t - w[0].t) / 1000, cur = w[w.length - 1];
  const avg = (a, k) => { const v = a.map((s) => s[k]).filter((x) => x != null); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; };
  const head = w.slice(0, 5), tail = w.slice(-5), rise = (k) => { const a = avg(head, k), b = avg(tail, k); return a == null || b == null ? null : (b - a) / (Math.max(span, 1) / 60); };
  const load = (s) => { const v = [s.gl, s.cl].filter((x) => x != null); return v.length ? Math.max(...v) : null; };
  const ld = w.map(load).filter((x) => x != null), steady = ld.length > 4 && Math.max(...ld) - Math.min(...ld) < 10;
  const A = cool.active;
  if (steady && span >= 45) { const g = rise('gt'), c = rise('ct'); if (((g != null && g > C.trendPerMin) && cur.gt != null && cur.gt >= 85) || ((c != null && c > C.trendPerMin) && cur.ct != null && cur.ct >= 85)) A.push(0); }   // 80 °C is normal for a GPU: a rising trend only matters once it is hot
  const hot = (cur.gt != null && cur.gt >= SRC.gpu_temp.warn) || (cur.ct != null && cur.ct >= SRC.cpu_temp.warn);
  if (cur.fan != null && cool.maxFan > 0 && span >= 30 && cur.fan >= C.fanPct / 100 * cool.maxFan && hot) A.push(1);
  if (cur.gt != null && cur.clk != null && cool.maxClk > 0 && cur.gt >= C.throttleTemp && cur.clk < (1 - C.throttlePct / 100) * cool.maxClk) A.push(2);
  const lc = load(cur); if (lc != null && lc < 10 && ((cur.gt != null && cur.gt >= C.idleTemp) || (cur.ct != null && cur.ct >= C.idleTemp))) A.push(3);
  const dl = rise('gl'), dc = rise('ct'); if (dl != null && dc != null && span >= 30 && dl * (span / 60) >= 15 && dc * (span / 60) >= 5) A.push(4);
  if (SES) A.forEach((i) => cool.seen.add(i));
  return A;
}

function initFeatures() {
  const _useLayout = useLayout; useLayout = function (l) { _useLayout(l); renderRules(); };
  document.addEventListener('pointerdown', () => { try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); } catch {} }, { once: true });
  loadSessions().then(renderSession);
  renderRules(); renderGallery();
  document.querySelectorAll('#right .tabs button').forEach((b) => b.addEventListener('click', () => { if (b.dataset.p === 'rules') renderRules(); if (b.dataset.p === 'session') loadSessions().then(renderSession); }));
  if (PANEL && LIVE) { pullBundle(); setInterval(pullBundle, 2000); }
  let n = 0;
  setInterval(() => { const e = $('sesEl'); if (e && SES) e.textContent = t('Recording…') + ' ' + Math.round((Date.now() - SES.t0) / 1000) + ' s'; if (!PANEL && ++n % 5 === 0 && $('p-session').classList.contains('on') && !SES) loadSessions().then(renderSession); }, 1000);
}


/* ---- part: procs ---- */
// HOOKS (birleştirici için): bu parça kendi kendine bağlanır; elle yapılacak tek şey dosyayı `/* ====== boot ====== */` satırından ÖNCE eklemek.
//  - TYPES.procs eklenir ('Running programs'); sol paneldeki widget listesine düğme eklenir (yoksa).
//  - inner(), renderProps(), sanitizeLayout() sarmalanır (global function bağları yeniden atanır; 'use strict' YOK olmalı).
//  - Sağ panele 'Programs' sekmesi + #p-programs paneli kendiliğinden eklenir (data-p="programs").
//  - Kendi setInterval'i var (2 sn): yalnız sahnede 'procs' widget'ı varsa VEYA Programs sekmesi açıksa /api/procs/now'u çağırır.
//  - TR sözlüğü TR nesnesine Object.assign ile eklenir (parts/procs.tr.json aynı içerik; birleştirici isterse oraya taşır).
//  - Sanitize: w.opts.by ('cpu'|'ram'|'disk') ve w.opts.n (3..10) korunur (sarmalayıcı ile). İstenirse sanitizeLayout içine doğrudan alınabilir.
//  - Programı kapatma YOK: yalnız okuma.
(function () {
  const PR_BY = ['cpu', 'ram', 'disk'];
  const PR_LABEL = { cpu: 'CPU', ram: 'RAM', disk: 'Disk' };
  try {
    Object.assign(TR, {
      'Running programs': 'Çalışan programlar', 'Programs': 'Programlar', 'Sort by': 'Sırala', 'Rows': 'Satır',
      'Loading…': 'Yükleniyor…', 'Example data (not your PC)': 'Örnek veri (sizin PC değil)',
      'Read-only list. To close programs, use Stutter Doctor.': 'Yalnızca liste. Program kapatmak için Stutter Doctor kullanın.',
      'Needs a newer ATG Panel server': 'Daha yeni bir ATG Panel sunucusu gerekiyor', 'Could not read programs': 'Programlar okunamadı',
      'Program': 'Program', 'Disk': 'Disk',
    });
  } catch (e) {}

  TYPES.procs = { name: 'Running programs', w: 300, h: 170, label: 'Programs', opts: { by: 'cpu', n: 5 } };
  const lib = $('lib');
  if (lib && !lib.querySelector('[data-t="procs"]')) { const b = document.createElement('button'); b.dataset.t = 'procs'; b.textContent = TYPES.procs.name; lib.appendChild(b); }

  const prState = { data: {}, err: null, tabBy: 'cpu', tabN: 8, busy: false, fake: 0 };
  const prOpts = (w) => ({ by: PR_BY.includes(w.opts && w.opts.by) ? w.opts.by : 'cpu', n: Math.max(3, Math.min(10, Math.round(+(w.opts && w.opts.n) || 5))) });
  const prWidgets = () => (L ? L.widgets.filter((w) => w.type === 'procs') : []);
  const prTabOpen = () => { const p = $('p-programs'); return !!(p && p.classList.contains('on')); };

  function prFmt(by, p) {
    if (by === 'ram') return p.ramMB >= 1024 ? fd(p.ramMB / 1024, 1) + ' GB' : Math.round(p.ramMB) + ' MB';
    if (by === 'disk') return fd(p.diskMBs || 0, 1) + ' MB/s';
    return (p.cpu < 10 ? fd(p.cpu, 1) : Math.round(p.cpu)) + '%';
  }
  const prVal = (by, p) => (by === 'ram' ? p.ramMB : by === 'disk' ? p.diskMBs : p.cpu) || 0;
  const prName = (s) => String(s || '').replace(/\.exe$/i, '');

  // ---- simulated list ----
  const FAKE = [['chrome', 14, 2100, 1.2], ['Discord', 6, 640, 0.1], ['OneDrive', 3, 280, 38], ['steam', 4, 520, 2.4], ['Spotify', 3, 410, 0.3], ['MsMpEng', 5, 260, 6], ['Teams', 7, 900, 0.4], ['explorer', 2, 190, 0.2], ['SearchHost', 1, 150, 0.1], ['nvcontainer', 2, 120, 0]];
  function prFake(by, n) {
    prState.fake += 0.5; const k = prState.fake;
    const list = FAKE.map((f, i) => ({ name: f[0] + '.exe', cpu: Math.max(0, f[1] + 4 * Math.sin(k / 3 + i)), ramMB: f[2] + 30 * Math.sin(k / 7 + i), diskMBs: Math.max(0, f[3] * (1 + 0.5 * Math.sin(k / 2 + i))) }));
    list.sort((a, b) => prVal(by, b) - prVal(by, a));
    return list.slice(0, n);
  }

  // ---- polling (only when something shows programs) ----
  async function prPoll() {
    if (!L || prState.busy) return;
    const ws = prWidgets(), tab = prTabOpen();
    if (!ws.length && !tab) return;
    const need = {};
    ws.forEach((w) => { const o = prOpts(w); need[o.by] = Math.max(need[o.by] || 0, o.n); });
    if (tab) need[prState.tabBy] = Math.max(need[prState.tabBy] || 0, prState.tabN);
    prState.busy = true;
    try {
      for (const by of Object.keys(need)) {
        if (!LIVE) { prState.data[by] = prFake(by, need[by]); continue; }
        const r = await fetch(`/api/procs/now?by=${by}&n=${need[by]}`, { headers: { 'x-token': TOKEN } });
        if (r.status === 404) { prState.err = 'old'; continue; }
        if (!r.ok) { prState.err = 'fail'; continue; }
        const j = await r.json(); prState.err = null;
        prState.data[by] = (Array.isArray(j) ? j : j.procs || []).filter((p) => p && typeof p === 'object').map((p) => ({ name: String(p.name || '?'), cpu: +p.cpu || 0, ramMB: +p.ramMB || 0, diskMBs: +p.diskMBs || 0 }));
      }
    } catch (e) { prState.err = 'fail'; }
    prState.busy = false;
    if (tab) prRenderTab();
  }
  setInterval(prPoll, 2000);
  setTimeout(prPoll, 300);

  // ---- widget rendering ----
  function prInner(w) {
    const o = prOpts(w), P = L.theme.pal, fs = w.fs || 1;
    const rows = (prState.data[o.by] || []).slice(0, o.n);
    const lf = Math.max(9, Math.min(w.h * 0.11, 16)) * fs;
    const rowH = (w.h - lf * 1.6) / o.n, f = Math.max(9, Math.min(rowH * 0.58, 20)) * fs;
    const base = w.role && w.role !== 'auto' ? P[w.role] || P.primary : P.primary;
    const max = Math.max(1e-9, ...rows.map((p) => prVal(o.by, p)));
    const head = `<div class="lbl" style="font-size:${lf}px;margin-bottom:2px">${esc(w.label || '')} · ${esc(t(PR_LABEL[o.by]))}</div>`;
    let body;
    if (!rows.length) body = `<div class="lbl" style="font-size:${f}px;opacity:.8">${esc(t(prState.err === 'old' ? 'Needs a newer ATG Panel server' : prState.err === 'fail' ? 'Could not read programs' : 'Loading…'))}</div>`;
    else body = rows.map((p) => {
      const v = prVal(o.by, p), pct = o.by === 'cpu' ? Math.min(100, v) : (v / max) * 100;
      const col = w.role && w.role !== 'auto' ? base : o.by === 'cpu' ? (v >= 85 ? P.bad : v >= 60 ? P.warn : P.primary) : P.primary;
      return `<div style="position:relative;flex:1;min-height:0;display:flex;align-items:center;gap:6px;font-size:${f}px;padding:0 5px;border-radius:5px;overflow:hidden"><i style="position:absolute;left:0;top:0;bottom:0;width:${pct.toFixed(1)}%;background:${col};opacity:.24;border-radius:5px"></i><span style="position:relative;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text);font-weight:600">${esc(prName(p.name))}</span><b style="position:relative;color:${col};font-variant-numeric:tabular-nums;white-space:nowrap">${esc(prFmt(o.by, p))}</b></div>`;
    }).join('');
    return `<div style="display:flex;flex-direction:column;width:100%;height:100%;gap:1px">${head}${body}</div>`;
  }
  const _inner = inner;
  inner = function (w) { return w.type === 'procs' ? prInner(w) : _inner(w); };

  // ---- widget properties ----
  const _renderProps = renderProps;
  renderProps = function () {
    _renderProps();
    const w = sel && byId(sel); if (!w || w.type !== 'procs') return;
    const el = $('p-widget'), o = prOpts(w), box = document.createElement('div');
    box.innerHTML = `<label class="f"><span>Sort by</span><select data-pr="by">${PR_BY.map((b) => `<option value="${b}" ${o.by === b ? 'selected' : ''}>${PR_LABEL[b]}</option>`).join('')}</select></label><label class="f"><span>Rows</span><input type="range" data-pr="n" min="3" max="10" step="1" value="${o.n}"></label>`;
    const anchor = el.querySelector('[data-k="role"]'); const row = anchor && anchor.closest('label');
    if (row) row.after(...box.children); else el.appendChild(box);
    el.querySelectorAll('[data-pr]').forEach((inp) => inp.addEventListener('input', () => {
      snap(); w.opts = w.opts || {};
      if (inp.dataset.pr === 'by') w.opts.by = inp.value; else w.opts.n = Math.max(3, Math.min(10, +inp.value));
      refreshEl(w); save(); prPoll();
    }));
  };

  // ---- keep by/n through sanitize ----
  const _san = sanitizeLayout;
  sanitizeLayout = function (l) {
    const out = _san(l);
    try {
      const src = {}; (l.widgets || []).forEach((w) => { if (w && w.id) src[w.id] = w; });
      out.widgets.forEach((w) => {
        if (w.type !== 'procs') return;
        const o = (src[w.id] && src[w.id].opts) || {};
        w.opts = w.opts || {}; w.opts.by = PR_BY.includes(o.by) ? o.by : 'cpu'; w.opts.n = Math.max(3, Math.min(10, Math.round(+o.n) || 5));
      });
    } catch (e) {}
    return out;
  };

  // ---- Programs tab ----
  const tabs = document.querySelector('#right .tabs');
  if (tabs && !tabs.querySelector('[data-p="programs"]')) {
    const b = document.createElement('button'); b.dataset.p = 'programs'; b.textContent = 'Programs'; tabs.appendChild(b);
    const pane = document.createElement('div'); pane.className = 'pane'; pane.id = 'p-programs'; $('right').appendChild(pane);
    b.onclick = () => {
      document.querySelectorAll('#right .tabs button').forEach((x) => x.classList.toggle('on', x === b));
      document.querySelectorAll('.pane').forEach((p) => p.classList.toggle('on', p.id === 'p-programs'));
      prRenderTab(); prPoll();
    };
  }
  function prRenderTab() {
    const el = $('p-programs'); if (!el || !prTabOpen()) return;
    const active = document.activeElement; if (active && el.contains(active) && active.tagName === 'SELECT') return; // do not rebuild while a menu is open
    const by = prState.tabBy, rows = (prState.data[by] || []).slice(0, prState.tabN);
    const max = { cpu: 100, ram: Math.max(1, ...rows.map((p) => p.ramMB)), disk: Math.max(0.001, ...rows.map((p) => p.diskMBs)) };
    const bar = (p, k, col) => `<div style="height:4px;border-radius:3px;background:rgba(255,255,255,.08);margin-top:3px"><i style="display:block;height:100%;width:${Math.min(100, (k === 'cpu' ? p.cpu : k === 'ram' ? p.ramMB : p.diskMBs) / max[k] * 100).toFixed(1)}%;background:${col};border-radius:3px"></i></div>`;
    let h = `<div class="row2"><label class="f" style="margin:0"><span style="width:auto">Sort by</span><select id="prBy">${PR_BY.map((b) => `<option value="${b}" ${b === by ? 'selected' : ''}>${PR_LABEL[b]}</option>`).join('')}</select></label><select id="prN">${[5, 8, 10, 15].map((n) => `<option ${n === prState.tabN ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`;
    if (!LIVE) h += `<div class="note" style="color:#f5a524">${esc(t('Example data (not your PC)'))}</div>`;
    if (!rows.length) h += `<div class="empty">${esc(t(prState.err === 'old' ? 'Needs a newer ATG Panel server' : prState.err === 'fail' ? 'Could not read programs' : 'Loading…'))}</div>`;
    else h += rows.map((p) => `<div class="rrow"><div style="display:flex;gap:8px;align-items:baseline"><b style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(prName(p.name))}</b><span style="color:var(--ui-acc);font-weight:700">${esc(prFmt(by, p))}</span></div><div class="note" style="display:flex;gap:10px">${['cpu', 'ram', 'disk'].map((k) => `<span style="flex:1;${k === by ? 'color:var(--ui-tx)' : ''}">${PR_LABEL[k]} ${esc(prFmt(k, p))}</span>`).join('')}</div>${bar(p, by, 'var(--ui-acc)')}</div>`).join('');
    h += `<div class="note" style="margin-top:8px">${esc(t('Read-only list. To close programs, use Stutter Doctor.'))}</div>`;
    el.innerHTML = h;
    $('prBy').onchange = (e) => { prState.tabBy = e.target.value; prRenderTab(); prPoll(); };
    $('prN').onchange = (e) => { prState.tabN = +e.target.value; prRenderTab(); prPoll(); };
  }
})();


/* ---- part: bottleneck ---- */
// HOOKS: (bu parça kendi kendine bağlanır; birleştirici yalnızca dosyayı `/* ===== boot ===== */` öncesine eklesin)
//  1. TYPES.bottleneck ve ALIGNABLE kaydı parça içinde yapılır; widget kitaplığı ($('lib')) parça içinde yeniden çizilir.
//  2. inner() sarılır (bottleneck tipi için); tick() sarılır (her tick'te bnRun()). El ile bağlamak isterseniz: tick içine bnRun() ekleyin.
//  3. Kart: #p-session içine MutationObserver ile otomatik eklenir (<div id="bn-card">). Birleştirici isterse renderSession şablonuna
//     doğrudan <div id="bn-card"></div> koyabilir; parça aynı elemanı bulursa tekrar eklemez.
//  4. Oturum özeti için: bnSummaryLines() -> ["Possible CPU bottleneck", ...] (kalıcı bulunan uyarılar); verdict'e eklenebilir.
//  5. Türkçe karşılıklar: parts/bottleneck.tr.json -> TR sözlüğüne eklenmeli.
//  6. Sunucu: yalnızca mevcut uçlar (/api/sensors: cpu_core_max, gpu_pcie, gpuName; /api/hwinfo). Ek uç yok.
// Not: nvidia-smi'de pcie.link.gen.max "bu sistemde mümkün olan en yüksek" nesildir (ekran kartı + ana kart/CPU birlikte). Ana kart Gen3 ise
//      current=max=3 görünür; bu yüzden üst düzey kartlarda (4090/4080/...) genMax<4 veya widthMax<16 ayrıca "platform" uyarısı olarak yargılanır.

function bnAnalyze(inp) {
  const T = typeof t === 'function' ? t : (s) => s;
  const F = (s, o) => T(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : m));
  const num = (x) => (typeof x === 'number' && isFinite(x) ? x : null);
  const v = (inp && inp.vals) || {}, c = (inp && inp.cores) || {}, p = (inp && inp.pcie) || null, hw = (inp && inp.hw) || null, sm = (inp && inp.samples) || {};
  const out = [], add = (level, id, title, detail) => out.push({ level, id, title: T(title), detail });
  const gaming = num(v.fps) != null && v.fps > 0;
  const gl = num(v.gpu_load), core = num(c.max), cpuAll = num(v.cpu_load), ram = num(v.ram);
  const gpuName = (hw && hw.gpus && hw.gpus[0] && hw.gpus[0].name) || v.gpuName || '';
  const highEnd = /(rtx\s*(4090|4080|4070\s*ti|5090|5080|5070\s*ti)|rx\s*(7900|7800))/i.test(gpuName);

  if (gaming && gl != null) {
    const cpuHot = core != null ? core >= 95 : (cpuAll != null && cpuAll >= 90);
    if (gl < 70 && cpuHot) {
      add('warn', 'cpu-bound', 'Possible CPU bottleneck', F('Your graphics card is only at {gpu}% while the processor is at {cpu}%{one}. The game is probably limited by the CPU (often a single busy core), so the graphics card waits. Lowering CPU-heavy settings (view distance, crowd, physics) may help; a higher resolution costs little FPS here.', { gpu: Math.round(gl), cpu: Math.round(core != null ? core : cpuAll), one: core != null ? T(' on its busiest core') : '' }));
    } else if (gl >= 97) {
      add('info', 'gpu-bound', 'Graphics card is the limit (normal)', F('The graphics card is at {gpu}%, so it is doing all it can. This is the healthy case. For more FPS lower the graphics settings or resolution.', { gpu: Math.round(gl) }));
    }
  }
  if (ram != null && ram > 90 && sm.stutter) {
    add('warn', 'ram-pressure', 'Possible memory (RAM) shortage', F('RAM is {ram}% full and the game is stuttering. Close other programs (browser tabs, launchers); the system may be swapping to disk.', { ram: Math.round(ram) }));
  }
  if (p) {
    const gen = num(p.gen), genMax = num(p.genMax), w = num(p.width), wMax = num(p.widthMax);
    if (gl != null && gl > 50 && w != null && wMax != null && w < wMax) {
      add(w <= wMax / 2 ? 'bad' : 'warn', 'pcie-width', 'Graphics card slot is running narrower than it should', F('Under load the card is linked at x{w} but could do x{wMax}. Check that the card is fully seated, the slot is the main x16 slot, any riser cable and the BIOS PCIe settings. It may also be a motherboard limit.', { w: w, wMax: wMax }));
    } else if (gl != null && gl > 50 && gen != null && genMax != null && gen < genMax) {
      add('warn', 'pcie-gen', 'Graphics card slot is running at a lower PCIe generation', F('Under load the link is Gen {gen} but Gen {genMax} is possible. Check the BIOS PCIe setting (Auto or Gen {genMax}) and any riser cable.', { gen: gen, genMax: genMax }));
    }
    if (highEnd && ((genMax != null && genMax < 4) || (wMax != null && wMax < 16))) {
      add('warn', 'pcie-platform', 'Motherboard or CPU may be holding the graphics card back', F('Your {gpu} is a high-end card, but the system reports at most PCIe Gen {genMax} x{wMax}. An older or cheaper motherboard (or a slot wired as x8) can cost some performance in demanding games.', { gpu: gpuName, genMax: genMax != null ? genMax : '?', wMax: wMax != null ? wMax : '?' }));
    }
  }
  if (hw && hw.ram) {
    const mods = hw.ram.modules || [];
    if (mods.length === 1) add('warn', 'ram-channel', 'Only one RAM stick (single channel)', T('A single memory module runs in single channel, which roughly halves memory bandwidth. Two matching sticks in the right slots usually help games and the integrated graphics most.'));
    if (hw.ram.profileOff) add('warn', 'ram-profile', 'RAM may be running below its rated speed', F('Your RAM runs at {run} MT/s but is rated {rated} MT/s. XMP/EXPO may be off in the BIOS. (This can be a false alarm on some systems.)', { run: hw.ram.runningMTs, rated: hw.ram.ratedMTs }));
  }
  if (highEnd && hw && hw.cpu && hw.cpu.cores && hw.cpu.cores < 8) {
    add('warn', 'pair-mismatch', 'Strong graphics card with a small processor', F('A {gpu} paired with a {n}-core CPU can be held back in CPU-heavy games, especially at lower resolutions.', { gpu: gpuName, n: hw.cpu.cores }));
  }
  const rank = { bad: 0, warn: 1, info: 2 };
  return out.sort((a, b) => rank[a.level] - rank[b.level]);
}
if (typeof module !== 'undefined' && module.exports) module.exports = { bnAnalyze };

(function () {
  if (typeof document === 'undefined' || typeof TYPES === 'undefined' || typeof ALIGNABLE === 'undefined') return;
  if (window.__bnWired) return; window.__bnWired = true;
  const S = { sensors: null, hw: null, hwAt: 0, shown: {}, list: [], sig: '', simUntil: 0 };
  const LEV = { bad: 'bad', warn: 'warn', info: 'ok' };
  TYPES.bottleneck = { name: 'Bottleneck', w: 320, h: 70, label: 'Bottleneck', role: 'auto' };
  if (!ALIGNABLE.includes('bottleneck')) ALIGNABLE.push('bottleneck');
  if ($('lib')) $('lib').innerHTML = Object.keys(TYPES).map((k) => `<button data-t="${k}">${TYPES[k].name}</button>`).join('');

  const SIM_HW = { available: true, cpu: { get name() { return LANG === 'tr' ? 'Örnek 6 çekirdekli işlemci' : 'Sample 6-core CPU'; }, cores: 6, threads: 12 }, ram: { modules: [{ gb: 32, rated: 6000, running: 4800 }], ratedMTs: 6000, runningMTs: 4800, profileOff: true }, gpus: [{ name: 'NVIDIA GeForce RTX 4090' }] };
  async function pollS() { if (!LIVE) return; try { const r = await fetch('/api/sensors', { headers: { 'x-token': TOKEN } }); S.sensors = await r.json(); } catch {} }
  async function pollHw() { if (!LIVE || (S.hw && Date.now() - S.hwAt < 300000)) return; try { const r = await fetch('/api/hwinfo', { headers: { 'x-token': TOKEN } }); const j = await r.json(); if (j && j.cpu) { S.hw = j; S.hwAt = Date.now(); } } catch {} }
  function stutter() {
    const h = (hist.frametime || []).slice(-40); if (h.length < 20) return false;
    const med = [...h].sort((a, b) => a - b)[h.length >> 1];
    return med > 0 && h.filter((x) => x > med * 2.5).length >= 2;
  }
  function input() {
    const sim = Date.now() < S.simUntil;
    if (sim) return { vals: { ...vals, fps: 58, gpu_load: 41, ram: 93, gpuName: 'NVIDIA GeForce RTX 4090' }, cores: { max: 99 }, pcie: { gen: 3, genMax: 4, width: 8, widthMax: 16 }, hw: SIM_HW, samples: { stutter: true } };
    const s = S.sensors || {};
    if (!LIVE) return { vals: { ...vals }, cores: { max: clamp((vals.cpu_load || 0) + 20, 0, 100) }, pcie: { gen: 4, genMax: 4, width: 16, widthMax: 16 }, hw: null, samples: { stutter: stutter() } };
    return { vals: { ...vals, gpuName: s.gpuName }, cores: { max: s.cpu_core_max }, pcie: s.gpu_pcie || null, hw: S.hw, samples: { stutter: stutter() } };
  }
  function bnRun() {
    let res = []; try { res = bnAnalyze(input()); } catch (e) { res = []; }
    const seen = {}; res.forEach((r) => { seen[r.id] = (S.shown[r.id] || 0) + 1; });
    S.shown = seen;                                   // an id must hold for 3 runs in a row to be shown (no flicker)
    S.list = res.filter((r) => seen[r.id] >= 3);
    if (typeof bgOn === 'function' && bgOn('bn')) S.list.forEach((r) => { if (r.level !== 'info') evCard('bn' + r.id, r.level === 'bad' ? 'bad' : 'warn', r.title, r.detail); });
    const sig = S.list.map((r) => r.id).join('|') + (S.simUntil > Date.now() ? '~' : '');
    if (sig !== S.sig) { S.sig = sig; bnRenderCard(); if (typeof updateAll === 'function') updateAll(); }
  }
  function bnWidgetHtml(w) {
    const P = L.theme.pal, top = S.list[0], gaming = vals.fps != null;
    const col = top ? P[LEV[top.level]] : gaming ? P.ok : P.muted;
    const txt = top ? top.title : gaming ? t('No bottleneck detected') : t('Waiting for a game');
    const fs = (w.fs || 1), lf = Math.max(9, Math.min(w.h * 0.2, 16)) * fs, vf = Math.max(11, Math.min(w.h * 0.3, 22)) * fs;
    return `<div class="lbl" style="font-size:${lf}px">${esc(w.label || t('Bottleneck'))}</div><div class="val" style="font-size:${vf}px;color:${col};white-space:normal;line-height:1.1;font-weight:800">${esc(txt)}</div>`;
  }
  function bnCardHtml() {
    const items = S.list.length ? S.list.map((r) => `<div class="hwnote ${r.level === 'info' ? 'ok' : ''}" style="margin:6px 0;${r.level === 'bad' ? 'border-color:#ff5d5d' : ''}"><b>${esc(r.title)}</b><br><span class="note">${esc(r.detail)}</span></div>`).join('')
      : `<div class="note">${esc(vals.fps != null ? t('No bottleneck detected') : t('Waiting for a game'))}</div>`;
    return `<h3>${esc(t('Bottleneck'))}</h3>${items}<div class="note" style="margin-top:4px">${esc(t('These are hints based on sensor data, not a certain diagnosis.'))}</div>${LIVE ? '' : `<div class="row2"><button class="sec sm" id="bnSim">${esc(t('Simulate bottleneck'))}</button></div>`}`;
  }
  function bnRenderCard() {
    document.querySelectorAll('#bn-card').forEach((el) => {
      el.innerHTML = bnCardHtml();
      const b = el.querySelector('#bnSim'); if (b) b.onclick = () => { S.simUntil = Date.now() + 20000; S.shown = {}; toast('Simulating for 20 seconds'); };
    });
  }
  function ensureCard() {
    const pane = $('p-bn'); if (!pane || pane.querySelector('#bn-card')) return;
    const d = document.createElement('div'); d.id = 'bn-card'; pane.insertBefore(d, pane.firstChild); bnRenderCard();
  }
  window.bnSummaryLines = () => S.list.filter((r) => r.level !== 'info').map((r) => r.title);
  window.bnRun = bnRun; window.bnAnalyze = bnAnalyze;

  const _inner = inner; inner = function (w) { return w.type === 'bottleneck' ? bnWidgetHtml(w) : _inner(w); };
  const _tick = tick; tick = async function () { await _tick(); bnRun(); };
  const pane = $('p-bn'); if (pane) { new MutationObserver(() => { if (!pane.querySelector('#bn-card')) ensureCard(); }).observe(pane, { childList: true }); ensureCard(); }
  if (LIVE) { pollS(); pollHw(); setInterval(pollS, 2000); setInterval(pollHw, 60000); }
})();

Object.assign(TR, {"Bottleneck": "Darboğaz", "Possible CPU bottleneck": "Olası işlemci darboğazı", "Your graphics card is only at {gpu}% while the processor is at {cpu}%{one}. The game is probably limited by the CPU (often a single busy core), so the graphics card waits. Lowering CPU-heavy settings (view distance, crowd, physics) may help; a higher resolution costs little FPS here.": "Ekran kartınız yalnızca %{gpu} yükte, işlemci ise %{cpu}{one}. Oyunu büyük olasılıkla işlemci sınırlıyor (çoğu zaman tek bir yoğun çekirdek) ve ekran kartı bekliyor. İşlemciyi yoran ayarları (görüş mesafesi, kalabalık, fizik) düşürmek yardımcı olabilir; çözünürlüğü artırmak burada FPS'ten pek götürmez.", " on its busiest core": " (en yoğun çekirdekte)", "Graphics card is the limit (normal)": "Sınır ekran kartı (normal)", "The graphics card is at {gpu}%, so it is doing all it can. This is the healthy case. For more FPS lower the graphics settings or resolution.": "Ekran kartı %{gpu} yükte, yani elinden geleni yapıyor. Bu sağlıklı durumdur. Daha fazla FPS için grafik ayarlarını ya da çözünürlüğü düşürün.", "Possible memory (RAM) shortage": "Olası bellek (RAM) yetersizliği", "RAM is {ram}% full and the game is stuttering. Close other programs (browser tabs, launchers); the system may be swapping to disk.": "RAM %{ram} dolu ve oyun takılıyor. Diğer programları (tarayıcı sekmeleri, başlatıcılar) kapatın; sistem diske taşıyor olabilir.", "Graphics card slot is running narrower than it should": "Ekran kartı yuvası olması gerekenden dar çalışıyor", "Under load the card is linked at x{w} but could do x{wMax}. Check that the card is fully seated, the slot is the main x16 slot, any riser cable and the BIOS PCIe settings. It may also be a motherboard limit.": "Yük altında kart x{w} bağlantıda ama x{wMax} olabilir. Kartın tam oturduğunu, ana x16 yuvada olduğunu, varsa riser kabloyu ve BIOS'taki PCIe ayarlarını kontrol edin. Ana kart sınırı da olabilir.", "Graphics card slot is running at a lower PCIe generation": "Ekran kartı yuvası daha düşük PCIe neslinde çalışıyor", "Under load the link is Gen {gen} but Gen {genMax} is possible. Check the BIOS PCIe setting (Auto or Gen {genMax}) and any riser cable.": "Yük altında bağlantı Gen {gen} ama Gen {genMax} mümkün. BIOS'taki PCIe ayarını (Auto ya da Gen {genMax}) ve varsa riser kabloyu kontrol edin.", "Motherboard or CPU may be holding the graphics card back": "Ana kart ya da işlemci ekran kartını geride tutuyor olabilir", "Your {gpu} is a high-end card, but the system reports at most PCIe Gen {genMax} x{wMax}. An older or cheaper motherboard (or a slot wired as x8) can cost some performance in demanding games.": "{gpu} üst düzey bir kart, ama sistem en fazla PCIe Gen {genMax} x{wMax} bildiriyor. Eski ya da ucuz bir ana kart (ya da x8 bağlı bir yuva) ağır oyunlarda biraz performans kaybettirebilir.", "Only one RAM stick (single channel)": "Tek RAM modülü var (tek kanal)", "A single memory module runs in single channel, which roughly halves memory bandwidth. Two matching sticks in the right slots usually help games and the integrated graphics most.": "Tek bellek modülü tek kanalda çalışır ve bellek bant genişliğini yaklaşık yarıya indirir. Doğru yuvalarda iki aynı modül oyunlara genellikle en çok yarar sağlar.", "RAM may be running below its rated speed": "RAM etiket hızının altında çalışıyor olabilir", "Your RAM runs at {run} MT/s but is rated {rated} MT/s. XMP/EXPO may be off in the BIOS. (This can be a false alarm on some systems.)": "RAM {run} MT/s hızında çalışıyor ama etiket hızı {rated} MT/s. BIOS'ta XMP/EXPO kapalı olabilir. (Bazı sistemlerde yanlış alarm olabilir.)", "Strong graphics card with a small processor": "Güçlü ekran kartı, küçük işlemci", "A {gpu} paired with a {n}-core CPU can be held back in CPU-heavy games, especially at lower resolutions.": "{n} çekirdekli bir işlemciyle eşleşen {gpu}, işlemciyi çok yoran oyunlarda, özellikle düşük çözünürlükte geride kalabilir.", "No bottleneck detected": "Darboğaz görünmüyor", "Waiting for a game": "Oyun bekleniyor", "These are hints based on sensor data, not a certain diagnosis.": "Bunlar sensör verilerine dayanan ipuçlarıdır, kesin teşhis değildir.", "Simulate bottleneck": "Darboğazı simüle et", "Simulating for 20 seconds": "20 saniye simüle ediliyor"});

/* ---- part: culprit ---- */
// HOOKS (birleştirici için; hepsi index.html içinde, özellik bloğundaki "game sessions" bölümünde):
// 1) Bu dosyanın içeriğini `/* ---- game sessions ---- */` bölümünden SONRA, summarize()'dan ÖNCE değil, hemen `function sanSes` satırından önce yapıştır (veya `/* boot */` öncesi; hepsi function/const bildirimi).
// 2) sesStart() içinde, `SES = { t0: Date.now(), auto: !!auto, app: curApp, rows: [] };` satırından hemen sonra ekle:   culpritReset();
// 3) sessionTick() içinde, `if (SES) { SES.rows.push(...` satırından hemen sonra ekle:   if (SES) culpritTick();
// 4) sesStop() içinde `const s = summarize(S);` satırından hemen sonra, `if (s) {` öncesine ekle:   if (s) s.culprits = culpritFinish();   (sesStop zaten senkron; culpritFinish senkron, son bir yoklama arka planda yapılıp kayda eklenir: culpritFinish içinde yapılır)
//    Eğer sesStop içinde await istersen: culpritFinishAsync(S.t0).then((c) => { s.culprits = c; saveSessions(); renderSession(); }) kullan. Senkron sürüm yeterli.
// 5) sanSes() dönüş nesnesine ekle:   culprits: culpritSan(s.culprits),
// 6) summaryHtml(s) içinde, `${s.verdict.map(...)}` satırından HEMEN ÖNCE ekle:   ${culpritHtml(s.culprits)}
// 6b) Küçük/yuvarlak ekranlarda özet kartı taşıyor (480×480 yuvarlakta alt satırlar kesiliyor; kart zaten uzundu, bu blok ~3 satır ekler). Öneri: `#summary{max-height:92%;overflow:hidden}` + `#stage.round #summary h4,#stage.round #summary .g span{font-size:9px}`, ve yuvarlak/küçük cihazda culpritHtml(s.culprits, true) (yalnız cümle, satırlar yok) çağır.
// 7) renderSession() "View" ile açılan özet zaten summaryHtml kullanıyorsa ayrıca bir şey gerekmez.
// 8) TR sözlüğüne parts/culprit.tr.json içindeki anahtarları ekle.
// 9) Sunucu: yeni uç gerekmez (/api/procs/top?since=&spikes=1 kullanılır). Salt okunur; telefon (lan token) da çağırabilir ama PHONE'da oturum zaten tutulmaz.
//
// Not: sunucu takılma zamanlarını yalnız son 60 sn, süreç örneklerini ~33 dk tutar. Bu yüzden oturum sonunda tek sorgu uzun oyunlarda eksik kalır;
// culpritTick() oturum boyunca 15 sn'de bir yoklayıp toplar. atSpikes ortalaması yaklaşıktır (sunucu atSpikes.samples = sürecin görüldüğü örnek sayısı).

const CULP_POLL_MS = 15000, CULP_CPU = 8, CULP_DISK = 20; // spike anında cpu% veya disk MB/s eşiği
let CULP = null;

function culpritReset() { CULP = { last: Date.now(), busy: false, by: new Map(), totalMs: 0, polls: 0 }; }

// Saf: bir yoklama yanıtını (procs dizisi) birikime ekler. winMs = pencere süresi (ağırlık).
function culpritAccumulate(acc, procs, winMs) {
  if (!Array.isArray(procs)) return acc;
  for (const p of procs) {
    if (!p || typeof p.name !== 'string') continue;
    const k = p.name.toLowerCase();
    const o = acc.get(k) || { name: p.name, cpuW: 0, diskW: 0, w: 0, ramMB: 0, spCpu: 0, spDisk: 0, spN: 0, samples: 0 };
    const cpu = +p.cpu || 0, disk = +p.disk || 0;
    o.cpuW += cpu * winMs; o.diskW += disk * winMs; o.w += winMs; o.ramMB = Math.max(o.ramMB, +p.ramMB || 0); o.samples += +p.samples || 0;
    const a = p.atSpikes;
    if (a && a.samples > 0) { o.spCpu += (+a.cpu || 0) * a.samples; o.spDisk += (+a.disk || 0) * a.samples; o.spN += a.samples; }
    acc.set(k, o);
  }
  return acc;
}

// Saf: birikimden ilk N şüpheliyi üretir. Önce takılma anındaki yük, yoksa genel yük.
function culpritBuild(acc, totalMs, limit = 5) {
  const rows = [];
  for (const o of acc.values()) {
    const cpu = totalMs ? o.cpuW / totalMs : 0, disk = totalMs ? o.diskW / totalMs : 0;
    const sp = o.spN ? { cpu: o.spCpu / o.spN, disk: o.spDisk / o.spN } : null;
    rows.push({ name: o.name.slice(0, 40), cpu: +cpu.toFixed(1), disk: +disk.toFixed(1), ramMB: Math.round(o.ramMB), atSpikes: sp ? { cpu: +sp.cpu.toFixed(1), disk: +sp.disk.toFixed(1) } : null });
  }
  const sc = (r) => (r.atSpikes ? r.atSpikes.cpu + r.atSpikes.disk / 10 : 0) * 1000 + r.cpu + r.disk / 10;
  return rows.sort((a, b) => sc(b) - sc(a)).slice(0, limit);
}

// Saf: şüphelilerden bir cümle indeksi + parametre. Çıktı: {key, name, cpu, disk}
function culpritVerdict(list) {
  if (!Array.isArray(list) || !list.length) return { key: 'none' };
  const hit = list.find((r) => r.atSpikes && (r.atSpikes.cpu > CULP_CPU || r.atSpikes.disk > CULP_DISK));
  if (hit) return { key: 'spike', name: hit.name, cpu: hit.atSpikes.cpu, disk: hit.atSpikes.disk };
  const any = list.find((r) => r.cpu > CULP_CPU * 1.5 || r.disk > CULP_DISK * 1.5);
  if (any) return { key: 'load', name: any.name, cpu: any.cpu, disk: any.disk };
  return { key: 'none' };
}

function culpritSan(c) {
  if (!Array.isArray(c)) return [];
  const n = (v) => (isFinite(+v) ? +v : 0), nm = (s) => String(s == null ? '' : s).replace(/[^\w.\- ()]/g, '').slice(0, 40);
  return c.slice(0, 5).map((r) => ({ name: nm(r && r.name), cpu: n(r && r.cpu), disk: n(r && r.disk), ramMB: n(r && r.ramMB), atSpikes: r && r.atSpikes ? { cpu: n(r.atSpikes.cpu), disk: n(r.atSpikes.disk) } : null })).filter((r) => r.name);
}

async function culpritPoll() {
  if (!CULP || CULP.busy || !LIVE) return;
  CULP.busy = true;
  const now = Date.now(), since = CULP.last;
  try {
    const r = await fetch('/api/procs/top?spikes=1&since=' + since, { headers: { 'x-token': TOKEN }, cache: 'no-store' });
    if (r.ok) { const j = await r.json(); culpritAccumulate(CULP.by, j.procs, Math.max(1, now - since)); CULP.totalMs += Math.max(1, now - since); CULP.last = now; CULP.polls++; try { if (bgOn('stutter') && CULP.polls >= 3) { const v = culpritVerdict(culpritBuild(CULP.by, CULP.totalMs)); if (v && v.key === 'spike') evCard('st' + v.name, 'warn', t('Stutter cause'), t(CULP_SENT.spike).replace('{name}', v.name).replace('{cpu}', Math.round(v.cpu)).replace('{disk}', Math.round(v.disk))); } } catch (e) {} }
  } catch {}
  if (CULP) CULP.busy = false;
}
function culpritTick() { if (CULP && LIVE && Date.now() - CULP.last >= CULP_POLL_MS) culpritPoll(); }

// Oturum bitince çağrılır (senkron): o ana kadar biriken şüpheliler. Son yoklamayı beklemez.
function culpritFinish() {
  if (!CULP) return [];
  const out = CULP.polls ? culpritSan(culpritBuild(CULP.by, CULP.totalMs)) : [];
  CULP = null; return out;
}

const CULP_SENT = {
  spike: 'During the stutters {name} was using {cpu}% CPU and {disk} MB/s disk. Try closing it while you play.',
  load: 'No clear stutter link, but {name} used {cpu}% CPU and {disk} MB/s disk in the background.',
  none: 'Background programs do not look like the cause.',
};
function culpritHtml(list, compact) {
  if (!Array.isArray(list)) return '';
  const v = culpritVerdict(list);
  const msg = t(CULP_SENT[v.key]).replace('{name}', esc(v.name || '')).replace('{cpu}', Math.round(v.cpu || 0)).replace('{disk}', Math.round(v.disk || 0));
  if (!list.length) return `<div style="margin-top:6px;font-size:12px;color:var(--muted)">${t('Stutter culprits')}: ${t('Background programs do not look like the cause.')}</div>`;
  const row = (r) => `<div style="display:flex;gap:8px;font-size:12px"><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.name)}</span><span style="color:var(--muted)">${r.atSpikes ? Math.round(r.atSpikes.cpu) : Math.round(r.cpu)}% CPU · ${r.atSpikes ? Math.round(r.atSpikes.disk) : Math.round(r.disk)} MB/s</span></div>`;
  return `<div style="margin-top:8px"><div style="font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.06em">${t('Stutter culprits')}</div>${list.slice(0, compact ? 0 : 3).map(row).join('')}<div style="margin-top:4px">• ${msg}</div></div>`;
}

Object.assign(TR, {"Stutter culprits": "Takılma şüphelileri", "During the stutters {name} was using {cpu}% CPU and {disk} MB/s disk. Try closing it while you play.": "Takılma anlarında {name} %{cpu} CPU ve {disk} MB/s disk kullanıyordu. Oyun sırasında kapatmayı deneyin.", "No clear stutter link, but {name} used {cpu}% CPU and {disk} MB/s disk in the background.": "Takılmayla net bir bağ yok, ama {name} arka planda %{cpu} CPU ve {disk} MB/s disk kullandı.", "Background programs do not look like the cause.": "Arka plan programları sebep gibi görünmüyor."});

/* ---- part: compare ---- */
// HOOKS (birleştirici için):
// 1. Bu dosyanın içeriğini index.html'de `/* ================= boot ================= */` satırından ÖNCE, özellik bloğundan (renderSession tanımından) SONRA ekle.
// 2. Ayrı sekme YOK: karşılaştırma Session sekmesinin (#p-session) altına eklenir. Dosya renderSession'ı sarar (cmpRender() her renderSession sonunda çalışır); elle çağrı gerekmez.
// 3. TYPES / inner() / ALIGNABLE / tick değişikliği YOK.
// 4. Bağımlılıklar (index.html'de zaten var): sesList, $, esc, t, fx, rid yok sayılır, ID_RE, str, L.theme (kullanılmaz), toast.
// 5. Notlar sanSes()'e girmediği için ayrı anahtarda saklanır: localStorage 'atgpanel.sesnotes' {id: not}. Panel penceresi ayrı depolamadaysa (Electron) notlar yalnız o pencerede görünür.
// 6. TR sözlüğüne parts/compare.tr.json içindeki anahtar/değerleri ekle (TR nesnesine Object.assign(TR, {...})).
// 7. Node birim testi için: module.exports ile cmpDiff dışa açılır (tarayıcıda yok sayılır).

const CMP_T = (s) => (typeof t === 'function' ? t(s) : s);
const CMP_NOTE_KEY = 'atgpanel.sesnotes';
const CMP_METRICS = [
  // key, label, higherIsBetter, unit, decimals, "same" threshold (absolute), pct threshold
  { k: 'avg', l: 'Avg FPS', hi: true, u: '', d: 0, eps: 0.5 },
  { k: 'low1', l: '1% low', hi: true, u: '', d: 0, eps: 0.5 },
  { k: 'maxGpuT', l: 'Max GPU temp', hi: false, u: '°', d: 0, eps: 1 },
  { k: 'maxCpuT', l: 'Max CPU temp', hi: false, u: '°', d: 0, eps: 1 },
  { k: 'maxGpuP', l: 'Max GPU power', hi: false, u: ' W', d: 0, eps: 3 },
  { k: 'maxCpuP', l: 'Max CPU power', hi: false, u: ' W', d: 0, eps: 3 },
  { k: 'spikes', l: 'Spikes', hi: false, u: '', d: 0, eps: 0.5 },
  { k: 'spm', l: 'Spikes per minute', hi: false, u: '', d: 2, eps: 0.1 },
  { k: 'dur', l: 'Length', hi: null, u: ' s', d: 0, eps: 0 },
];

// Pure: compare two session summaries (a = before, b = after).
function cmpDiff(a, b) {
  const num = (v) => (v == null || !isFinite(+v) ? null : +v);
  const rows = CMP_METRICS.map((m) => {
    const x = num(a && a[m.k]), y = num(b && b[m.k]);
    let delta = null, pct = null, dir = 'na';
    if (x != null && y != null) {
      delta = y - x; pct = x !== 0 ? (delta / Math.abs(x)) * 100 : null;
      if (m.hi === null) dir = 'info';
      else if (Math.abs(delta) < m.eps) dir = 'same';
      else dir = (delta > 0) === m.hi ? 'better' : 'worse';
    }
    return { key: m.k, label: m.l, unit: m.u, dec: m.d, a: x, b: y, delta, pct, dir };
  });
  const warnings = [];
  const aa = String((a && a.app) || '').toLowerCase(), bb = String((b && b.app) || '').toLowerCase();
  if (aa && bb && aa !== bb) warnings.push('Different games are being compared.');
  const da = num(a && a.dur), db = num(b && b.dur);
  if ((da != null && da < 60) || (db != null && db < 60)) warnings.push('A session is shorter than 1 minute, so the numbers are rough.');
  if (da && db && Math.max(da, db) / Math.min(da, db) > 2) warnings.push('The session lengths differ a lot, so the same scene was probably not tested.');
  if (a && b && a.id && a.id === b.id) warnings.push('The same session is selected twice.');
  const R = (k) => rows.find((r) => r.key === k);
  const sg = (v, d) => (v > 0 ? '+' : v < 0 ? '−' : '') + fd(Math.abs(v), d);
  const parts = [];
  const f = R('avg');
  if (f.delta != null && f.dir !== 'same') parts.push(CMP_T('Avg FPS') + ' ' + sg(f.delta, 0) + (f.pct != null ? ' (' + sg(f.pct, 0) + '%)' : ''));
  const l1 = R('low1');
  if (l1.delta != null && l1.dir !== 'same') parts.push(CMP_T('1% low') + ' ' + sg(l1.delta, 0));
  const gt = R('maxGpuT');
  if (gt.delta != null && gt.dir !== 'same') parts.push('GPU ' + Math.abs(gt.delta).toFixed(0) + ' °C ' + CMP_T(gt.delta < 0 ? 'cooler' : 'hotter'));
  const ct = R('maxCpuT');
  if (ct.delta != null && ct.dir !== 'same') parts.push('CPU ' + Math.abs(ct.delta).toFixed(0) + ' °C ' + CMP_T(ct.delta < 0 ? 'cooler' : 'hotter'));
  const sp = R('spikes');
  if (sp.delta != null && sp.dir !== 'same') parts.push(CMP_T('Spikes') + ' ' + sg(sp.delta, 0));
  const pw = R('maxGpuP');
  if (pw.delta != null && pw.dir !== 'same') parts.push(CMP_T('Max GPU power') + ' ' + sg(pw.delta, 0) + ' W');
  const score = rows.filter((r) => r.dir === 'better').length - rows.filter((r) => r.dir === 'worse').length;
  const overall = !parts.length ? 'same' : score > 0 ? 'better' : score < 0 ? 'worse' : 'mixed';
  return { rows, warnings, text: parts.join(', '), overall };
}

// ---------- UI ----------
let cmpSel = { a: null, b: null };
function cmpNotes() { try { const o = JSON.parse(localStorage.getItem(CMP_NOTE_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } }
function cmpSetNote(id, text) {
  if (!/^[A-Za-z0-9]{1,12}$/.test(id)) return;
  const o = cmpNotes(); const v = String(text || '').slice(0, 60);
  if (v) o[id] = v; else delete o[id];
  const keep = new Set((typeof sesList !== 'undefined' ? sesList : []).map((s) => s.id));
  Object.keys(o).forEach((k) => { if (!keep.has(k)) delete o[k]; });
  try { localStorage.setItem(CMP_NOTE_KEY, JSON.stringify(o)); } catch {}
}
function cmpFmt(v, dec, unit) { return v == null ? '–' : fd(+v, dec) + (unit || ''); }
function cmpFmtDur(s) { return s == null ? '–' : Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0'); }

function cmpChart(a, b) {
  const rs = (arr, n = 120) => { if (!arr || arr.length < 2) return []; return Array.from({ length: n }, (_, i) => arr[Math.round((i / (n - 1)) * (arr.length - 1))]); };
  const A = rs(a.fps), B = rs(b.fps); if (!A.length && !B.length) return '';
  const mx = Math.max(1, ...A, ...B);
  const line = (arr, col) => arr.length ? `<polyline points="${arr.map((v, i) => `${(i / (arr.length - 1) * 100).toFixed(1)},${(38 - (v / mx) * 36).toFixed(1)}`).join(' ')}" fill="none" stroke="${col}" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>` : '';
  return `<svg viewBox="0 0 100 40" preserveAspectRatio="none" style="width:100%;height:80px;display:block;background:var(--ui-bg);border:1px solid var(--ui-line);border-radius:8px">${line(A, '#8b93a7')}${line(B, '#7aa2ff')}</svg>
    <div class="note" style="display:flex;gap:12px;margin-top:3px"><span><b style="color:#8b93a7">━</b> A (${CMP_T('before')})</span><span><b style="color:#7aa2ff">━</b> B (${CMP_T('after')})</span><span style="margin-left:auto">${CMP_T('FPS over the session')}, 0–${Math.round(mx)}</span></div>`;
}

// Pure HTML builder for the comparison result (a = before, b = after).
function cmpHtml(a, b) {
  const esc2 = typeof esc === 'function' ? esc : (s) => String(s ?? '');
  const d = cmpDiff(a, b);
  const GOOD = '#3ecf8e', BAD = '#ff8a5d';
  const cell = (r) => {
    if (r.delta == null) return '<td>–</td>';
    if (r.dir === 'info') return `<td style="color:var(--ui-mu)">${r.delta > 0 ? '+' : r.delta < 0 ? '−' : ''}${cmpFmtDur(Math.abs(r.delta))}</td>`;
    const col = r.dir === 'better' ? GOOD : r.dir === 'worse' ? BAD : 'var(--ui-mu)';
    const arrow = r.dir === 'same' ? '=' : r.delta > 0 ? '▲' : '▼';
    const pct = r.pct != null && r.dir !== 'same' && Math.abs(r.pct) >= 1 ? ' (' + (r.pct > 0 ? '+' : '−') + Math.abs(r.pct).toFixed(0) + '%)' : '';
    return `<td style="color:${col};font-weight:700">${arrow} ${r.delta > 0 ? '+' : r.delta < 0 ? '−' : ''}${fd(Math.abs(r.delta), r.dec)}${pct}</td>`;
  };
  const body = d.rows.filter((r) => !(r.a == null && r.b == null)).map((r) => `<tr><td>${esc2(CMP_T(r.label))}</td><td>${r.key === 'dur' ? cmpFmtDur(r.a) : cmpFmt(r.a, r.dec, r.unit)}</td><td>${r.key === 'dur' ? cmpFmtDur(r.b) : cmpFmt(r.b, r.dec, r.unit)}</td>${cell(r)}</tr>`).join('');
  const head = d.text ? `<div style="font-weight:700;margin:8px 0 4px;color:${d.overall === 'better' ? GOOD : d.overall === 'worse' ? BAD : 'var(--ui-tx)'}">${esc2(d.text)}</div>` : `<div class="note" style="margin:8px 0 4px">${CMP_T('No clear difference between the two sessions.')}</div>`;
  const warn = d.warnings.map((w) => `<div class="note" style="color:#f5a524">⚠ ${esc2(CMP_T(w))}</div>`).join('');
  return `${head}${warn}<table style="width:100%;border-collapse:collapse;font-size:12px;margin:6px 0;white-space:nowrap"><thead><tr style="color:var(--ui-mu);text-align:left"><th></th><th>A</th><th>B</th><th>Δ</th></tr></thead><tbody>${body}</tbody></table>${cmpChart(a, b)}`;
}

function cmpRender() {
  const host = typeof $ === 'function' ? $('p-session') : null; if (!host || typeof sesList === 'undefined') return;
  const old = host.querySelector('#cmpBox'); if (old) old.remove();
  const box = document.createElement('div'); box.id = 'cmpBox';
  const list = sesList;
  if (list.length < 2) { box.innerHTML = `<h3>${CMP_T('Compare sessions')}</h3><div class="note">${CMP_T('Record at least two sessions to compare before and after a change.')}</div>`; host.appendChild(box); return; }
  const ids = list.map((s) => s.id);
  if (!ids.includes(cmpSel.b)) cmpSel.b = ids[0];
  if (!ids.includes(cmpSel.a) || cmpSel.a === cmpSel.b) cmpSel.a = ids[1];
  const notes = cmpNotes();
  const label = (s) => `${new Date(s.t0).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} ${new Date(s.t0).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })} · ${s.app || '–'} · ${cmpFmt(s.avg, 0)} FPS${notes[s.id] ? ' · ' + notes[s.id] : ''}`;
  const opts = (sel) => list.map((s) => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(label(s))}</option>`).join('');
  const A = list.find((s) => s.id === cmpSel.a), B = list.find((s) => s.id === cmpSel.b);
  box.innerHTML = `<h3>${CMP_T('Compare sessions')}</h3>
    <div class="note" style="margin-bottom:4px">${CMP_T('Pick a session from before a change (A) and one from after (B). Add a note so you remember what you changed.')}</div>
    <label class="f"><span style="width:20px">A</span><select id="cmpA">${opts(cmpSel.a)}</select></label>
    <label class="f"><span style="width:20px"></span><input type="text" id="cmpNA" maxlength="60" placeholder="${esc(CMP_T('Note, e.g. shadows on high'))}" value="${esc(notes[cmpSel.a] || '')}"></label>
    <label class="f"><span style="width:20px">B</span><select id="cmpB">${opts(cmpSel.b)}</select></label>
    <label class="f"><span style="width:20px"></span><input type="text" id="cmpNB" maxlength="60" placeholder="${esc(CMP_T('Note, e.g. shadows lowered'))}" value="${esc(notes[cmpSel.b] || '')}"></label>
    <div class="row2"><button class="sec sm" id="cmpSwap">${CMP_T('Swap A and B')}</button></div>
    <div id="cmpOut">${cmpHtml(A, B)}</div>`;
  host.appendChild(box);
  const redo = () => cmpRender();
  box.querySelector('#cmpA').onchange = (e) => { cmpSel.a = e.target.value; redo(); };
  box.querySelector('#cmpB').onchange = (e) => { cmpSel.b = e.target.value; redo(); };
  box.querySelector('#cmpSwap').onclick = () => { [cmpSel.a, cmpSel.b] = [cmpSel.b, cmpSel.a]; redo(); };
  box.querySelector('#cmpNA').onchange = (e) => { cmpSetNote(cmpSel.a, e.target.value); redo(); };
  box.querySelector('#cmpNB').onchange = (e) => { cmpSetNote(cmpSel.b, e.target.value); redo(); };
}

// Wrap renderSession so the comparison box follows every redraw of the Session tab.
if (typeof renderSession === 'function' && !renderSession.__cmp) {
  const cmpOrigRender = renderSession;
  renderSession = function () { cmpOrigRender(); try { cmpRender(); } catch (e) { console.error('compare:', e); } };
  renderSession.__cmp = true;
}

if (typeof module !== 'undefined' && module.exports) module.exports = { cmpDiff, CMP_METRICS };

Object.assign(TR, {"Compare sessions": "Oturumları karşılaştır", "Record at least two sessions to compare before and after a change.": "Bir değişikliğin öncesini ve sonrasını karşılaştırmak için en az iki oturum kaydedin.", "Pick a session from before a change (A) and one from after (B). Add a note so you remember what you changed.": "Değişiklikten önceki (A) ve sonraki (B) oturumu seçin. Neyi değiştirdiğinizi hatırlamak için not ekleyin.", "Note, e.g. shadows on high": "Not, örn. gölgeler yüksek", "Note, e.g. shadows lowered": "Not, örn. gölgeler kısıldı", "Swap A and B": "A ile B'yi değiştir", "No clear difference between the two sessions.": "İki oturum arasında belirgin fark yok.", "Different games are being compared.": "Farklı oyunlar karşılaştırılıyor.", "A session is shorter than 1 minute, so the numbers are rough.": "Oturumlardan biri 1 dakikadan kısa, rakamlar yaklaşık.", "The session lengths differ a lot, so the same scene was probably not tested.": "Oturum süreleri çok farklı, büyük ihtimalle aynı sahne denenmedi.", "The same session is selected twice.": "Aynı oturum iki kez seçilmiş.", "before": "önce", "after": "sonra", "FPS over the session": "Oturum boyunca FPS", "cooler": "daha serin", "hotter": "daha sıcak", "Avg FPS": "Ort. FPS", "1% low": "%1 low", "Spikes": "Takılma sayısı", "Spikes per minute": "Dakikada takılma", "Max GPU temp": "En yüksek GPU sıcaklığı", "Max CPU temp": "En yüksek CPU sıcaklığı", "Max GPU power": "En yüksek GPU gücü", "Max CPU power": "En yüksek CPU gücü", "Length": "Süre"});

/* ---- part: share ---- */
// HOOKS (birleştirici için):
// 1. renderSession() içinde (veya summaryHtml sonunda) kart arayüzü için: `${shareHtml(s)}` ekle, DOM'a yerleştirdikten sonra `shareBind(rootEl, s)` çağır.
//    Örn. showSummary(s) için #summary altına, Session sekmesinde "View" sonrası ayrıntı için.
// 2. Yeni sekme/TYPES/inner()/tick/ALIGNABLE GEREKMEZ.
// 3. Global bağımlılıklar (index.html'de var): L, FONTS, VERDICTS, t(), esc(), toast(), $(). `L.theme` varsayılan tema olarak kullanılır.
// 4. TR sözlük: parts/share.tr.json
// Özet alanları: {t0,dur,app,avg,low1,maxGpuT,maxCpuT,maxGpuP,maxRam,maxVram,spikes,fps[],gt[],verdict[int]}
const shShare = { hide: false, repo: 'github.com/atg06/atg-panel' };

function shCleanText(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').slice(0, n); }
function shFit(ctx, text, maxW, size, weight, family, minSize = 12) {
  let s = size;
  for (; s > minSize; s -= 1) { ctx.font = `${weight} ${s}px ${family}`; if (ctx.measureText(text).width <= maxW) break; }
  ctx.font = `${weight} ${s}px ${family}`;
  return s;
}
function shWrap(ctx, text, maxW) {
  const words = text.split(/\s+/), lines = []; let cur = '';
  for (const w of words) { const nx = cur ? cur + ' ' + w : w; if (ctx.measureText(nx).width > maxW && cur) { lines.push(cur); cur = w; } else cur = nx; }
  if (cur) lines.push(cur);
  return lines;
}
function shRR(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function shLine(ctx, arr, x, y, w, h, col, mn, mx) {
  if (!arr || arr.length < 2) return;
  mn = mn ?? Math.min(...arr); mx = mx ?? Math.max(...arr); const rg = (mx - mn) || 1, n = arr.length;
  const pt = (v, i) => [x + (i / (n - 1)) * w, y + h - ((Math.min(Math.max(v, mn), mx) - mn) / rg) * h];
  ctx.beginPath(); arr.forEach((v, i) => { const [px, py] = pt(v, i); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0;
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, col + '55'); g.addColorStop(1, col + '00'); ctx.fillStyle = g; ctx.fill();
}

// shareCard: 1200x630 PNG Blob. opts: {hideGame:boolean, repo:string}
function shareCard(s, theme, opts = {}) {
  const th = theme || L.theme, P = th.pal, fam = FONTS[th.font] || FONTS.Clean;
  const W = 1200, H = 630, c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
  const hide = opts.hideGame ?? shShare.hide, repo = shCleanText(opts.repo ?? shShare.repo, 60);
  const fx1 = (v, d = 0) => (v == null || !isFinite(v) ? '–' : fd(+v, d));
  const fx1T = (v) => (v == null || !isFinite(v) ? '–' : (+v).toFixed(0) + '°');
  // background
  ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(180, 80, 0, 180, 80, 620); g.addColorStop(0, P.primary + '44'); g.addColorStop(1, P.primary + '00'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(1080, 560, 0, 1080, 560, 560); g.addColorStop(0, P.secondary + '3a'); g.addColorStop(1, P.secondary + '00'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // card
  ctx.fillStyle = P.surface + 'e6'; shRR(ctx, 28, 28, W - 56, H - 56, 26); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = P.primary + '88'; ctx.stroke();
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  // signature
  ctx.font = `900 40px ${fam}`; const sg = ctx.createLinearGradient(64, 0, 180, 0); sg.addColorStop(0, P.primary); sg.addColorStop(1, P.secondary);
  ctx.fillStyle = sg; ctx.fillText('ATG', 64, 96);
  ctx.font = `700 15px ${fam}`; ctx.fillStyle = P.muted; ctx.fillText(t('SESSION'), 166, 94);
  // game name
  const game = hide ? '' : shCleanText(s.app, 60).replace(/\.exe$/i, '');
  if (game) { ctx.textAlign = 'right'; shFit(ctx, game, 560, 30, 800, fam, 16); ctx.fillStyle = P.text; ctx.fillText(game, W - 64, 92); ctx.textAlign = 'left'; }
  // big FPS
  ctx.font = `900 150px ${fam}`; const fpsTxt = fx1(s.avg); ctx.fillStyle = P.primary; ctx.shadowColor = P.primary; ctx.shadowBlur = 28; ctx.fillText(fpsTxt, 64, 270); ctx.shadowBlur = 0;
  const fw = ctx.measureText(fpsTxt).width;
  ctx.font = `800 28px ${fam}`; ctx.fillStyle = P.muted; ctx.fillText(t('AVG FPS'), 64 + fw + 16, 270);
  // stat tiles
  const m = Math.floor((s.dur || 0) / 60), sec = (s.dur || 0) % 60;
  const tiles = [[t('1% low'), fx1(s.low1), P.accent], [t('Max GPU temp'), fx1T(s.maxGpuT), s.maxGpuT >= 90 ? P.bad : s.maxGpuT >= 85 ? P.warn : P.ok], [t('Max CPU temp'), fx1T(s.maxCpuT), s.maxCpuT >= 90 ? P.bad : s.maxCpuT >= 75 ? P.warn : P.ok], [t('Length'), m + ':' + String(sec).padStart(2, '0'), P.secondary]];
  const tx = 64, ty = 306, tw = 255, th2 = 92, gap = 16;
  tiles.forEach(([lab, val, col], i) => {
    const x = tx + i * (tw + gap); ctx.fillStyle = P.muted + '24'; shRR(ctx, x, ty, tw, th2, 14); ctx.fill();
    shFit(ctx, val, tw - 28, 44, 800, fam, 20); ctx.fillStyle = col; ctx.fillText(val, x + 16, ty + 54);
    shFit(ctx, lab.toUpperCase(), tw - 28, 14, 700, fam, 9); ctx.fillStyle = P.muted; ctx.fillText(lab.toUpperCase(), x + 16, ty + 78);
  });
  // graph
  const gx = 64, gy = 430, gw = W - 128, gh = 58;
  ctx.fillStyle = P.muted + '14'; shRR(ctx, gx - 8, gy - 8, gw + 16, gh + 16, 12); ctx.fill();
  shLine(ctx, s.fps, gx, gy, gw, gh, P.primary, 0);
  shLine(ctx, s.gt, gx, gy, gw, gh, P.bad, 20, 100);
  ctx.font = `600 13px ${fam}`; ctx.fillStyle = P.muted; ctx.fillText(t('FPS') + ' / ' + t('GPU temperature'), gx, gy + gh + 28);
  // verdict
  const vtxt = (s.verdict || []).map((i) => (typeof VERDICTS !== 'undefined' && VERDICTS[i]) ? t(VERDICTS[i]) : '').filter(Boolean)[0] || '';
  if (vtxt) {
    ctx.font = `700 22px ${fam}`; ctx.fillStyle = P.text; const lines = shWrap(ctx, vtxt, W - 128 - 260).slice(0, 2);
    lines.forEach((ln, i) => ctx.fillText(ln, gx, 563 + i * 28 - (lines.length - 1) * 14));
  }
  // footer
  ctx.textAlign = 'right'; ctx.font = `800 16px ${fam}`; ctx.fillStyle = P.primary; ctx.fillText('ATG Panel', W - 64, 552);
  shFit(ctx, repo, 300, 14, 600, fam, 9); ctx.fillStyle = P.muted; ctx.fillText(repo, W - 64, 576); ctx.textAlign = 'left';
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('PNG failed'))), 'image/png'));
}

function shareHtml(s) {
  return `<div class="shr" style="margin-top:10px"><div class="row2"><button class="sec sm" data-sh="dl">${t('Download PNG')}</button>${navigator.clipboard && window.ClipboardItem ? `<button class="sec sm" data-sh="cp">${t('Copy image')}</button>` : ''}</div>
    <label class="f" style="margin:4px 0"><span style="width:auto">${t('Hide game name')}</span><input type="checkbox" data-sh="hide" ${shShare.hide ? 'checked' : ''}></label>
    <div class="note">${t('The card shows only game, FPS, temperatures and a short comment. No PC name, user name or IP.')}</div></div>`;
}
function shareBind(root, s) {
  if (!root) return;
  const hide = root.querySelector('[data-sh=hide]');
  if (hide) hide.onchange = () => { shShare.hide = hide.checked; };
  const dl = root.querySelector('[data-sh=dl]'), cp = root.querySelector('[data-sh=cp]');
  const name = () => 'atg-session-' + new Date(s.t0 || Date.now()).toISOString().slice(0, 10) + '.png';
  if (dl) dl.onclick = async (e) => { e.stopPropagation(); try { const b = await shareCard(s, L.theme); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1500); } catch (er) { toast('Could not create the image'); } };
  if (cp) cp.onclick = async (e) => { e.stopPropagation(); try { const b = await shareCard(s, L.theme); await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); toast('Image copied'); } catch (er) { toast('Could not copy the image'); } };
}

Object.assign(TR, {"SESSION": "OTURUM", "AVG FPS": "ORT. FPS", "FPS": "FPS", "GPU temperature": "GPU sıcaklığı", "Download PNG": "PNG indir", "Copy image": "Resmi kopyala", "Hide game name": "Oyun adını gizle", "The card shows only game, FPS, temperatures and a short comment. No PC name, user name or IP.": "Kartta yalnızca oyun, FPS, sıcaklıklar ve kısa bir yorum var. Bilgisayar adı, kullanıcı adı ve IP yok.", "Could not create the image": "Resim oluşturulamadı", "Image copied": "Resim kopyalandı", "Could not copy the image": "Resim kopyalanamadı"});

Object.assign(TR, {'Share the latest session': 'Son oturumu paylaş', 'No game running': 'Oyun açık değil', 'Waiting for data': 'Veri bekleniyor', 'Open ATG Panel on your computer to see live values here.': 'Canlı değerleri burada görmek için bilgisayarında ATG Panel açık olmalı.', 'Live': 'Canlı'});
Object.assign(TR, {'FPS needs PresentMon. Settings > Helpers': 'FPS için PresentMon gerekli. Ayarlar > Yardımcılar', 'Needs PresentMon. Settings > Helpers': 'PresentMon gerekli. Ayarlar > Yardımcılar', 'No GPU data. Settings > Helpers': 'GPU verisi yok. Ayarlar > Yardımcılar', 'Needs LibreHardwareMonitor. Settings > Helpers': 'LibreHardwareMonitor gerekli. Ayarlar > Yardımcılar', 'waiting for data': 'veri bekleniyor'});
Object.assign(TR, { 'Download speed': 'İndirme hızı', 'Upload speed': 'Yükleme hızı', 'Disk temperature': 'Disk sıcaklığı', 'CPU voltage': 'İşlemci voltajı', 'Memory voltage': 'Bellek voltajı',
  'Sensor log': 'Sensör kaydı', 'Saves every sensor once per second so you can open it in Excel. Kept in memory only (up to 2 hours) until you download it.': 'Tüm sensörleri saniyede bir kaydeder, Excel\'de açabilirsiniz. İndirene kadar yalnızca bellekte tutulur (en fazla 2 saat).',
  'Record sensor log (CSV)': 'Sensör kaydını başlat (CSV)', 'Stop logging': 'Kaydı durdur', 'Download CSV': 'CSV indir', 'Start and stop with game sessions': 'Oyun oturumuyla birlikte başlat ve durdur', 'Logging…': 'Kaydediliyor…', 'rows': 'satır',
  'Wear': 'Aşınma', 'hours': 'saat', 'read errors': 'okuma hatası', 'Disk health reported as': 'Disk sağlığı şöyle bildirildi:', 'Back up your important files.': 'Önemli dosyalarınızı yedekleyin.',
  'Health and temperature are unavailable on this system': 'Bu sistemde sağlık ve sıcaklık bilgisi alınamıyor', 'Displays': 'Ekranlar', 'Display': 'Ekran', 'main': 'ana',
  'Check the monitor refresh rate in Windows display settings.': 'Monitör yenileme hızını Windows ekran ayarlarından kontrol edin.', 'On Windows, extra monitors may show incomplete details.': 'Windows\'ta ek monitörlerin bilgisi eksik görünebilir.' });

/* ================= phone link (/p/<token>): the cockpit in one hand =================
   One screen, no scrolling: a giant number, three flow strips, heat bands. Built from the same live values as the case screen. */
const mixHex = (a, b, k) => { const x = hex2rgb(a), y = hex2rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const heatAt = (p) => { const st = [[0, KP.ice], [.45, KP.violet], [.78, KP.ember], [1, KP.bad]]; p = clamp(p, 0, 1); for (let i = 1; i < st.length; i++) if (p <= st[i][0]) return mixHex(st[i - 1][1], st[i][1], (p - st[i - 1][0]) / (st[i][0] - st[i - 1][0])); return KP.bad; };
const PH = { el: null, sig: '' };
function phoneBuild() {
  document.body.classList.add('phone');
  const el = PH.el = document.createElement('main'); el.id = 'phoneView'; el.setAttribute('aria-live', 'off'); document.body.appendChild(el);
}
function phoneStrip(label, src, unit) {
  const h = hist[src] || [], v = vals[src]; if (v == null || h.length < 2) return '';
  const fixed = SRC[src] && SRC[src].unit === '%', lo = fixed ? 0 : Math.min(...h), hi = fixed ? 100 : Math.max(...h, lo + 1), n = 90;
  const pts = h.map((x, i) => `${((i + n - h.length) / (n - 1)) * 100},${(28 - clamp((x - lo) / (hi - lo || 1), 0, 1) * 26 - 1).toFixed(1)}`);
  const last = pts[pts.length - 1].split(',');
  return `<div class="pv-strip"><div class="pv-sh"><span>${esc(label)}</span><b>${fmtV(src, v)}${unit ? `<i>${esc(unit)}</i>` : ''}</b></div><div class="pv-sp"><svg viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="pvg${src}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0"><stop offset="0" stop-color="${KP.ice}"/><stop offset=".55" stop-color="${KP.violet}"/><stop offset="1" stop-color="${KP.ember}"/></linearGradient></defs><polyline points="${pts.join(' ')}" fill="none" stroke="url(#pvg${src})" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><u style="top:${(last[1] / 28 * 100).toFixed(1)}%"></u></div></div>`;
}
function phoneHeat(label, src) {
  const v = vals[src]; if (v == null) return '';
  const N = 32, on = Math.round(clamp((v - 25) / 70, 0, 1) * N);
  return `<div class="pv-heat"><span>${esc(label)}</span><div class="pv-band" aria-hidden="true">${Array.from({ length: N }, (_, i) => `<i style="background:${heatAt(i / (N - 1))};opacity:${i < on ? 1 : .16}"></i>`).join('')}</div><b>${fmtV(src, v)}<i>°C</i></b></div>`;
}
function phoneDraw() {
  const el = PH.el; if (!el) return;
  const hero = ['fps', 'gpu_load', 'cpu_load'].find((k) => vals[k] != null), has = !!hero || ['cpu_temp', 'gpu_temp', 'disk_temp'].some((k) => vals[k] != null);
  const unitOf = (k) => (SRC[k] && SRC[k].unit) || '';
  const heroLab = hero === 'fps' ? 'FPS' : hero === 'gpu_load' ? tl('Graphics') : tl('Processor');
  const sub = [vals.fps_1low != null && hero === 'fps' ? `${esc(tl('1% LOW'))} ${fmtV('fps_1low', vals.fps_1low)}` : '', vals.frametime != null && hero === 'fps' ? `${fmtV('frametime', vals.frametime)} ms` : ''].filter(Boolean).join(' · ');
  const game = LIVE ? (curApp || '') : (vals.fps != null ? 'Demo' : '');
  const st = game ? esc(game) : esc(t(has ? 'No game running' : 'Waiting for data'));
  const body = has ? `<section class="pv-hero"><div class="pv-n" ${hero == null ? 'hidden' : ''}>${hero ? fmtV(hero, vals[hero]) : ''}<small>${hero && hero !== 'fps' ? unitOf(hero) : ''}</small></div><div class="pv-l">${hero ? esc(heroLab) : ''}</div>${sub ? `<div class="pv-s">${sub}</div>` : ''}</section>
    <section class="pv-flow">${phoneStrip('FPS', 'fps', '')}${phoneStrip(tl('Processor'), 'cpu_load', '%')}${phoneStrip(tl('Graphics'), 'gpu_load', '%')}</section>
    <section class="pv-heats">${phoneHeat(tl('Processor') + ' °C', 'cpu_temp')}${phoneHeat(tl('Graphics') + ' °C', 'gpu_temp')}${phoneHeat(tl('Storage') + ' °C', 'disk_temp')}</section>`
    : `<section class="pv-wait"><p>${esc(t('Open ATG Panel on your computer to see live values here.'))}</p></section>`;
  const sig = (LANG || '') + body.length + st + (has ? '' : 'x');
  el.innerHTML = `<div class="pv-top"><span class="pv-dot${game ? ' on' : ''}"></span><span>${st}</span><em>${LIVE ? esc(t('Live')) : esc(t('SIMULATED'))}</em></div>${body}<div class="pv-line" aria-hidden="true"></div>`;
}


/* ================= boot ================= */
refreshSaved();
let start; try { start = sanitizeLayout(JSON.parse(localStorage.getItem('atgpanel.current') || 'null')); } catch { start = null; }
if (OVERLAY && start && !isOvlLayout(start)) start = buildIngame(start);
if (OVERLAY) document.body.classList.add('ovl');
if (PANEL) { document.body.classList.add('panel'); mode = 'preview'; let it; const wake = () => { document.body.classList.remove('idle'); clearTimeout(it); it = setTimeout(() => document.body.classList.add('idle'), 2000); }; document.addEventListener('mousemove', wake); wake(); document.addEventListener('dblclick', () => { location.search = ''; });
  if (QS.has('fs')) { const h = document.createElement('div'); h.id = 'fsHint'; h.textContent = t('Click anywhere for fullscreen'); h.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);padding:8px 14px;border-radius:10px;background:rgba(0,0,0,.7);color:#fff;font:600 14px system-ui;z-index:99;pointer-events:none'; document.body.appendChild(h); const go = () => { try { document.documentElement.requestFullscreen(); } catch {} h.remove(); document.removeEventListener('click', go); }; document.addEventListener('click', go); setTimeout(() => h.remove(), 15000); } }
(function cleanPanelExtras() {
  if (!PANEL) return;
  if (LIVE && !PHONE && !OVERLAY && !QS.has('nowiz')) { let d = false; try { d = !!localStorage.getItem('atgpanel.wiz'); } catch {} if (!d) { location.replace(location.pathname + '?firstrun=1'); return; } }   // first run: setup wizard in the editor, then back to the clean panel
  if (PHONE || OVERLAY) return;
  const b = document.createElement('button'); b.id = 'editBtn'; b.textContent = t('Settings'); b.title = t('Settings (E)'); b.onclick = () => { location.search = ''; }; document.body.appendChild(b);
})();
useLayout(start || (OVERLAY ? buildIngame(TEMPLATES['Dark HUD']()) : TEMPLATES['Dark HUD']()));
if (PHONE) phoneBuild();
if ($('bBack')) $('bBack').onclick = () => { location.search = '?panel=1'; };
for (let i = 0; i < 60; i++) { if (!LIVE) simStep(); pushHist(); }
let PLAY = { app: '', t0: 0 }, BATT = null;
try { if (navigator.getBattery) navigator.getBattery().then((b) => { const u = () => { BATT = b.charging && b.level >= 0.999 ? null : Math.round(b.level * 100); }; u(); b.addEventListener('levelchange', u); b.addEventListener('chargingchange', u); }).catch(() => {}); } catch {}
function extraVals() {
  const app = LIVE ? (curApp || '') : (vals.fps ? 'demo' : '');
  if (app && app !== PLAY.app) PLAY = { app, t0: Date.now() }; else if (!app) PLAY = { app: '', t0: 0 };
  vals.play_time = PLAY.t0 ? Math.floor((Date.now() - PLAY.t0) / 60000) : null; vals.battery = BATT;
}
async function tick() { if (LIVE) { await pollLive(); simHeatHook(); } else simStep(); extraVals(); pushHist(); updateAll(); evalRules(); sessionTick(); autoProfileTick(); }
applyLowPower();
(function tickLoop() { tick().finally(() => setTimeout(tickLoop, LOWP ? (LIVE ? 2000 : 1000) : (LIVE ? 1000 : 500))); })();
setTimeout(fit, 50);
initFeatures();
animKick();
if ((PANEL || OVERLAY) && ANIM()) { stage.classList.add('intro'); setTimeout(() => stage.classList.remove('intro'), 2700); }

/* ================= System tab (static hardware info) ================= */
const SAMPLE_HW = { available: true, sample: true,
  cpu: { get name() { return LANG === 'tr' ? 'Intel(R) Core(TM) i9 (örnek)' : 'Intel(R) Core(TM) i9 (sample)'; }, cores: 24, threads: 32, maxMHz: 3200 },
  ram: { totalGB: 64, ratedMTs: 6000, runningMTs: 6000, profileOff: false, modules: [
    { slot: 'DIMM_A2', gb: 32, type: 'DDR5', rated: 6000, running: 6000, get brand() { return LANG === 'tr' ? 'Örnek' : 'Sample'; }, part: 'SAMPLE-32G' },
    { slot: 'DIMM_B2', gb: 32, type: 'DDR5', rated: 6000, running: 6000, get brand() { return LANG === 'tr' ? 'Örnek' : 'Sample'; }, part: 'SAMPLE-32G' }] },
  gpus: [{ get name() { return LANG === 'tr' ? 'NVIDIA GeForce RTX 4090 (örnek)' : 'NVIDIA GeForce RTX 4090 (sample)'; }, vramGB: 24, driver: '566.36', pcie: 'PCIe Gen 4 x16', vramNote: null }],
  board: { get maker() { return LANG === 'tr' ? 'Örnek' : 'Sample'; }, get model() { return LANG === 'tr' ? 'Örnek anakart' : 'Sample board'; } }, os: { name: 'Windows 10 Pro', version: '10.0' }, disks: [{ get model() { return LANG === 'tr' ? 'Örnek NVMe SSD' : 'Sample NVMe SSD'; }, gb: 1000 }],
  displays: [{ get name() { return LANG === 'tr' ? 'Örnek monitör' : 'Sample monitor'; }, width: 2560, height: 1440, refreshHz: 144, primary: true }] };
const SAMPLE_DISKS = { available: true, sample: true, hottest: 44, disks: [
  { get model() { return LANG === 'tr' ? 'Örnek NVMe SSD' : 'Sample NVMe SSD'; }, gb: 1000, type: 'SSD', health: 'Healthy', tempC: 44, wearPct: 3, readErrors: 0, powerOnHours: 5200 },
  { get model() { return LANG === 'tr' ? 'Örnek SATA HDD' : 'Sample SATA HDD'; }, gb: 2000, type: 'HDD', health: 'Warning', tempC: 38, wearPct: null, readErrors: 12, powerOnHours: 31000 }] };
let diskData = null;
const HIGH_GPU = /RTX\s?(3080|3090|40[6-9]0|50[6-9]0)|RX\s?(6800|6900|7[6-9]00)/i;
const diskBad = (d) => d.health && !/^(healthy|ok)$/i.test(String(d.health));
let hwData = null;
function hwText(h) {
  const L2 = [];
  L2.push('CPU: ' + h.cpu.name + (h.cpu.cores ? ` (${h.cpu.cores} cores / ${h.cpu.threads} threads)` : ''));
  L2.push('RAM: ' + (h.ram.totalGB || '?') + ' GB' + (h.ram.runningMTs ? ' @ ' + h.ram.runningMTs + ' MT/s' : ''));
  h.ram.modules.forEach((m) => L2.push(`  ${m.slot}: ${m.gb} GB ${m.type || ''} ${m.running || m.rated || ''} MT/s ${m.brand} ${m.part}`.replace(/\s+/g, ' ').replace(/^ /, '  ')));
  h.gpus.forEach((g) => L2.push('GPU: ' + g.name + (g.vramGB ? ', ' + g.vramGB + ' GB' : '') + (g.driver ? ', driver ' + g.driver : '') + (g.pcie ? ', ' + g.pcie : '')));
  if (h.board.model) L2.push('Board: ' + h.board.maker + ' ' + h.board.model);
  if (diskData && diskData.available && diskData.disks.length) diskData.disks.forEach((d) => L2.push('Disk: ' + d.model + (d.gb ? ' (' + d.gb + ' GB' + (d.type ? ' ' + d.type : '') + ')' : '') + (d.health ? ', health ' + d.health : '') + (d.tempC != null ? ', ' + d.tempC + ' °C' : '') + (d.wearPct != null ? ', wear ' + d.wearPct + '%' : '') + (d.powerOnHours != null ? ', ' + d.powerOnHours + ' h' : '')));
  else h.disks.forEach((d) => L2.push('Disk: ' + d.model + (d.gb ? ' (' + d.gb + ' GB)' : '')));
  (h.displays || []).forEach((d) => L2.push('Display: ' + (d.name || '?') + (d.width ? ', ' + d.width + 'x' + d.height : '') + (d.refreshHz ? ' @ ' + d.refreshHz + ' Hz' : '') + (d.primary ? ' (main)' : '')));
  L2.push('OS: ' + h.os.name + ' ' + h.os.version);
  return L2.join('\n');
}
async function renderSystem() {
  const el = $('p-system'); if (!el) return;
  if (!hwData) {
    el.innerHTML = '<div class="empty">' + t('Loading…') + '</div>';
    if (LIVE) { try { const r = await fetch('/api/hwinfo', { headers: { 'x-token': TOKEN } }); hwData = await r.json(); } catch { el.innerHTML = '<div class="empty">' + t('Could not read hardware info') + '</div>'; return; } }
    else hwData = SAMPLE_HW;
  }
  if (!diskData) {
    if (LIVE) { try { const r = await fetch('/api/disks', { headers: { 'x-token': TOKEN } }); diskData = await r.json(); } catch { diskData = { available: false, disks: [] }; } }
    else diskData = SAMPLE_DISKS;
    if (!Array.isArray(diskData.disks)) diskData = { available: false, disks: [] };
  }
  const h = hwData, R = h.ram;
  const card = (title, body) => `<div class="hwc"><h4>${esc(t(title))}</h4>${body}</div>`;
  let html = '';
  if (h.sample) html += `<div class="hwnote">${esc(t('Sample data (not your PC)'))}</div>`;
  if (!h.available) html += `<div class="hwnote">${esc(t('Detailed info is only available on Windows. Showing basic values.'))}</div>`;
  html += card('Processor', `<b>${esc(h.cpu.name || t('unavailable'))}</b><span class="note">${h.cpu.cores ? esc(h.cpu.cores + ' ' + t('cores') + ' · ' + h.cpu.threads + ' ' + t('threads')) : ''}${h.cpu.maxMHz ? ' · ' + esc(fd(h.cpu.maxMHz / 1000, 1)) + ' GHz' : ''}</span>`);
  html += card('Memory (RAM)', `<b>${R.totalGB != null ? esc(R.totalGB + ' GB') : esc(t('unavailable'))}${R.runningMTs ? ' · ' + esc(R.runningMTs) + ' MT/s' : ''}</b>` +
    (R.modules.length ? R.modules.map((m) => `<div class="mod"><span>${esc(m.slot || '–')}</span><span>${esc(m.gb)} GB ${esc(m.type || '')} · ${esc(m.running || m.rated || '?')} MT/s<br><span class="note">${esc((m.brand + ' ' + m.part).trim())}</span></span></div>`).join('') : `<div class="note">${esc(t('Run the Windows version for module details'))}</div>`) +
    (R.modules.length ? `<div class="hwnote ${R.profileOff ? '' : 'ok'}">${esc(t(R.profileOff ? 'Your RAM runs slower than its rating. XMP/EXPO may be off in BIOS, so you may be missing speed.' : 'RAM runs at its rated speed.'))}</div>` : ''));
  h.gpus.forEach((g) => { html += card('Graphics card', `<b>${esc(g.name)}</b><span class="note">${g.vramGB ? esc(t('Video memory') + ': ' + g.vramGB + ' GB') : ''}${g.vramNote ? ' (' + esc(t(g.vramNote)) + ')' : ''}${g.driver ? ' · ' + esc(t('Driver') + ' ' + g.driver) : ''}${g.pcie ? ' · ' + esc(g.pcie) : ''}</span>`); });
  if (h.board.model) html += card('Motherboard', `<b>${esc((h.board.maker + ' ' + h.board.model).trim())}</b>`);
  if (diskData.available && diskData.disks.length) {
    html += card('Disks', (diskData.sample ? `<div class="hwnote">${esc(t('Sample data (not your PC)'))}</div>` : '') + diskData.disks.map((d) => {
      const bits = [d.type, d.tempC != null ? d.tempC + ' °C' : '', d.wearPct != null ? t('Wear') + ' ' + d.wearPct + '%' : '', d.powerOnHours != null ? d.powerOnHours + ' ' + t('hours') : '', d.readErrors ? d.readErrors + ' ' + t('read errors') : ''].filter(Boolean).join(' · ');
      return `<div class="mod"><span>${esc(d.model)}</span><span>${d.gb ? esc(d.gb) + ' GB' : ''}<br><span class="note">${esc(bits)}</span></span></div>` + (diskBad(d) ? `<div class="hwnote">${esc(t('Disk health reported as') + ' ' + d.health + '. ' + t('Back up your important files.'))}</div>` : '');
    }).join(''));
  } else if (h.disks.length) html += card('Disks', h.disks.map((d) => `<div class="mod"><span>${esc(d.model)}</span><span>${d.gb ? esc(d.gb) + ' GB' : ''}</span></div>`).join('') + `<div class="note">${esc(t('Health and temperature are unavailable on this system'))}</div>`);
  const dsp = h.displays || [];
  html += card('Displays', dsp.length ? dsp.map((d) => `<div class="mod"><span>${esc(d.name || t('Display'))}${d.primary ? ' · ' + esc(t('main')) : ''}</span><span>${d.width ? esc(d.width + '×' + d.height) : '–'}${d.refreshHz ? ' · ' + esc(d.refreshHz) + ' Hz' : ''}</span></div>`).join('') +
    (() => { const m = dsp.find((d) => d.primary) || dsp[0]; return m && m.refreshHz && m.refreshHz < 100 && h.gpus.some((g) => HIGH_GPU.test(g.name)) ? `<div class="hwnote">${esc(t('Check the monitor refresh rate in Windows display settings.'))}</div>` : ''; })() +
    `<div class="note">${esc(t('On Windows, extra monitors may show incomplete details.'))}</div>` : `<div class="note">${esc(t('unavailable'))}</div>`);
  html += card('Operating system', `<b>${esc(h.os.name)}</b><span class="note">${esc(h.os.version)}</span>`);
  html += `<div class="row2"><button class="sec sm" id="hwCopy">${esc(t('Copy as text'))}</button></div>`;
  el.innerHTML = html;
  $('hwCopy').onclick = async () => { const txt = hwText(h); try { await navigator.clipboard.writeText(txt); toast('Copied'); } catch { try { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('Copied'); } catch { toast('Could not copy'); } } };
}
document.querySelector('[data-p=system]').addEventListener('click', renderSystem);
$('lang').addEventListener('change', () => setTimeout(() => { if ($('p-system').children.length) renderSystem(); }, 60));

/* ================= extras: helper install, Diagnostics tab, setup wizard, game detection, shortcuts, session report ================= */
Object.assign(TR, {
  'Dual ring': 'Çift halka', 'Frame': 'Çerçeve',
  'Diagnostics': 'Tanı', 'Desktop shortcuts: "ATG Panel" = clean panel, "ATG Panel Editor" = design tools (tools\\create-shortcut.ps1). Autostart: tools\\autostart-on.ps1 (README).': 'Masaüstü kısayolları: "ATG Panel" = temiz panel, "ATG Panel Editör" = tasarım araçları (tools\\create-shortcut.ps1). Otomatik başlatma: tools\\autostart-on.ps1 (README).', 'Setup wizard': 'Kurulum sihirbazı', 'Skip': 'Atla', 'Back': 'Geri', 'Next': 'İleri', 'Finish': 'Bitir', 'Close': 'Kapat', 'Refresh': 'Yenile', 'Copy report': 'Raporu kopyala',
  'Windows only': 'Yalnızca Windows', 'Needs the local server (atg-panel). The editor opened as a file cannot check this computer.': 'Yerel sunucu (atg-panel) gerekli. Dosya olarak açılan editör bu bilgisayarı kontrol edemez.',
  'Install FPS and temperature helpers': 'FPS ve sıcaklık yardımcılarını kur', 'Download FPS and temperature helpers?': 'FPS ve sıcaklık yardımcıları indirilsin mi?', 'Yes, download in the background': 'Evet, arka planda indir', 'No thanks': 'Hayır, teşekkürler', 'Yes, download': 'Evet, indir', 'Cancel': 'Vazgeç',
  'Intel PresentMon (FPS)': 'Intel PresentMon (FPS)', 'LibreHardwareMonitor (temperatures, fans, voltages)': 'LibreHardwareMonitor (sıcaklık, fan, voltaj)',
  'Official GitHub release only (HTTPS). The file is checked against the publisher checksum (SHA-256) and, on Windows, its digital signature. If a check fails, it is deleted and nothing is installed.': 'Yalnızca resmi GitHub sürümü (HTTPS). Dosya yayıncının sağlama toplamıyla (SHA-256) ve Windows’ta dijital imzasıyla kontrol edilir. Biri tutmazsa silinir, hiçbir şey kurulmaz.',
  'Nothing is downloaded until you press the button. Temperatures need administrator permission (Windows asks you). If you decline, everything else keeps working.': 'Düğmeye basana kadar hiçbir şey inmez. Sıcaklıklar yönetici izni ister (Windows sana sorar). Reddedersen diğer her şey çalışmaya devam eder.',
  'version': 'sürüm', 'size': 'boyut', 'from': 'kaynak', 'Publisher checksum available': 'Yayıncı sağlama toplamı var', 'No publisher checksum: the file is only checked by its signature.': 'Yayıncı sağlama toplamı yok: dosya yalnızca imzasıyla kontrol edilir.',
  'installed': 'kurulu', 'Looking up the release…': 'Sürüm aranıyor…', 'Downloading…': 'İndiriliyor…', 'Checking the checksum…': 'Sağlama toplamı kontrol ediliyor…', 'Unpacking…': 'Açılıyor…', 'Checking the signature…': 'İmza kontrol ediliyor…', 'Done': 'Bitti',
  'Helpers can only be installed on Windows.': 'Yardımcılar yalnızca Windows’ta kurulabilir.', 'Could not reach GitHub to look up the release (offline?).': 'Sürümü aramak için GitHub’a ulaşılamadı (çevrimdışı mı?).', "The downloaded file did not match the publisher's checksum. It was deleted.": 'İndirilen dosya yayıncının sağlama toplamıyla uyuşmadı. Silindi.', "The program's digital signature is not valid. It was deleted.": 'Programın dijital imzası geçerli değil. Silindi.', 'The download failed.': 'İndirme başarısız oldu.', 'The file was larger than announced and was stopped.': 'Dosya duyurulandan büyük çıktı, durduruldu.', 'Unpacking failed.': 'Açma başarısız oldu.', 'The release has no matching file.': 'Sürümde uygun dosya yok.', 'The release pointed to an unexpected address; stopped.': 'Sürüm beklenmeyen bir adrese işaret ediyordu; durduruldu.', 'Already installing.': 'Zaten kuruluyor.', 'Please confirm first.': 'Önce onayla.', 'Not installed yet.': 'Henüz kurulu değil.', 'Could not start it.': 'Başlatılamadı.', 'Something went wrong.': 'Bir şeyler ters gitti.', 'Unknown helper.': 'Bilinmeyen yardımcı.',
  'Last step: administrator permission': 'Son adım: yönetici izni', 'Start LibreHardwareMonitor (Windows asks for permission)': 'LibreHardwareMonitor’ı başlat (Windows izin sorar)', 'Then in LibreHardwareMonitor: Options → Remote Web Server → Run (port 8085).': 'Sonra LibreHardwareMonitor’da: Options → Remote Web Server → Run (port 8085).', 'PresentMon starts by itself. If FPS stays empty, run the panel as administrator or add your user to the "Performance Log Users" group, then sign out and in.': 'PresentMon kendiliğinden başlar. FPS boş kalırsa paneli yönetici olarak çalıştır ya da kullanıcını "Performance Log Users" grubuna ekle, sonra oturumu kapatıp aç.', 'Permission asked. Check the Windows prompt.': 'İzin soruldu. Windows penceresine bak.',
  'Helper download in the background': 'Yardımcı indirme (arka planda)', 'Helpers are ready.': 'Yardımcılar hazır.', 'A helper could not be installed. You can continue; this does not block the setup.': 'Bir yardımcı kurulamadı. Devam edebilirsin; kurulumu engellemez.',
  'Your screen': 'Ekranın', 'What size is the screen you will show this on?': 'Bunu hangi boyuttaki ekranda göstereceksin?', 'What do you use it for?': 'Ne için kullanacaksın?', 'In games (FPS, temperatures on top of the game)': 'Oyunda (oyunun üstünde FPS, sıcaklık)', 'Desktop / case screen (always visible)': 'Masaüstü / kasa ekranı (hep görünür)', 'Pick a look': 'Bir görünüm seç', 'Recommended for your screen. You can change everything later.': 'Ekranına önerilenler. Sonra her şeyi değiştirebilirsin.', 'Surprise me': 'Şaşırt beni', 'Welcome to ATG Panel': 'ATG Panel’e hoş geldin', 'You can skip this and open it again from Helpers & Check.': 'Bunu atlayabilir, Yardımcılar ve Tanı sayfasından yeniden açabilirsin.', 'Step': 'Adım',
  'Everything this computer can deliver, and what is missing.': 'Bu bilgisayarın verebildiği her şey ve eksikler.', 'PresentMon is not running': 'PresentMon çalışmıyor', 'Install the helpers below, or start with --presentmon. FPS needs it.': 'Aşağıdan yardımcıları kur ya da --presentmon ile başlat. FPS bunu ister.', 'PresentMon stopped': 'PresentMon durdu', 'It needs permission to read ETW events: run as administrator, or add your user to "Performance Log Users", then restart.': 'ETW olaylarını okumak için izin ister: yönetici olarak çalıştır ya da kullanıcını "Performance Log Users" grubuna ekle, sonra yeniden başlat.', 'PresentMon is running, no frames yet': 'PresentMon çalışıyor, henüz kare yok', 'Start a game (fullscreen or borderless). FPS appears when it draws frames.': 'Bir oyun başlat (tam ekran ya da çerçevesiz). Kare çizince FPS görünür.', 'FPS is arriving': 'FPS geliyor',
  'LibreHardwareMonitor cannot be reached (port 8085)': 'LibreHardwareMonitor’a ulaşılamıyor (port 8085)', 'Start LibreHardwareMonitor as administrator, then Options → Remote Web Server → Run.': 'LibreHardwareMonitor’ı yönetici olarak başlat, sonra Options → Remote Web Server → Run.', 'Connected, but it reports no sensors': 'Bağlandı ama sensör bildirmiyor', 'Run LibreHardwareMonitor as administrator so it can load its sensor driver.': 'Sensör sürücüsünü yükleyebilmesi için LibreHardwareMonitor’ı yönetici olarak çalıştır.', 'sensors': 'sensör',
  'Panel window': 'Panel penceresi', 'Opens in its own app window': 'Kendi uygulama penceresinde açılıyor', 'Opened in your normal browser tab': 'Normal tarayıcı sekmesinde açıldı', 'Start without --browser (or use the desktop shortcut) to get its own window. Needs Edge, Chrome or Brave.': 'Kendi penceresi için --browser olmadan başlat (ya da masaüstü kısayolunu kullan). Edge, Chrome veya Brave ister.', 'Not opened by the program (--no-open)': 'Program açmadı (--no-open)', 'nvidia-smi not found': 'nvidia-smi bulunamadı', 'Normal for AMD/Intel graphics. With an NVIDIA card, install the driver; or use LibreHardwareMonitor for GPU values.': 'AMD/Intel ekran kartlarında normal. NVIDIA kartta sürücüyü kur; ya da GPU değerleri için LibreHardwareMonitor kullan.', 'GPU values come from LibreHardwareMonitor': 'GPU değerleri LibreHardwareMonitor’dan geliyor', 'NVIDIA GPU found': 'NVIDIA GPU bulundu', 'CPU and memory load': 'İşlemci ve bellek yükü', 'Available': 'Mevcut', 'Disk usage': 'Disk doluluğu', 'Not available': 'Alınamıyor', 'Disk health and temperature': 'Disk sağlığı ve sıcaklığı', 'Needs Windows (PowerShell) or smartctl, and sometimes administrator rights.': 'Windows (PowerShell) ya da smartctl ister, bazen yönetici hakkı da.', 'Network speed': 'Ağ hızı', 'Measured only while a widget needs it': 'Yalnızca bir widget istediğinde ölçülür', 'No reading yet': 'Henüz ölçüm yok', 'Add a network widget; the first reading takes a few seconds.': 'Bir ağ widget’ı ekle; ilk ölçüm birkaç saniye sürer.', 'PowerShell (system info)': 'PowerShell (sistem bilgisi)', 'Not Windows: detailed system info is limited.': 'Windows değil: ayrıntılı sistem bilgisi sınırlı.', 'Does not answer': 'Yanıt vermiyor', 'Check that Windows PowerShell is installed and not blocked.': 'Windows PowerShell’in kurulu ve engelsiz olduğunu kontrol et.',
  'Sensor sources': 'Sensör kaynakları', 'Helpers': 'Yardımcılar', 'Shortcuts': 'Kısayollar', 'Next template': 'Sonraki şablon', 'Hide / show the panel': 'Paneli gizle / göster', 'Start / stop recording': 'Kaydı başlat / durdur', 'Click, then press the new keys': 'Tıkla, sonra yeni tuşlara bas', 'Use Ctrl, Alt or Shift together with a letter, number or F-key.': 'Ctrl, Alt ya da Shift ile birlikte bir harf, rakam veya F tuşu kullan.', 'This shortcut is already used above.': 'Bu kısayol yukarıda zaten kullanılıyor.', 'This combination is used by the browser or Windows.': 'Bu kombinasyonu tarayıcı ya da Windows kullanıyor.', 'Shortcut saved': 'Kısayol kaydedildi', 'Reset shortcuts': 'Kısayolları sıfırla', 'Shortcuts work while the panel or editor window is focused.': 'Kısayollar panel ya da editör penceresi odaktayken çalışır.', 'Panel hidden': 'Panel gizlendi', 'Panel shown': 'Panel gösterildi', 'Recording started': 'Kayıt başladı',
  'Game detected: ': 'Oyun algılandı: ', 'Make a profile so this layout loads for it?': 'Bu oyun için bu yerleşim otomatik açılsın diye profil yapılsın mı?', 'Make profile': 'Profil yap', 'Profile created for ': 'Profil oluşturuldu: ', 'Worst moment': 'En kötü an', 'at': 'saniye:', 'vs previous session': 'önceki oturuma göre', 'Avg FPS': 'Ort. FPS', '1% low': '%1 düşük', 'Max GPU temp': 'En yüksek GPU sıc.', 'better': 'daha iyi', 'worse': 'daha kötü', 'same': 'aynı', 'First session of this game: nothing to compare yet.': 'Bu oyunun ilk oturumu: kıyaslanacak bir şey yok.',
  'Setup wizard…': 'Kurulum sihirbazı…',
});
const HERR = { windows_only: 'Helpers can only be installed on Windows.', lookup_failed: 'Could not reach GitHub to look up the release (offline?).', hash_mismatch: "The downloaded file did not match the publisher's checksum. It was deleted.", bad_signature: "The program's digital signature is not valid. It was deleted.", download_failed: 'The download failed.', too_large: 'The file was larger than announced and was stopped.', unzip_failed: 'Unpacking failed.', no_asset: 'The release has no matching file.', bad_url: 'The release pointed to an unexpected address; stopped.', busy: 'Already installing.', not_confirmed: 'Please confirm first.', not_installed: 'Not installed yet.', start_failed: 'Could not start it.', unknown: 'Something went wrong.', bad_tool: 'Unknown helper.' };
const HSTAGE = { lookup: 'Looking up the release…', download: 'Downloading…', verify: 'Checking the checksum…', unpack: 'Unpacking…', signature: 'Checking the signature…', done: 'Done' };
const HNAME = { presentmon: 'Intel PresentMon (FPS)', lhm: 'LibreHardwareMonitor (temperatures, fans, voltages)', electron: 'Electron (in-game overlay window)', openrgb: 'OpenRGB (RGB lights, every brand)' };
const HKEYS = ['presentmon', 'lhm', 'electron', 'openrgb'];
const HX = { st: null, plan: {}, confirm: false, timer: 0 };
const hApi = async (p, body) => { try { const r = await fetch(p, body ? { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify(body) } : { headers: { 'x-token': TOKEN }, cache: 'no-store' }); return await r.json(); } catch { return { ok: false, code: 'unknown' }; } };
async function helperRefresh() { if (!LIVE || PHONE) return null; const s = await hApi('/api/helpers/status'); if (s && s.tools) HX.st = s; return HX.st; }
async function helperPlans() { if (!LIVE || !HX.st || !HX.st.supported) return; for (const k of HKEYS) if (!HX.plan[k] || !HX.plan[k].ok) HX.plan[k] = await hApi('/api/helpers/plan?which=' + k); }
const hBusy = () => !!HX.st && Object.values(HX.st.tools).some((x) => ['lookup', 'download', 'verify', 'unpack', 'signature'].includes(x.state));
const hMB = (n) => fd(n / 1048576, 1) + ' MB';
function helperRows(withPlan) {
  const st = HX.st; return HKEYS.filter((k) => st.tools[k]).map((k) => {
    const s = st.tools[k], pl = HX.plan[k] && HX.plan[k].ok ? HX.plan[k].plan : null; let line = '';
    if (['lookup', 'download', 'verify', 'unpack', 'signature'].includes(s.state)) line = `<div class="hxbar"><i style="width:${s.pct || 0}%"></i></div><div class="note">${esc(t(HSTAGE[s.state]))} ${s.state === 'download' ? (s.pct || 0) + '%' : ''}</div>`;
    else if (s.state === 'error') line = `<div class="hwnote">${esc(t(HERR[s.code] || HERR.unknown))}</div>`;
    else if (s.installed) line = `<div class="note">✓ ${esc(t('installed'))}</div>`;
    else if (withPlan && pl) line = `<div class="note">${esc(t('version'))} ${esc(pl.tag)} · ${esc(t('size'))} ${esc(hMB(pl.size))}<br>${esc(t('from'))}: <span style="word-break:break-all">${esc(pl.url)}</span><br>${esc(t(pl.sha256 ? 'Publisher checksum available' : 'No publisher checksum: the file is only checked by its signature.'))}</div>`;
    else if (withPlan && HX.plan[k] && !HX.plan[k].ok) line = `<div class="hwnote">${esc(t(HERR[HX.plan[k].code] || HERR.unknown))}</div>`;
    return `<div class="hxrow"><b>${esc(t(HNAME[k]))}</b>${line}</div>`;
  }).join('');
}
async function helperStart(btn) {   // only ever called from an explicit button press
  for (const k of HKEYS) if (HX.st && HX.st.tools[k] && !HX.st.tools[k].installed) await hApi('/api/helpers/install', { which: k, confirm: true });
  HX.confirm = false; helperWatch();
}
function helperWatch() {
  clearInterval(HX.timer); HX.timer = setInterval(async () => { await helperRefresh(); redrawHelper(); if (!hBusy()) { clearInterval(HX.timer); HX.timer = 0; } }, 900); helperRefresh().then(redrawHelper);
}
function redrawHelper() { if ($('hxBox')) $('hxBox').innerHTML = helperCardHtml(); bindHelper(); if ($('wizStrip')) wizStrip(); }
function lhmSteps() { return `<div class="hwnote ok">${esc(t('Last step: administrator permission'))}<br><button class="sec sm" id="hxLhm">${esc(t('Start LibreHardwareMonitor (Windows asks for permission)'))}</button><br>${esc(t('Then in LibreHardwareMonitor: Options → Remote Web Server → Run (port 8085).'))}<br>${esc(t('PresentMon starts by itself. If FPS stays empty, run the panel as administrator or add your user to the "Performance Log Users" group, then sign out and in.'))}</div>`; }
function helperCardHtml() {
  if (!LIVE) return `<div class="note">${esc(t('Needs the local server (atg-panel). The editor opened as a file cannot check this computer.'))}</div>`;
  if (!HX.st) return '<div class="note">…</div>';
  if (!HX.st.supported) return `<div class="note">${esc(t('Windows only'))}</div><button class="sec sm" disabled>${esc(t('Install FPS and temperature helpers'))}</button>`;
  const all = Object.values(HX.st.tools).every((x) => x.installed), busy = hBusy();
  let h = helperRows(HX.confirm);
  if (HX.confirm && !busy) h += `<div class="note">${esc(t('Official GitHub release only (HTTPS). The file is checked against the publisher checksum (SHA-256) and, on Windows, its digital signature. If a check fails, it is deleted and nothing is installed.'))}<br>${esc(t('Nothing is downloaded until you press the button. Temperatures need administrator permission (Windows asks you). If you decline, everything else keeps working.'))}</div><div class="row2"><button id="hxYes">${esc(t('Yes, download'))}</button><button class="sec" id="hxNo">${esc(t('Cancel'))}</button></div>`;
  else if (!all && !busy) h += `<div class="row2"><button id="hxGo">${esc(t('Install FPS and temperature helpers'))}</button></div>`;
  if (HX.st.tools.lhm.installed && !HX.st.tools.lhm.reachable && !busy) h += lhmSteps();
  return h;
}
function bindHelper() {
  const g = (id, f) => { const e = $(id); if (e) e.onclick = f; };
  g('hxGo', async () => { HX.confirm = true; await helperPlans(); redrawHelper(); });
  g('hxNo', () => { HX.confirm = false; redrawHelper(); });
  g('hxYes', () => helperStart());
  g('hxLhm', async () => { const r = await hApi('/api/helpers/start-lhm', {}); toast(r.ok ? 'Permission asked. Check the Windows prompt.' : (HERR[r.code] || HERR.unknown)); });
}

/* ---- Diagnostics tab ---- */
const DIAG = {
  presentmon: { name: 'Intel PresentMon (FPS)', st: { ok: ['FPS is arriving'], not_started: ['PresentMon is not running', 'Install the helpers below, or start with --presentmon. FPS needs it.'], need_permission: ['FPS needs a one-time Windows permission', 'Windows only lets administrators or members of "Performance Log Users" read game frames. Press the button below once and say Yes to the Windows prompt.'], need_relogin: ['Permission given: sign out of Windows once', 'Sign out and back in (or restart the PC). After that FPS works without administrator rights.'], exited: ['PresentMon stopped', 'It needs permission to read ETW events: run as administrator, or add your user to "Performance Log Users", then restart.'], silent: ['PresentMon is running, no frames yet', 'Start a game (fullscreen or borderless). FPS appears when it draws frames.'], no_game: ['PresentMon is running, no frames yet', 'Start a game (fullscreen or borderless). FPS appears when it draws frames.'] } },
  pawnio: { name: 'PawnIO driver (CPU temperature, motherboard fans)', st: { missing: ['CPU temperature and motherboard fans are missing', 'Install the free, signed PawnIO driver from pawnio.eu (official edition), then restart the PC. Its authors want users to install it themselves, so ATG Panel does not install it silently.'] } },
  lhm: { name: 'LibreHardwareMonitor (temperatures, fans, voltages)', st: { ok: ['sensors'], need_permission: ['Temperatures need a one-time Windows permission', 'Press Give permission below once.'], unreachable: ['LibreHardwareMonitor cannot be reached (port 8085)', 'Start LibreHardwareMonitor as administrator, then Options → Remote Web Server → Run.'], empty: ['Connected, but it reports no sensors', 'Run LibreHardwareMonitor as administrator so it can load its sensor driver.'] } },
  nvidia: { name: 'NVIDIA GPU', st: { ok: ['NVIDIA GPU found'], via_lhm: ['GPU values come from LibreHardwareMonitor'], missing: ['nvidia-smi not found', 'Normal for AMD/Intel graphics. With an NVIDIA card, install the driver; or use LibreHardwareMonitor for GPU values.'] } },
  cpu: { name: 'CPU and memory load', st: { ok: ['Available'] } },
  disk: { name: 'Disk usage', st: { ok: ['Available'], missing: ['Not available'] } },
  disk_health: { name: 'Disk health and temperature', st: { ok: ['Available'], missing: ['Not available', 'Needs Windows (PowerShell) or smartctl, and sometimes administrator rights.'] } },
  net: { name: 'Network speed', st: { ok: ['Available'], idle: ['Measured only while a widget needs it'], missing: ['No reading yet', 'Add a network widget; the first reading takes a few seconds.'] } },
  window: { name: 'Panel window', st: { app: ['Opens in its own app window'], browser: ['Opened in your normal browser tab', 'Start without --browser (or use the desktop shortcut) to get its own window. Needs Edge, Chrome or Brave.'], none: ['Not opened by the program (--no-open)'] } },
  powershell: { name: 'PowerShell (system info)', st: { checked: ['Available'], not_windows: ['Not Windows: detailed system info is limited.'] } },
};
let diagData = null, diagTimer = 0;
async function diagLoad() { if (!LIVE) return; const d = await hApi('/api/diag'); if (d && d.checks) { diagData = d; HX.st = d.helpers; } if ($('p-diag').classList.contains('on')) renderDiag(); }
function diagRows() {
  return diagData.checks.map((c) => { const m = DIAG[c.id]; if (!m) return ''; let [msg, hint] = m.st[c.state] || [c.state];
    let ok = c.ok; if (c.id === 'powershell') ok = c.state === 'not_windows' ? null : c.ok === true ? true : false; if (c.id === 'powershell' && ok === false) { msg = 'Does not answer'; hint = 'Check that Windows PowerShell is installed and not blocked.'; } else if (c.id === 'powershell' && ok) msg = 'Available';
    if (c.id === 'net' && c.state === 'idle') ok = null; if (c.id === 'nvidia' && c.state === 'via_lhm') ok = true; if (c.id === 'presentmon' && (c.state === 'silent' || c.state === 'no_game')) ok = null;
    const dot = ok === true ? 'ok' : ok === false ? 'bad' : 'mid', extra = c.detail && c.state !== 'ok' && c.id !== 'lhm' ? ` <span class="note">${esc(c.detail)}</span>` : (c.id === 'lhm' && c.detail ? ' · ' + esc(c.detail.replace(/ sensors$/, '')) + ' ' + esc(t('sensors')) : '');
    return `<div class="dgrow"><i class="dg ${dot}"></i><div><b>${esc(t(m.name))}</b><div>${esc(t(msg))}${extra}</div>${hint && ok !== true ? `<div class="note">${esc(t(hint))}</div>` : ''}</div></div>`; }).join('');
}
function renderDiag() {
  const el = $('p-diag'); if (!el) return;
  if (!LIVE) { el.innerHTML = `<div class="hwc"><b>PresentMon</b><div style="color:var(--ui-mu);margin-top:4px">${t('For FPS and stutter. Free, from Intel.')}</div></div><div class="hwc"><b>LibreHardwareMonitor</b><div style="color:var(--ui-mu);margin-top:4px">${t('For temperatures and fans. Free and open source.')}</div></div><div style="color:var(--ui-mu);font-size:12px;margin-top:8px">${t('In the installed program both are set up here with one click. This demo uses made-up numbers.')}</div>`; return; }
  el.innerHTML = `<h3>${t('Diagnostics')}</h3><div class="note">${t('Everything this computer can deliver, and what is missing.')}</div>
    <div id="dgList">${diagData ? diagRows() : '<div class="note">…</div>'}</div>
    ${diagData && diagData.checks.some((c) => (c.id === 'presentmon' || c.id === 'lhm') && c.state === 'need_permission') ? `<div class="permbox"><b>${t('FPS and temperatures need one Windows permission')}</b><span>${t('Press the button once and say Yes in the Windows prompt. After that FPS, temperatures and fan control work every time, without questions.')}</span><button id="dgPerm">${t('Give permission')}</button></div>` : ''}
    <div class="row2"><button class="sec sm" id="dgRef">${t('Refresh')}</button><button class="sec sm" id="dgCopy">${t('Copy report')}</button></div>
    <h3>${t('Helpers')}</h3><div id="hxBox">${helperCardHtml()}</div>
    <div class="row2"><button class="sec sm" id="wizOpen">${t('Setup wizard…')}</button></div>`;
  $('dgRef').onclick = diagLoad; $('wizOpen').onclick = openWizard; bindHelper();
  if ($('dgPerm')) $('dgPerm').onclick = async () => { const r = await hApi('/api/helpers/fps-permission', { confirm: true }); toast(r && r.ok ? 'Say Yes in the Windows prompt. Temperatures start in a few seconds; FPS after you sign out and back in once.' : 'Could not ask Windows for the permission.'); setTimeout(diagLoad, 4000); };
  $('dgCopy').onclick = async () => { const txt = 'ATG Panel diagnostics\n' + diagData.checks.map((c) => `${c.id}: ${c.state}${c.ok === false ? ' (!)' : ''}${c.detail ? ' - ' + c.detail : ''}`).join('\n'); try { await navigator.clipboard.writeText(txt); toast('Copied'); } catch { toast('Copy failed'); } };
}
(function () {
  const tabs = document.querySelector('#right .tabs'); if (!tabs || PHONE) return;
  const b = document.createElement('button'); b.dataset.p = 'diag'; b.textContent = 'Diagnostics'; tabs.appendChild(b);
  const pane = document.createElement('div'); pane.className = 'pane'; pane.id = 'p-diag'; $('right').appendChild(pane);
  b.onclick = () => { document.querySelectorAll('#right .tabs button').forEach((x) => x.classList.toggle('on', x === b)); document.querySelectorAll('.pane').forEach((p) => p.classList.toggle('on', p.id === 'p-diag')); renderDiag(); diagLoad(); helperRefresh().then(redrawHelper); clearInterval(diagTimer); diagTimer = setInterval(() => { if (!$('p-diag').classList.contains('on')) return clearInterval(diagTimer); diagLoad(); }, 3000); };
  if (QS.get('tab') === 'diag') setTimeout(() => b.click(), 400);
  $('lang').addEventListener('change', () => setTimeout(() => { if ($('p-diag').classList.contains('on')) renderDiag(); }, 60));
})();

/* ---- first-run setup wizard (skippable, reopenable) ---- */
const WIZ = { step: 0, mode: 'game', dev: null };
function wizStrip() { const s = $('wizStrip'); if (!s) return; if (!HX.st || !HX.st.supported) { s.innerHTML = ''; return; } const tl = Object.values(HX.st.tools); const busy = hBusy(), err = tl.find((x) => x.state === 'error'), pct = Math.round(tl.reduce((a, x) => a + (x.installed ? 100 : x.pct || 0), 0) / tl.length);
  s.innerHTML = busy ? `<div class="hxbar"><i style="width:${pct}%"></i></div><span>${esc(t('Helper download in the background'))} ${pct}%</span>` : err ? `<span class="wbad">${esc(t('A helper could not be installed. You can continue; this does not block the setup.'))}</span>` : tl.every((x) => x.installed) ? `<span>✓ ${esc(t('Helpers are ready.'))}</span>` : ''; }
function wizTemplates(dev) {
  const d = DEV[dev], cls = aspectClass(d.w, d.h, d.round), game = WIZ.mode === 'game';
  if (game && !d.overlay) return d.mon ? ['Corner Compact (1080p)', 'Corner Detailed (1080p)', 'Dark HUD'] : ['Corner Compact (1080p)', 'Corner Detailed (1080p)', 'Dark HUD'];
  if (d.mon) return cls === 'portrait' ? ['Simple', 'Portrait Stack (monitor)', 'Dark HUD'] : ['Dark HUD', 'White cards', 'Simple'];
  if (d.round) return ['Simple', 'Stealth Carbon (round AIO)', 'Neon Ring (round AIO)'];
  if (cls === 'wide') return ['Dark HUD', 'White cards', 'Ember Dashboard (1280×400)'];
  if (cls === 'small' || d.w <= 480) return ['3.5" Compact (480×320)', 'Square Mini (240×240)', '4.3" Strip (480×272)'];
  return ['Dark HUD', 'White cards', 'Simple'];
}
function openWizard() { WIZ.step = 0; WIZ.dev = L.device; let w = $('wiz'); if (!w) { w = document.createElement('div'); w.id = 'wiz'; document.body.appendChild(w); } w.classList.add('on'); helperRefresh().then(async () => { await helperPlans(); renderWiz(); }); renderWiz(); }
function closeWizard(done) { const w = $('wiz'); if (w) w.classList.remove('on'); try { localStorage.setItem('atgpanel.wiz', '1'); } catch {} if (QS.has('firstrun')) setTimeout(() => { location.replace(location.pathname + '?panel=1&nowiz=1'); }, 900); }
function renderWiz() {
  const w = $('wiz'); if (!w || !w.classList.contains('on')) return; const N = 5, s = WIZ.step; let body = '', foot = '';
  const nav = (back, next, nextLabel) => `<div class="row2">${back ? `<button class="sec" id="wzBack">${t('Back')}</button>` : ''}<button id="wzNext">${t(nextLabel || 'Next')}</button></div>`;
  if (s === 0) {
    const sup = LIVE && HX.st && HX.st.supported;
    body = `<h2>${t('Welcome to ATG Panel')}</h2><p class="note">${t('You can skip this and open it again from Helpers & Check.')}</p><h3>${t('Download FPS and temperature helpers?')}</h3>` + (LIVE ? (HX.st ? (sup ? helperRows(true) + `<div class="note">${esc(t('Official GitHub release only (HTTPS). The file is checked against the publisher checksum (SHA-256) and, on Windows, its digital signature. If a check fails, it is deleted and nothing is installed.'))}<br>${esc(t('Nothing is downloaded until you press the button. Temperatures need administrator permission (Windows asks you). If you decline, everything else keeps working.'))}</div>` : `<div class="note">${esc(t('Windows only'))}</div>`) : '<div class="note">…</div>') : `<div class="note">${esc(t('Needs the local server (atg-panel). The editor opened as a file cannot check this computer.'))}</div>`);
    foot = `<div class="row2">${sup && !Object.values(HX.st.tools).every((x) => x.installed) && !hBusy() ? `<button id="wzYes">${t('Yes, download in the background')}</button>` : ''}<button class="sec" id="wzNext">${sup && !hBusy() ? t('No thanks') : t('Next')}</button></div>`;
  } else if (s === 1) {
    const ks = Object.keys(DEV).filter((k) => !DEV[k].overlay);
    body = `<h3>${t('Your screen')}</h3><div class="note">${t('What size is the screen you will show this on?')}</div><select id="wzDev">${ks.map((k) => `<option value="${k}" ${k === WIZ.dev ? 'selected' : ''}>${esc(t(DEV[k].name))}</option>`).join('')}</select>`; foot = nav(true);
  } else if (s === 2) {
    body = `<h3>${t('What do you use it for?')}</h3><div class="wzopt"><button class="${WIZ.mode === 'game' ? 'on' : 'sec'}" data-m="game">${t('In games (FPS, temperatures on top of the game)')}</button><button class="${WIZ.mode === 'desk' ? 'on' : 'sec'}" data-m="desk">${t('Desktop / case screen (always visible)')}</button></div>`; foot = nav(true);
  } else if (s === 3) {
    const list = wizTemplates(WIZ.dev); body = `<h3>${t('Pick a look')}</h3><div class="note">${t('Recommended for your screen. You can change everything later.')}</div><div class="wzopt">${list.map((k) => `<button class="sec" data-tp="${esc(k)}">${esc(t(k))}</button>`).join('')}<button class="sec" id="wzRand">${t('Surprise me')}</button></div>`; foot = nav(true);
  } else {
    body = `<h3>${t('Last step: administrator permission')}</h3>` + (LIVE && HX.st && HX.st.supported ? `<div class="note">${esc(t('PresentMon starts by itself. If FPS stays empty, run the panel as administrator or add your user to the "Performance Log Users" group, then sign out and in.'))}</div>` + (HX.st.tools.lhm.installed ? `<div class="row2"><button id="hxLhm">${esc(t('Start LibreHardwareMonitor (Windows asks for permission)'))}</button></div><div class="note">${esc(t('Then in LibreHardwareMonitor: Options → Remote Web Server → Run (port 8085).'))}</div>` : '') : `<div class="note">${esc(t('Windows only'))}</div>`); foot = nav(true, true, 'Finish');
  }
  w.innerHTML = `<div class="wzcard"><div class="wzhead"><span>${t('Step')} ${s + 1}/${N}</span><button class="sec sm" id="wzSkip">${t('Skip')}</button></div>${body}${foot}<div id="wizStrip" class="wzstrip"></div></div>`;
  wizStrip();
  const g = (id, f) => { const e = $(id); if (e) e.onclick = f; };
  g('wzSkip', () => closeWizard()); g('wzBack', () => { WIZ.step--; renderWiz(); });
  g('wzNext', () => { if (WIZ.step >= N - 1) return closeWizard(); WIZ.step++; renderWiz(); });
  g('wzYes', async () => { await helperStart(); WIZ.step = 1; renderWiz(); });
  g('hxLhm', async () => { const r = await hApi('/api/helpers/start-lhm', {}); toast(r.ok ? 'Permission asked. Check the Windows prompt.' : (HERR[r.code] || HERR.unknown)); });
  if ($('wzDev')) $('wzDev').onchange = (e) => { WIZ.dev = e.target.value; };
  w.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => { WIZ.mode = b.dataset.m; renderWiz(); });
  w.querySelectorAll('[data-tp]').forEach((b) => b.onclick = () => { snap(true); const l = TEMPLATES[b.dataset.tp](WIZ.dev); useLayout(l); save(); WIZ.step = 4; renderWiz(); });
  g('wzRand', () => { snap(true); const l = TEMPLATES[wizTemplates(WIZ.dev)[0]](WIZ.dev); useLayout(l); document.querySelector('[data-p=theme]').click(); $('gRand').click(); document.querySelector('[data-p=widget]').click(); WIZ.step = 4; renderWiz(); });
  if (s === 1) { const sel = $('wzDev'); if (sel) sel.addEventListener('change', () => { if (L.device !== WIZ.dev) { snap(true); const od = L.device; L.device = WIZ.dev; fitLayout(od, WIZ.dev); applyDevice(); renderAll(); $('dev').value = WIZ.dev; save(); } }); }
  if (HX.timer === 0 && hBusy()) helperWatch();
}

/* ---- game detection (gallery/games.json) -> profile suggestion ---- */
let GAMES = null, gameSeen = '', gameDismissed = new Set();
async function gamesLoad() { if (!LIVE || PANEL) return; try { const r = await fetch('/gallery/games.json', { cache: 'no-store' }); const j = await r.json(); if (Array.isArray(j)) GAMES = j.slice(0, 500).filter((g) => g && /^[\w.\- ]{1,64}$/.test(String(g.exe)) && typeof g.name === 'string').map((g) => ({ exe: String(g.exe).toLowerCase(), name: str(g.name, 60) })); } catch {} }
function gameTick() {
  if (!GAMES || PANEL || !curApp) return; const app = curApp.toLowerCase(); if (app === gameSeen) return; gameSeen = app;
  const g = GAMES.find((x) => x.exe === app); if (!g || gameDismissed.has(app)) return;
  const P = getProfiles(); if (P.rules.some((r) => r.proc && r.proc.toLowerCase() === app)) return;
  let b = $('gameSug'); if (!b) { b = document.createElement('div'); b.id = 'gameSug'; document.body.appendChild(b); }
  b.innerHTML = `<span><b>${esc(t('Game detected: '))}${esc(g.name)}</b> · ${esc(t('Make a profile so this layout loads for it?'))}</span><button id="gsYes">${t('Make profile')}</button><button class="sec" id="gsNo">✕</button>`; b.classList.add('on');
  $('gsNo').onclick = () => { gameDismissed.add(app); b.classList.remove('on'); };
  $('gsYes').onclick = () => { const name = g.name; const s = getSaved(); s[name] = JSON.parse(JSON.stringify(L)); try { localStorage.setItem('atgpanel.layouts', JSON.stringify(s)); } catch {} refreshSaved(); const p = getProfiles(); if (p.rules.length < 30) { p.rules.push({ proc: g.exe, layout: name }); setProfiles(p); } gameDismissed.add(app); b.classList.remove('on'); toast(t('Profile created for ') + g.name); if ($('p-rules').classList.contains('on')) renderRules(); };
}
HB.add(gameTick, 1500); gamesLoad();

/* ---- configurable shortcuts ---- */
const HK_DEF = { next: 'Alt+Shift+N', hide: 'Alt+Shift+H', rec: 'Alt+Shift+R' };
const HK_NAME = { next: 'Next template', hide: 'Hide / show the panel', rec: 'Start / stop recording' };
const HK_RESERVED = ['Ctrl+W', 'Ctrl+T', 'Ctrl+N', 'Ctrl+Q', 'Ctrl+R', 'Ctrl+F', 'Ctrl+S', 'Ctrl+P', 'Ctrl+L', 'Ctrl+Z', 'Ctrl+Y', 'Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+A', 'Ctrl+D', 'Ctrl+H', 'Ctrl+J', 'Ctrl+U', 'Ctrl+O', 'Ctrl+Shift+N', 'Ctrl+Shift+T', 'Ctrl+Shift+W', 'Ctrl+Shift+I', 'Alt+F4', 'F5', 'F11', 'F12', 'Alt+Tab', 'Ctrl+Alt+E', 'Ctrl+Alt+O', 'Ctrl+Alt+P'];
const HK_RE = /^(Ctrl\+)?(Alt\+)?(Shift\+)?([A-Z0-9]|F([1-9]|1[0-2]))$/;
function hkLoad() { let k = {}; try { k = JSON.parse(localStorage.getItem('atgpanel.keys') || '{}'); } catch {} const o = {}; for (const a in HK_DEF) o[a] = typeof k[a] === 'string' && HK_RE.test(k[a]) && /^(Ctrl|Alt|Shift)\+/.test(k[a]) ? k[a] : HK_DEF[a]; return o; }
const hkCombo = (e) => { let k = ''; if (/^Key[A-Z]$/.test(e.code)) k = e.code.slice(3); else if (/^Digit\d$/.test(e.code)) k = e.code.slice(5); else if (/^F([1-9]|1[0-2])$/.test(e.code)) k = e.code; else return null; return (e.ctrlKey ? 'Ctrl+' : '') + (e.altKey ? 'Alt+' : '') + (e.shiftKey ? 'Shift+' : '') + k; };
function hkAction(a) {
  if (a === 'next') { const ks = Object.keys(TEMPLATES); let i = ks.findIndex((k) => TEMPLATES[k]('none').name === L.name); const k = ks[(i + 1) % ks.length]; snap(true); useLayout(TEMPLATES[k](L.device)); save(); toast(t('Next template') + ': ' + t(k)); }
  else if (a === 'hide') { const h = stage.style.visibility === 'hidden'; stage.style.visibility = h ? '' : 'hidden'; toast(h ? 'Panel shown' : 'Panel hidden'); }
  else if (a === 'rec') { if (SES) sesStop(); else { sesStart(false); toast('Recording started'); } }
}
document.addEventListener('keydown', (e) => {
  const c = hkCombo(e); if (!c || HK_REC.on) return; const k = hkLoad(); const a = Object.keys(k).find((x) => k[x] === c); if (!a) return; e.preventDefault(); e.stopPropagation(); hkAction(a);
}, true);
const HK_REC = { on: false };
function hkRender() {
  const el = $('p-keys'); if (!el || $('hkBox')) return; const k = hkLoad(); const d = document.createElement('div'); d.id = 'hkBox';
  d.innerHTML = `<h3>${t('Shortcuts')}</h3><div class="note">${t('Shortcuts work while the panel or editor window is focused.')} ${t('Use Ctrl, Alt or Shift together with a letter, number or F-key.')}</div>` + Object.keys(HK_DEF).map((a) => `<label class="f"><span>${t(HK_NAME[a])}</span><input type="text" readonly data-hk="${a}" value="${esc(k[a])}" title="${t('Click, then press the new keys')}"></label>`).join('') + `<div class="note" id="hkMsg"></div><div class="row2"><button class="sec sm" id="hkReset">${t('Reset shortcuts')}</button></div>`;
  el.appendChild(d);
  $('hkReset').onclick = () => { try { localStorage.removeItem('atgpanel.keys'); } catch {} $('hkBox').remove(); hkRender(); };
  d.querySelectorAll('[data-hk]').forEach((inp) => {
    inp.onfocus = () => { HK_REC.on = true; inp.value = '…'; };
    inp.onblur = () => { HK_REC.on = false; inp.value = hkLoad()[inp.dataset.hk]; };
    inp.onkeydown = (e) => {
      e.preventDefault(); e.stopPropagation(); if (e.key === 'Escape') return inp.blur(); if (['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) return;
      const c = hkCombo(e), msg = $('hkMsg');
      if (!c || !(e.ctrlKey || e.altKey || e.shiftKey)) { msg.textContent = t('Use Ctrl, Alt or Shift together with a letter, number or F-key.'); return; }
      if (HK_RESERVED.includes(c)) { msg.textContent = t('This combination is used by the browser or Windows.'); return; }
      const cur = hkLoad(); if (Object.keys(cur).some((x) => x !== inp.dataset.hk && cur[x] === c)) { msg.textContent = t('This shortcut is already used above.'); return; }
      cur[inp.dataset.hk] = c; try { localStorage.setItem('atgpanel.keys', JSON.stringify(cur)); } catch {} msg.textContent = t('Shortcut saved'); inp.value = c;
    };
  });
}
(function () { const rr = renderRules; renderRules = function () { rr.apply(this, arguments); try { hkRender(); } catch (e) {} }; })();

/* ---- session report: worst moment + comparison with the previous session ---- */
(function () {
  const sm = summarize; summarize = function (S) {
    const s = sm(S); if (!s) return s; const R = S.rows; let k = -1, mn = Infinity; R.forEach((r, i) => { if (r[1] != null && isFinite(r[1]) && r[1] > 0 && r[1] < mn) { mn = r[1]; k = i; } });
    if (k >= 0) s.worst = { t: Math.round((R[k][0] - R[0][0]) / 1000), fps: Math.round(mn), gt: R[k][3] != null ? Math.round(R[k][3]) : null, ft: R[k][2] != null ? Math.round(R[k][2] * 10) / 10 : null }; return s;
  };
  const sn = sanSes; sanSes = function (s) { const o = sn(s); if (o && s && s.worst && typeof s.worst === 'object') { const n = (v) => (v == null || !isFinite(+v) ? null : +v); o.worst = { t: n(s.worst.t) || 0, fps: n(s.worst.fps), gt: n(s.worst.gt), ft: n(s.worst.ft) }; } return o; };
  const sh = summaryHtml; summaryHtml = function (s) {
    let h = sh(s); if (SMALLSCR()) return h; const P = L.theme.pal;
    const i = sesList.findIndex((x) => x.id === s.id), older = (i >= 0 ? sesList.slice(i + 1) : sesList), prev = older.find((x) => x.app && x.app === s.app) || null;
    const d = (a, b, hi) => { if (a == null || b == null) return ''; const df = a - b, good = hi ? df > 0 : df < 0; return Math.abs(df) < 0.5 ? `<span style="color:var(--muted)">${esc(t('same'))}</span>` : `<span style="color:${good ? P.ok : P.bad}">${df > 0 ? '+' : '−'}${Math.abs(df).toFixed(0)} ${esc(t(good ? 'better' : 'worse'))}</span>`; };
    let extra = '';
    if (s.worst) { const pos = s.dur ? Math.max(0, Math.min(100, s.worst.t / s.dur * 100)) : 0; extra += `<div style="margin-top:6px;font-size:12px"><b>${esc(t('Worst moment'))}</b>: ${esc(t('at'))} ${Math.floor(s.worst.t / 60)}:${String(s.worst.t % 60).padStart(2, '0')} · ${s.worst.fps} FPS${s.worst.gt != null ? ' · GPU ' + s.worst.gt + '°' : ''}<div style="position:relative;height:6px;border-radius:3px;background:color-mix(in srgb,var(--muted) 30%,transparent);margin-top:3px"><i style="position:absolute;left:calc(${pos}% - 4px);top:-2px;width:8px;height:10px;border-radius:3px;background:${P.bad}"></i></div></div>`; }
    extra += prev ? `<div style="margin-top:6px;font-size:12px"><b>${esc(t('vs previous session'))}</b> (${esc(new Date(prev.t0).toLocaleDateString())}): ${esc(t('Avg FPS'))} ${d(s.avg, prev.avg, true)} · ${esc(t('1% low'))} ${d(s.low1, prev.low1, true)} · ${esc(t('Max GPU temp'))} ${d(s.maxGpuT, prev.maxGpuT, false)}</div>` : `<div style="margin-top:6px;font-size:12px;color:var(--muted)">${esc(t('First session of this game: nothing to compare yet.'))}</div>`;
    return h.replace('<div class="shareslot"></div>', extra + '<div class="shareslot"></div>');
  };
})();

/* ---- editor: collapsed 'Add widget' + one-line widget descriptions ---- */
(function libUi() {
  const DESC = {
    number: 'One big live value, like FPS or GPU temperature.',
    gauge: 'A round gauge that fills up with a value (load, temperature).',
    bar: 'A horizontal bar showing a percentage, like CPU or RAM load.',
    graph: 'A small line graph of a value over the last minute, like frame time.',
    tile: 'A small card with a label, a value and a thin bar.',
    text: 'Your own text, for a title or a name.',
    clock: 'Current time and date.',
    sig: 'Your ATG handwritten signature, in your theme colours.',
    image: 'Your own picture or logo.',
    ring2: 'Two values in one round gauge (for example CPU load and temperature).',
    frame: 'A decorative frame to group widgets.',
    procs: 'The programs using the most CPU, RAM or network right now.',
    bottleneck: 'A short hint if your processor, memory or PCIe slot may be holding the graphics card back.'
  };
  const TRD = {
    'One big live value, like FPS or GPU temperature.': 'Tek büyük canlı değer; örneğin FPS ya da ekran kartı sıcaklığı.',
    'A round gauge that fills up with a value (load, temperature).': 'Bir değerle dolan yuvarlak gösterge (yük, sıcaklık).',
    'A horizontal bar showing a percentage, like CPU or RAM load.': 'İşlemci ya da RAM yükü gibi yüzdeyi gösteren yatay çubuk.',
    'A small line graph of a value over the last minute, like frame time.': 'Bir değerin son dakikadaki küçük çizgi grafiği; örneğin kare süresi.',
    'A small card with a label, a value and a thin bar.': 'Etiket, değer ve ince bir çubuk içeren küçük kart.',
    'Your own text, for a title or a name.': 'Kendi yazınız; başlık ya da isim için.',
    'Current time and date.': 'Güncel saat ve tarih.',
    'Your ATG handwritten signature, in your theme colours.': 'Tema renklerinizde el yazısı ATG imzası.',
    'Your own picture or logo.': 'Kendi resminiz ya da logonuz.',
    'Two values in one round gauge (for example CPU load and temperature).': 'Tek yuvarlak göstergede iki değer (örneğin işlemci yükü ve sıcaklığı).',
    'A decorative frame to group widgets.': 'Öğeleri gruplamak için süs çerçevesi.',
    'The programs using the most CPU, RAM or network right now.': 'Şu an en çok işlemci, RAM ya da ağ kullanan programlar.',
    'A short hint if your processor, memory or PCIe slot may be holding the graphics card back.': 'İşlemci, bellek ya da PCIe yuvası ekran kartını geride tutuyorsa kısa bir ipucu.',
    'Edit': 'Düzenle', 'Edit (E)': 'Düzenle (E)', 'Back to panel': 'Panele dön',
    'Back to the clean panel (no editing tools). Your layout is saved automatically.': 'Temiz panele dön (düzenleme araçları yok). Düzeniniz otomatik kaydedilir.',
    };
  Object.assign(TR, TRD);
  const lib = $('lib'), head = $('libH'), plus = $('libP');
  const decorate = () => { lib.querySelectorAll('button[data-t]').forEach((b) => { const d = DESC[b.dataset.t]; if (d && !b.querySelector('.ld')) { const sp = document.createElement('span'); sp.className = 'ld'; sp.textContent = d; b.appendChild(sp); } }); };
  decorate(); new MutationObserver(decorate).observe(lib, { childList: true });
  let open = false; try { open = localStorage.getItem('atgpanel.libopen') === '1'; } catch {}
  const apply = () => { lib.classList.toggle('fold', !open); plus.textContent = open ? '–' : '+'; };
  head.onclick = () => { open = !open; try { localStorage.setItem('atgpanel.libopen', open ? '1' : '0'); } catch {} apply(); };
  apply();
})();
/* ---- simple mode: themes, background features, in-game corner, event cards, auto fit ---- */
const BGK = ['cool', 'bn', 'stutter', 'summary', 'rec'];
const BGD = { cool: 'Overheating warning', bn: 'Bottleneck hint', stutter: 'Stutter cause', summary: 'Game summary', rec: 'Session recording' };
const BGH = { cool: 'A small card when the processor or graphics card runs too hot.', bn: 'A hint when one part may be holding the graphics card back.', stutter: 'Names the program that was busy when the game stuttered.', summary: 'A short card with the results when a game ends.', rec: 'Quietly keeps a history of your games, so summaries and comparisons work.' };
const BGS = (() => { let o = {}; try { o = JSON.parse(localStorage.getItem('atgpanel.bg') || '{}') || {}; } catch {} return o; })();
function bgOn(k) { return BGS[k] !== false; }
function bgSet(k, v) { BGS[k] = !!v; try { localStorage.setItem('atgpanel.bg', JSON.stringify(BGS)); } catch {} }
const EVSEEN = {};
function evCard(key, kind, title, body) {
  if (!L || OVERLAY && false) return; const now = Date.now(); if (EVSEEN[key] && now - EVSEEN[key] < 120000) return; EVSEEN[key] = now;
  let el = $('evc'); if (!el) { el = document.createElement('div'); el.id = 'evc'; stage.appendChild(el); }
  const P = L.theme.pal, d = DEV[L.device] || { w: 800, h: 480 }, fs = Math.max(9, Math.min(15, d.w / 55));
  const col = kind === 'bad' ? P.bad : kind === 'ok' ? P.ok : P.warn;
  el.style.cssText = `font-size:${fs}px;--evc:${col}`;
  el.className = (d.round ? 'round ' : '') + 'on';
  el.innerHTML = `<i></i><div><b>${esc(title)}</b><span>${esc(body || '')}</span></div><button aria-label="close">×</button>`;
  el.querySelector('button').onclick = () => el.classList.remove('on');
  clearTimeout(evCard.t); evCard.t = setTimeout(() => el.classList.remove('on'), 9000);
}
const THEME_CARDS = [
  { id: 'hud', name: 'Dark HUD', tpl: 'Dark HUD', make: hudTheme },
  { id: 'cards', name: 'White cards', tpl: 'White cards', make: cardTheme },
  { id: 'simple', name: 'Simple', tpl: 'Simple', make: atgTheme('#8f7bff') }
]
function themeOf(c) { if (c.make) return c.make(); return { pal: { ...PRESETS[c.preset] }, font: c.font, bg: c.bg, radius: 12, glow: .5 }; }
function cardLayout(c) { const dk = typeof L !== 'undefined' && L && DEV[L.device] && !DEV[L.device].overlay ? L.device : undefined; const l = TEMPLATES[c.tpl](dk); const th = themeOf(c); l.theme = { ...l.theme, ...th, pal: th.pal }; return l; }
const MINI_V = { fps: 144, frametime: 6.9, gpu_load: 78, gpu_temp: 66, gpu_vram: 54, gpu_clock: 2310, gpu_power: 286, cpu_load: 41, cpu_temp: 58, cpu_power: 74, ram: 46, fan_rpm: 1420, disk: 61, disk_temp: 42, fps_1low: 104, fps_01low: 81, net_down_mbps: 212, net_up_mbps: 24, cpu_vcore: 1.12, ram_vdimm: 1.35 };
function miniHtml(c, lay) {
  const oL = L, ov = { ...vals }, od = { ...dvals }, oh = {}; const ks = Object.keys(SRC);
  let out = '';
  try {
    L = lay || cardLayout(c); const d = DEV[L.device] || { w: 800, h: 480 }, P = L.theme.pal;
    ks.forEach((k) => { vals[k] = MINI_V[k] != null ? MINI_V[k] : null; oh[k] = hist[k]; hist[k] = Array.from({ length: 60 }, (_, i) => (MINI_V[k] || 50) * (0.82 + 0.16 * Math.sin(i / 5 + k.length) + 0.04 * Math.sin(i * 1.7))); });
    Object.keys(dvals).forEach((k) => delete dvals[k]);
    const vars = ROLES.map((r) => `--${r}:${P[r]}`).join(';') + `;--font:${FONTS[L.theme.font] || FONTS.Clean};--radius:${L.theme.radius || 12}px;--glow:${L.theme.glow == null ? .5 : L.theme.glow}`;
    const ws = L.widgets.map((w) => `<div class="w" style="left:${w.x}px;top:${w.y}px;width:${w.w}px;height:${w.h}px"><div class="in" style="${ALIGNABLE.includes(w.type) ? 'align-items:' + ((w.opts.align || 'left') === 'center' ? 'center' : (w.opts.align === 'right' ? 'flex-end' : 'flex-start')) + ';text-align:' + (w.opts.align || 'left') : ''}">${inner(w)}</div></div>`).join('');
    out = `<div class="minibox" style="aspect-ratio:${d.w}/${d.h};--bg:${P.bg}"><div class="mini" data-w="${d.w}" style="width:${d.w}px;height:${d.h}px;${vars};color:${P.text};font-family:var(--font);background:radial-gradient(70% 60% at 28% 30%,color-mix(in srgb,${P.primary} 20%,${P.bg}),${P.bg} 70%)">${ws}</div></div>`;
  } catch (e) { out = ''; }
  L = oL; ks.forEach((k) => { vals[k] = ov[k]; if (oh[k]) hist[k] = oh[k]; }); Object.keys(dvals).forEach((k) => delete dvals[k]); Object.assign(dvals, od);
  return out;
}
const MINI_FIT = (m) => { const pw = m.parentNode.clientWidth; if (pw) m.style.transform = `scale(${pw / +m.dataset.w})`; };
// A preview is scaled to the width of its box. That width can change after the first fit (the page lays out, a side pane appears), so each box is watched.
const MINI_RO = typeof ResizeObserver === 'function' ? new ResizeObserver((es) => { for (const e of es) { const m = e.target.querySelector('.mini'); if (m) MINI_FIT(m); } }) : null;
function fitMinis(root) { (root || document).querySelectorAll('.mini').forEach(MINI_FIT); if (MINI_RO) { MINI_RO.disconnect(); document.querySelectorAll('.minibox').forEach((b) => MINI_RO.observe(b)); } }
function themeCardHtml(c, on) {
  const P = themeOf(c).pal;
  const hx = /^#([0-9a-f]{6})$/i.exec(String(P.bg || '')), lum = hx ? (parseInt(hx[1].slice(0, 2), 16) * .3 + parseInt(hx[1].slice(2, 4), 16) * .59 + parseInt(hx[1].slice(4), 16) * .11) / 255 : 0;
  return `<button class="thc${on ? ' on' : ''}${lum > .55 ? ' lt' : ''}" data-th="${c.id}">${miniHtml(c)}<span>${esc(t(c.name))}</span></button>`;
}
function applyThemeCard(id) {
  const c = THEME_CARDS.find((x) => x.id === id); if (!c) return; snap(true);
  const d = DEV[L.device] || {};
  if (d.overlay || d.round) { const n = themeOf(c); if (c.make) L.theme = n; else { L.theme.pal = n.pal; L.theme.font = n.font; L.theme.bg = n.bg; } }
  else { const l = cardLayout(c); useLayout(l); setTimeout(autoFitDevice, 50); }
  applyTheme(); renderAll(); renderTheme(); save();
}
function themeCardsOn() { const pr = L && L.theme && L.theme.pal ? L.theme.pal.primary : ''; return THEME_CARDS.find((c) => themeOf(c).pal.primary === pr); }
function renderThemes() {
  const el = $('p-themes'); if (!el) return; const cur = themeCardsOn();
  const ovn = (DEV[L.device] || {}).overlay ? `<div class="note" style="margin-bottom:10px">${t('You are on the small in-game layout, so themes only change colours.')} <button id="thNorm" class="sec sm">${t('Back to the normal panel layout')}</button></div>` : '';
  el.innerHTML = `${ovn}<div class="thgrid">${THEME_CARDS.map((c) => themeCardHtml(c, cur && cur.id === c.id)).join('')}</div>`;
  const SCR = Object.keys(DEV).filter((k) => !DEV[k].overlay);
  el.insertAdjacentHTML('afterbegin', `<h3>${t('Your screen')}</h3><label class="f"><span>${t('Screen size')}</span><select id="thDev">${SCR.map((k) => `<option value="${k}"${k === L.device ? ' selected' : ''}>${esc(t(DEV[k].name))}</option>`).join('')}</select></label>
    <div class="row2"><button class="sec sm" id="thPanel">${t('Open the panel window')}</button><button class="sec sm" id="thMon">${t('Second monitor')}</button></div><div class="note" style="margin-bottom:12px">${t('Drag the panel window to your case screen and press F for full screen.')}</div><h3>${t('Look')}</h3>`);
  $('thDev').onchange = (e) => { const c = THEME_CARDS.find((x) => x.tpl === L.name); const d = $('dev'); d.value = e.target.value; d.dispatchEvent(new Event('change')); setTimeout(() => { if (c) applyThemeCard(c.id); renderThemes(); try { fit(); } catch {} }, 60); };   // redraw the theme for the new screen, not just shrink it
  $('thPanel').onclick = () => $('bPanel').click(); $('thMon').onclick = () => $('bMon').click();
  el.insertAdjacentHTML('beforeend', `<h3 style="margin-top:16px">${t('Share')}</h3><div class="row2"><button class="sec sm" id="thExp">${t('Save this theme to a file')}</button><button class="sec sm" id="thImp">${t('Open a theme file')}</button></div><div class="note">${t('Send the file to a friend; they open it here and get the same look.')}</div>`);
  $('thExp').onclick = () => $('bExp').click(); $('thImp').onclick = () => $('bImp').click();
  if ($('thNorm')) $('thNorm').onclick = restoreNormalLayout;
  el.querySelectorAll('[data-th]').forEach((b) => b.onclick = () => { applyThemeCard(b.dataset.th); renderThemes(); }); fitMinis(el);
}
function renderBgf() {
  const el = $('p-bgf'); if (!el) return;
  el.innerHTML = BGK.map((k) => `<label class="bgrow"><span><b>${t(BGD[k])}</b><em>${t(BGH[k])}</em></span><input type="checkbox" data-bg="${k}" ${bgOn(k) ? 'checked' : ''}></label>`).join('') + `<div class="row2" style="margin-top:12px"><button class="sec sm" id="bgDet">${t('Open details')}</button><button class="sec sm" id="bgTest">${t('Show a test card')}</button></div>`;
  el.insertAdjacentHTML('afterbegin', `<label class="bgrow"><span><b>${t('Temperature next to the clock')}</b><em>${t('A small icon in the Windows tray shows the GPU temperature; it turns yellow at 85 °C and red at 90 °C.')}</em></span><input type="checkbox" id="trayOn"></label>`);
  (async () => { const c = $('trayOn'); if (!c) return; if (LIVE) { try { const j = await (await fetch('/api/tray', { headers: { 'x-token': TOKEN } })).json(); c.checked = !!j.saved; } catch {} } c.onchange = async () => { if (!LIVE) return toast('Works in the installed program on Windows'); try { const j = await (await fetch('/api/tray', { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ on: c.checked }) })).json(); if (c.checked && !j.on) toast('Works in the installed program on Windows'); } catch {} }; })();
  el.querySelectorAll('[data-bg]').forEach((i) => i.onchange = () => bgSet(i.dataset.bg, i.checked));
  try { renderGameMode(el); } catch {}
  $('bgDet').onclick = () => window.showSettingsPage('system');
  $('bgTest').onclick = () => { delete EVSEEN.test; evCard('test', 'warn', t('Cooling'), t('This is how a warning looks.')); };
}
function restoreNormalLayout() { snap(true); const pv = window.__prevLayout; if (pv && !(DEV[pv.device] || {}).overlay) useLayout(pv); else useLayout(cardLayout(THEME_CARDS[0])); document.body.classList.remove('demoGame'); setTimeout(autoFitDevice, 50); applyTheme(); renderAll(); renderTheme(); renderThemes(); save(); try { renderOvs(); } catch {} toast('Back to the normal panel layout'); }
window.restoreNormalLayout = restoreNormalLayout;
function renderOvs() {
  const el = $('p-ovs'); if (!el) return;
  const ovLay = isOvlLayout(L), ig = (ovLay ? L.ovl : L.ingame) || OVL_DEF();
  const at = (a) => ig.anchor === a ? ' on' : '', sz = (v) => Math.abs(ig.scale - v) < 0.06 ? ' on' : '';
  el.innerHTML = `<label class="f ovauto"><span><b>${t('Automatic')}</b><small>${t('Opens over the game when a game starts, back to the panel when it ends. Nothing to press.')}</small></span><input type="checkbox" id="ovsAuto" ${OVC && OVC.auto === false ? '' : 'checked'}></label>
    <h3>${t('Where in the game')}</h3>
    <div class="hudbox" id="hudBox" role="img" aria-label="${t('Where in the game')}"></div>
    <div class="ovpick"><button class="${at('tl')}" data-oc="tl" title="${t('Top left')}">↖</button><button class="${at('tc')}" data-oc="tc" title="${t('Top centre')}">↑</button><button class="${at('tr')}" data-oc="tr" title="${t('Top right')}">↗</button><button class="${at('bl')}" data-oc="bl" title="${t('Bottom left')}">↙</button><button class="${at('br')}" data-oc="br" title="${t('Bottom right')}">↘</button></div>
    <h3>${t('What to show')}</h3><div class="ovchips">${OVPICK_ALL.map((k) => `<button class="chip${(ig.pick || OVPICK_DEF).includes(k) ? ' on' : ''}" data-pk="${k}">${esc(t(OVNAME[k]))}</button>`).join('')}</div>
    <label class="f"><span>${t('Frame time graph')}</span><input type="checkbox" id="ovGraph" ${ig.graph ? 'checked' : ''}></label>
    <h3>${t('Size')}</h3><div class="row2"><button class="sec sm${sz(0.8)}" data-os="0.8">${t('Small')}</button><button class="sec sm${sz(1)}" data-os="1">${t('Medium')}</button><button class="sec sm${sz(1.3)}" data-os="1.3">${t('Large')}</button></div>
    <div class="ovnow"><b id="ovsState"></b><button id="ovsToggle" class="sec sm"></button></div><div class="note" id="ovsErr" style="color:var(--ui-warn,#ffb86b)"></div>
    <div class="note">${t('By hand: Ctrl+Alt+O shows or hides it, Ctrl+Alt+E lets you drag it, Ctrl+Alt+P goes back to the panel, Ctrl+Alt+B records a benchmark.')}</div>
    ${ovLay ? `<div class="note" style="margin-top:10px">${t('You are on the small in-game layout, so themes only change colours.')}</div><div class="row2"><button id="ovsNorm">${t('Back to the normal panel layout')}</button></div><details class="adv"><summary>${t('More settings')}</summary><div id="ovAdv">${ovlHtml()}</div></details>` : ''}`;
  hudMount($('hudBox'), hudLayout());   // same component the overlay window draws
  const upd = (patch) => { snap(true); const o = cleanOvl({ ...ig, ...patch }); if (ovLay) { L.ovl = o; applyOvl(); } else L.ingame = o; save(); renderOvs(); };
  el.querySelectorAll('[data-oc]').forEach((b) => b.onclick = () => upd({ anchor: b.dataset.oc, mx: 0, my: 0 }));
  el.querySelectorAll('[data-os]').forEach((b) => b.onclick = () => upd({ scale: +b.dataset.os }));
  el.querySelectorAll('[data-pk]').forEach((b) => b.onclick = () => { const cur = [...(ig.pick || OVPICK_DEF)], k = b.dataset.pk, i = cur.indexOf(k); if (i >= 0) { if (cur.length > 1) cur.splice(i, 1); } else cur.push(k); upd({ pick: OVPICK_ALL.filter((x) => cur.includes(x)) }); });
  if ($('ovGraph')) $('ovGraph').onchange = (e) => upd({ graph: e.target.checked });
  if ($('ovsNorm')) $('ovsNorm').onclick = restoreNormalLayout;
  if (ovLay && $('ovAdv')) bindOvl($('ovAdv'));
  const tg = $('ovsToggle'); if (tg) tg.onclick = () => setGameMode(!OVC.running); paintMode();
}
window.renderThemes = renderThemes; window.renderBgf = renderBgf; window.renderOvs = renderOvs;
/* first run: a single "pick a theme" screen (can be skipped) */
openWizard = function () {
  let w = $('wiz'); if (!w) { w = document.createElement('div'); w.id = 'wiz'; document.body.appendChild(w); }
  const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches), LY = .6;
  document.body.classList.add('intro'); w.classList.add('on');
  try { RIB.intro(LY); } catch {}
  w.innerHTML = `<div class="intro-in" role="dialog" aria-modal="true" aria-labelledby="wzT">
    <div class="wz-lang seg" role="group" aria-label="Dil / Language"><button data-wl="tr" class="${LANG === 'tr' ? 'on' : ''}">Türkçe</button><button data-wl="en" class="${LANG === 'en' ? 'on' : ''}">English</button></div>
    <div class="intro-top"><h1 class="intro-mark" translate="no">ATG</h1><p class="intro-sub">${t('Your PC, as a live line.')}</p></div>
    <div class="intro-pick"><h2 id="wzT">${t('Pick a look.')}</h2><div class="thgrid big">${THEME_CARDS.map((c) => themeCardHtml(c, false)).join('')}</div>
    <div class="wz-foot"><span>${t('Everything stays on this PC. Nothing is sent anywhere.')}</span><button class="sec" id="thSkip">${t('Skip for now')}</button></div></div></div>`;
  const land = (done) => {
    try { localStorage.setItem('atgpanel.wiz', '1'); } catch {}
    const fin = () => { document.body.classList.remove('intro'); w.classList.remove('on'); w.innerHTML = ''; try { showSettingsPage('mon'); } catch {} };
    const fl = $('flood'); if (!done || RM || !fl) { fin(); return; }
    const y = Math.round(LY * innerHeight); fl.style.cssText = `display:block;opacity:1;transition:none;clip-path:inset(${y - 1}px 0 ${innerHeight - y - 1}px 0)`; fl.offsetWidth;
    fl.style.transition = 'clip-path .75s cubic-bezier(.7,0,.2,1)'; fl.style.clipPath = 'inset(0 0 0 0)';
    setTimeout(() => { fin(); fl.style.transition = 'opacity .6s ease'; fl.style.opacity = '0'; setTimeout(() => { fl.style.cssText = ''; }, 700); }, 820);
  };
  w.querySelectorAll('[data-th]').forEach((b) => b.onclick = () => { applyThemeCard(b.dataset.th); land(true); });
  w.querySelectorAll('[data-wl]').forEach((b) => b.onclick = () => { const sel = $('lang'); if (!sel || sel.value === b.dataset.wl) return; sel.value = b.dataset.wl; sel.dispatchEvent(new Event('change')); setTimeout(openWizard, 160); });
  $('thSkip').onclick = () => land(false); fitMinis(w); setTimeout(() => fitMinis(w), 60);
};
Object.assign(TR, { 'selected to free': 'temizlenmeye seçili', 'What can be cleaned': 'Temizlenebilecekler', 'Nothing to clean right now.': 'Şu an temizlenecek bir şey yok.', 'Your PC, as a live line.': 'Bilgisayarın, canlı bir çizgi olarak.', 'Pick a look.': 'Bir görünüm seç.', 'Welcome.': 'Hoş geldin.', 'Pick a look for your case screen. You can change it any time under Themes.': 'Kasa ekranın için bir görünüm seç. İstediğin zaman Temalar’dan değiştirebilirsin.', 'Everything stays on this PC. Nothing is sent anywhere.': 'Her şey bu bilgisayarda kalır. Hiçbir yere bir şey gönderilmez.', 'Skip for now': 'Şimdilik atla', 'Layout files': 'Düzen dosyaları' });
/* the screen size is found automatically */
/* panel window: rebuild a template layout at the window's own size so it fills the window (no letterbox bands) */
function winFill() {
  const W = Math.max(320, innerWidth), H = Math.max(200, innerHeight);
  if (L.device === 'win' && DEV.win && Math.abs(DEV.win.w - W) < 3 && Math.abs(DEV.win.h - H) < 3) return;
  const old = DEV.win; DEV.win = { name: 'This window', w: W, h: H, win: true };
  let l = null; try { l = TEMPLATES[L.name]('win'); } catch {}
  if (!l || l.device !== 'win') { if (old) DEV.win = old; else delete DEV.win; return; }
  L.widgets = l.widgets.map((w) => ({ ...w, id: rid() })); L.device = 'win'; applyDevice(); renderAll();
}
function autoFitDevice() {
  if (!PANEL || !L || L.autofit === false) return; const d = DEV[L.device]; if (!d || d.round || d.overlay) return;
  if (!QS.has('fix') && TEMPLATES[L.name] && d.w >= 400) { winFill(); return; }
  const ar = innerWidth / Math.max(1, innerHeight); if (Math.abs(Math.log(ar / (d.w / d.h))) < 0.12) return;
  if (QS.has('fix')) return;   // a fixed-size window already has the screen's exact size
  // closest shape first (monitor sizes included), then the size closest to the real screen, so a 16:9 monitor gets 1920x1080 / 1440p / 4K, not 480x272
  const px = innerWidth * (devicePixelRatio || 1); let best = null, bd = 9, bw = 1e9;
  for (const k in DEV) { const x = DEV[k]; if (x.round || x.overlay || x.w < 400) continue; const dd = Math.abs(Math.log(ar / (x.w / x.h))), dw = Math.abs(x.w - px); if (dd < bd - 0.03 || (Math.abs(dd - bd) <= 0.03 && dw < bw)) { bd = dd; bw = dw; best = k; } }
  if (bd > 0.25) return;   // no screen size has this shape (window still being dragged or resized): keep the layout as it is
  if (best && Math.abs(Math.log((DEV[best].w / DEV[best].h) / (d.w / d.h))) > 0.7) return;   // a very different shape (bar <-> square or 16:9) would squash the parts on top of each other: keep the layout and let it sit centred
  if (best && best !== L.device) { const o = L.device; fitLayout(o, best); L.device = best; applyDevice(); renderAll(); }
}
if (PANEL) { setTimeout(autoFitDevice, 150); setTimeout(autoFitDevice, 600); let rz = 0; addEventListener('resize', () => { fit(); clearTimeout(rz); rz = setTimeout(autoFitDevice, 60); }); addEventListener('atg-refit', () => { fit(); autoFitDevice(); }); }
Object.assign(TR, {
  'Themes': 'Temalar', 'Background features': 'Arka plan özellikleri', 'In game': 'Oyun üstü', 'Helpers': 'Yardımcılar', 'Details': 'Detaylar',
  'Pick a look. One click, nothing else to set up.': 'Bir görünüm seç. Tek tık, başka ayar yok.',
  'These work quietly and only show a small card when something matters.': 'Bunlar arkada sessizce çalışır; önemli bir şey olunca küçük bir kart çıkar.',
  'Where the small panel sits on top of your game.': 'Küçük panelin oyunun üstünde nerede duracağı.',
  'Overheating warning': 'Isınma uyarısı', 'Bottleneck hint': 'Darboğaz ipucu', 'Stutter cause': 'Takılma nedeni', 'Game summary': 'Oyun özeti', 'Session recording': 'Oturum kaydı',
  'A small card when the processor or graphics card runs too hot.': 'İşlemci ya da ekran kartı çok ısınınca küçük bir kart çıkar.',
  'A hint when one part may be holding the graphics card back.': 'Bir parça ekran kartını geride tutuyorsa ipucu verir.',
  'Names the program that was busy when the game stuttered.': 'Oyun takılırken meşgul olan programın adını söyler.',
  'A short card with the results when a game ends.': 'Oyun bitince sonuçlarla kısa bir kart çıkar.',
  'Quietly keeps a history of your games, so summaries and comparisons work.': 'Oyun geçmişini sessizce tutar; özet ve karşılaştırma bunun sayesinde çalışır.',
  'Open details': 'Detayları aç', 'Show a test card': 'Deneme kartı göster', 'This is how a warning looks.': 'Uyarı böyle görünür.', 'Cooling': 'Soğutma',
  'Want to change colours yourself? Open Advanced > Look.': 'Renkleri kendin değiştirmek istersen Gelişmiş > Görünüm.',
  'Corner': 'Köşe', 'Size': 'Boyut', 'Small': 'Küçük', 'Medium': 'Orta', 'Large': 'Büyük', 'Pick a theme': 'Bir tema seç', 'Skip': 'Atla',
  'This layout is not an in-game layout. Use the small in-game layout to place it over a game.': 'Bu yerleşim oyun üstü için değil. Oyunun üstüne koymak için küçük oyun üstü yerleşimini kullan.',
  'Use the in-game layout': 'Oyun üstü yerleşimini kullan',
  'In the game: Ctrl+Alt+E to drag it, Ctrl+Alt+O to show or hide. Needs the overlay program (Electron).': 'Oyunda: Ctrl+Alt+E ile sürükle, Ctrl+Alt+O ile göster/gizle. Oyun üstü programı (Electron) gerekir.',
  'Advanced': 'Gelişmiş', 'Ember': 'Kor', 'Emerald': 'Zümrüt', 'Crimson': 'Kızıl', 'Gold': 'Altın', 'Rose': 'Gül', 'Violet night': 'Mor gece', 'Matcha': 'Matcha'
});

/* ---- parts editor helpers: magnet, guides, align, mirror, layout sketches ---- */
function paintSel() { wl.querySelectorAll('.w').forEach((el) => el.classList.toggle('sel', msel.has(el.dataset.id) || el.dataset.id === sel)); }
function drawGuides(gx, gy) {
  let g = $('guides'); if (!g) { g = document.createElement('div'); g.id = 'guides'; stage.appendChild(g); }
  g.innerHTML = (gx || []).map((x) => `<i class="gl v" style="left:${x}px"></i>`).join('') + (gy || []).map((y) => `<i class="gl h" style="top:${y}px"></i>`).join('');
}
function magnet(w, nx, ny, ex) {
  const d = DEV[L.device], th = 7 / Math.max(scale, 0.2), tx = [0, d.w / 2, d.w], ty = [0, d.h / 2, d.h];
  L.widgets.forEach((o) => { if (o === w || (ex && ex.includes(o.id))) return; tx.push(o.x, o.x + o.w / 2, o.x + o.w); ty.push(o.y, o.y + o.h / 2, o.y + o.h); });
  const pick = (pos, size, tg) => { let best = null; [0, size / 2, size].forEach((off) => tg.forEach((t) => { const dd = Math.abs(pos + off - t); if (dd <= th && (!best || dd < best.dd)) best = { dd, v: Math.round(t - off), line: t }; })); return best; };
  const bx = pick(nx, w.w, tx), by = pick(ny, w.h, ty);
  return { x: bx ? bx.v : null, y: by ? by.v : null, gx: bx ? [bx.line] : [], gy: by ? [by.line] : [] };
}
function alignTargets() { const ids = msel.size ? [...msel] : sel ? [sel] : []; return ids.map(byId).filter(Boolean); }
function alignDo(cmd) {
  let ws = alignTargets(); const d = DEV[L.device];
  if (cmd === 'mirror' && !ws.length) ws = L.widgets.slice();
  if (!ws.length) { toast('Click a part first'); return; }
  snap(true);
  const bb = ws.length > 1 && cmd !== 'mirror' ? (() => { const x0 = Math.min(...ws.map((w) => w.x)), y0 = Math.min(...ws.map((w) => w.y)); return { x: x0, y: y0, w: Math.max(...ws.map((w) => w.x + w.w)) - x0, h: Math.max(...ws.map((w) => w.y + w.h)) - y0 }; })() : { x: 0, y: 0, w: d.w, h: d.h };
  if (cmd === 'hc') ws.forEach((w) => { w.x = Math.round(bb.x + (bb.w - w.w) / 2); });
  else if (cmd === 'vc') ws.forEach((w) => { w.y = Math.round(bb.y + (bb.h - w.h) / 2); });
  else if (cmd === 'left') ws.forEach((w) => { w.x = bb.x; });
  else if (cmd === 'right') ws.forEach((w) => { w.x = bb.x + bb.w - w.w; });
  else if (cmd === 'top') ws.forEach((w) => { w.y = bb.y; });
  else if (cmd === 'bottom') ws.forEach((w) => { w.y = bb.y + bb.h - w.h; });
  else if (cmd === 'mirror') ws.forEach((w) => { w.x = d.w - (w.x + w.w); });
  else if (cmd === 'dh' || cmd === 'dv') {
    if (ws.length < 3) { toast('Pick 3 or more parts (Shift+click)'); return; }
    const H = cmd === 'dh', k = H ? 'x' : 'y', sz = H ? 'w' : 'h', o = ws.slice().sort((a, b) => a[k] - b[k]);
    const span = o[o.length - 1][k] + o[o.length - 1][sz] - o[0][k], gap = (span - o.reduce((a, w) => a + w[sz], 0)) / (o.length - 1); let cur = o[0][k];
    o.forEach((w) => { w[k] = Math.round(cur); cur += w[sz] + gap; });
  }
  ws.forEach(refreshEl); renderProps(); save();
}
function renderParts() {
  const pane = $('p-parts'); if (!pane) return; let box = $('alignBox');
  if (!box) { box = document.createElement('div'); box.id = 'alignBox'; const lib = $('lib'); if (lib) lib.after(box); else pane.prepend(box); }
  const d = DEV[L.device], cur = L;
  const B = (c, label, tip) => `<button class="sec sm" data-al="${c}" title="${t(tip)}">${t(label)}</button>`;
  box.innerHTML = `<h3>${t('Align')}</h3><div class="note">${t('Click a part. Shift+click adds more. Arrow keys move 1 px, Shift+arrows 10 px.')}</div>
    <div class="alg">${B('hc', 'Centre ↔', 'Centre horizontally')}${B('vc', 'Centre ↕', 'Centre vertically')}${B('left', 'Left', 'Align left')}${B('right', 'Right', 'Align right')}${B('top', 'Top', 'Align top')}${B('bottom', 'Bottom', 'Align bottom')}${B('dh', 'Spread ↔', 'Equal gaps, left to right (3 or more)')}${B('dv', 'Spread ↕', 'Equal gaps, top to bottom (3 or more)')}${B('mirror', 'Mirror', 'Mirror the selected parts around the screen centre (all parts if none is selected)')}</div>
    <label class="f"><span>${t('Magnet')}</span><input type="checkbox" id="alMag" ${L.magnet !== false ? 'checked' : ''}></label><label class="f"><span>${t('Show grid')}</span><input type="checkbox" id="alGrid" ${L.showGrid !== false ? 'checked' : ''}></label>`;
  box.querySelectorAll('[data-al]').forEach((b) => b.onclick = () => alignDo(b.dataset.al));
  $('alMag').onchange = (e) => { L.magnet = e.target.checked; save(); }; $('alGrid').onchange = (e) => { L.showGrid = e.target.checked; applyDevice(); save(); };
  fitMinis(box);
}
window.renderParts = renderParts;
Object.assign(TR, { 'For FPS and stutter. Free, from Intel.': 'FPS ve takılma için. Ücretsiz, Intel yapımı.', 'For temperatures and fans. Free and open source.': 'Sıcaklık ve fanlar için. Ücretsiz ve açık kaynak.', 'In the installed program both are set up here with one click. This demo uses made-up numbers.': 'Kurulu programda ikisi de burada tek tıkla kurulur. Bu demo uydurma sayılar kullanır.', 'Where in the game': 'Oyunda nerede', 'Top left': 'Sol üst', 'Top centre': 'Üst orta', 'Top right': 'Sağ üst', 'Bottom left': 'Sol alt', 'Bottom right': 'Sağ alt', 'By hand: Ctrl+Alt+O shows or hides it, Ctrl+Alt+E lets you drag it, Ctrl+Alt+P goes back to the panel.': 'Elle: Ctrl+Alt+O gösterir/gizler, Ctrl+Alt+E ile sürüklersin, Ctrl+Alt+P panele döner.', 'Automatic': 'Otomatik', 'Opens over the game when a game starts, back to the panel when it ends. Nothing to press.': 'Oyun başlayınca oyunun üstünde kendiliğinden açılır, oyun bitince panele döner. Basacak bir şey yok.', 'Automatic switching on': 'Otomatik geçiş açık', 'Automatic switching off': 'Otomatik geçiş kapalı', 'Back to the normal panel layout': 'Normal panel düzenine dön', 'You are on the small in-game layout, so themes only change colours.': 'Küçük oyun düzenindesin, bu yüzden temalar yalnızca rengi değiştirir.', 'Demo: this is how the overlay sits over a game. The real overlay needs the ATG Panel program.': 'Demo: oyun üstü oyunun üzerinde böyle görünür. Gerçek oyun üstü için ATG Panel programı gerekir.', 'Align': 'Hizala', 'Click a part. Shift+click adds more. Arrow keys move 1 px, Shift+arrows 10 px.': 'Bir parçaya tıkla. Shift+tık ile birkaçını seç. Ok tuşları 1 px, Shift+ok 10 px kaydırır.', 'Centre ↔': 'Yatay ortala', 'Centre ↕': 'Dikey ortala', 'Left': 'Sola', 'Right': 'Sağa', 'Top': 'Üste', 'Bottom': 'Alta', 'Spread ↔': 'Eşit dağıt ↔', 'Spread ↕': 'Eşit dağıt ↕', 'Mirror': 'Simetrik yap',
  'Centre horizontally': 'Yatayda ortala', 'Centre vertically': 'Dikeyde ortala', 'Align left': 'Sola hizala', 'Align right': 'Sağa hizala', 'Align top': 'Üste hizala', 'Align bottom': 'Alta hizala', 'Equal gaps, left to right (3 or more)': 'Soldan sağa eşit boşluk (3 veya daha fazla)', 'Equal gaps, top to bottom (3 or more)': 'Yukarıdan aşağı eşit boşluk (3 veya daha fazla)', 'Mirror the selected parts around the screen centre (all parts if none is selected)': 'Seçili parçaları ekran merkezine göre yansıt (seçim yoksa hepsini)',
  'Magnet': 'Mıknatıs', 'Layout sketches': 'Yerleşim taslakları', 'Ready-made, evenly spaced layouts in your colours. One click replaces the parts (Ctrl+Z undoes).': 'Renklerinle hazır, eşit aralıklı düzenler. Tek tık parçaları değiştirir (Ctrl+Z geri alır).', 'Click a part first': 'Önce bir parçaya tıkla', 'Pick 3 or more parts (Shift+click)': '3 veya daha fazla parça seç (Shift+tık)',
  'One big centre': 'Tek büyük merkez', 'Big left, cards right': 'Solda büyük, sağda kartlar', 'Two rings, symmetric': 'İki halka, simetrik', 'Strip on top, cards below': 'Üstte şerit, altta kartlar', 'Small corner block': 'Küçük köşe bloğu', 'Vertical stack': 'Dikey yığın', 'Grid of six': 'Altılı ızgara', 'Three gauges': 'Üç gösterge' });

/* ---- Panel | In game switch, and the ways back from the overlay ---- */
var OVC = { running: false, error: null, available: true, seen: false };
async function ovApi(path, post, body) { try { const r = await fetch('/api/overlay/' + path, { method: post ? 'POST' : 'GET', headers: { 'x-token': TOKEN }, body: body ? JSON.stringify(body) : undefined }); return await r.json(); } catch { return null; } }
function paintMode() {
  if (!OVC) return;
  const sw = $('modeSw'); if (!sw) return;
  sw.querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b.dataset.m === 'game') === !!OVC.running));
  $('modeNow').textContent = t('Now:') + ' ' + (OVC.running ? t('In game') : t('Panel window'));
  const e = $('ovsState'); if (e) e.textContent = $('modeNow').textContent;
  const b = $('ovsToggle'); if (b) b.textContent = OVC.running ? t('Back to the panel window') : t('Start the in-game overlay');
  const au = $('ovsAuto'); if (au) { au.checked = OVC.auto !== false; au.onchange = async () => { OVC.auto = au.checked; if (LIVE) { const j = await ovApi('auto', true, { on: au.checked }); if (j) Object.assign(OVC, j); } toast(au.checked ? 'Automatic switching on' : 'Automatic switching off'); }; }
  const er = $('ovsErr'); if (er) er.textContent = OVC.error === 'electron-missing' ? t('The overlay part is not installed yet. Install it in Helpers (one click).') : OVC.error === 'unavailable' ? t('The overlay can only be started from the ATG Panel program.') : '';
}
async function ovRefresh() { if (!LIVE || OVERLAY || PANEL) return; const j = await ovApi('status'); if (j) { const was = OVC.running; Object.assign(OVC, j); if (OVC.seen && was && !OVC.running) toast('Back in the panel window'); OVC.seen = true; paintMode(); } }
async function setGameMode(on) {
  if (!LIVE) { OVC.running = !!on; document.body.classList.toggle('demoGame', !!on); paintMode(); if (!on && (DEV[L.device] || {}).overlay) { restoreNormalLayout(); return; } toast(on ? 'Demo: this is how the overlay sits over a game. The real overlay needs the ATG Panel program.' : 'Back in the panel window'); return; }
  const j = await ovApi(on ? 'start' : 'stop', true); if (j) Object.assign(OVC, j); paintMode();
  if (on && j && j.error) toast(j.error === 'electron-missing' ? 'The overlay part is not installed yet. Install it in Helpers (one click).' : 'The overlay can only be started from the ATG Panel program.');
  if (on) { toast('Starting the in-game overlay. Back: Ctrl+Alt+P'); setTimeout(ovRefresh, 2500); setTimeout(ovRefresh, 9000); }
}
(function () {
  const sw = $('modeSw'); if (!sw) return;
  if (PANEL || OVERLAY || PHONE) { sw.style.display = 'none'; $('modeNow').style.display = 'none'; return; }
  sw.querySelectorAll('button').forEach((b) => b.onclick = () => setGameMode(b.dataset.m === 'game'));
  paintMode(); ovRefresh(); setInterval(ovRefresh, 3000);
})();
if (OVERLAY && window.atgOverlay && window.atgOverlay.back) {
  const hint = document.createElement('div'); hint.id = 'ovHint'; hint.textContent = t('To go back to the panel: Ctrl+Alt+P'); document.body.appendChild(hint);
  setTimeout(() => hint.classList.add('gone'), 8000);
  const btn = document.createElement('button'); btn.id = 'ovBack'; btn.textContent = t('Back to the panel'); btn.onclick = () => window.atgOverlay.back(); document.body.appendChild(btn);
  let dw = 0; const inZone = (e) => e.clientX > innerWidth - 150 && e.clientY < 70;
  document.addEventListener('mousemove', (e) => { if (inZone(e)) { if (!dw) dw = setTimeout(() => { btn.classList.add('on'); window.atgOverlay.hot(true); }, 1000); } else { clearTimeout(dw); dw = 0; } });
  if (window.atgOverlay.onHot) window.atgOverlay.onHot((on) => { if (!on) btn.classList.remove('on'); });
}
Object.assign(TR, {
  'Panel': 'Panel', 'In game': 'Oyun üstü', 'Now:': 'Şu an:', 'Panel window': 'Panel penceresi', 'Back to the panel window': 'Panel penceresine dön', 'Start the in-game overlay': 'Oyun üstünü başlat',
  'Back in the panel window': 'Panel penceresine dönüldü', 'Needs the ATG Panel program': 'ATG Panel programı gerekli', 'Starting the in-game overlay. Back: Ctrl+Alt+P': 'Oyun üstü başlıyor. Geri dönüş: Ctrl+Alt+P',
  'Electron was not found. Install it once with: npm i -g electron': 'Electron bulunamadı. Bir kez şunu kur: npm i -g electron', 'The overlay can only be started from the ATG Panel program.': 'Oyun üstü yalnızca ATG Panel programından başlatılabilir.',
  'To go back to the panel: Ctrl+Alt+P': 'Panele dönmek için: Ctrl+Alt+P', 'Back to the panel': 'Panele dön', 'Panel window or in-game overlay': 'Panel penceresi ya da oyun üstü',
  'Three ways back to the panel': 'Panele dönmenin üç yolu', 'The switch at the top of this window': 'Bu pencerenin üstündeki Panel | Oyun üstü anahtarı', 'Keyboard: Ctrl+Alt+P (works inside the game)': 'Klavye: Ctrl+Alt+P (oyunun içinde de çalışır)', 'Tray icon near the clock: right click, Back to the panel': 'Saatin yanındaki tepsi simgesi: sağ tık, Panele dön', 'Or rest the mouse in the top-right corner of the screen for a second.': 'Ya da fare imlecini ekranın sağ üst köşesinde bir saniye beklet.', 'Settings': 'Ayarlar', 'Settings (E)': 'Ayarlar (E)'
});

/* ---- settings-app layout: left menu, one page at a time, basics first, rest under "Advanced" ---- */
(function () {
  if (PHONE || OVERLAY) return;
  const ICON = {
    extras: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 12h8M12 8v8"/>',
    rgb: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    games: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3M15.5 12h.01M18 13.5h.01"/>',
    mon: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    themes: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.6-1.2.2-2.5 1.6-2.5H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/>',
    bgf: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
    ovs: '<rect x="3" y="4" width="18" height="14" rx="2"/><rect x="14" y="12" width="5" height="4" rx="1"/>',
    adv: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    general: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14 3h-4l-.6 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2L10 21h4l.6-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/>',
    look: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.6-1.2.2-2.5 1.6-2.5H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    parts: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M17.5 14v7M14 17.5h7"/>',
    alerts: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
    session: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    gallery: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/>',
    system: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    helpers: '<path d="M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.4 2.4-2.6-.6-.6-2.6z"/>',
    tools: '<path d="M4 7h16M4 12h10M4 17h6"/><circle cx="18" cy="16" r="3"/><path d="m20.2 18.2 1.8 1.8"/>',
    keys: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    apps: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5h7"/>',
    boost: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>',
    health: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12.5l2.3 2.3 4.7-4.8"/>',
    story: '<path d="M6 21V4M6 4h12l-3 4.5L18 13H6"/>',
    xray: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5M8.5 11h5M11 8.5v5"/>'
  };
  const PAGES = [
    { id: 'mon', name: 'Monitoring', intro: 'Everything your computer is doing right now.', panes: ['mon'], tab: '', main: 1, full: 1 },
    { id: 'story', name: 'After the game', intro: 'How your last game went, and what slowed it down.', panes: ['story'], tab: '', main: 1, full: 1 },
    { id: 'xray', name: 'Stutter X-ray', intro: 'Click a dip. See what maxed out in that second.', panes: ['xray'], tab: '', main: 1, full: 1 },
    { id: 'games', name: 'Games', intro: 'Every game you played: FPS, temperatures and sessions. Benchmarks too.', panes: ['games'], tab: '', main: 1, full: 1 },
    { id: 'themes', name: 'Themes', intro: 'Pick a look. One click, nothing else to set up.', panes: ['themes', 'gallery'], tab: '', main: 1 },
    { id: 'extras', name: 'Extras', intro: 'Pictures, video, app shortcuts, notes, Twitch chat and a calendar for the case screen.', panes: ['extras'], tab: '', main: 1, full: 1 },
    { id: 'ovs', name: 'In game', intro: 'Where the small panel sits on top of your game.', panes: ['ovs'], tab: '', main: 1 },
    { id: 'bgf', name: 'Background features', intro: 'These work quietly and only show a small card when something matters.', panes: ['bgf', 'rules', 'keys'], tab: '', main: 1, full: 1 },
    { id: 'tools', name: 'PC tools', intro: 'Free up space, see what fills your drives, tidy Downloads and choose what starts with Windows.', panes: ['tools'], tab: '', main: 1, full: 1 },
    { id: 'apps', name: 'Apps', intro: 'Uninstall programs cleanly: each one with its own uninstaller, then the leftovers go to the Recycle Bin.', panes: ['apps'], tab: '', main: 1, full: 1 },
    { id: 'boost', name: 'Speed up', intro: 'Gamer settings in one click, and one click to put everything back.', panes: ['boost'], tab: '', main: 1, full: 1 },
    { id: 'health', name: 'Health', intro: 'Disks, free space, memory and updates at a glance. Nothing is changed here.', panes: ['health'], tab: '', main: 1, full: 1 },
    { id: 'helpers', name: 'Helpers', intro: 'Install the extra tools for FPS and temperatures, and see what works.', panes: ['diag'], tab: 'diag', main: 1, full: 1 }
  ];
  const TAB2PAGE = { rules: 'bgf', gallery: 'themes', keys: 'bgf', diag: 'helpers' };   // the hidden editor tabs have no page of their own any more
  Object.assign(TR, {
    'General': 'Genel', 'Look': 'Görünüm', 'Parts': 'Parçalar', 'Alerts': 'Uyarılar', 'Session': 'Oturum', 'Gallery': 'Galeri', 'System': 'Sistem', 'Helpers & Check': 'Yardımcılar ve Tanı', 'Shortcuts': 'Kısayollar',
    'Template, screen size, language and where the panel opens.': 'Şablon, ekran boyutu, dil ve panelin nerede açılacağı.',
    'Colours and style of the whole panel.': 'Tüm panelin renkleri ve stili.',
    'Add parts to the panel, and change the one you selected.': 'Panele parça ekleyin, seçtiğiniz parçayı değiştirin.',
    'Warnings when something runs hot, and a different layout for each game.': 'Bir şey ısındığında uyarılar ve her oyun için ayrı yerleşim.',
    'Record a gaming session and see how it went.': 'Oyun oturumunu kaydedin ve nasıl geçtiğine bakın.',
    'Ready-made layouts. Click one to use it.': 'Hazır yerleşimler. Kullanmak için birine tıklayın.',
    'Your computer, what is slowing games down, and running programs.': 'Bilgisayarınız, oyunları yavaşlatan şeyler ve çalışan programlar.',
    'Install the extra tools for FPS and temperatures, and see what works.': 'FPS ve sıcaklık için ek araçları kurun, neyin çalıştığını görün.',
    'Keys you can press while the panel is open.': 'Panel açıkken basabileceğiniz tuşlar.',
    'Advanced': 'Gelişmiş', 'Template': 'Şablon', 'Screen size': 'Ekran boyutu', 'Panel window': 'Panel penceresi', 'Second monitor': 'İkinci monitör',
    'Opens the panel in its own window. Drag it to your case screen and press F for fullscreen.': 'Paneli kendi penceresinde açar. Kasa ekranına sürükleyin, tam ekran için F\'ye basın.',
    'Opens the panel on another screen (second monitor) and goes fullscreen.': 'Paneli başka bir ekranda (ikinci monitör) tam ekran açar.',
    'Saved layouts': 'Kayıtlı yerleşimler', 'Export': 'Dışa aktar', 'Import': 'İçe aktar', 'Save, load and share layouts as files.': 'Yerleşimleri dosya olarak kaydedin, yükleyin, paylaşın.',
    'Refresh colours': 'Renkleri yenile', 
    'Add a part': 'Parça ekle', 'Parts on the panel': 'Panelde olan parçalar',
    'Drag a part on the preview to move it, pull its corner to resize. Ctrl+Z undoes, Delete removes.': 'Parçayı önizlemede sürükleyerek taşıyın, köşesinden çekerek büyütün. Ctrl+Z geri alır, Delete siler.',
    'Programs running': 'Çalışan programlar'
  });
  const nav = $('nav'), head = $('pgHead');
  const navItems = PAGES.filter((p) => p.main);   // the old editor pages (Advanced) are gone from the menu
  const NAVG = [['Watch', ['mon', 'story', 'xray', 'games']], ['Case screen', ['themes', 'extras', 'ovs', 'bgf']], ['Care', ['tools', 'apps', 'boost', 'health']], ['System', ['helpers']]];
  const navHtml = () => NAVG.map(([g, ids]) => `<i class="ng" role="presentation" title="${esc(t(g))}"></i>` + ids.map((id) => navItems.find((p) => p.id === id)).filter(Boolean).map((p) => `<button data-pg="${p.id}" aria-label="${esc(t(p.name))}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[p.id]}</svg><span>${t(p.name)}</span></button>`).join('')).join('');
  Object.assign(TR, { 'PawnIO driver (CPU temperature, motherboard fans)': 'PawnIO sürücüsü (işlemci sıcaklığı, anakart fanları)', 'CPU temperature and motherboard fans are missing': 'İşlemci sıcaklığı ve anakart fanları gelmiyor', 'Install the free, signed PawnIO driver from pawnio.eu (official edition), then restart the PC. Its authors want users to install it themselves, so ATG Panel does not install it silently.': 'Ücretsiz ve imzalı PawnIO sürücüsünü pawnio.eu adresinden (Official sürüm) kurun, sonra bilgisayarı yeniden başlatın. Yapımcıları sürücüyü kullanıcının kendisinin kurmasını istediği için ATG Panel onu gizlice kurmaz.', 'Changing the lights from ATG Panel is turned off for now. Your lights stay as your own RGB program (for example MSI Mystic Light) sets them.': 'Işıkları ATG Panel’den değiştirmek şimdilik kapalı. Işıklarınız kendi RGB programınızın (örneğin MSI Mystic Light) ayarladığı gibi kalır.', 'Fan speeds are shown on the panel. Changing them from ATG Panel is turned off for now: the BIOS and the graphics card control the fans. (On many cards the fans stop completely when cool; that is normal.)': 'Fan hızları panelde görünür. ATG Panel’den değiştirmek şimdilik kapalı: fanları BIOS ve ekran kartı yönetir. (Birçok ekran kartında fanlar soğukken tamamen durur; bu normaldir.)', 'FPS and temperatures need one Windows permission': 'FPS ve sıcaklıklar için bir Windows izni gerekiyor', 'Press the button once and say Yes in the Windows prompt. After that FPS, temperatures and fan control work every time, without questions.': 'Düğmeye bir kere bas ve Windows sorusuna Evet de. Ondan sonra FPS, sıcaklıklar ve fan kontrolü her seferinde soru sormadan çalışır.', 'Give permission': 'İzin ver', 'Temperatures need a one-time Windows permission': 'Sıcaklıklar için bir kerelik Windows izni gerekiyor', 'Press Give permission below once.': 'Aşağıdaki İzin ver düğmesine bir kere bas.', 'Say Yes in the Windows prompt. Temperatures start in a few seconds; FPS after you sign out and back in once.': 'Windows sorusuna Evet de. Sıcaklıklar birkaç saniyede gelir; FPS ise bir kere oturumu kapatıp açınca.', 'FPS is not measured yet': 'FPS henüz ölçülmüyor', 'One Windows permission is needed. You only do this once.': 'Bir Windows izni gerekiyor. Bunu sadece bir kere yaparsın.', 'Allow FPS measuring': 'FPS ölçümüne izin ver', 'Say Yes in the Windows prompt. Then sign out and back in once.': 'Windows sorusuna Evet de. Sonra bir kere oturumu kapatıp aç.', 'Could not ask Windows for the permission.': 'Windows’tan izin istenemedi.', 'FPS needs a one-time Windows permission': 'FPS için bir kerelik Windows izni gerekiyor', 'Windows only lets administrators or members of "Performance Log Users" read game frames. Press the button below once and say Yes to the Windows prompt.': 'Windows oyun karelerini sadece yöneticilere ya da "Performans Günlüğü Kullanıcıları" grubuna okutur. Aşağıdaki düğmeye bir kere bas ve Windows sorusuna Evet de.', 'Permission given: sign out of Windows once': 'İzin verildi: Windows’ta bir kere oturumu kapatıp aç', 'Sign out and back in (or restart the PC). After that FPS works without administrator rights.': 'Oturumu kapatıp aç (ya da bilgisayarı yeniden başlat). Sonra FPS yönetici izni olmadan çalışır.', 'Watch': 'İzle', 'Case screen': 'Kasa ekranı', 'Control': 'Kontrol', 'Live': 'Canlı', 'Demo data': 'Demo veri', 'Free and open source': 'Ücretsiz ve açık kaynak' });
  const footHtml = () => { const f = $('navFoot'); if (!f) return; const v = $('navVer') ? $('navVer').textContent : ''; f.innerHTML = `<b>ATG Panel <span id="navVer"></span></b><small>${t('Free and open source')}</small>`; $('navVer').textContent = v; };
  nav.innerHTML = navHtml(); try { footHtml(); } catch {}
  let cur = 'mon';
  function setPage(id) {
    const pg = PAGES.find((x) => x.id === id) || PAGES[0]; id = pg.id; cur = id; EDITOK = false; sel = null; msel = new Set(); wl.querySelectorAll('.w.sel').forEach((el) => el.classList.remove('sel')); stage.classList.toggle('edit', false);
    nav.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.pg === id));
    document.querySelectorAll('#right .pane').forEach((p) => p.classList.toggle('on', pg.panes.includes(p.id.slice(2))));
    head.innerHTML = `<p class="cap"><b>${pg.name}</b> <em>${pg.intro}</em></p>`; trDom(head); document.body.classList.toggle('pgmon', id === 'mon'); document.body.classList.toggle('pgstory', id === 'story'); document.body.classList.toggle('pgxray', id === 'xray'); try { RIB.to(id); } catch {}
    if (id === 'story' && window.renderStory) renderStory(); if (id === 'xray' && window.renderXray) renderXray(); if (id === 'themes' && window.renderThemes) renderThemes(); if (id === 'bgf' && window.renderBgf) renderBgf(); if (id === 'ovs' && window.renderOvs) renderOvs(); document.body.classList.toggle('pgfull', !!pg.full); if (id === 'mon') setTimeout(() => { try { renderMon(); } catch {} }, 0); if (id === 'games') setTimeout(() => { try { renderGames(); } catch {} }, 0); if (id === 'extras') setTimeout(() => { try { renderExtras(); } catch {} }, 0); if (id === 'tools') setTimeout(() => { try { renderTools(); } catch {} }, 0); if (id === 'apps' || id === 'boost' || id === 'health') setTimeout(() => { try { renderCare(id); } catch {} }, 0);
    $('right').scrollTop = 0; setTimeout(() => { try { fit(); } catch {} }, 30);
  }
  function syncNav() {
    const on = document.querySelector('#right .tabs button.on'); const id = on ? TAB2PAGE[on.dataset.p] : cur;
    setPage(PAGES.some((x) => x.id === id) ? id : cur);   // an editor tab that is clicked by code never shows its own page
  }
  function showPage(id) {
    const pg = PAGES.find((x) => x.id === id); if (!pg) return setPage(cur);
    const tb = pg.tab ? document.querySelector('.tabs [data-p=' + pg.tab + ']') : null; if (tb) tb.click(); else setPage(id);
  }
  nav.addEventListener('click', (e) => { const b = e.target.closest('button[data-pg]'); if (b) showPage(b.dataset.pg); });
  document.querySelector('#right .tabs').addEventListener('click', () => setTimeout(syncNav, 0));
  window.showSettingsPage = showPage; window.curPage = () => cur;

  /* ---- General page: header controls move here ---- */
  const gen = $('p-general');
  const row = (label, node, d) => { const l = document.createElement('label'); l.className = 'f'; const s = document.createElement('span'); s.textContent = label; l.append(s, node); const w = document.createElement('div'); w.append(l); if (d) { const x = document.createElement('div'); x.className = 'd'; x.textContent = d; w.append(x); } return w; };
  ['tpl', 'dev', 'lang', 'saved'].forEach((id) => { const e = $(id); if (e) e.removeAttribute('title'); });
  const sp = (id) => { const e = $(id); if (!e) return document.createElement('span'); e.style.flex = '1'; return e; };
  gen.append(row('Template', sp('tpl')), row('Screen size', sp('dev')), row('Language / Dil', sp('lang')));
  const win = document.createElement('div'); win.className = 'row2'; win.style.marginTop = '14px';
  ['bPanel', 'bMon'].forEach((id) => { const b = $(id); if (b) { b.classList.add('sec'); b.style.flex = '1'; win.append(b); } });
  const wd = document.createElement('div'); wd.className = 'd'; wd.textContent = 'Opens the panel in its own window. Drag it to your case screen and press F for fullscreen.';
  gen.append(win, wd);
  const adv = document.createElement('details'); adv.className = 'adv'; adv.innerHTML = '<summary>Layout files</summary>';
  const ie = document.createElement('div'); ie.className = 'row2'; ['bExp', 'bImp'].forEach((id) => { const b = $(id); if (b) { b.style.flex = '1'; ie.append(b); } });
  const id2 = document.createElement('div'); id2.className = 'd'; id2.textContent = 'Save, load and share layouts as files.';
  adv.append(row('Saved layouts', sp('saved')), ie, id2); gen.append(adv);
  const wz = $('bWiz'); if (wz) wz.style.display = 'none';

  /* ---- organise a pane: basics on top, the rest folded into "Advanced" ---- */
  const ADV = {};
  const has = (c, sel) => !!(c.matches && (c.matches(sel) || c.querySelector(sel)));
  const SPEC = {
    theme(kids) {
      let h = 0; const out = [];
      kids.forEach((c) => {
        if (c.tagName === 'H3') h++;
        let k = 'a';
        if (h === 0 || h === 1) k = 'b';
        else if (h === 5) k = (c.tagName === 'H3' || has(c, '#tFont,#tBg,#tSpd,#tBgImg,#tDim')) ? 'b' : 'a';
        else if (h === 6) k = has(c, '#tLow') ? 'b' : 'a';
        if (has(c, '#ovlSec,#ovOn')) k = 'a';
        if (h === 6 && c.classList.contains('note') && c.previousElementSibling && has(c.previousElementSibling, '#tLow')) k = 'x';
        out.push([c, k]);
      });
      return out;
    },
    rules(kids) {
      let h = 0; const out = [];
      kids.forEach((c) => {
        if (c.tagName === 'H3') h++;
        let k = 'a'; const g = h;
        if (g === 1 || g === 2) k = (c.classList.contains('note') || has(c, '#pFb')) ? 'a' : 'b';
        if (g === 2 && (has(c, '#pFb') || c.classList.contains('note'))) k = 'a';
        if (g === 3) k = (c.tagName === 'H3' || has(c, '#cEn,#coolNow')) ? 'b' : 'a';
        if (c.id === 'coolNow') k = 'b';
        let grp = g === 3 ? 0 : g;
        out.push([c, k, grp]);
      });
      return out;
    },
    session(kids) {
      let h = 0; const out = [];
      kids.forEach((c) => {
        if (c.tagName === 'H3') h++;
        let k = 'a';
        if (h <= 1) k = c.classList.contains('note') && c.id !== 'sesEl' ? 'a' : 'b';
        if (c.id === 'shareLast') k = 'b';
        out.push([c, k]);
      });
      return out;
    },
    gallery(kids) {
      let h = 0; const out = [];
      kids.forEach((c) => { if (c.tagName === 'H3') h++; out.push([c, h === 3 ? 'b' : 'a']); });
      return out;
    },
    diag(kids) {
      return kids.map((c) => [c, (c.classList.contains('note') || has(c, '#bWiz2,.wzbtn') || (c.classList.contains('row2') && /wizard|kurulum/i.test(c.textContent) )) ? 'a' : 'b']);
    },
    widget(kids) {
      let n = 0, pos = false; const out = [];
      kids.forEach((c) => {
        let k = 'b';
        if (c.classList.contains('label') || c.matches('label.f')) { n++; if (n > 3) k = 'a'; }
        if (c.tagName === 'H3') pos = true;
        if (pos) k = 'a';
        if (c.querySelector && c.querySelector('[data-a]') && !c.matches('h3')) { k = 'b'; pos = false; }
        if (has(c, '#goOvl')) { k = 'b'; pos = false; }
        out.push([c, k]);
      });
      return out;
    }
  };

  function organize(name) {
    const el = $('p-' + name); if (!el) return;
    const first = el.firstElementChild; if (!first || first.classList.contains('pgo')) return;
    if (first.classList.contains('empty')) return;
    {
      const kids = [...el.children];
      let spec = SPEC[name](kids);
      const hasAdv = spec.some((x) => x[1] === 'a');
      const marker = document.createElement('i'); marker.className = 'pgo'; marker.style.display = 'none';
      const frag = document.createDocumentFragment(); frag.append(marker);
      let basics = spec.filter((x) => x[1] === 'b');
      if (name === 'rules') basics = basics.sort((x, y) => x[2] - y[2]);
      basics.forEach((x) => frag.append(x[0]));
      spec.filter((x) => x[1] === 'x').forEach((x) => x[0].remove());
      if (name === 'theme') {
        const pr = frag.querySelector('#preset'); const hostRow = pr && pr.closest('.row2');
        if (hostRow && !frag.querySelector('#tNew')) { const b = document.createElement('button'); b.className = 'sec sm'; b.id = 'tNew'; b.textContent = t('Refresh colours'); b.style.flex = 'none'; b.onclick = () => { const g = $('gRand'); if (g) g.click(); }; hostRow.append(b); }
      }
      if (hasAdv) {
        const d = document.createElement('details'); d.className = 'adv'; d.innerHTML = '<summary>' + t('More settings') + '</summary>';
        d.open = !!ADV[name]; d.addEventListener('toggle', () => { ADV[name] = d.open; });
        spec.filter((x) => x[1] === 'a').forEach((x) => d.append(x[0]));
        frag.append(d);
      }
      el.innerHTML = ''; el.append(frag);
      trDom(el);
    }
  }
  ['theme', 'rules', 'session', 'gallery', 'diag', 'widget'].forEach((n) => {
    const el = $('p-' + n); if (!el) return;
    new MutationObserver(() => organize(n)).observe(el, { childList: true });
    organize(n);
  });
  const prog = $('p-programs');
  if (prog) new MutationObserver(() => { if (prog.firstElementChild && !prog.firstElementChild.classList.contains('pgh')) { const h = document.createElement('h3'); h.className = 'pgh'; h.textContent = t('Programs running'); prog.prepend(h); trDom(h); } }).observe(prog, { childList: true });
  $('lang').addEventListener('change', () => setTimeout(() => { nav.innerHTML = navHtml(); try { footHtml(); } catch {} setPage(cur); }, 120));
  setPage('mon');
})();

/* ---- nothing hidden: grouped settings stay open (the owner asked for no folded "Advanced" parts) ---- */
(function keepOpen() { const f = () => document.querySelectorAll('details.adv:not([open])').forEach((d) => { d.open = true; }); new MutationObserver(f).observe(document.body, { childList: true, subtree: true }); f();
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('details.adv > summary')) e.preventDefault(); }, true); })();
/* ---- the signature line (OZ-018): ONE ice -> violet -> ember line behind every page. It is the same stroke on the first-run screen, then it calms down (lower, thinner, fainter) and keeps flowing under each page. ---- */
const RIB = (() => {
  const cv = $('ribbon'); if (!cv || PANEL || OVERLAY || PHONE) return { to() {}, intro() {}, kick() {} };
  const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  const PAGE = { mon: [.62, .05, 70], story: [.7, .04, 60], xray: [.25, .06, 50], games: [.9, .05, 40], themes: [.9, .05, 40], extras: [.92, .05, 40], ovs: [.9, .05, 40], bgf: [.92, .05, 40], tools: [.9, .05, 30], apps: [.92, .04, 30], boost: [.52, .07, 90], health: [.92, .04, 30], helpers: [.92, .04, 30] };
  const C = { ice: [47, 211, 245], violet: [157, 123, 255], ember: [255, 168, 58] };
  const R = { y: .5, amp: 60, alpha: 1, lw: 2.6, p: 1, dot: 0, cy: .5 * innerHeight, ca: 60, calpha: 0, clw: 2.6, cdot: 0 };
  const hsh = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const vn = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (hsh(i) + (hsh(i + 1) - hsh(i)) * u) * 2 - 1; };
  const spike = (wx) => { const c = 260, i = Math.floor(wx / c), u = wx / c - i; if (hsh(i + 9) < .45) return 0; return Math.exp(-Math.pow((u - .5) / .035, 2)) * (hsh(i + 3) > .5 ? 1 : -.8) * 1.3; };
  const ribY = (wx) => vn(wx / 80) * .55 + vn(wx / 24) * .28 + vn(wx / 9) * .08 + spike(wx);
  const rgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  let raf = 0, last = 0;
  const lerp = (a, b, k) => a + (b - a) * k;
  function path(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); const l = pts[pts.length - 1]; ctx.lineTo(l[0], l[1]); }
  function draw(now) {
    const d = Math.min(2, window.devicePixelRatio || 1), w = cv.offsetWidth, h = cv.offsetHeight; if (!w || !h) return false;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const ctx = cv.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h);
    const k = RM ? 1 : .09; R.cy = lerp(R.cy, R.y * h, k); R.ca = lerp(R.ca, R.amp, k); R.calpha = lerp(R.calpha, R.alpha, k); R.clw = lerp(R.clw, R.lw, k); R.cdot = lerp(R.cdot, R.dot, k);
    const settled = Math.abs(R.cy - R.y * h) < .4 && Math.abs(R.ca - R.amp) < .4 && Math.abs(R.calpha - R.alpha) < .004 && Math.abs(R.clw - R.lw) < .01 && Math.abs(R.cdot - R.dot) < .01 && R.p >= 1;
    if (R.calpha < .01) return !settled;
    const sc = now / 1000 * (RM ? 0 : 42), x1 = R.p >= 1 ? w : w * R.p, pts = [];
    for (let x = 0; x <= x1 + .1; x += 3) pts.push([x, R.cy - ribY(x + sc) * R.ca]);
    if (pts.length < 3) return true;
    const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, rgb(C.ice, 1)); g.addColorStop(.55, rgb(C.violet, 1)); g.addColorStop(1, rgb(C.ember, 1));
    ctx.save(); ctx.globalAlpha = R.calpha;
    if (R.calpha > .5) { ctx.save(); path(ctx, pts); ctx.lineWidth = R.clw * 5; ctx.strokeStyle = g; ctx.globalAlpha = R.calpha * .14; ctx.stroke(); ctx.restore(); }
    path(ctx, pts); ctx.lineWidth = R.clw; ctx.lineJoin = 'round'; ctx.strokeStyle = g; ctx.stroke();
    if (R.cdot > .05) { const tp = pts[pts.length - 1], tx = R.p >= 1 ? w - 14 : tp[0], ty = R.p >= 1 ? R.cy - ribY(tx + sc) * R.ca : tp[1]; ctx.globalAlpha = R.calpha * R.cdot; ctx.fillStyle = rgb(C.ember, .22); ctx.beginPath(); ctx.arc(tx, ty, 13, 0, 7); ctx.fill(); ctx.fillStyle = rgb(C.ember, 1); ctx.beginPath(); ctx.arc(tx, ty, 5.5, 0, 7); ctx.fill(); }
    ctx.restore(); return (!RM && !LOWP) || !settled;
  }
  function ribLoop(now) { raf = 0; if (document.hidden) return; if (R.p < 1) { R.p = Math.min(1, R.p + (now - (R.pt || now)) / 1500); R.pt = now; } if (now - last >= 30) { last = now; const more = draw(now); if ((RM || LOWP) && !more) return; } raf = requestAnimationFrame(ribLoop); }
  window.__ribKick = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(ribLoop); };
  const kick = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(ribLoop); };
  document.addEventListener('visibilitychange', kick); addEventListener('resize', () => { R.cy = R.y * innerHeight; kick(); });
  const snapNow = () => { if (RM) { R.cy = R.y * innerHeight; R.ca = R.amp; R.calpha = R.alpha; R.clw = R.lw; R.cdot = R.dot; } kick(); };
  kick();
  return {
    to(id) { const [y, a, am] = PAGE[id] || [.9, .05, 40]; R.y = y; R.alpha = a; R.amp = am; R.lw = 2; R.dot = 0; R.p = 1; snapNow(); },
    intro(y) { R.y = y; R.amp = Math.min(70, innerHeight * .085); R.alpha = 1; R.lw = 2.8; R.dot = 1; R.p = RM ? 1 : .001; R.pt = 0; R.cy = y * innerHeight; R.ca = R.amp; R.calpha = 1; R.clw = 2.8; snapNow(); },
    kick,
  };
})();
try { RIB.to(window.curPage ? window.curPage() : 'mon'); } catch {}
/* the rail names its pages in one tooltip (the labels are inside the 48 px rail, so the tooltip is drawn outside it) */
(function railTips() {
  const L = $('left'); if (!L || PANEL || OVERLAY || PHONE) return;
  const tip = document.createElement('div'); tip.id = 'railTip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip);
  const text = (b) => { if (b.id === 'railMark') { const f = $('navFoot'); return f ? f.innerHTML : 'ATG Panel'; } if (b.id === 'bBack') return esc(t('Back to panel')); const sp = b.querySelector('span'); return esc(sp ? sp.textContent : b.getAttribute('aria-label') || ''); };
  const show = (b) => { const r = b.getBoundingClientRect(); tip.innerHTML = text(b); tip.style.top = (r.top + r.height / 2) + 'px'; tip.classList.add('on'); };
  const hide = () => tip.classList.remove('on');
  L.addEventListener('mouseover', (e) => { const b = e.target.closest('#nav button,#railMark,#bBack'); if (b) show(b); else hide(); });
  L.addEventListener('mouseleave', hide); L.addEventListener('focusin', (e) => { const b = e.target.closest('#nav button,#railMark,#bBack'); if (b) show(b); }); L.addEventListener('focusout', hide);
  $('bBack').removeAttribute('title');
  $('railMark').onclick = () => window.showSettingsPage && window.showSettingsPage('mon');
})();
/* ---- start-up: wizard on first run ---- */
if (!PANEL && !OVERLAY && !PHONE && !QS.has('nowiz')) { let done = false; try { done = !!localStorage.getItem('atgpanel.wiz'); } catch {} if (!done) setTimeout(openWizard, 700); }
(function () { const b = document.createElement('button'); b.className = 'sec sm'; b.id = 'bWiz'; b.textContent = '?'; b.title = 'Setup wizard…'; b.style.cssText = 'display:none'; document.body.appendChild(b); b.onclick = openWizard; })();

(function langSwitch() { const w = document.getElementById('langSw'); if (!w) return; const paint = () => w.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.l === LANG));
  w.querySelectorAll('button').forEach((b) => b.onclick = () => { const sel = document.getElementById('lang'); if (!sel || sel.value === b.dataset.l) return; sel.value = b.dataset.l; sel.dispatchEvent(new Event('change')); setTimeout(paint, 150); }); paint(); })();

window.addEventListener('storage', (e) => { if (e.key === 'atgpanel.lang' && (e.newValue === 'tr' || e.newValue === 'en') && e.newValue !== LANG) { LANG = e.newValue; try { document.documentElement.lang = LANG; renderAll(); } catch {} } });
Object.assign(TR, { 'Settings': 'Ayarlar', 'Settings (E)': 'Ayarlar (E)', 'Dark HUD': 'Koyu HUD', 'White cards': 'Beyaz kartlar', 'Simple': 'Sade', 'CPU / GPU name': 'CPU / GPU adı', 'Bar LCD 1920×480 (8.8")': 'Şerit LCD 1920×480 (8,8")' });
{ const eb = document.getElementById('editBtn'); if (eb) { eb.textContent = t('Settings'); eb.title = t('Settings (E)'); } }   // the button is built before this dictionary entry exists

/* fixed-size panel window: it opens at the screen's exact size and snaps back if it gets resized */
(function fixedPanelWindow() {
  const m = /^(\d{2,4})x(\d{2,4})$/.exec(QS.get('fix') || ''); if (!PANEL || !m) return;
  const W = +m[1], H = +m[2]; let tm = 0;
  const fit = () => { try { const dw = W - innerWidth, dh = H - innerHeight; if (Math.abs(dw) > 2 || Math.abs(dh) > 2) resizeBy(dw, dh); } catch {} };
  setTimeout(fit, 300); addEventListener('resize', () => { if (document.fullscreenElement) return; clearTimeout(tm); tm = setTimeout(fit, 250); });
})();

/* ================= Monitoring page (everything NZXT CAM shows on its main screen, in our look) ================= */
const MON = { data: null, sort: 'cpu', timer: 0, busy: false };
const MON_DEMO = () => ({ ram: { usedGB: +(64 * (vals.ram || 40) / 100).toFixed(1), totalGB: 64 }, drives: [{ name: 'C:', label: 'Windows', usedGB: 386, totalGB: 1000 }, { name: 'D:', label: 'Games', usedGB: 1510, totalGB: 2000 }, { name: 'E:', label: 'Data', usedGB: 420, totalGB: 4000 }],
  cpu: { clock: 4900 + Math.round(Math.random() * 300), fan: vals.fan_rpm }, gpu: { fanPct: 54, fanRpm: 1650 },
  procs: [['Cyberpunk2077.exe', 24, 92, 9200, 4.1], ['chrome.exe', 6.2, 1.5, 3800, 0.2], ['Discord.exe', 1.9, 0.8, 640, 0], ['steamwebhelper.exe', 1.1, 0.4, 560, 0], ['obs64.exe', 3.4, 6.2, 900, 1.4], ['explorer.exe', 0.6, 0.2, 210, 0], ['MsMpEng.exe', 0.9, 0, 320, 0.6]].map(([name, cpu, gpu, ramMB, diskMBs]) => ({ name, cpu: +(cpu * (0.85 + Math.random() * 0.3)).toFixed(1), gpu, ramMB, diskMBs })) });
async function monPull() {
  if (MON.busy) return; MON.busy = true;
  try { if (PHONE) { /* the phone shows only the case screen */ } else if (LIVE) { const r = await fetch('/api/monitor', { headers: { 'x-token': TOKEN }, cache: 'no-store' }); if (r.ok) MON.data = await r.json(); } else MON.data = MON_DEMO(); } catch {} finally { MON.busy = false; }
}
/* ================= Monitoring (OZ-020): four giant numbers, three streams, heat bands, programs, one sentence about health ================= */
const MON_SUM = { v: null, t: 0, busy: false, dead: false };
async function monSummary() {
  if (MON_SUM.busy || MON_SUM.dead || Date.now() - MON_SUM.t < 60000) return; MON_SUM.busy = true;
  try {
    if (LIVE) { const r = await fetch('/api/summary', { headers: { 'x-token': TOKEN }, cache: 'no-store' }); if (r.status === 404) MON_SUM.dead = true; MON_SUM.v = r.ok ? await r.json() : null; }
    else MON_SUM.v = { known: true, healthy: true, sentence_tr: 'Her şey yolunda. 3,1 GB temizlenebilir.', sentence_en: 'Your PC looks healthy. 3.1 GB can be cleaned.', reclaimableBytes: 3.1 * 1073741824 };
  } catch { MON_SUM.v = null; }
  MON_SUM.t = Date.now(); MON_SUM.busy = false; monPaint();
}
const COCK = (() => {   // the three colours of the signature line, and the one drawing routine every stream shares
  const C = { ice: [47, 211, 245], violet: [157, 123, 255], ember: [255, 168, 58], fg: [236, 234, 228], fg2: [156, 152, 143] };
  const lerp = (a, b, k) => a + (b - a) * k, rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const grad = (t) => { t = Math.max(0, Math.min(1, t)); return t < .5 ? mix(C.ice, C.violet, t * 2) : mix(C.violet, C.ember, (t - .5) * 2); };
  const hgrad = (ctx, x0, w, a = 1) => { const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, rgb(C.ice, a)); g.addColorStop(.55, rgb(C.violet, a)); g.addColorStop(1, rgb(C.ember, a)); return g; };
  const path = (ctx, pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); const l = pts[pts.length - 1]; ctx.lineTo(l[0], l[1]); };
  const prep = (el) => { if (!el) return null; const d = Math.min(2, window.devicePixelRatio || 1), w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return null; if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d); } const ctx = el.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h); return { ctx, w, h }; };
  /* one lane: the samples scroll left by `f` (0..1) of a step between two samples; the last point is the live tip */
  function lane(ctx, x0, y0, w, h, vals, o) {
    const n = vals.length; if (n < 3) return null; const dx = w / (n - 2), f = o.frac || 0, pts = [], pT = o.padT == null ? o.pad : o.padT;
    const Y = (v) => y0 + h - o.pad - (Math.max(0, Math.min(1, (v - o.min) / (o.max - o.min || 1)))) * (h - o.pad - pT);
    for (let i = 0; i < n - 1; i++) pts.push([x0 + w - ((n - 2 - i) + f) * dx, Y(vals[i])]);
    pts.push([x0 + w, Y(vals[n - 2] + (vals[n - 1] - vals[n - 2]) * f)]);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0 - 2, w + 30, h + 4); ctx.clip();
    if (o.fill !== false) { path(ctx, pts); ctx.lineTo(x0 + w, y0 + h); ctx.lineTo(pts[0][0], y0 + h); ctx.closePath(); const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, rgb(C.violet, .20)); g.addColorStop(1, rgb(C.violet, 0)); ctx.fillStyle = g; ctx.fill(); }
    path(ctx, pts); ctx.lineWidth = o.lw || 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = hgrad(ctx, x0, w); ctx.stroke(); ctx.restore();
    const tp = pts[pts.length - 1];
    if (o.dot !== false) { const x = Math.min(tp[0], x0 + w - 5); ctx.fillStyle = rgb(C.ember, .22); ctx.beginPath(); ctx.arc(x, tp[1], 9, 0, 7); ctx.fill(); ctx.fillStyle = rgb(C.ember); ctx.beginPath(); ctx.arc(x, tp[1], 4, 0, 7); ctx.fill(); }
    return tp[1];
  }
  return { C, rgb, mix, grad, hgrad, path, prep, lane };
})();
const gb = (mb) => (mb >= 1024 ? nf(mb / 1024, 1) + ' GB' : Math.round(mb) + ' MB');
const MON_LANES = [['cpu_load', 'Processor', 'cpu_load'], ['gpu_load', 'Graphics card', 'gpu_load'], ['fps', 'FPS', 'fps']];
const MON_HEAT = [['cpu_temp', 'Processor temperature'], ['gpu_temp', 'Graphics card temperature'], ['disk_temp', 'Storage temperature']];
const hasD = (k) => vals[k] != null && (hist[k] || []).length > 1;
function monHistWin(k, n) { const h = (hist[k] || []).slice(-n); return h; }
function monSetNum(el, v, d = 0) {
  if (!el) return; const txt = v == null ? '–' : nf(v, d); el.classList.toggle('na', v == null);
  if (v == null || el._v == null || window.matchMedia('(prefers-reduced-motion:reduce)').matches) { el._v = v; el._tw = null; el.textContent = txt; return; }
  if (el._v === v) return; const from = el._v, t0 = performance.now(); el._v = v; const step = (now) => { const u = Math.min(1, (now - t0) / 150), e = 1 - Math.pow(1 - u, 3); el.textContent = nf(from + (v - from) * e, d); if (u < 1 && el._v === v) requestAnimationFrame(step); else if (el._v === v) el.textContent = txt; }; requestAnimationFrame(step);
}
function monBuild(el) {
  el.innerHTML = `<div id="monRoot" class="monroot">
    <div class="health"><p class="cap" id="monSent"></p><button class="lnk" id="monMore" hidden></button></div>
    <div class="reads brk" id="monReads">${[['cpu', 'Processor', '%'], ['gpu', 'Graphics card', '%'], ['ram', 'Memory', '%'], ['fps', 'FPS', '']].map(([k, n, u]) => `<div class="read" id="rd-${k}"><div class="big"><span class="num" id="n-${k}">–</span>${u ? `<span class="unit">${u}</span>` : ''}</div><div class="lb">${t(n)}</div><div class="sb" id="s-${k}"></div></div>`).join('')}</div>
    <div class="streams" id="monStreams"><canvas id="cStreams" role="img" aria-label="${esc(t('The last 60 seconds of processor, graphics card and FPS'))}"></canvas></div>
    <div class="heat" id="monHeat"><canvas id="cHeat" role="img" aria-label="${esc(t('Temperature bands'))}"></canvas></div>
    <p class="gap" id="monGap" hidden></p>
    <div class="prog" id="monProg"><div class="h"></div><div id="monRows"></div></div>
    <div class="monfoot"><button class="ghost" id="hwRep">${t('Save report')}</button></div></div>`;
  $('hwRep').onclick = () => { let H = null; try { H = hwData; } catch {} H = H || (LIVE ? null : SAMPLE_HW); if (H) saveReport(H); else toast('Reading…'); };
  $('monMore').onclick = () => window.showSettingsPage((MON_SUM.v && MON_SUM.v.reclaimableBytes > 0) ? 'tools' : 'health');
  el.querySelector('#monRows').addEventListener('click', (e) => { const b = e.target.closest('[data-kill]'); if (b) askKill(b.dataset.kill); });
  monSummary();
}
function monPaint() {
  const el = $('p-mon'); if (!el || !$('monRoot')) return; const D = MON.data || {}, P = D.procs || [];
  /* the one sentence */
  const S = MON_SUM.v, sent = $('monSent'), more = $('monMore');
  if (S && S.known !== false && (LANG === 'tr' ? S.sentence_tr : S.sentence_en)) {
    const txt = String(LANG === 'tr' ? S.sentence_tr : S.sentence_en), i = txt.search(/[.!]\s/); sent.textContent = '';
    const b = document.createElement('b'), em = document.createElement('em'); b.textContent = i > 0 ? txt.slice(0, i + 1) : txt; em.textContent = i > 0 ? ' ' + txt.slice(i + 2) : ''; sent.append(b, em);
    more.hidden = false; more.textContent = t('Inspect'); sent.classList.remove('na');
  } else { sent.textContent = ''; const b = document.createElement('b'); b.textContent = '–'; sent.append(b); sent.classList.add('na'); more.hidden = !LIVE; more.textContent = t('Open Health'); more.onclick = () => window.showSettingsPage('health'); }
  if (S && S.known !== false) more.onclick = () => window.showSettingsPage((S.reclaimableBytes > 0) ? 'tools' : 'health');
  /* four numbers */
  const r0v = (v) => (v == null ? null : Math.round(v)), ram = D.ram || {}, rp = ram.totalGB ? ram.usedGB / ram.totalGB * 100 : vals.ram;
  monSetNum($('n-cpu'), r0v(vals.cpu_load)); monSetNum($('n-gpu'), r0v(vals.gpu_load)); monSetNum($('n-ram'), r0v(rp)); monSetNum($('n-fps'), r0v(vals.fps));
  const join = (a) => a.filter(Boolean).join(' · ');
  $('s-cpu').textContent = join([vals.cpu_temp != null && Math.round(vals.cpu_temp) + ' °C', D.cpu && D.cpu.clock ? nf(D.cpu.clock / 1000, 1) + ' GHz' : null]);
  $('s-gpu').textContent = join([vals.gpu_temp != null && Math.round(vals.gpu_temp) + ' °C', vals.gpu_power != null && Math.round(vals.gpu_power) + ' W']);
  $('s-ram').textContent = ram.totalGB ? nf(ram.usedGB, 1) + ' GB / ' + nf(ram.totalGB, 0) + ' GB' : '';
  const fh = monHistWin('fps', 60); $('s-fps').textContent = fh.length > 2 ? tf('Lowest in 60 s: {n}', { n: nf(Math.min(...fh), 0) }) : '';
  /* what is missing: one line, one action */
  const miss = []; if (!hasD('gpu_load')) miss.push('Graphics card'); if (!hasD('fps')) miss.push('FPS'); if (!MON_HEAT.some(([k]) => hasD(k))) miss.push('Temperature');
  const gap = $('monGap'); gap.hidden = !(LIVE && miss.length);
  if (!gap.hidden) { const key = miss.join('|') + LANG; if (gap.dataset.k !== key) { gap.dataset.k = key; gap.textContent = ''; const sp = document.createElement('span'); const nm = miss.map((m, i) => { const x = t(m); return m === 'FPS' || i === 0 ? x : x.toLocaleLowerCase(LANG); }); sp.textContent = nm.join(', ') + ' ' + t('is not coming in yet.') + ' '; const b = document.createElement('button'); b.className = 'lnk'; b.textContent = t('Install the helpers'); b.onclick = () => window.showSettingsPage('helpers'); gap.append(sp, b); } }
  /* programs */
  const hasG = P.some((p) => p.gpu != null && p.gpu > 0), rows = [...P].sort((a, b) => (b.cpu ?? -1) - (a.cpu ?? -1)).slice(0, 8);
  const prog = $('monProg'); prog.classList.toggle('nog', !hasG); prog.hidden = !rows.length && !LIVE ? false : false;
  prog.querySelector('.h').innerHTML = `<span>${t('Programs')}</span><span>${t('Processor')}</span>${hasG ? `<span>${t('Graphics card')}</span>` : ''}<span>${t('Memory')}</span><span></span>`;
  const bar = (pc, col) => `<i><u style="width:${Math.max(0, Math.min(100, pc))}%;background:${col}"></u></i>`;
  const g = COCK.grad, rg = (c) => COCK.rgb(c);
  const host = $('monRows'), want = rows.length ? rows : [];
  host.innerHTML = want.map((p) => { const cpu = p.cpu || 0, gpu = p.gpu || 0, mb = p.ramMB || 0;
    return `<div class="row"><span class="pn" translate="no">${esc(String(p.name).replace(/\.exe$/i, ''))}</span><span class="c">${bar(cpu, rg(g(cpu / 100)))}<span>${pct(cpu)}</span></span>${hasG ? `<span class="c">${bar(gpu, rg(g(gpu / 100)))}<span>${pct(gpu)}</span></span>` : ''}<span class="c">${bar(mb / 120, rg(g(mb / 12000)))}<span>${gb(mb)}</span></span><span class="k"><button class="mkill" data-kill="${esc(p.name)}" title="${esc(t('End program'))}" aria-label="${esc(t('End program'))}">✕</button></span></div>`; }).join('') || `<div class="row emp"><span>${t('Reading programs…')}</span></div>`;
}
function monDraw() {
  const el = $('p-mon'); if (!el || !el.classList.contains('on') || !$('monRoot')) return;
  const f = Math.max(0, Math.min(1, (performance.now() - (window.__histT || 0)) / 1000)), {C, rgb, grad, prep, lane} = COCK;
  /* streams */
  const lanes = MON_LANES.filter(([k]) => hasD(k)), box = $('monStreams'); box.hidden = !lanes.length; if (lanes.length) box.style.maxHeight = (lanes.length * 150 + 22) + 'px';
  if (lanes.length) { const c = prep($('cStreams')); if (c) { const { ctx, w, h } = c, ax = 22, lh = (h - ax) / lanes.length; ctx.font = '13px ' + getComputedStyle(document.body).fontFamily;
    lanes.forEach(([k, name], i) => { const y0 = i * lh, v = monHistWin(k, 61), isF = k === 'fps'; const mn = Math.min(...v), mx = Math.max(...v), span = Math.max(isF ? 40 : 24, mx - mn), mid = (mx + mn) / 2, lo = isF ? Math.max(0, mid - span / 2) : Math.max(0, Math.min(mn, 100 - span)), hi = isF ? lo + span : lo + span;
      ctx.fillStyle = rgb(C.fg, .08); ctx.fillRect(0, y0, w, 1);
      lane(ctx, 0, y0 + 1, w, lh - 1, v, { min: lo, max: hi, pad: 12, padT: 26, frac: f, lw: 2 });
      ctx.fillStyle = rgb(C.fg2); ctx.textAlign = 'left'; ctx.fillText(t(name), 56, y0 + 22);
      const cur = vals[k]; ctx.fillStyle = rgb(C.fg); ctx.textAlign = 'right'; ctx.font = '500 14px ' + getComputedStyle(document.body).fontFamily; ctx.fillText(isF ? nf(cur, 0) : pct(cur), w - 26, y0 + 22); ctx.font = '13px ' + getComputedStyle(document.body).fontFamily; });
    ctx.fillStyle = rgb(C.fg, .08); ctx.fillRect(0, lh * lanes.length, w, 1);
    ctx.fillStyle = rgb(C.fg2); ctx.textAlign = 'left'; ctx.fillText(t('60 s ago'), 56, h - 5); ctx.textAlign = 'center'; ctx.fillText(t('30 s'), w / 2, h - 5); ctx.textAlign = 'right'; ctx.fillText(t('now'), w - 26, h - 5); } }
  /* heat bands */
  const heat = MON_HEAT.filter(([k]) => hasD(k)), hb = $('monHeat'); hb.hidden = !heat.length;
  if (heat.length) { const c = prep($('cHeat')); if (c) { const { ctx, w, h } = c, lw = Math.min(210, w * .16), rh = (h - 6) / heat.length, N = 60, bw = (w - lw - 80) / N; ctx.font = '13px ' + getComputedStyle(document.body).fontFamily; ctx.textBaseline = 'middle';
    heat.forEach(([k, name], ri) => { const y = ri * (rh + 4) + 2, v = monHistWin(k, N * 1), S = SRC[k] || { bad: 90 }, lo = 35, hi = Math.max(60, S.bad || 90);
      ctx.fillStyle = rgb(C.fg2); ctx.textAlign = 'left'; ctx.fillText(t(name), 0, y + rh / 2);
      for (let q = 0; q < N; q++) { const idx = v.length - 1 - (N - 1 - q); if (idx < 0) continue; ctx.fillStyle = rgb(grad((v[idx] - lo) / (hi - lo)), .92); ctx.fillRect(lw + q * bw, y, bw - 1.5, rh); }
      ctx.fillStyle = rgb(C.fg); ctx.textAlign = 'right'; ctx.fillText(Math.round(vals[k]) + ' °C', w, y + rh / 2); }); } }
}
function renderMon() {
  const el = $('p-mon'); if (!el) return;
  if (!$('monRoot')) monBuild(el);
  monPaint(); monSummary();
}
window.renderMon = renderMon;
HB.add(() => { const p = $('p-mon'); if (!p || !p.classList.contains('on')) return; renderMon(); if (LOWP) { try { monDraw(); } catch {} } }, 1000);
(function monLoop() { let on = false; const f = () => { if (LOWP) { on = false; return; } requestAnimationFrame(f); if (document.hidden) return; try { monDraw(); } catch {} }; window.__monKick = () => { if (!on && !LOWP && !PANEL && !OVERLAY && !PHONE) { on = true; requestAnimationFrame(f); } else if (LOWP) { try { monDraw(); } catch {} } }; window.__monKick(); })();
HB.add(() => { const p = $('p-mon'); if (!p || !p.classList.contains('on')) return; monPull(); }, 3000);
monPull();
Object.assign(TR, { 'Inspect': 'İncele', 'Open Health': 'Sağlığa bak', 'The last 60 seconds of processor, graphics card and FPS': 'Son 60 saniyenin işlemci, ekran kartı ve FPS akışı', 'Temperature bands': 'Isı bantları', 'Lowest in 60 s: {n}': '60 sn\'de en düşük {n}', '60 s ago': '60 sn önce', '30 s': '30 sn', 'now': 'şimdi', 'is not coming in yet.': 'verisi henüz gelmiyor.', 'Install the helpers': 'Yardımcıları kur', 'Processor temperature': 'İşlemci sıcaklığı', 'Graphics card temperature': 'Ekran kartı sıcaklığı', 'Storage temperature': 'Depolama sıcaklığı', 'Temperature': 'Sıcaklık', 'End program': 'Programı kapat',
  'Monitoring': 'İzleme', 'Everything your computer is doing right now.': 'Bilgisayarın şu an ne yapıyor, hepsi burada.', 'Load': 'Yük', 'Used': 'Kullanılan', 'Temperature': 'Sıcaklık', 'Clock': 'Hız', 'Fan': 'Fan', 'Power': 'Güç',
  'Busiest program': 'En çok kullanan', 'Processor': 'İşlemci', 'Graphics card': 'Ekran kartı', 'Memory': 'Bellek', 'Most memory': 'En çok bellek', 'Network': 'Ağ', 'Storage': 'Depolama', 'Reading drives…': 'Diskler okunuyor…', 'Top programs': 'Programlar', 'Click a column to sort': 'Sıralamak için başlığa tıkla', 'Program': 'Program', 'Disk': 'Disk', 'Reading programs…': 'Programlar okunuyor…', 'Needs Windows': 'Windows gerekli' });

/* ================= OZ-021 After the game · OZ-022 Stutter X-ray · OZ-023 Ready for the game ================= */
const STORY = { d: null, loaded: false, busy: false, none: false };
const XR = { sel: null, x: null, busy: 0, fetchT: 0 };
const dips = (d) => {   // the dips worth a click: local minima well under the middle of the game, far apart, lowest first, always with the worst moment
  const S = (d && d.series) || [], v = S.map((p) => p.fps).filter((x) => x != null); if (S.length < 5 || !v.length) return [];
  const med = [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)], out = [];
  for (let i = 1; i < S.length - 1; i++) { const f = S[i].fps; if (f == null || f > med * .82) continue; if (f <= (S[i - 1].fps ?? f) && f <= (S[i + 1].fps ?? f)) out.push({ i, t: S[i].t, fps: f }); }
  out.sort((a, b) => a.fps - b.fps); const keep = [], gap = Math.max(3, S.length * .04);
  for (const o of out) { if (keep.length >= 6) break; if (keep.every((k) => Math.abs(k.i - o.i) > gap)) keep.push(o); }
  if (d.worst && d.worst.t != null && !keep.some((k) => Math.abs(k.t - d.worst.t) < (S[S.length - 1].t / S.length) * 3)) { let bi = 0, bd = 1e18; S.forEach((p, i) => { const q = Math.abs(p.t - d.worst.t); if (q < bd) { bd = q; bi = i; } }); keep.push({ i: bi, t: S[bi].t, fps: S[bi].fps ?? d.worst.fps }); }
  return keep.sort((a, b) => a.i - b.i);
};
function demoStory() {
  const N = 268, dur = 2 * 3600 + 14 * 60, series = []; let seed = 21, b = 0; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const D = [[61, 71], [120, 66], [190, 63], [258, 58]];
  for (let i = 0; i < N; i++) { b += (rnd() - .5) * 2.6; b *= .93; let v = 113 + b + (rnd() - .5) * 7 + 6 * Math.sin(i / 19); for (const [di, dv] of D) { const u = i - di; v -= Math.exp(-u * u / 2.4) * (113 - dv + 6); } series.push({ t: Math.round(i / (N - 1) * dur * 1000), fps: Math.max(30, Math.min(170, +v.toFixed(1))) }); }
  D.forEach(([di, dv]) => { series[di].fps = dv; });
  const end = new Date(); end.setSeconds(0, 0); const start = new Date(end.getTime() - dur * 1000), f = series.map((p) => p.fps).sort((a, b) => a - b), lo = f.slice(0, 3);
  return { id: 'demo', demo: true, game: 'Cyberpunk2077.exe', startedAt: start.getTime(), endedAt: end.getTime(), durationSec: dur, avg: Math.round(f.reduce((a, c) => a + c, 0) / f.length), low1: Math.round(lo.reduce((a, c) => a + c, 0) / lo.length), min: 58, prevDeltaPct: 6, worst: { t: series[258].t, fps: 58, cause: { name: 'chrome', kind: 'cpu' } }, series };
}
function demoXray(d, t) { let bi = 0, bd = 1e18; d.series.forEach((p, i) => { const q = Math.abs(p.t - t); if (q < bd) { bd = q; bi = i; } }); const fps = d.series[bi].fps, cpuHot = bi % 3 !== 1, k = (bi * 7) % 11;
  return { t: d.series[bi].t, fps, cpu: cpuHot ? 98 : 64 + k, gpu: cpuHot ? 72 : 99, ram: 70 + k, disk: 12 + k, top: [{ name: cpuHot ? 'chrome.exe' : 'obs64.exe', cpu: cpuHot ? 61 : 8, gpu: cpuHot ? 1 : 22, ram: cpuHot ? 3800 : 900 }, { name: 'Discord.exe', cpu: 2, gpu: 1, ram: 640 }], suggestion: { name: cpuHot ? 'chrome.exe' : 'obs64.exe' } }; }
async function storyLoad() {
  if (STORY.busy) return; STORY.busy = true;
  try {
    if (!LIVE) { STORY.d = demoStory(); STORY.none = false; }
    else { const r = await fetch('/api/story/last', { headers: { 'x-token': TOKEN }, cache: 'no-store' }); if (r.ok) { const j = await r.json(); STORY.d = j && Array.isArray(j.series) ? j : null; STORY.none = !STORY.d; } else { STORY.d = null; STORY.none = true; } }
  } catch { STORY.d = null; STORY.none = true; }
  STORY.busy = false; STORY.loaded = true; STORY.dirty = true; XR.dirty = true; if (pcOn('story')) storyPaint(); if (pcOn('xray')) xrayPaint();
}
const fmtClock = (ms) => new Date(ms).toLocaleTimeString(LANG === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' });
const fmtDurS = (sec) => { sec = Math.round(sec || 0); const hh = Math.floor(sec / 3600), mm = Math.round((sec % 3600) / 60); return hh ? (LANG === 'tr' ? `${hh} sa ${mm} dk` : `${hh} h ${mm} min`) : (LANG === 'tr' ? `${Math.max(1, mm)} dk` : `${Math.max(1, mm)} min`); };
const gameLabel = (g) => String(g || '').replace(/\.exe$/i, '').replace(/-Win64-Shipping$/i, '');
const kindName = (k) => ({ cpu: 'Processor', gpu: 'Graphics card', ram: 'Memory', disk: 'Disk' })[k] || null;
function emptyBox(text, actLabel, actPage) {   // a calm empty state: one sentence, at most one action, no placeholder bars
  const w = document.createElement('div'); w.className = 'emptyst'; const p = document.createElement('p'); p.textContent = t(text); w.append(p);
  if (actLabel) { const b = document.createElement('button'); b.className = 'lnk'; b.textContent = t(actLabel); b.onclick = () => window.showSettingsPage(actPage); w.append(b); } return w;
}
function renderStory() {
  const el = $('p-story'); if (!el) return;
  if (!$('stRoot')) {
    el.innerHTML = `<div id="stRoot" class="storyroot"><p class="cap" id="stCap"></p>
      <div class="hero3 brk" id="stHero"><div><div class="big"><span class="num" id="h-avg">–</span><span class="unit">FPS</span></div><div class="lb">${t('Average')}</div></div>
        <div class="secs"><div class="read"><div class="big"><span class="num" id="h-p1">–</span></div><div class="lb">${t('1% low')}</div></div><div class="read"><div class="big"><span class="num" id="h-min">–</span></div><div class="lb">${t('Lowest')}</div></div><div class="read" id="h-dw"><div class="big"><span class="num" id="h-d">–</span></div><div class="lb" id="h-dl"></div></div></div></div>
      <div class="fpsplot" id="hplot"><canvas id="c-hik" role="img" aria-label="${esc(t('FPS over the whole game'))}"></canvas><div class="call" id="hcall"></div></div>
      <div class="foot"><div class="axis" id="haxis"></div><button class="lnk" id="stX">${t('See the X-ray')}</button></div></div><div id="stEmpty"></div>`;
    $('stX').onclick = () => { XR.sel = null; XR.x = null; window.showSettingsPage('xray'); };
  }
  storyLoad(); storyPaint();
}
function storyPaint() {
  const d = STORY.d, root = $('stRoot'), em = $('stEmpty'); if (!root) return; root.hidden = !d; em.textContent = '';
  if (!d) { if (STORY.loaded) em.append(emptyBox(LIVE ? 'No game has been recorded yet. When a game closes, how it went shows up here.' : 'Open ATG Panel itself to record your games.', LIVE && !hasD('fps') ? 'Install the helpers' : null, 'helpers')); return; }
  const cap = $('stCap'); cap.textContent = ''; const b = document.createElement('span'), e = document.createElement('em');
  b.textContent = `${gameLabel(d.game)} · ${fmtDurS(d.durationSec)}`; e.textContent = ' ' + tf('— the game closed at {t}.', { t: fmtClock(d.endedAt) }); cap.append(b, e);
  monSetNum($('h-avg'), d.avg, 0); monSetNum($('h-p1'), d.low1, 0); monSetNum($('h-min'), d.min, 0);
  const dw = $('h-dw'); dw.hidden = d.prevDeltaPct == null;
  if (d.prevDeltaPct != null) { const v = Math.round(Math.abs(d.prevDeltaPct)); $('h-d').textContent = d.prevDeltaPct >= 0 ? (LANG === 'tr' ? '%' + v : '+' + v + '%') : (LANG === 'tr' ? '–%' + v : '–' + v + '%'); $('h-dl').textContent = t(Math.round(d.prevDeltaPct) === 0 ? 'About the same as last time' : d.prevDeltaPct > 0 ? 'Smoother than last time' : 'Rougher than last time'); }
  const w = d.worst, call = $('hcall'); const cn = w && w.cause && w.cause.name ? gameLabel(w.cause.name) : null; call.textContent = '';
  if (w) { const bb = document.createElement('b'); bb.textContent = tf('Worst moment {t}', { t: fmtClock(d.startedAt + w.t) }); call.append(bb, document.createTextNode(` — ${nf(w.fps, 0)} FPS${cn ? ', ' + t('cause') + ': ' + cn : ''}`)); const l = document.createElement('span'); l.className = 'lead'; call.append(l); }
  const ax = $('haxis'); ax.textContent = ''; for (let i = 0; i < 6; i++) { const sp = document.createElement('span'); sp.textContent = fmtClock(d.startedAt + (d.endedAt - d.startedAt) * i / 5); ax.append(sp); }
  STORY.dirty = true;
}
function storyDraw() {
  const el = $('p-story'), d = STORY.d; if (!el || !el.classList.contains('on') || !d || !$('c-hik')) return;
  const cv = $('c-hik'), key = cv.offsetWidth + 'x' + cv.offsetHeight; if (!STORY.dirty && STORY.key === key) return; STORY.key = key; STORY.dirty = false;
  const c = COCK.prep(cv); if (!c) return; const { ctx, w, h } = c, S = d.series, tMax = S[S.length - 1].t || 1;
  const v = S.map((p) => p.fps).filter((x) => x != null), lo = Math.floor(Math.min(...v) / 30) * 30 - 10, hi = Math.ceil(Math.max(...v) / 30) * 30 + 10, padT = 44, padB = 14, Y = (f) => padT + (1 - (f - lo) / (hi - lo)) * (h - padT - padB);
  ctx.font = '13px ' + getComputedStyle(document.body).fontFamily; ctx.textAlign = 'left';
  for (let g = Math.ceil(lo / 30) * 30; g <= hi; g += 30) { ctx.fillStyle = COCK.rgb(COCK.C.fg, .1); ctx.fillRect(0, Y(g), w, 1); ctx.fillStyle = COCK.rgb(COCK.C.fg2); ctx.fillText(String(g), 56, Y(g) - 6); }
  const pts = S.filter((p) => p.fps != null).map((p) => [p.t / tMax * w, Y(p.fps)]); if (pts.length < 3) return;
  COCK.path(ctx, pts); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); const g = ctx.createLinearGradient(0, padT, 0, h); g.addColorStop(0, COCK.rgb(COCK.C.violet, .2)); g.addColorStop(1, COCK.rgb(COCK.C.violet, 0)); ctx.fillStyle = g; ctx.fill();
  COCK.path(ctx, pts); ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.strokeStyle = COCK.hgrad(ctx, 0, w); ctx.stroke();
  if (d.worst && d.worst.fps != null) { const x = d.worst.t / tMax * w, y = Y(d.worst.fps); ctx.strokeStyle = COCK.rgb(COCK.C.ember, .5); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, h); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = COCK.rgb(COCK.C.ember, .22); ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill(); ctx.fillStyle = COCK.rgb(COCK.C.ember); ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 7); ctx.fill(); const cl = $('hcall'); cl.style.right = Math.max(8, w - x + 8) + 'px'; cl.style.top = Math.max(0, y - 12) + 'px'; }
}
/* ---- X-ray: the whole game on top, one second under the lens below ---- */
function renderXray() {
  const el = $('p-xray'); if (!el) return;
  if (!$('xrRoot')) {
    el.innerHTML = `<div id="xrRoot" class="xrroot"><p class="cap" id="xrCap"></p><div class="ov" id="ov"><canvas id="c-ov" role="img" aria-label="${esc(t('FPS over the whole game, with the dips marked'))}"></canvas></div>
      <div class="xr" id="xr"><div class="zoom"><canvas id="c-zoom" role="img" aria-label="${esc(t('The chosen dip, second by second'))}"></canvas></div><div class="xpane brk" id="xrPane"></div></div></div><div id="xrEmpty"></div>`;
    $('c-ov').addEventListener('click', (e) => { const d = STORY.d; if (!d) return; const r = e.currentTarget.getBoundingClientRect(), tt = (e.clientX - r.left) / r.width * d.series[d.series.length - 1].t, ds = dips(d); let best = null, bd = 1e18; ds.forEach((o) => { const q = Math.abs(o.t - tt); if (q < bd) { bd = q; best = o; } }); const tol = d.series[d.series.length - 1].t * .04; xrayPick(best && bd < tol ? best.t : tt); });
  }
  if (!STORY.loaded) storyLoad().then(() => xrayPaint()); xrayPaint();
}
async function xrayPick(t) {
  const d = STORY.d; if (!d) return; let bi = 0, bd = 1e18; d.series.forEach((p, i) => { const q = Math.abs(p.t - t); if (q < bd) { bd = q; bi = i; } }); XR.sel = d.series[bi].t; const mine = ++XR.busy; XR.x = null; XR.dirty = true; xrayPaint();
  let x = null;
  try { if (!LIVE || d.demo) x = demoXray(d, XR.sel); else { const r = await fetch('/api/story/xray?session=' + encodeURIComponent(d.id || 'last') + '&t=' + Math.round(XR.sel), { headers: { 'x-token': TOKEN }, cache: 'no-store' }); x = r.ok ? await r.json() : null; } } catch { x = null; }
  if (mine !== XR.busy) return; XR.x = x || { none: true }; XR.dirty = true; xrayPaint();
}
function xrayPaint() {
  const d = STORY.d, root = $('xrRoot'), em = $('xrEmpty'); if (!root) return; root.hidden = !d; em.textContent = '';
  if (!d) { if (STORY.loaded) em.append(emptyBox(LIVE ? 'No game has been recorded yet. When a game closes, you can look into its dips here.' : 'Open ATG Panel itself to record your games.', null)); return; }
  const cap = $('xrCap'); cap.textContent = ''; const b = document.createElement('span'), e = document.createElement('em'); b.textContent = XR.sel == null ? t('Click a dip.') : gameLabel(d.game); e.textContent = (XR.sel == null ? ' ' + t('I will show you what maxed out in that second.') : ' — ' + t('Click another dip to compare.')); cap.append(b, e);
  if (XR.sel == null && d.worst && d.worst.t != null && !XR.auto) { XR.auto = true; xrayPick(d.worst.t); return; }
  const pane = $('xrPane'), z = document.querySelector('#xr .zoom'); pane.textContent = ''; z.style.opacity = XR.sel == null ? 0 : 1;
  if (XR.sel == null) { const p = document.createElement('p'); p.className = 'empty'; p.textContent = t('No dip chosen yet.'); pane.append(p); XR.dirty = true; return; }
  const x = XR.x; const when = document.createElement('div'); when.className = 'when'; when.textContent = tf('around {t}', { t: new Date(d.startedAt + XR.sel).toLocaleTimeString(LANG === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }); pane.append(when);
  if (!x) { const p = document.createElement('p'); p.className = 'dim'; p.textContent = t('Looking…'); pane.append(p); XR.dirty = true; return; }
  if (x.none) { const p = document.createElement('p'); p.className = 'dim'; p.textContent = t('Nothing was recorded for this second.'); pane.append(p); XR.dirty = true; return; }
  const big = document.createElement('div'); big.className = 'big'; big.innerHTML = '<span class="num"></span><span class="unit">FPS</span>'; big.firstChild.textContent = x.fps == null ? '–' : nf(x.fps, 0); pane.append(big);
  const res = [['cpu', 'Processor'], ['gpu', 'Graphics card'], ['ram', 'Memory'], ['disk', 'Disk']].filter(([k]) => x[k] != null), hotK = res.slice().sort((a, b) => x[b[0]] - x[a[0]])[0], hot = hotK && x[hotK[0]] >= 90 ? hotK[0] : null;
  const rs = document.createElement('div'); rs.className = 'res'; res.forEach(([k, n]) => { const sp = document.createElement('span'), i = document.createElement('i'), u = document.createElement('u'), bb = document.createElement('b'); const hh = hot === k; sp.textContent = t(n); sp.className = hh ? 'hot' : ''; bb.className = hh ? 'hot' : ''; bb.textContent = pct(x[k]); u.style.width = Math.max(0, Math.min(100, x[k])) + '%'; i.append(u); rs.append(sp, i, bb); }); pane.append(rs);
  const why = document.createElement('p'); why.className = 'why'; const tp = (x.top || []).slice().sort((a, b) => (b[hot || 'cpu'] ?? 0) - (a[hot || 'cpu'] ?? 0))[0];
  const wb = document.createElement('b'); wb.textContent = hot ? tf('{r} maxed out.', { r: t(hotK[1]) }) : t('Nothing maxed out.'); const ws = document.createElement('span'); ws.className = 'dim';
  // name a program only when it really carried that resource: a browser holding 1 % of a graphics card the game itself maxed out is not "the reason"
  const carried = tp && (hot === 'ram' ? (tp.ram || 0) >= 1024 : hot === 'disk' ? true : (tp[hot === 'gpu' ? 'gpu' : 'cpu'] || 0) >= 10);
  if (carried) ws.textContent = ' ' + (hot === 'ram' ? tf('{n} alone held {v} of memory.', { n: gameLabel(tp.name), v: gb(tp.ram || 0) }) : hot === 'disk' ? tf('{n} was the busiest program.', { n: gameLabel(tp.name) }) : tf(hot === 'gpu' ? '{n} alone used {v} of the graphics card.' : '{n} alone used {v} of the processor.', { n: gameLabel(tp.name), v: pct(tp[hot === 'gpu' ? 'gpu' : 'cpu'] || 0) })); why.append(wb, ws); pane.append(why);
  if (x.suggestion && x.suggestion.name) { const a = document.createElement('div'); a.className = 'acts'; const bt = document.createElement('button'); bt.className = 'btn'; const gm = String(x.suggestion.name).toLowerCase(); const already = GM.list.includes(gm); bt.textContent = already ? t('This program is already closed with your games') : t('Close this program next time'); bt.disabled = already;
    bt.onclick = () => { if (!GM.list.includes(gm)) { GM.list.push(gm); storePut('gamemode', GM); } toast(tf('{n} will be closed when your next game starts, if Game mode is on.', { n: gameLabel(x.suggestion.name) })); xrayPaint(); }; a.append(bt); pane.append(a); }
  XR.dirty = true;
}
function xrayDraw() {
  const el = $('p-xray'), d = STORY.d; if (!el || !el.classList.contains('on') || !d || !$('c-ov')) return;
  const ov = $('c-ov'), zm = $('c-zoom'), key = ov.offsetWidth + 'x' + ov.offsetHeight + '/' + zm.offsetWidth + 'x' + zm.offsetHeight; if (!XR.dirty && XR.key === key) return; XR.key = key; XR.dirty = false;
  const S = d.series, tMax = S[S.length - 1].t || 1, v = S.map((p) => p.fps).filter((x) => x != null), lo = Math.floor(Math.min(...v) / 30) * 30 - 10, hi = Math.ceil(Math.max(...v) / 30) * 30 + 10, F = getComputedStyle(document.body).fontFamily, { C, rgb } = COCK;
  let c = COCK.prep(ov);
  if (c) { const { ctx, w, h } = c, padT = 26, padB = 26, Y = (f) => padT + (1 - (f - lo) / (hi - lo)) * (h - padT - padB); ctx.font = '13px ' + F; ctx.textAlign = 'left';
    for (let g = Math.ceil(lo / 30) * 30; g <= hi; g += 30) { ctx.fillStyle = rgb(C.fg, .1); ctx.fillRect(0, Y(g), w, 1); ctx.fillStyle = rgb(C.fg2); ctx.fillText(String(g), 56, Y(g) - 6); }
    const pts = S.filter((p) => p.fps != null).map((p) => [p.t / tMax * w, Y(p.fps)]); if (pts.length > 2) { COCK.path(ctx, pts); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); const g = ctx.createLinearGradient(0, padT, 0, h); g.addColorStop(0, rgb(C.violet, .2)); g.addColorStop(1, rgb(C.violet, 0)); ctx.fillStyle = g; ctx.fill(); COCK.path(ctx, pts); ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.strokeStyle = COCK.hgrad(ctx, 0, w); ctx.stroke(); }
    dips(d).forEach((o) => { const x = o.t / tMax * w, y = Y(o.fps), on = XR.sel != null && Math.abs(o.t - XR.sel) < tMax * .02; ctx.beginPath(); ctx.arc(x, y, on ? 5.5 : 4, 0, 7); if (on) { ctx.fillStyle = rgb(C.ember); ctx.fill(); } else { ctx.lineWidth = 1.5; ctx.strokeStyle = rgb(C.ember); ctx.stroke(); } });
    if (XR.sel != null) { const x = XR.sel / tMax * w; ctx.strokeStyle = rgb(C.ember); ctx.lineWidth = 1.5; const bx0 = x - 24, bx1 = x + 24; ctx.beginPath(); ctx.moveTo(bx0 + 6, 6); ctx.lineTo(bx0, 6); ctx.lineTo(bx0, h - 6); ctx.lineTo(bx0 + 6, h - 6); ctx.moveTo(bx1 - 6, 6); ctx.lineTo(bx1, 6); ctx.lineTo(bx1, h - 6); ctx.lineTo(bx1 - 6, h - 6); ctx.stroke(); } }
  c = COCK.prep(zm);
  if (c && XR.sel != null) { const { ctx, w, h } = c, dts = S.slice(1).map((p, i) => p.t - S[i].t).sort((a, b) => a - b), dt = dts.length ? dts[Math.floor(dts.length / 2)] : 1000, win = Math.min(tMax / 2, Math.max(20000, dt * 14)), t0 = Math.max(0, XR.sel - win), t1 = Math.min(tMax, XR.sel + win), seg = S.filter((p) => p.t >= t0 && p.t <= t1 && p.fps != null), padL = 56, padR = 16, padT = 30, padB = 36;
    if (seg.length > 2) { const mn = Math.min(...seg.map((p) => p.fps)), mx = Math.max(...seg.map((p) => p.fps)), a = Math.floor(mn / 10) * 10 - 5, b = Math.ceil(mx / 10) * 10 + 5, X = (tt) => padL + (tt - t0) / (t1 - t0 || 1) * (w - padL - padR), Y = (f) => padT + (1 - (f - a) / (b - a)) * (h - padT - padB);
      ctx.font = '12px ' + F; ctx.textAlign = 'right'; for (let g = Math.ceil(a / 20) * 20; g <= b; g += 20) { ctx.fillStyle = rgb(C.fg, .1); ctx.fillRect(padL, Y(g), w - padL - padR, 1); ctx.fillStyle = rgb(C.fg2); ctx.fillText(String(g), padL - 8, Y(g) + 4); }
      const pts = seg.map((p) => [X(p.t), Y(p.fps)]); COCK.path(ctx, pts); ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.strokeStyle = COCK.hgrad(ctx, padL, w - padL - padR); ctx.stroke();
      const sx = X(XR.sel), cur = seg.reduce((m, p) => (Math.abs(p.t - XR.sel) < Math.abs(m.t - XR.sel) ? p : m), seg[0]), sy = Y(cur.fps);
      ctx.strokeStyle = rgb(C.fg, .35); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(sx, padT - 8); ctx.lineTo(sx, h - padB); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = rgb(C.ember, .22); ctx.beginPath(); ctx.arc(sx, sy, 12, 0, 7); ctx.fill(); ctx.fillStyle = rgb(C.ember); ctx.beginPath(); ctx.arc(sx, sy, 5, 0, 7); ctx.fill();
      ctx.fillStyle = rgb(C.fg2); ctx.textAlign = 'center'; const sec = (tt) => { const q = (tt - XR.sel) / 1000; return Math.abs(q) < 1 ? fmtClock(d.startedAt + XR.sel) : (q > 0 ? '+' : '–') + Math.round(Math.abs(q)) + ' ' + t('s'); }; [t0, (t0 + XR.sel) / 2, XR.sel, (XR.sel + t1) / 2, t1].forEach((tt) => ctx.fillText(sec(tt), Math.max(padL + 12, Math.min(w - padR - 12, X(tt))), h - 10)); } }
}
/* ---- Ready for the game: one touch, everything back when the game ends ---- */
const RDY = { st: null, busy: false, demo: { active: false, auto: false } };
const RDY_DEMO_STEPS = [['power', 'Yüksek performans güç planı', 'High performance power plan'], ['gameMode', 'Windows Oyun Modu açık', 'Windows Game Mode on'], ['gameDvr', 'Arka plan oyun kaydı kapalı', 'Background game recording off']];
async function readyLoad() {
  if (!LIVE) { RDY.st = { active: RDY.demo.active, auto: RDY.demo.auto, steps: RDY_DEMO_STEPS.map(([id, tr, en]) => ({ id, label_tr: tr, label_en: en, state: RDY.demo.active ? 'on' : 'off' })) }; return readyPaint(); }
  try { const r = await fetch('/api/ready', { headers: { 'x-token': TOKEN }, cache: 'no-store' }); RDY.st = r.ok ? await r.json() : null; RDY.none = !r.ok; } catch { RDY.st = null; RDY.none = true; }
  readyPaint();
}
async function readyPost(act, body) {
  if (RDY.busy) return; RDY.busy = true; readyPaint();
  if (!LIVE) { if (act === 'on' || act === 'off') RDY.demo.active = act === 'on'; if (act === 'auto') RDY.demo.auto = body.value !== false; await new Promise((r) => setTimeout(r, 650)); RDY.busy = false; return readyLoad(); }
  let ok = false; try { const r = await fetch('/api/ready/' + act, { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ confirm: true, ...(body || {}) }) }); ok = r.ok; } catch {}
  RDY.busy = false; if (!ok) toast('Could not do that.'); readyLoad();
}
function readyInsert(host) {
  let box = $('readyBox'); if (!box) { box = document.createElement('div'); box.id = 'readyBox'; box.className = 'ready';
    box.innerHTML = `<button class="go brk" id="rdGo"><span class="fill" id="rdFill"></span><span class="gtx" id="rdTx"></span><span class="ar" id="rdAr"></span></button><div class="line6" id="rdLine"></div>
      <p class="note6" id="rdNote"></p><label class="rdauto"><input type="checkbox" id="rdAuto"><span></span></label>`; }
  if (host.firstChild !== box) host.prepend(box);
  $('rdGo').onclick = () => { const A = RDY.st && RDY.st.active; readyPost(A ? 'off' : 'on'); };
  $('rdAuto').onchange = (e) => { const on = e.target.checked; e.target.checked = !on; if (!on) return readyPost('auto', { value: false });
    pcDlg({ title: t('Get ready by itself?'), ok: t('Turn on'), body: h('p', null, t('When a game starts, these settings are applied by themselves. When the game closes, only what this button changed goes back.')), onOk: () => readyPost('auto', { value: true }) }); };
  if (!RDY.st && !RDY.none) readyLoad(); else readyPaint();
}
function readyPaint() {
  const box = $('readyBox'); if (!box) return; const S = RDY.st; box.hidden = false;
  const A = !!(S && S.active), busy = RDY.busy, steps = ((S && S.steps) || []).filter((x) => x.state !== 'na');
  box.classList.toggle('on', A); box.classList.toggle('busy', busy);
  $('rdTx').textContent = A && !busy ? t('Ready') : t('Ready for the game'); $('rdAr').textContent = busy ? t('One moment') : A ? t('Put back now') : t('Start');
  $('rdGo').disabled = busy || (!S && !RDY.none ? true : false) || (!S && RDY.none);
  const ln = $('rdLine'); ln.textContent = '';
  if (S && !steps.length && LIVE) { const p = document.createElement('span'); p.className = 'dim'; p.textContent = t('Windows only'); ln.append(p); }
  steps.forEach((x) => { const d = document.createElement('div'); d.className = 'stp' + (x.state === 'on' ? ' on' : ''); const sp = document.createElement('span'); sp.className = 'dot'; const tx = document.createElement('b'); tx.textContent = LANG === 'tr' ? x.label_tr : x.label_en; d.append(sp, tx); ln.append(d); });
  ln.hidden = !steps.length;
  const note = $('rdNote'); note.textContent = !S && RDY.none && LIVE ? t('This needs a newer ATG Panel server.') : A ? t('Everything this button changed goes back when the game closes. Settings you turned on yourself below stay as they are.') : t('Three or more settings before the game, one touch. When the game closes, only what this button changed goes back; settings you turned on yourself below stay.');
  $('rdAuto').checked = !!(S && S.auto); $('rdAuto').nextElementSibling.textContent = t('Do it by itself when a game starts'); $('rdAuto').disabled = busy || !S;
}
window.renderStory = renderStory; window.renderXray = renderXray;
HB.add(() => { if (pcOn('boost') && $('readyBox') && !RDY.busy) readyLoad(); }, 5000);
(function storyLoop() { let on = false; const f = () => { if (LOWP) { on = false; return; } requestAnimationFrame(f); if (document.hidden) return; try { storyDraw(); xrayDraw(); } catch {} }; window.__storyKick = () => { if (!on && !LOWP && !PANEL && !OVERLAY && !PHONE) { on = true; requestAnimationFrame(f); } else if (LOWP) { try { storyDraw(); xrayDraw(); } catch {} } }; window.__storyKick(); })();
Object.assign(TR, { 'After the game': 'Oyun sonrası', 'How your last game went, and what slowed it down.': 'Son oyunun nasıl geçti, seni ne yavaşlattı.', 'Stutter X-ray': 'Takılma röntgeni', 'Click a dip. See what maxed out in that second.': 'Bir düşüşe tıkla. O saniyede neyin tavan yaptığını gör.',
  'Average': 'Ortalama', '1% low': '%1 düşük', 'Lowest': 'En düşük', 'FPS over the whole game': 'Oyun boyunca FPS izi', 'See the X-ray': 'Röntgene bak', 'No game has been recorded yet. When a game closes, how it went shows up here.': 'Henüz kaydedilmiş bir oyun yok. Bir oyun kapanınca nasıl geçtiği burada görünür.',
  'No game has been recorded yet. When a game closes, you can look into its dips here.': 'Henüz kaydedilmiş bir oyun yok. Bir oyun kapanınca düşüşlerine buradan bakabilirsin.', 'Open ATG Panel itself to record your games.': 'Oyunlarını kaydetmek için ATG Panel programını aç.', '— the game closed at {t}.': '— oyun {t}\'de kapandı.',
  'About the same as last time': 'Geçen seferle aşağı yukarı aynı', 'Smoother than last time': 'Geçen seferden daha akıcı', 'Rougher than last time': 'Geçen seferden daha takılgan', 'Worst moment {t}': 'En kötü an {t}', 'cause': 'sebep',
  'FPS over the whole game, with the dips marked': 'Oyun boyunca FPS, düşüşler işaretli', 'The chosen dip, second by second': 'Seçilen düşüş, saniye saniye', 'Click a dip.': 'Bir düşüşe tıkla.', 'Click another dip to compare.': 'Karşılaştırmak için başka bir düşüşe tıkla.', 'I will show you what maxed out in that second.': 'O saniyede neyin tavan yaptığını göstereyim.', 'No dip chosen yet.': 'Henüz bir düşüş seçmedin.',
  'around {t}': '{t} civarı', 'Looking…': 'Bakıyorum…', 'Nothing was recorded for this second.': 'Bu saniye için kayıt yok.', '{r} maxed out.': '{r} tavan yaptı.', 'Nothing maxed out.': 'Hiçbir şey tavan yapmadı.', '{n} alone held {v} of memory.': '{n} tek başına {v} bellek tuttu.', '{n} was the busiest program.': '{n} en yoğun programdı.',
  '{n} alone used {v} of the graphics card.': '{n} tek başına ekran kartının {v} kadarını kullandı.', '{n} alone used {v} of the processor.': '{n} tek başına işlemcinin {v} kadarını kullandı.', 'This program is already closed with your games': 'Bu program oyunlarınla birlikte zaten kapanıyor', 'Close this program next time': 'Bir dahaki sefere bu programı kapat',
  '{n} will be closed when your next game starts, if Game mode is on.': 'Oyun modu açıksa {n}, bir sonraki oyun başlarken kapatılır.', 's': 'sn', 'Get ready by itself?': 'Kendiliğinden hazırlansın mı?', 'Turn on': 'Aç', 'When a game starts, these settings are applied by themselves. When the game closes, only what this button changed goes back.': 'Bir oyun başlayınca bu ayarlar kendiliğinden uygulanır. Oyun kapanınca yalnızca bu düğmenin değiştirdikleri eski haline döner.',
  'Ready': 'Hazır', 'Ready for the game': 'Oyuna hazırım', 'One moment': 'Bir saniye', 'Put back now': 'Şimdi geri al', 'Start': 'Başlat', 'This needs a newer ATG Panel server.': 'Bunun için daha yeni bir ATG Panel gerekli.', 'Do it by itself when a game starts': 'Bir oyun başlayınca kendiliğinden yap',
  'Everything this button changed goes back when the game closes. Settings you turned on yourself below stay as they are.': 'Bu düğmenin değiştirdiği her şey oyun kapanınca eski haline döner. Aşağıda kendin açtığın ayarlar olduğu gibi kalır.', 'Three or more settings before the game, one touch. When the game closes, only what this button changed goes back; settings you turned on yourself below stay.': 'Oyundan önce birkaç ayar, tek dokunuşla. Oyun kapanınca yalnızca bu düğmenin değiştirdikleri eski haline döner; aşağıda kendin açtığın ayarlar kalır.' });
/* ================= Games page: per-game history (NZXT 'Games') + benchmarks (Afterburner F9) ================= */
let GHIST = {}, BENCH = [], BSEL = [], PROF = {}, GSEL = null, GSES = 0, BST = { on: false, t0: 0, sim: [] };
const storeGet = async (k, def) => { try { if (LIVE) { const r = await fetch('/api/store/' + k, { headers: { 'x-token': TOKEN }, cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j != null) return j; } } const v = localStorage.getItem('atgpanel.' + k); return v ? JSON.parse(v) : def; } catch { return def; } };
const storePut = (k, v) => { try { localStorage.setItem('atgpanel.' + k, JSON.stringify(v)); } catch {} if (LIVE && !PHONE && !PANEL) { try { fetch('/api/store/' + k, { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify(v) }).catch(() => {}); } catch {} } };
function gamesAdd(S, s) {
  const app = s.app || S.app; if (!app) return; const k = app.toLowerCase(), R = S.rows;
  const step = Math.max(1, Math.ceil(R.length / 120)), pick = (i) => R.filter((_, j) => j % step === 0).map((r) => (r[i] == null ? null : Math.round(r[i])));
  let below = 0; for (let j = 1; j < R.length; j++) if (R[j][1] != null && R[j][1] < 30) below += (R[j][0] - R[j - 1][0]) / 1000;
  const g = GHIST[k] || { app, sessions: [] };
  g.sessions.unshift({ t0: s.t0, dur: s.dur, avg: s.avg, low1: s.low1, below30: Math.round(below), maxGpuT: s.maxGpuT, maxCpuT: s.maxCpuT, fps: pick(1), gt: pick(3), ct: pick(4) });
  g.sessions = g.sessions.slice(0, 20); g.last = s.t0; GHIST[k] = g;
  const keys = Object.keys(GHIST).sort((a, b) => (GHIST[b].last || 0) - (GHIST[a].last || 0)); keys.slice(30).forEach((x) => delete GHIST[x]);
  storePut('games', GHIST);
}
function demoGames() {
  const mk = (app, base, gtb, n, days) => { const ss = []; for (let i = 0; i < n; i++) { const dur = 1200 + Math.round(Math.random() * 4800), f = [], gt = [], ct = []; let b30 = 0;
      for (let j = 0; j < 120; j++) { const dip = Math.random() < 0.04 ? -base * 0.6 : 0, v = Math.max(5, Math.round(base + Math.sin(j / 9) * base * 0.12 + dip + (Math.random() - 0.5) * base * 0.08)); f.push(v); if (v < 30) b30 += dur / 120; gt.push(Math.round(gtb + Math.min(10, j / 10) + Math.random() * 2)); ct.push(Math.round(gtb - 8 + Math.min(8, j / 12) + Math.random() * 3)); }
      const avg = f.reduce((a, b) => a + b, 0) / f.length; ss.push({ t0: Date.now() - (i * days + Math.random()) * 86400000, dur, avg, low1: Math.round(avg * 0.68), below30: Math.round(b30), maxGpuT: Math.max(...gt), maxCpuT: Math.max(...ct), fps: f, gt, ct }); }
    return { app, sessions: ss, last: ss[0].t0 }; };
  const G = {}; [['Cyberpunk2077.exe', 92, 70, 6, 1.5], ['cs2.exe', 310, 62, 9, 0.7], ['eldenring.exe', 59, 66, 4, 3], ['Valorant-Win64-Shipping.exe', 380, 58, 7, 1]].forEach(([a, b, t, n, d]) => { G[a.toLowerCase()] = mk(a, b, t, n, d); }); return G;
}
const dur = (sec) => { sec = Math.round(sec || 0); const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60); return h ? `${h} ${t('h')} ${m} ${t('min')}` : `${m} ${t('min')}`; };
const gname = (a) => String(a || '').replace(/\.exe$/i, '').replace(/-Win64-Shipping$/i, '');
function renderGames() {
  const el = $('p-games'); if (!el) return;
  const keys = Object.keys(GHIST).sort((a, b) => (GHIST[b].last || 0) - (GHIST[a].last || 0));
  if (!GSEL || !GHIST[GSEL]) GSEL = keys[0] || null;
  const benchHtml = `<div class="mc c6" style="--mac:var(--gpu);margin-bottom:14px"><h4>${t('Benchmark')}<b style="color:var(--ui-mu);font-weight:500">${t('In game: Ctrl+Alt+B starts and stops')}</b></h4>
    <div class="bench">${BST.on ? `<span class="rec"></span><b>${t('Recording…')} ${Math.round((Date.now() - BST.t0) / 1000)} s</b>` : ''}<button id="bBench">${BST.on ? t('Stop and show the result') : t('Start benchmark')}</button><span class="note">${t('Records every frame until you stop it, then gives average FPS, 1% and 0.1% lows.')}</span></div>
    ${BENCH.length ? `<table class="gses bsel"><tr><th></th><th>${t('Date')}</th><th>${t('Game')}</th><th>${t('Note')}</th><th>${t('Driver')}</th><th>${t('Time')}</th><th>${t('Avg FPS')}</th><th>${t('1% low')}</th><th>${t('0.1% low')}</th></tr>${BENCH.slice(0, 12).map((b, i) => `<tr><td><input type="checkbox" data-bs="${i}" ${BSEL.includes(i) ? 'checked' : ''}></td><td>${esc(new Date(b.t0).toLocaleString(LANG === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</td><td>${esc(gname(b.app) || '–')}</td><td><input type="text" class="bnote" data-bn="${i}" value="${esc(b.note || '')}" placeholder="${t('e.g. before driver update')}"></td><td>${esc(b.driver || '–')}</td><td>${b.dur} s</td><td><b>${b.avg}</b></td><td>${b.low1}</td><td>${b.low01}</td></tr>`).join('')}</table>
    ${benchCompare()}` : ''}</div>`;
  if (!keys.length) { el.innerHTML = benchHtml + `<div class="mc c6"><div class="note">${t('No games yet. Play something with the panel open; each game shows up here by itself.')}</div></div>`; bindBench(); return; }
  const G = GHIST[GSEL], S = G.sessions, sel = S[Math.min(GSES, S.length - 1)];
  const sum = (k) => S.reduce((a, x) => a + (x[k] || 0), 0), total = sum('dur');
  const avgF = S.reduce((a, x) => a + (x.avg || 0) * x.dur, 0) / (total || 1);
  const list = keys.map((k) => { const g = GHIST[k], tt = g.sessions.reduce((a, x) => a + x.dur, 0), af = g.sessions.reduce((a, x) => a + (x.avg || 0) * x.dur, 0) / (tt || 1);
    return `<button class="gcard${k === GSEL ? ' on' : ''}" data-g="${esc(k)}"><b>${esc(gname(g.app))}</b><span>${Math.round(af)} FPS · ${dur(tt)} · ${new Date(g.last).toLocaleDateString(LANG === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'short' })}</span></button>`; }).join('');
  const tile = (l, v, u) => `<div class="gt"><span>${t(l)}</span><b>${v}<small>${u || ''}</small></b></div>`;
  const W = 1000, H = 180, n = Math.max(2, (sel.fps || []).length), fmax = Math.max(60, ...(sel.fps || []).filter((x) => x != null)) * 1.1;
  const line = (a, mx, mn, col, w) => `<polyline points="${(a || []).map((v, i) => v == null ? '' : `${(i / (n - 1) * W).toFixed(1)},${(H - (v - mn) / (mx - mn) * H).toFixed(1)}`).filter(Boolean).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
  const y30 = H - 30 / fmax * H;
  const chart = `<div class="gchart"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><rect x="0" y="${y30}" width="${W}" height="${H - y30}" fill="#ff4d6d14"/><line x1="0" x2="${W}" y1="${y30}" y2="${y30}" stroke="#ff4d6d66" stroke-dasharray="6 6" vector-effect="non-scaling-stroke"/>${line(sel.gt, 100, 20, '#ff5fa2', 1.5)}${line(sel.ct, 100, 20, '#ffb84d', 1.5)}${line(sel.fps, fmax, 0, '#7aa2ff', 2.2)}</svg></div>
    <div class="gleg"><span><i style="background:#7aa2ff"></i>FPS</span><span><i style="background:#ff5fa2"></i>GPU °C</span><span><i style="background:#ffb84d"></i>CPU °C</span><span><i style="background:#ff4d6d"></i>${t('Below 30 FPS')}</span></div>`;
  const ses = `<table class="gses"><tr><th>${t('Date')}</th><th>${t('Time')}</th><th>${t('Avg FPS')}</th><th>1% low</th><th>${t('Below 30 FPS')}</th><th>${t('GPU max')}</th><th>${t('CPU max')}</th></tr>${S.map((x, i) => `<tr data-s="${i}" class="${i === GSES ? 'on' : ''}"><td>${esc(new Date(x.t0).toLocaleString(LANG === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</td><td>${dur(x.dur)}</td><td><b>${Math.round(x.avg || 0)}</b></td><td>${x.low1 != null ? Math.round(x.low1) : '–'}</td><td>${dur(x.below30)}</td><td>${fxT(x.maxGpuT)}</td><td>${fxT(x.maxCpuT)}</td></tr>`).join('')}</table>`;
  const PR = (PROF[GSEL] || {}), fanOpt = [[null, 'Do not change'], [-1, 'Automatic'], [35, 'Quiet'], [60, 'Normal'], [100, 'Full']];
  const prof = `<div class="gprof"><b>${t('When this game starts')}</b><select id="pfFan" style="display:none"><option value="null" selected></option></select>
    <label><span>${t('Lights')}</span><select id="pfRgbOn"><option value="">${t('Do not change')}</option><option value="c"${PR.rgb && PR.rgb !== 'off' ? ' selected' : ''}>${t('Colour')}</option><option value="off"${PR.rgb === 'off' ? ' selected' : ''}>${t('Off')}</option></select><input type="color" id="pfRgb" value="${PR.rgb && PR.rgb !== 'off' ? PR.rgb : '#ff2f8e'}" ${PR.rgb && PR.rgb !== 'off' ? '' : 'style="display:none"'}></label>
    <span class="note">${t('Back to normal when the game ends.')}</span></div>`;
  el.innerHTML = benchHtml + `<div class="ghl"><div class="gli">${list}</div><div class="mc" style="--mac:var(--cpu)"><h4>${esc(gname(G.app))}<b><button class="sec sm" id="gShare">${t('Share card')}</button></b></h4>${prof}
    <div class="gtiles">${tile('Avg FPS', Math.round(avgF))}${tile('1% low', sel.low1 != null ? Math.round(sel.low1) : '–')}${tile('Below 30 FPS', dur(sum('below30')))}${tile('Total played', dur(total))}${tile('Avg session', dur(total / S.length))}${tile('Longest session', dur(Math.max(...S.map((x) => x.dur))))}${tile('Max GPU', fxT(Math.max(...S.map((x) => x.maxGpuT || 0))))}${tile('Max CPU', fxT(Math.max(...S.map((x) => x.maxCpuT || 0))))}</div>
    ${chart}${ses}</div></div>`;
  el.querySelectorAll('[data-g]').forEach((b) => b.onclick = () => { GSEL = b.dataset.g; GSES = 0; renderGames(); });
  el.querySelectorAll('[data-s]').forEach((r) => r.onclick = () => { GSES = +r.dataset.s; renderGames(); });
  const savePr = () => { const f = $('pfFan').value, m = $('pfRgbOn').value, p = {}; if (f !== 'null') p.fan = +f; if (m === 'off') p.rgb = 'off'; else if (m === 'c') p.rgb = $('pfRgb').value; if (Object.keys(p).length) PROF[GSEL] = p; else delete PROF[GSEL]; storePut('profiles', PROF); toast('Saved'); renderGames(); };
  $('pfFan').onchange = savePr; $('pfRgbOn').onchange = savePr; $('pfRgb').onchange = savePr;
  $('gShare').onclick = () => openShare({ ...sel, app: gname(G.app) });
  bindBench();
}
function bindBench() { const b = $('bBench'); if (b) b.onclick = () => benchToggleUi();
  document.querySelectorAll('[data-bs]').forEach((c) => c.onchange = () => { const i = +c.dataset.bs; BSEL = BSEL.filter((x) => x !== i); if (c.checked) BSEL.push(i); BSEL = BSEL.slice(-2); renderGames(); });
  document.querySelectorAll('[data-bn]').forEach((c) => c.onchange = () => { BENCH[+c.dataset.bn].note = c.value.slice(0, 60); storePut('bench', BENCH); }); }
function benchCompare() {   // before / after: the older one is 'before'
  if (BSEL.length < 2) return `<div class="note" style="margin-top:8px">${t('Tick two benchmarks to compare them (for example before and after a driver update).')}</div>`;
  let [a, b] = BSEL.map((i) => BENCH[i]); if (!a || !b) return ''; if (a.t0 > b.t0) [a, b] = [b, a];
  const row = (l, k) => { const d = b[k] - a[k], pc = a[k] ? d / a[k] * 100 : 0, col = Math.abs(pc) < 2 ? 'var(--ui-mu)' : pc > 0 ? '#3ddc84' : '#ff5d6c';
    return `<div class="bc"><span>${t(l)}</span><b>${a[k]}</b><i>→</i><b>${b[k]}</b><em style="color:${col}">${d > 0 ? '+' : ''}${fd(d, 1)} (${pc > 0 ? '+' : ''}${fd(pc, 1)}%)</em></div>`; };
  const v = (x) => esc(x.note || new Date(x.t0).toLocaleString(LANG === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + (x.driver ? ` <span style="color:var(--ui-mu);font-weight:400">· ${t('driver')} ${esc(x.driver)}</span>` : '');
  const verdict = (() => { const pc = a.avg ? (b.avg - a.avg) / a.avg * 100 : 0, pl = a.low1 ? (b.low1 - a.low1) / a.low1 * 100 : 0; if (Math.abs(pc) < 2 && Math.abs(pl) < 3) return t('No real difference (under 2 %, normal run-to-run variation).'); return pc > 0 ? t('The second run is faster.') + (pl < -3 ? ' ' + t('But the 1% lows got worse, so it may feel less smooth.') : '') : t('The second run is slower.'); })();
  return `<div class="bcmp"><div class="bch"><span>${t('Before')}: <b>${v(a)}</b></span><span>${t('After')}: <b>${v(b)}</b></span></div>${row('Avg FPS', 'avg')}${row('1% low', 'low1')}${row('0.1% low', 'low01')}<div class="note">${verdict}${a.app !== b.app ? ' ⚠ ' + t('Different games: the comparison means little.') : ''}</div></div>`;
}
async function benchToggleUi() {
  if (LIVE) {
    try { const r = await fetch('/api/bench', { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ on: !BST.on }) }); const j = await r.json();
      if (j.on) { BST = { on: true, t0: Date.now() }; toast('Benchmark started'); } else { BST.on = false; if (j.result) benchDone({ t0: j.t0, app: j.app || curApp, ...j.result }); else toast('Not enough frames. Is a game running?'); } } catch { toast('Could not reach the ATG Panel program'); }
  } else {
    if (!BST.on) { BST = { on: true, t0: Date.now(), sim: [] }; BST.iv = setInterval(() => { if (vals.fps) BST.sim.push(1000 / vals.fps); }, 100); toast('Benchmark started'); }
    else { clearInterval(BST.iv); BST.on = false; const ms = BST.sim, s = [...ms].sort((a, b) => b - a), lo = (p) => { const w = s.slice(0, Math.max(1, Math.round(ms.length * p))); return +(1000 / (w.reduce((a, b) => a + b, 0) / w.length)).toFixed(1); };
      if (ms.length < 10) toast('Not enough frames. Is a game running?'); else benchDone({ t0: BST.t0, app: 'Cyberpunk2077.exe', dur: Math.round((Date.now() - BST.t0) / 1000), frames: ms.length, avg: +(1000 * ms.length / ms.reduce((a, b) => a + b, 0)).toFixed(1), low1: lo(0.01), low01: lo(0.001) }); }
  }
  renderGames();
}
function benchDone(b) { try { const g = (hwData || SAMPLE_HW).gpus[0]; b.driver = g && g.driver || null; } catch {} BENCH.unshift(b); BSEL = []; BENCH = BENCH.slice(0, 50); storePut('bench', BENCH); toast(`${t('Benchmark')}: ${b.avg} FPS · 1% ${b.low1} · 0.1% ${b.low01}`); }
HB.add(() => { if (BST.on) { const p = $('p-games'); if (p && p.classList.contains('on')) renderGames(); } }, 1000);
if (OVERLAY && window.atgOverlay && window.atgOverlay.onBench) window.atgOverlay.onBench(() => benchToggleUi());
(async () => { GHIST = await storeGet('games', {}) || {}; BENCH = await storeGet('bench', []) || []; PROF = await storeGet('profiles', {}) || {}; if (!LIVE && !Object.keys(GHIST).length) GHIST = demoGames(); })();
Object.assign(TR, { 'GPU max': 'GPU en yüksek', 'CPU max': 'CPU en yüksek', 'Benchmark': 'Performans testi (benchmark)', 'Games': 'Oyunlar', 'Every game you played: FPS, temperatures and sessions. Benchmarks too.': 'Oynadığın her oyun: FPS, sıcaklıklar ve oturumlar. Benchmark da burada.', 'Benchmark': 'Benchmark', 'In game: Ctrl+Alt+B starts and stops': 'Oyunda: Ctrl+Alt+B başlatır ve durdurur', 'Recording…': 'Kaydediliyor…', 'Stop and show the result': 'Durdur ve sonucu göster', 'Start benchmark': 'Benchmark başlat',
  'Records every frame until you stop it, then gives average FPS, 1% and 0.1% lows.': 'Durdurana kadar her kareyi kaydeder, sonra ortalama FPS, %1 ve %0,1 düşükleri verir.', 'Date': 'Tarih', 'Game': 'Oyun', 'Time': 'Süre', 'Avg FPS': 'Ort. FPS', 'Frames': 'Kare', '0.1% low': '%0,1 düşük', 'Below 30 FPS': '30 FPS altı', 'Total played': 'Toplam oynama', 'Avg session': 'Ort. oturum', 'Longest session': 'En uzun oturum', 'Max GPU': 'En yüksek GPU', 'Max CPU': 'En yüksek CPU', 'sessions': 'oturum', 'h': 'sa', 'min': 'dk',
  'No games yet. Play something with the panel open; each game shows up here by itself.': 'Henüz oyun yok. Panel açıkken bir şey oyna; her oyun buraya kendiliğinden gelir.', 'Benchmark started': 'Benchmark başladı', 'Not enough frames. Is a game running?': 'Yeterli kare yok. Oyun açık mı?', 'Could not reach the ATG Panel program': 'ATG Panel programına ulaşılamadı' });
Object.assign(TR, { 'What to show': 'Ne görünsün', 'Frame time graph': 'Kare süresi grafiği', 'Frame time': 'Kare süresi', 'GPU temperature': 'GPU sıcaklık', 'GPU clock': 'GPU hız', 'CPU temperature': 'CPU sıcaklık', 'CPU clock': 'CPU hız', 'Download speed': 'İndirme hızı', 'Battery': 'Pil', 'Time played': 'Oynama süresi', 'Clock': 'Saat', 'By hand: Ctrl+Alt+O shows or hides it, Ctrl+Alt+E lets you drag it, Ctrl+Alt+P goes back to the panel, Ctrl+Alt+B records a benchmark.': 'Elle: Ctrl+Alt+O gösterir/gizler, Ctrl+Alt+E ile sürüklersin, Ctrl+Alt+P panele döner, Ctrl+Alt+B benchmark kaydeder.' });

/* ================= Extras: media, web, app shortcuts, stopwatch, notes, Twitch chat, calendar (iCUE / HYTE style widgets) ================= */
let EXTRA = { apps: [], notes: '', twitch: '', ics: '', events: [], media: [], slide: 8, web: '' }, MEDIA_DATA = {};
const xSave = () => { storePut('extras', EXTRA); if (!LIVE) try { localStorage.setItem('atgpanel.mediadata', JSON.stringify(MEDIA_DATA)); } catch {} };
const mediaUrl = (n) => (LIVE ? `/api/media/${encodeURIComponent(n)}?k=${TOKEN}` : MEDIA_DATA[n] || '');
const SW = { on: false, t0: 0, acc: 0 }, TW = { ch: '', ws: null, msgs: [] }, CAL = { t: 0, ev: [], err: '' };
const fmtSw = (ms) => { const s = Math.floor(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}.${Math.floor((ms % 1000) / 100)}`; };
window.atgSw = (reset) => { if (reset) { SW.on = false; SW.acc = 0; } else if (SW.on) { SW.acc += Date.now() - SW.t0; SW.on = false; } else { SW.t0 = Date.now(); SW.on = true; } xRefresh(); };
window.atgLaunch = async (i) => { if (!LIVE) return toast('Demo: this would open ' + ((EXTRA.apps[i] || {}).name || 'the app')); try { const j = await (await fetch('/api/launch', { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ i }) })).json(); if (!j.ok) toast('Could not open it'); } catch {} };
function twConnect() {
  const ch = String(EXTRA.twitch || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
  if (ch === TW.ch && TW.ws) return; try { TW.ws && TW.ws.close(); } catch {} TW.ws = null; TW.ch = ch; TW.msgs = []; if (!ch) return;
  try { const ws = new WebSocket('wss://irc-ws.chat.twitch.tv:443'); TW.ws = ws;
    ws.onopen = () => { ws.send('CAP REQ :twitch.tv/tags'); ws.send('PASS SCHMOOPIIE'); ws.send('NICK justinfan' + Math.floor(10000 + Math.random() * 80000)); ws.send('JOIN #' + ch); };
    ws.onmessage = (e) => String(e.data).split('\r\n').forEach((ln) => { if (ln.startsWith('PING')) return ws.send('PONG :tmi.twitch.tv'); const m = /(?:^@([^ ]*) )?:([^!]+)![^ ]+ PRIVMSG #[^ ]+ :(.*)$/.exec(ln); if (!m) return; const tags = Object.fromEntries((m[1] || '').split(';').map((x) => x.split('='))); TW.msgs.push({ n: tags['display-name'] || m[2], c: /^#[0-9a-f]{6}$/i.test(tags.color || '') ? tags.color : '', t: m[3].slice(0, 200) }); TW.msgs = TW.msgs.slice(-40); });
    ws.onclose = () => { if (TW.ws === ws) { TW.ws = null; setTimeout(() => { TW.ch = ''; twConnect(); }, 15000); } };
  } catch {}
}
async function calPull() { try { await calPull2(); } catch {} }
async function calPull2() {
  if (!EXTRA.ics || !LIVE || Date.now() - CAL.t < 15 * 60000) return; CAL.t = Date.now();
  try { const j = await (await fetch('/api/ics?url=' + encodeURIComponent(EXTRA.ics), { headers: { 'x-token': TOKEN } })).json(); CAL.ev = j.events || []; CAL.err = j.error || ''; } catch { CAL.err = 'fetch'; }
}
function xInner(w, fs) {
  const f = Math.max(10, Math.min(w.h / 7, w.w / 14)) * (fs || 1);
  if (w.type === 'stopwatch') { const ms = SW.acc + (SW.on ? Date.now() - SW.t0 : 0); return `<div class="xw" style="font-size:${f}px;align-items:center;justify-content:center;cursor:pointer" onclick="atgSw()" ondblclick="atgSw(true)"><div class="xt">${t('Stopwatch')} · ${t(SW.on ? 'running' : 'click to start')}</div><div class="val" style="font-size:${Math.min(w.h * 0.45, w.w / 5.5)}px;color:${SW.on ? 'var(--primary)' : 'var(--text)'};font-variant-numeric:tabular-nums">${fmtSw(ms)}</div></div>`; }
  if (w.type === 'notes') return `<div class="xw" style="font-size:${f}px"><div class="xt">${t('Notes')}</div><div style="white-space:pre-wrap;overflow:hidden;color:var(--text)">${esc(EXTRA.notes || t('Write notes in Settings › Extras'))}</div></div>`;
  if (w.type === 'launch') { const a = (EXTRA.apps || []).slice(0, 6); return a.length ? `<div class="xapps" style="font-size:${f * 1.1}px">${a.map((x, i) => `<button onclick="atgLaunch(${i})">${esc(x.name || x.path)}</button>`).join('')}</div>` : `<div class="lbl" style="text-align:center">${t('Add apps in Settings › Extras')}</div>`; }
  if (w.type === 'web') return /^https:\/\//i.test(EXTRA.web || '') ? `<iframe src="${esc(EXTRA.web)}" sandbox="allow-scripts allow-same-origin" referrerpolicy="no-referrer" style="width:100%;height:100%;border:0;border-radius:8px;background:#fff"></iframe>` : `<div class="lbl" style="text-align:center">${t('Set a web address in Settings › Extras')}</div>`;
  if (w.type === 'media') { const m = EXTRA.media || []; if (!m.length) return `<div class="lbl" style="text-align:center">${t('Add pictures or video in Settings › Extras')}</div>`; const n = m[Math.floor(Date.now() / 1000 / Math.max(3, EXTRA.slide || 8)) % m.length], u = mediaUrl(n);
    return /\.(mp4|webm)$/i.test(n) ? `<video src="${u}" autoplay muted loop playsinline style="width:100%;height:100%;object-fit:cover;border-radius:8px"></video>` : `<img src="${u}" style="width:100%;height:100%;object-fit:cover;border-radius:8px">`; }
  if (w.type === 'twitch') { twConnect(); return `<div class="xw" style="font-size:${f}px"><div class="xt">Twitch${TW.ch ? ' · ' + esc(TW.ch) : ''}</div><div class="xchat">${TW.ch ? (TW.msgs.slice(-Math.max(3, Math.floor(w.h / (f * 1.4)))).map((m) => `<div><b style="color:${m.c || 'var(--primary)'}">${esc(m.n)}</b>${esc(m.t)}</div>`).join('') || `<div style="opacity:.6">${t('Waiting for messages…')}</div>`) : `<div style="opacity:.6">${t('Set a channel in Settings › Extras')}</div>`}</div></div>`; }
  if (w.type === 'calendar') { calPull(); const now = Date.now(), ev = [...(EXTRA.events || []).filter((e) => e.t >= now - 3600e3), ...CAL.ev].sort((a, b) => a.t - b.t).slice(0, Math.max(2, Math.floor(w.h / (f * 1.9))));
    const loc = LANG === 'tr' ? 'tr-TR' : 'en-US';
    return `<div class="xw" style="font-size:${f}px"><div class="xt">${t('Calendar')}</div>${ev.length ? ev.map((e) => `<div class="xev"><span>${new Date(e.t).toLocaleString(loc, e.allDay ? { weekday: 'short', day: 'numeric' } : { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</span><b style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(e.title)}</b></div>`).join('') : `<div style="opacity:.6">${t('Nothing coming up')}</div>`}</div>`; }
  return '';
}
const XTYPES = ['stopwatch', 'twitch', 'calendar', 'media'];
function xRefresh() { if (!L) return; L.widgets.forEach((w) => { if (!XTYPES.includes(w.type) && !['notes', 'launch', 'web'].includes(w.type)) return; const el = document.querySelector(`#wl .w[data-id="${w.id}"] .in`); if (!el) return; const h = inner(w); if (w.type === 'media' || w.type === 'web' ? el.dataset.x !== h : true) { el.innerHTML = h; el.dataset.x = h; } }); }
HB.add(() => { if (!L || !L.widgets.some((w) => XTYPES.includes(w.type))) return; L.widgets.forEach((w) => { if (!XTYPES.includes(w.type)) return; const el = document.querySelector(`#wl .w[data-id="${w.id}"] .in`); if (!el) return; const h = inner(w); if (el.dataset.x !== h) { el.innerHTML = h; el.dataset.x = h; } }); }, 500);
function addX(type) {   // a free spot on the panel if there is one; otherwise the panel's second page (the screen switches between the two)
  const d = DEV[L.device] || { w: 800, h: 480 }, T = TYPES[type], sc = Math.max(1, Math.min(d.w / 800, d.h / 480));
  const p0 = L.widgets.filter((w) => !(w.opts && w.opts.pg)), hit = (x, y, w, h) => p0.some((o) => x < o.x + o.w + 6 && x + w + 6 > o.x && y < o.y + o.h + 6 && y + h + 6 > o.y);
  snap(true);
  for (const f of [1, 0.85, 0.7]) { const w = Math.round(T.w * sc * f), h = Math.round(T.h * sc * f);
    for (let y = 8; y + h <= d.h - 8; y += 8) for (let x = 8; x + w <= d.w - 8; x += 8) if (!hit(x, y, w, h)) { L.widgets.push(mk(type, x, y, w, h, { label: '' })); save(); renderAll(); return toast('Added to the panel.'); } }
  L.widgets.push(mk(type, 0, 0, 10, 10, { label: '', opts: { pg: 1 } }));
  const p1 = L.widgets.filter((w) => w.opts && w.opts.pg), n = p1.length, cols = n <= 1 ? 1 : n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), m = Math.round(14 * sc), cw = (d.w - m * (cols + 1)) / cols, ch = (d.h - m * (rows + 1) - 14) / rows;
  p1.forEach((w, i) => { w.x = Math.round(m + (i % cols) * (cw + m)); w.y = Math.round(m + Math.floor(i / cols) * (ch + m)); w.w = Math.round(cw); w.h = Math.round(ch); });
  save(); renderAll(); toast('The panel is full, so it went to a second page. The screen switches between the two pages.');
}
/* second panel page: switches every few seconds, or on a tap */
let PAGE = 0, PAGE_T = Date.now();
function pageTick(force) {
  const wl = document.getElementById('wl'); if (!wl || !L) return; const has = L.widgets.some((w) => w.opts && w.opts.pg);
  if (!has) { PAGE = 0; } else if (force || ((PANEL || PHONE) && Date.now() - PAGE_T > (EXTRA.pageSec || 12) * 1000)) { PAGE = PAGE ? 0 : 1; PAGE_T = Date.now(); }
  wl.dataset.page = PAGE; let dots = document.getElementById('pgdots'); if (has && !dots) { dots = document.createElement('div'); dots.id = 'pgdots'; dots.className = 'pgdots'; dots.innerHTML = '<i></i><i></i>'; wl.parentElement.appendChild(dots); }
  if (dots) { dots.style.display = has ? '' : 'none'; dots.children[0].className = PAGE ? '' : 'on'; dots.children[1].className = PAGE ? 'on' : ''; }
}
HB.add(() => { pageTick(); }, 1000);
document.addEventListener('click', (e) => { if (!(PANEL || PHONE) || e.target.closest('button,iframe,a,input')) return; if (L && L.widgets.some((w) => w.opts && w.opts.pg)) pageTick(true); });
function renderExtras() {
  const el = $('p-extras'); if (!el) return; const E = EXTRA, has = (ty) => L.widgets.some((w) => w.type === ty);
  const IC = { media: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 8"/>', launch: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>', notes: '<path d="M5 3h10l4 4v14H5z"/><path d="M8 11h8M8 15h6"/>', stopwatch: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2h4"/>', twitch: '<path d="M4 3h16v11l-4 4h-4l-3 3v-3H4z"/><path d="M11 8v4M15 8v4"/>', calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>' };
  const card = (ty, title, sub, body, col) => `<div class="xc" style="--xc:${col}"><div class="xh"><i><svg viewBox="0 0 24 24">${IC[ty]}</svg></i><div><b>${t(title)}</b><span>${t(sub)}</span></div><label class="xsw" title="${t('Show on the panel')}"><input type="checkbox" data-tog="${ty}" ${has(ty) ? 'checked' : ''}><em></em></label></div>${body ? `<div class="xb">${body}</div>` : ''}</div>`;
  const media = `<div class="xmedia">${(E.media || []).map((n, i) => `<div>${/\.(mp4|webm)$/i.test(n) ? `<video src="${mediaUrl(n)}" muted></video>` : `<img src="${mediaUrl(n)}">`}<button class="sec sm" data-mdel="${i}">✕</button></div>`).join('')}<button class="xadd" id="xUp" title="${t('Add pictures, GIF or video')}">+</button></div>
    <div class="xrow"><span>${t('Change every')}</span><input type="number" id="xSlide" value="${E.slide || 8}" min="3" max="600" style="width:64px"><span>s</span></div><input type="file" id="xFile" accept="image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm" multiple style="display:none">`;
  const apps = `<div class="xlist">${(E.apps || []).map((a, i) => `<div class="row2"><input type="text" data-an="${i}" value="${esc(a.name)}" placeholder="${t('Name')}" style="max-width:110px"><input type="text" data-ap="${i}" value="${esc(a.path)}" placeholder="C:\\Steam\\steam.exe"><button class="sec sm" data-adel="${i}" style="flex:none">✕</button></div>`).join('')}</div><button class="sec sm" id="xAppAdd">+ ${t('Add app')}</button>`;
  const cal = `<div class="xlist">${(E.events || []).map((e, i) => `<div class="row2"><input type="datetime-local" data-et="${i}" value="${new Date(e.t - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}" style="max-width:190px"><input type="text" data-en="${i}" value="${esc(e.title)}" placeholder="${t('What')}"><button class="sec sm" data-edel="${i}" style="flex:none">✕</button></div>`).join('')}</div><button class="sec sm" id="xEvAdd">+ ${t('Add event')}</button>
    <input type="text" id="xIcs" value="${esc(E.ics || '')}" placeholder="${t('Calendar link (.ics)')}" style="margin-top:10px">${CAL.err ? `<div class="hwnote">${esc(CAL.err)}</div>` : ''}`;
  const pg2 = L.widgets.some((w) => w.opts && w.opts.pg);
  el.innerHTML = `<div class="xg">
    ${card('media', 'Pictures / video / slideshow', 'Your own pictures, GIFs or a short video.', media, '#ff5fa2')}
    ${card('launch', 'App shortcuts', 'Touch a button on the case screen, the program opens.', apps, '#7aa2ff')}
    ${card('calendar', 'Calendar', 'Your events, or your Google / Outlook calendar.', cal, '#4ee1b5')}
    ${card('notes', 'Notes', 'A few lines that stay on the screen.', `<textarea id="xNotes" rows="4" placeholder="${t('Write here…')}">${esc(E.notes || '')}</textarea>`, '#ffb84d')}
    ${card('twitch', 'Twitch chat', 'Live chat of any channel. No login needed.', `<input type="text" id="xTw" value="${esc(E.twitch || '')}" placeholder="${t('Channel name')}">`, '#b48cff')}
    ${card('stopwatch', 'Stopwatch', 'Tap to start or stop, double tap to reset.', '', '#38d6ff')}
    ${card('web', 'Web page', 'Any https page, live on the case screen.', `<input type="text" id="xWeb" value="${esc(E.web || '')}" placeholder="https://">`, '#9aa4b8')}
  </div>
  <div class="xfoot">${pg2 ? `<span>${t('The panel is full, so extras are on a second page that switches every')}</span><input type="number" id="xPage" value="${E.pageSec || 12}" min="3" max="600" style="width:64px"><span>s.</span><button class="sec sm" id="xPgClr">${t('Remove the second page')}</button>` : `<span>${t('Extras go where there is room on the panel. When it is full they get their own second page.')}</span>`}</div>`;
  el.querySelectorAll('[data-tog]').forEach((c) => c.onchange = () => { const ty = c.dataset.tog; if (c.checked) { if (!has(ty)) addX(ty); } else { snap(true); L.widgets = L.widgets.filter((w) => w.type !== ty); save(); renderAll(); } renderExtras(); });
  const chg = (fn) => () => { fn(); xSave(); xRefresh(); };
  $('xUp').onclick = () => $('xFile').click();
  $('xFile').onchange = async (e) => { for (const f of [...e.target.files].slice(0, 20)) { if (f.size > 60e6) { toast('Too big (max 60 MB)'); continue; } const ext = (f.name.split('.').pop() || 'png').toLowerCase().replace('jpeg', 'jpg'), name = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + '.' + ext;
      const data = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); });
      if (LIVE) { try { const j = await (await fetch('/api/media', { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ name, data: String(data).split(',')[1] }) })).json(); if (!j.ok) { toast('Could not save it'); continue; } } catch { continue; } }
      else { if (f.size > 1.5e6) { toast('Demo keeps only small files'); continue; } MEDIA_DATA[name] = data; }
      EXTRA.media = [...(EXTRA.media || []), name]; }
    xSave(); renderExtras(); xRefresh(); };
  el.querySelectorAll('[data-mdel]').forEach((b) => b.onclick = () => { const n = EXTRA.media.splice(+b.dataset.mdel, 1)[0]; if (LIVE) fetch('/api/media?name=' + encodeURIComponent(n), { method: 'DELETE', headers: { 'x-token': TOKEN } }).catch(() => {}); delete MEDIA_DATA[n]; xSave(); renderExtras(); xRefresh(); });
  $('xSlide').onchange = chg(() => { EXTRA.slide = Math.max(3, Math.min(600, +$('xSlide').value || 8)); });
  $('xAppAdd').onclick = () => { EXTRA.apps = [...(EXTRA.apps || []), { name: '', path: '' }].slice(0, 6); xSave(); renderExtras(); };
  el.querySelectorAll('[data-an]').forEach((i) => i.oninput = chg(() => { EXTRA.apps[+i.dataset.an].name = i.value.slice(0, 30); }));
  el.querySelectorAll('[data-ap]').forEach((i) => i.oninput = chg(() => { EXTRA.apps[+i.dataset.ap].path = i.value.trim().replace(/^"|"$/g, '').slice(0, 250); }));
  el.querySelectorAll('[data-adel]').forEach((b) => b.onclick = () => { EXTRA.apps.splice(+b.dataset.adel, 1); xSave(); renderExtras(); xRefresh(); });
  $('xNotes').oninput = chg(() => { EXTRA.notes = $('xNotes').value.slice(0, 2000); });
  $('xTw').onchange = chg(() => { EXTRA.twitch = $('xTw').value.trim().replace(/^.*twitch\.tv\//i, '').slice(0, 40); });
  $('xEvAdd').onclick = () => { EXTRA.events = [...(EXTRA.events || []), { t: Date.now() + 3600e3, title: '' }].slice(0, 30); xSave(); renderExtras(); };
  el.querySelectorAll('[data-et]').forEach((i) => i.onchange = chg(() => { const v = new Date(i.value).getTime(); if (v) EXTRA.events[+i.dataset.et].t = v; }));
  el.querySelectorAll('[data-en]').forEach((i) => i.oninput = chg(() => { EXTRA.events[+i.dataset.en].title = i.value.slice(0, 80); }));
  el.querySelectorAll('[data-edel]').forEach((b) => b.onclick = () => { EXTRA.events.splice(+b.dataset.edel, 1); xSave(); renderExtras(); xRefresh(); });
  if ($('xPage')) $('xPage').onchange = chg(() => { EXTRA.pageSec = Math.max(3, Math.min(600, +$('xPage').value || 12)); });
  if ($('xPgClr')) $('xPgClr').onclick = () => { snap(true); L.widgets = L.widgets.filter((w) => !(w.opts && w.opts.pg)); save(); renderAll(); renderExtras(); };
  $('xIcs').onchange = chg(() => { EXTRA.ics = $('xIcs').value.trim().slice(0, 500); CAL.t = 0; });
  $('xWeb').onchange = chg(() => { const v = $('xWeb').value.trim(); EXTRA.web = /^https:\/\//i.test(v) ? v.slice(0, 500) : ''; if (v && !EXTRA.web) toast('Use an https:// address'); });
}
/* ---- end a program (with a question first) and the hardware report ---- */
function dlg(title, text, okLabel, onOk) {
  const d = document.createElement('div'); d.className = 'mdlg'; d.innerHTML = `<div><h3>${esc(title)}</h3><div class="note">${esc(text)}</div><div class="row2"><button class="sec sm" data-x="0">${t('Cancel')}</button><button data-x="1" style="background:#ff5d6c;border-color:#ff5d6c">${esc(okLabel)}</button></div></div>`;
  d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  d.onclick = (e) => { const x = e.target.dataset && e.target.dataset.x; if (e.target === d || x === '0') d.remove(); if (x === '1') { d.remove(); onOk(); } };
  d.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); d.remove(); } };
  document.body.appendChild(d); const c = d.querySelector('[data-x="0"]'); if (c) c.focus();
}
function askKill(name) {
  dlg(t('End this program?'), `${name} — ${t('Anything not saved in it will be lost.')}`, t('End program'), async () => {
    if (!LIVE) return toast('Demo: the program would be closed now');
    try { const j = await (await fetch('/api/procs/kill', { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ name }) })).json(); toast(j.ok ? 'Program ended' : j.error === 'protected' ? 'Windows needs this one, it cannot be ended here' : 'Could not end it (try running as administrator)'); MON.data = null; monPull(); } catch {}
  });
}
function saveReport(H) {
  if (!H) return; const rows = []; const add = (k, v) => { if (v != null && v !== '') rows.push(`<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`); };
  add('CPU', H.cpu && `${H.cpu.name} · ${H.cpu.cores || '?'}C/${H.cpu.threads || '?'}T`); (H.gpus || []).forEach((g, i) => add('GPU ' + (i + 1), `${g.name} · ${g.vramGB || '?'} GB · ${t('Driver')} ${g.driver || '?'} · ${g.pcie || ''}`));
  add('RAM', H.ram && `${H.ram.totalGB} GB · ${H.ram.runningMTs || '?'} / ${H.ram.ratedMTs || '?'} MT/s`); (H.ram && H.ram.modules || []).forEach((m) => add(m.slot, `${m.gb} GB ${m.type || ''} ${m.brand || ''} ${m.part || ''}`));
  add(t('Board'), H.board && `${H.board.maker} ${H.board.model}`); add('Windows', H.os && `${H.os.name} ${H.os.version}`); (H.disks || []).forEach((d, i) => add('Disk ' + (i + 1), `${d.model} · ${d.gb} GB`)); (H.displays || []).forEach((d, i) => add(t('Display') + ' ' + (i + 1), `${d.name} · ${d.width}×${d.height} @ ${d.refreshHz} Hz`));
  const html = `<!DOCTYPE html><meta charset="utf-8"><title>ATG Panel</title><style>body{font:14px system-ui;margin:30px;color:#222}table{border-collapse:collapse}th,td{text-align:left;padding:6px 12px;border-bottom:1px solid #ddd}th{color:#666}</style><h2>ATG Panel — ${t('System report')}</h2><p>${new Date().toLocaleString()}</p><table>${rows.join('')}</table>`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = 'atg-panel-report.html'; document.body.appendChild(a); a.click(); a.remove();
}
/* ================= Lights and fans: every brand through OpenRGB, fans through LibreHardwareMonitor ================= */
const RGBC = ['#ff2f8e', '#8f7bff', '#38d6ff', '#3ddc84', '#ffb84d', '#ff4d4d', '#ffffff'];
let FAN = { pct: -1 };
function renderRgb() {
  const el = $('p-rgb'); if (!el) return;
  el.innerHTML = `<h3>${t('Lights (RGB)')}</h3><div class="note">${t('Changing the lights from ATG Panel is turned off for now. Your lights stay as your own RGB program (for example MSI Mystic Light) sets them.')}</div>
    <div class="note" id="rgbMsg"></div>
    <h3>${t('Fans')}</h3><div class="note">${t('Fan speeds are shown on the panel. Changing them from ATG Panel is turned off for now: the BIOS and the graphics card control the fans. (On many cards the fans stop completely when cool; that is normal.)')}</div><div class="note" id="fanMsg"></div>`;
  const rgb = async (color) => { if (!LIVE) return toast('Works in the installed program'); $('rgbMsg').textContent = t('Sending…'); try { const j = await (await fetch('/api/rgb', { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ color }) })).json(); $('rgbMsg').textContent = j.ok ? `${t('Done')}: ${j.lit}/${j.devices} ${t('devices')}` : j.error === 'openrgb-missing' ? t('Install OpenRGB in Helpers first (one click).') : j.error === 'openrgb-not-running' ? t('OpenRGB did not answer. Start ATG Panel as administrator and try again.') : t('Did not work') + ': ' + j.error; } catch { $('rgbMsg').textContent = t('Did not work'); } };
  el.querySelectorAll('[data-rc]').forEach((b) => b.onclick = () => rgb(b.dataset.rc)); if ($('rgbPick')) $('rgbPick').onchange = (e) => rgb(e.target.value); if ($('rgbOff')) $('rgbOff').onclick = () => rgb('off'); if ($('rgbTheme')) $('rgbTheme').onclick = () => rgb(L.theme.pal.primary);
  el.querySelectorAll('[data-fan]').forEach((b) => b.onclick = async () => { if (!LIVE) return toast('Works in the installed program'); const p = +b.dataset.fan; $('fanMsg').textContent = t('Sending…'); try { const j = await (await fetch('/api/fan', { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ pct: p }) })).json(); if (j.ok) FAN.pct = p; $('fanMsg').textContent = j.ok ? `${t('Done')}: ${j.fans} ${t('fans')}` : j.error === 'needs-admin' ? t('Run ATG Panel as administrator for fan control.') : j.error === 'lhm-missing' ? t('Install LibreHardwareMonitor in Helpers first.') : t('Did not work') + ': ' + j.error; renderRgb(); } catch {} });
}
(async () => { const e = await storeGet('extras', null); if (e) EXTRA = { ...EXTRA, ...e }; try { MEDIA_DATA = JSON.parse(localStorage.getItem('atgpanel.mediadata') || '{}'); } catch {} xRefresh(); if (PANEL || OVERLAY) setInterval(async () => { const e2 = await storeGet('extras', null); if (e2 && JSON.stringify(e2) !== JSON.stringify(EXTRA)) { EXTRA = { ...EXTRA, ...e2 }; xRefresh(); } }, 10000); })();
Object.assign(TR, { 'Extras': 'Ekstralar', 'Pictures, video, app shortcuts, notes, Twitch chat and a calendar for the case screen.': 'Kasa ekranı için resim, video, program kısayolları, notlar, Twitch sohbeti ve takvim.', 'Lights and fans': 'Işık ve fan', 'RGB for every brand (through OpenRGB) and fan speed (through LibreHardwareMonitor).': 'Her markanın RGB ışığı (OpenRGB ile) ve fan hızı (LibreHardwareMonitor ile).',
  'Pictures / video / slideshow': 'Resim / video / slayt', 'Web page': 'Web sayfası', 'App shortcuts': 'Program kısayolları', 'Stopwatch': 'Kronometre', 'Notes': 'Notlar', 'Twitch chat': 'Twitch sohbeti', 'Calendar': 'Takvim', 'running': 'çalışıyor', 'click to start': 'başlatmak için tıkla',
  'Write notes in Settings › Extras': 'Notları Ayarlar › Ekstralar’a yaz', 'Add apps in Settings › Extras': 'Programları Ayarlar › Ekstralar’dan ekle', 'Set a web address in Settings › Extras': 'Web adresini Ayarlar › Ekstralar’dan gir', 'Add pictures or video in Settings › Extras': 'Resim veya videoyu Ayarlar › Ekstralar’dan ekle', 'Waiting for messages…': 'Mesaj bekleniyor…', 'Set a channel in Settings › Extras': 'Kanalı Ayarlar › Ekstralar’dan gir', 'Nothing coming up': 'Yaklaşan bir şey yok',
  'Added to the panel.': 'Panele eklendi.', 'The panel is full, so it went to a second page. The screen switches between the two pages.': 'Panel dolu olduğu için ikinci sayfaya eklendi. Ekran iki sayfa arasında geçiş yapar.', 'Second page': 'İkinci sayfa', 'Switch every': 'Geçiş aralığı', 'When the panel is full, extras go to a second page. Tap the screen to switch at once.': 'Panel doluysa ekstralar ikinci sayfaya gider. Hemen geçmek için ekrana dokun.', 'Remove the second page': 'İkinci sayfayı kaldır', 'On the panel': 'Panelde', 'Add to panel': 'Panele ekle', 'Add pictures, GIF or video': 'Resim, GIF veya video ekle', 'Change every': 'Değiştirme aralığı', 'Name': 'Ad', 'Add app': 'Program ekle',
  'Touch the button on the case screen and the program opens. Only programs you add here can be opened.': 'Kasa ekranındaki düğmeye dokununca program açılır. Sadece buraya eklediğin programlar açılabilir.', 'Click it on the panel to start or stop, double-click to reset.': 'Panelde tıklayınca başlar/durur, çift tıklayınca sıfırlanır.', 'Channel': 'Kanal', 'Shows the live chat of any channel. No login needed.': 'Herhangi bir kanalın canlı sohbetini gösterir. Giriş gerekmez.',
  'Add event': 'Etkinlik ekle', 'Google / Outlook calendar link (.ics)': 'Google / Outlook takvim bağlantısı (.ics)', 'Optional. In Google Calendar: Settings › your calendar › Secret address in iCal format.': 'İsteğe bağlı. Google Takvim’de: Ayarlar › takvimin › iCal biçimindeki gizli adres.', 'Address': 'Adres', 'Too big (max 60 MB)': 'Çok büyük (en fazla 60 MB)', 'Could not save it': 'Kaydedilemedi', 'Demo keeps only small files': 'Demo yalnızca küçük dosyaları tutar', 'Use an https:// address': 'https:// ile başlayan bir adres gir', 'Could not open it': 'Açılamadı',
  'Windows notification': 'Windows bildirimi', 'Only after': 'Şu kadar sürerse', 'Temperature next to the clock': 'Saatin yanında sıcaklık', 'A small icon in the Windows tray shows the GPU temperature; it turns yellow at 85 °C and red at 90 °C.': 'Windows tepsisinde küçük bir simge GPU sıcaklığını gösterir; 85 °C’de sarı, 90 °C’de kırmızı olur.', 'Works in the installed program on Windows': 'Windows’taki kurulu programda çalışır', 'Works in the installed program': 'Kurulu programda çalışır',
  'Share': 'Paylaş', 'Save this theme to a file': 'Bu temayı dosyaya kaydet', 'Open a theme file': 'Tema dosyası aç', 'Send the file to a friend; they open it here and get the same look.': 'Dosyayı bir arkadaşına gönder; burada açınca aynı görünümü alır.',
  'Connections': 'Bağlantı', 'End program': 'Programı kapat', 'End this program?': 'Bu program kapatılsın mı?', 'Anything not saved in it will be lost.': 'İçinde kaydedilmemiş ne varsa kaybolur.', 'Cancel': 'Vazgeç', 'Program ended': 'Program kapatıldı', 'Windows needs this one, it cannot be ended here': 'Windows buna ihtiyaç duyuyor, buradan kapatılamaz', 'Could not end it (try running as administrator)': 'Kapatılamadı (yönetici olarak çalıştırmayı dene)', 'Demo: the program would be closed now': 'Demo: program şimdi kapanırdı',
  'System': 'Sistem', 'Save report': 'Raporu kaydet', 'Driver': 'Sürücü', 'Board': 'Anakart', 'Reading…': 'Okunuyor…', 'Newest NVIDIA driver:': 'En yeni NVIDIA sürücüsü:', 'System report': 'Sistem raporu', 'Display': 'Ekran',
  'Lights (RGB)': 'Işıklar (RGB)', 'Lights off': 'Işıkları kapat', 'Match the panel theme': 'Panel temasına uydur', 'Works with every brand OpenRGB supports (Corsair, NZXT, ASUS, MSI, Gigabyte, Lian Li, Razer…). Install OpenRGB once, open it and turn on SDK Server (SDK Server tab › Start Server).': 'OpenRGB’nin desteklediği her markayla çalışır (Corsair, NZXT, ASUS, MSI, Gigabyte, Lian Li, Razer…). OpenRGB’yi bir kez kur, aç ve SDK Server’ı başlat (SDK Server sekmesi › Start Server).',
  'Fans': 'Fanlar', 'Automatic': 'Otomatik', 'Quiet': 'Sessiz', 'Normal': 'Normal', 'Full': 'Tam', 'Sets every fan LibreHardwareMonitor can control (case, CPU and graphics card fans) to one speed. Never below 30 %. If the GPU reaches 85 °C or the CPU 90 °C, control goes straight back to Automatic. Needs the program to run as administrator.': 'LibreHardwareMonitor’ün kontrol edebildiği tüm fanları (kasa, CPU ve ekran kartı) tek hıza ayarlar. Asla %30’un altına inmez. GPU 85 °C’ye veya CPU 90 °C’ye ulaşırsa kontrol hemen Otomatik’e döner. Programın yönetici olarak çalışması gerekir.',
  'Sending…': 'Gönderiliyor…', 'Done': 'Tamam', 'devices': 'cihaz', 'fans': 'fan', 'OpenRGB is not running, or its SDK Server is off.': 'OpenRGB açık değil ya da SDK Server kapalı.', 'Did not work': 'Olmadı', 'Run ATG Panel as administrator for fan control.': 'Fan kontrolü için ATG Panel’i yönetici olarak çalıştır.', 'Install LibreHardwareMonitor in Helpers first.': 'Önce Yardımcılar’dan LibreHardwareMonitor’ü kur.' });
Object.assign(TR, { 'Electron (in-game overlay window)': 'Electron (oyun üstü penceresi)', 'OpenRGB (RGB lights, every brand)': 'OpenRGB (her markanın RGB ışığı)', 'The overlay part is not installed yet. Install it in Helpers (one click).': 'Oyun üstü bileşeni henüz kurulmadı. Yardımcılar’dan tek tıkla kur.', 'Install OpenRGB in Helpers first (one click).': 'Önce Yardımcılar’dan OpenRGB’yi kur (tek tık).', 'OpenRGB did not answer. Start ATG Panel as administrator and try again.': 'OpenRGB cevap vermedi. ATG Panel’i yönetici olarak açıp tekrar dene.', 'Works with every brand OpenRGB supports (Corsair, NZXT, ASUS, MSI, Gigabyte, Lian Li, Razer…). OpenRGB is installed with the other helpers and started in the background when needed.': 'OpenRGB’nin desteklediği her markayla çalışır (Corsair, NZXT, ASUS, MSI, Gigabyte, Lian Li, Razer…). OpenRGB diğer yardımcılarla birlikte kurulur, gerektiğinde arka planda kendiliğinden açılır.' });
Object.assign(TR, { 'More settings': 'Daha fazla ayar', 'Your screen': 'Ekranın', 'Open the panel window': 'Panel penceresini aç', 'Drag the panel window to your case screen and press F for full screen.': 'Panel penceresini kasa ekranına sürükle, tam ekran için F’ye bas.', 'Look': 'Görünüm' });
Object.assign(TR, { 'Calendar link (.ics)': 'Takvim bağlantısı (.ics)', 'Show on the panel': 'Panelde göster', 'Your own pictures, GIFs or a short video.': 'Kendi resimlerin, GIF’lerin ya da kısa bir video.', 'Touch a button on the case screen, the program opens.': 'Kasa ekranında düğmeye dokun, program açılsın.', 'Your events, or your Google / Outlook calendar.': 'Kendi etkinliklerin ya da Google / Outlook takvimin.', 'A few lines that stay on the screen.': 'Ekranda duran birkaç satır.', 'Live chat of any channel. No login needed.': 'Herhangi bir kanalın canlı sohbeti. Giriş gerekmez.', 'Tap to start or stop, double tap to reset.': 'Dokun başlasın/dursun, çift dokun sıfırlansın.', 'Any https page, live on the case screen.': 'Herhangi bir https sayfası, kasa ekranında canlı.', 'Write here…': 'Buraya yaz…', 'Channel name': 'Kanal adı', 'What': 'Ne', 'Google / Outlook link': 'Google / Outlook bağlantısı', 'The panel is full, so extras are on a second page that switches every': 'Panel dolu, ekstralar ikinci sayfada. Sayfa değişme aralığı', 'Extras go where there is room on the panel. When it is full they get their own second page.': 'Ekstralar panelde boş yer varsa oraya gelir. Panel doluysa kendi ikinci sayfalarına geçerler.' });

/* ================= share card from the Games page ================= */
function openShare(sess) {
  const d = document.createElement('div'); d.className = 'mdlg'; d.innerHTML = `<div style="max-width:660px"><h3>${t('Share card')}</h3><img id="shImg" style="width:100%;border-radius:10px;margin:8px 0;background:#000;aspect-ratio:1200/630"><div class="row2"><button class="sec sm" data-x="0">${t('Close')}</button><button class="sec sm" data-x="c">${t('Copy picture')}</button><button data-x="s">${t('Save picture')}</button></div><div class="note">${t('Paste it into Discord, WhatsApp or anywhere. Nothing is uploaded.')}</div></div>`;
  document.body.appendChild(d); let blob = null;
  shareCard(sess, L.theme).then((b) => { blob = b; d.querySelector('#shImg').src = URL.createObjectURL(b); }).catch(() => toast('Could not make the picture'));
  d.onclick = async (e) => { const x = e.target.dataset && e.target.dataset.x; if (e.target === d || x === '0') return d.remove(); if (!blob) return;
    if (x === 's') { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `atg-${gname(sess.app).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`; document.body.appendChild(a); a.click(); a.remove(); }
    if (x === 'c') { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); toast('Copied. Paste it with Ctrl+V.'); } catch { toast('Copy did not work here; use Save picture.'); } } };
}
/* ================= update check (GitHub releases of this project) ================= */
let UPD = null;
async function updCheck(force) { if (!LIVE || PANEL || OVERLAY || PHONE) return null; try { UPD = await (await fetch('/api/update' + (force ? '?force=1' : ''), { headers: { 'x-token': TOKEN } })).json(); } catch { UPD = null; } updBar(); return UPD; }
function updBar() {
  try { if (UPD && UPD.current && $('navVer')) $('navVer').textContent = 'v' + String(UPD.current).split('-')[0]; } catch {}
  let b = $('upBar'); if (!UPD || !UPD.available) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'upBar'; b.className = 'upbar'; document.body.appendChild(b); }
  b.innerHTML = `<span>${t('New version')} ${esc(UPD.tag)}</span><button class="sm" id="upGo">${t(UPD.installed ? 'Update' : 'Open page')}</button>`;
  $('upGo').onclick = () => { if (!UPD.installed) { window.open(UPD.page, '_blank', 'noopener'); return; }
    dlg(t('Update ATG Panel?'), t('The new version is downloaded from GitHub, checked, and installed. ATG Panel closes for a moment and opens again.'), t('Update'), async () => {
      toast('Downloading the update…'); try { const j = await (await fetch('/api/update/install', { method: 'POST', headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ confirm: true }) })).json();
        toast(j.ok ? 'Installing. ATG Panel will open again in a moment.' : j.error === 'hash-mismatch' ? 'The download did not match GitHub’s checksum, so it was deleted.' : j.error === 'no-checksum' ? 'GitHub gave no checksum for this file, so it was not installed.' : 'Update did not work: ' + j.error); } catch {} }); };
}
setTimeout(() => updCheck(false), 4000);
/* ================= Game mode + recent game events (Background features page) ================= */
let GM = { on: false, list: [] };
(async () => { GM = { ...GM, ...(await storeGet('gamemode', {}) || {}) }; })();
async function renderGameMode(host) {
  const box = document.createElement('div'); box.id = 'gmBox'; host.appendChild(box);
  const draw = async () => {
    let ev = []; if (LIVE) { try { ev = (await (await fetch('/api/gamewatch', { headers: { 'x-token': TOKEN } })).json()).events || []; } catch {} }
    const running = [...new Set(((MON.data || {}).procs || []).map((p) => String(p.name).toLowerCase()))].filter((n) => !GM.list.includes(n)).sort();
    box.innerHTML = `<label class="bgrow"><span><b>${t('Game mode')}</b><em>${t('When a game starts, the programs below are closed so the game gets the whole PC. When the game ends they open again. Unsaved work in them is lost, so add chat, launcher or download programs, not editors.')}</em></span><input type="checkbox" id="gmOn" ${GM.on ? 'checked' : ''}></label>
      <div class="gmchips">${GM.list.map((n, i) => `<span>${esc(n)}<button data-gmdel="${i}">✕</button></span>`).join('') || `<span style="padding-right:11px;color:var(--ui-mu)">${t('No programs yet')}</span>`}</div>
      <div class="row2"><select id="gmPick"><option value="">${t('Add a running program…')}</option>${running.map((n) => `<option>${esc(n)}</option>`).join('')}</select><input type="text" id="gmName" placeholder="discord.exe" style="max-width:150px"><button class="sec sm" id="gmAdd">${t('Add')}</button></div>
      ${ev.length ? `<h3 style="margin-top:12px">${t('Recent games')}</h3><div class="gmev">${ev.slice(-6).reverse().map((e) => `<div><b>${esc(gname(e.app))}</b> ${t(e.type === 'start' ? 'started' : 'ended')} · ${new Date(e.t).toLocaleTimeString(LANG === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}${e.did && e.did.length ? ' · ' + esc(e.did.join(', ')) : ''}</div>`).join('')}</div>` : ''}`;
    const sv = () => { storePut('gamemode', GM); draw(); };
    $('gmOn').onchange = (e) => { GM.on = e.target.checked; sv(); };
    box.querySelectorAll('[data-gmdel]').forEach((b) => b.onclick = () => { GM.list.splice(+b.dataset.gmdel, 1); sv(); });
    const add = (n) => { n = String(n || '').trim().toLowerCase(); if (!n) return; if (!/\.exe$/.test(n)) n += '.exe'; if (!/^[\w .()+-]{1,60}\.exe$/.test(n)) return toast('Use a program name like discord.exe'); if (['explorer.exe', 'svchost.exe', 'csrss.exe', 'winlogon.exe', 'lsass.exe', 'dwm.exe'].includes(n)) return toast('Windows needs this one, it cannot be ended here'); if (!GM.list.includes(n)) GM.list.push(n); GM.list = GM.list.slice(0, 20); sv(); };
    $('gmPick').onchange = (e) => add(e.target.value); $('gmAdd').onclick = () => add($('gmName').value);
  };
  if (!MON.data) await monPull(); draw();
}
/* ================= health card on the Monitoring page ================= */
let HEALTHD = null;
function demoHealth() { const series = []; const now = new Date(); for (let i = 59; i >= 0; i--) { const d = new Date(now); d.setDate(d.getDate() - i); series.push({ d: d.toISOString().slice(0, 10), g: i % 9 === 3 ? null : +(70 + (59 - i) * 0.12 + Math.random() * 1.5).toFixed(1), c: i % 9 === 3 ? null : +(66 + Math.random() * 2).toFixed(1) }); } return { series, g: { recent: 77.3, base: 71.1, delta: 6.2, warn: true }, c: { recent: 66.8, base: 66.9, delta: -0.1, warn: false }, enough: true }; }
async function healthPull() { if (PHONE) return; if (LIVE) { try { HEALTHD = await (await fetch('/api/health', { headers: { 'x-token': TOKEN } })).json(); } catch {} } else HEALTHD = demoHealth(); }
function healthCard() {
  const H = HEALTHD; if (!H) return '';
  const S = H.series || [], W = 600, Hh = 130, vals = S.flatMap((r) => [r.g, r.c]).filter((v) => v != null), mn = Math.floor((Math.min(...vals, 60) - 3) / 10) * 10, mx = Math.ceil((Math.max(...vals, 80) + 3) / 10) * 10;
  const grid = [], lab = []; for (let v = mn + 10; v < mx; v += 10) { const y = Hh - (v - mn) / (mx - mn) * Hh; grid.push(`<line x1="0" x2="${W}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#2a3346" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>`); lab.push(`<span style="top:${(y / Hh * 100).toFixed(1)}%">${v}°</span>`); }
  const line = (f, col) => { let d = '', pen = false; S.forEach((r, i) => { if (r[f] == null) return; const x = (i / (S.length - 1) * W).toFixed(1), y = (Hh - (r[f] - mn) / (mx - mn) * Hh).toFixed(1); d += (pen ? 'L' : 'M') + x + ',' + y; pen = true; }); return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke"/>`; };
  const msg = (k, name) => { const x = H[k]; if (!x || x.delta == null) return ''; return x.warn ? `<div class="hwnote">⚠ ${name}: ${t('under load it now runs')} ${x.delta} °C ${t('hotter than in earlier weeks')} (${x.base} → ${x.recent} °C). ${t('Time to clean the dust, check the fans or renew the thermal paste. A hot room can also do this.')}</div>` : `<div class="note">✓ ${name}: ${x.recent} °C ${t('under load, normal for this PC')} (${x.delta > 0 ? '+' : ''}${x.delta} °C).</div>`; };
  return `<div class="mc c6" style="--mac:var(--warn)"><h4>${t('Cooling health')}<b style="color:var(--ui-mu);font-weight:500">${t('last 60 days, only while the PC works hard')}</b></h4>
    <div class="hchart"><div class="hin">${lab.join('')}<svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none">${grid.join('')}${line('c', '#ffb84d')}${line('g', '#ff5fa2')}</svg></div></div><div class="gleg"><span><i style="background:#ff5fa2"></i>GPU °C</span><span><i style="background:#ffb84d"></i>CPU °C</span></div>
    ${H.enough ? msg('g', 'GPU') + msg('c', 'CPU') : `<div class="note">${t('Collecting: after about a week of gaming this card can tell if the cooling is getting worse.')}</div>`}</div>`;
}
healthPull(); setInterval(healthPull, 600000);
Object.assign(TR, { 'When this game starts': 'Bu oyun açılınca', 'Do not change': 'Değiştirme', 'Lights': 'Işık', 'Colour': 'Renk', 'Off': 'Kapalı', 'Back to normal when the game ends.': 'Oyun bitince eski haline döner.', 'Share card': 'Paylaşım kartı', 'Saved': 'Kaydedildi',
  'Note': 'Not', 'driver': 'sürücü', 'Driver': 'Sürücü', 'e.g. before driver update': 'ör. yeni sürücü', 'Tick two benchmarks to compare them (for example before and after a driver update).': 'Karşılaştırmak için iki benchmark işaretle (örneğin sürücü güncellemesinden önce ve sonra).', 'Before': 'Önce', 'After': 'Sonra',
  'No real difference (under 2 %, normal run-to-run variation).': 'Gerçek bir fark yok (%2’nin altında, iki ölçüm arasındaki normal oynama).', 'The second run is faster.': 'İkinci ölçüm daha hızlı.', 'But the 1% lows got worse, so it may feel less smooth.': 'Ama %1 düşükler kötüleşmiş, daha az akıcı hissettirebilir.', 'The second run is slower.': 'İkinci ölçüm daha yavaş.', 'Different games: the comparison means little.': 'Farklı oyunlar: karşılaştırma pek anlamlı değil.',
  'Close': 'Kapat', 'Copy picture': 'Resmi kopyala', 'Save picture': 'Resmi kaydet', 'Paste it into Discord, WhatsApp or anywhere. Nothing is uploaded.': 'Discord’a, WhatsApp’a ya da istediğin yere yapıştır. Hiçbir yere yüklenmez.', 'Could not make the picture': 'Resim oluşturulamadı', 'Copied. Paste it with Ctrl+V.': 'Kopyalandı. Ctrl+V ile yapıştır.', 'Copy did not work here; use Save picture.': 'Kopyalama burada çalışmadı; Resmi kaydet’i kullan.',
  'New version': 'Yeni sürüm', 'Update': 'Güncelle', 'Open page': 'Sayfayı aç', 'Update ATG Panel?': 'ATG Panel güncellensin mi?', 'The new version is downloaded from GitHub, checked, and installed. ATG Panel closes for a moment and opens again.': 'Yeni sürüm GitHub’dan indirilir, kontrol edilir ve kurulur. ATG Panel kısa bir süre kapanıp yeniden açılır.', 'Downloading the update…': 'Güncelleme indiriliyor…', 'Installing. ATG Panel will open again in a moment.': 'Kuruluyor. ATG Panel birazdan yeniden açılacak.', 'The download did not match GitHub’s checksum, so it was deleted.': 'İndirilen dosya GitHub’ın kontrol değeriyle uyuşmadı, silindi.', 'GitHub gave no checksum for this file, so it was not installed.': 'GitHub bu dosya için kontrol değeri vermedi, kurulmadı.',
  'Game mode': 'Oyun modu', 'When a game starts, the programs below are closed so the game gets the whole PC. When the game ends they open again. Unsaved work in them is lost, so add chat, launcher or download programs, not editors.': 'Oyun başlayınca aşağıdaki programlar kapanır, oyun bilgisayarın tamamını kullanır. Oyun bitince yeniden açılırlar. İçlerinde kaydedilmemiş ne varsa kaybolur; sohbet, başlatıcı veya indirme programları ekle, düzenleyiciler değil.', 'No programs yet': 'Henüz program yok', 'Add a running program…': 'Çalışanlardan seç…', 'Add': 'Ekle', 'Use a program name like discord.exe': 'discord.exe gibi bir program adı yaz', 'Recent games': 'Son oyunlar', 'started': 'başladı', 'ended': 'bitti',
  'Cooling health': 'Soğutma sağlığı', 'last 60 days, only while the PC works hard': 'son 60 gün, sadece bilgisayar yoğun çalışırken', 'under load it now runs': 'yük altında artık', 'hotter than in earlier weeks': 'önceki haftalardan daha sıcak çalışıyor', 'Time to clean the dust, check the fans or renew the thermal paste. A hot room can also do this.': 'Toz temizliği, fan kontrolü ya da termal macun yenileme zamanı gelmiş olabilir. Sıcak bir oda da buna yol açabilir.', 'under load, normal for this PC': 'yük altında, bu bilgisayar için normal', 'Collecting: after about a week of gaming this card can tell if the cooling is getting worse.': 'Veri toplanıyor: yaklaşık bir haftalık oyundan sonra bu kart soğutmanın kötüleşip kötüleşmediğini söyleyebilir.' });

/* ================= PC tools: cleanup, storage, organize, duplicates, startup apps, game sizes =================
   Everything asks the server (/api/tools/*). Nothing here deletes by itself: cleanup is scanned first and confirmed,
   user files only go to the Recycle Bin after a question, the organizer shows its plan first and can be undone. */
Object.assign(TR, {
  'PC tools': 'PC araçları', 'Care': 'Bakım', 'Free up space, see what fills your drives, tidy Downloads and choose what starts with Windows.': 'Yer aç, diskleri neyin doldurduğunu gör, İndirilenler’i topla ve Windows ile neyin açılacağını seç.',
  'Cleanup': 'Temizlik', 'Storage': 'Depolama', 'Organize': 'Düzenle', 'Duplicates': 'Kopyalar', 'Startup': 'Başlangıç', 'Game sizes': 'Oyun boyutları',
  'Temporary files': 'Geçici dosyalar', 'Your own temp folder. Files newer than one day are left alone.': 'Kendi geçici klasörün. Bir günden yeni dosyalara dokunulmaz.',
  'Windows temporary files': 'Windows geçici dosyaları', 'Files newer than one day are left alone. Needs administrator rights; skipped without them.': 'Bir günden yeni dosyalara dokunulmaz. Yönetici izni ister; izin yoksa atlanır.',
  'DirectX shader cache': 'DirectX gölgelendirici önbelleği', 'Games build it again; the next start of a game can take a little longer.': 'Oyunlar yeniden oluşturur; oyunun bir sonraki açılışı biraz uzun sürebilir.',
  'NVIDIA shader cache': 'NVIDIA gölgelendirici önbelleği', 'AMD shader cache': 'AMD gölgelendirici önbelleği', 'Intel shader cache': 'Intel gölgelendirici önbelleği',
  'Browser cache': 'Tarayıcı önbelleği', 'Edge, Chrome, Brave and Firefox cache only. Cookies, passwords and history are never touched. Close the browser first for the best result.': 'Sadece Edge, Chrome, Brave ve Firefox önbelleği. Çerezlere, şifrelere ve geçmişe hiç dokunulmaz. En iyi sonuç için önce tarayıcıyı kapat.',
  'Thumbnail cache': 'Küçük resim önbelleği', 'Windows draws the small pictures again when it needs them.': 'Windows küçük resimleri gerektiğinde yeniden çizer.',
  'Crash dumps': 'Çökme dökümleri', 'Error reports left behind after programs crashed.': 'Programlar çöktükten sonra kalan hata raporları.',
  'Windows Update downloads': 'Windows Update indirmeleri', 'Update files that are already installed. Needs administrator rights.': 'Zaten kurulmuş güncellemelerin dosyaları. Yönetici izni ister.',
  'Recycle Bin': 'Geri Dönüşüm Kutusu', 'Empties the Recycle Bin. Files in it cannot be brought back after this.': 'Geri Dönüşüm Kutusu’nu boşaltır. İçindekiler bundan sonra geri getirilemez.',
  'Needs administrator': 'Yönetici gerekli', 'Not on this PC': 'Bu bilgisayarda yok', 'Scanning…': 'Taranıyor…', 'Scan again': 'Yeniden tara', 'Scan': 'Tara',
  'Selected': 'Seçili', 'Clean {s}': '{s} temizle', 'Delete these files?': 'Bu dosyalar silinsin mi?',
  'Caches and temporary files are deleted for good. Programs make them again when they need them. Files in use are skipped.': 'Önbellek ve geçici dosyalar kalıcı olarak silinir. Programlar gerekince yeniden oluşturur. Kullanımdaki dosyalar atlanır.',
  'Delete': 'Sil', '{s} freed': '{s} boşaldı', 'Nothing to free here.': 'Burada boşaltılacak bir şey yok.', 'Windows only': 'Sadece Windows',
  'Open ATG Panel itself to use the PC tools (this page was opened as a file).': 'PC araçlarını kullanmak için ATG Panel’in kendisini aç (bu sayfa dosya olarak açıldı).',
  'Pick a drive or type a folder, then scan.': 'Bir disk seç ya da bir klasör yaz, sonra tara.', 'free of': 'boş, toplam', 'Folder': 'Klasör',
  '{n} files read, {s}': '{n} dosya okundu, {s}', 'Stop': 'Durdur', 'Up': 'Yukarı', 'Biggest here': 'Burada en büyükler',
  'Not finished: the scan stopped early, so sizes are lower than real.': 'Tamamlanmadı: tarama erken durdu, boyutlar gerçekten düşük görünür.',
  'Show in Explorer': 'Gezgin’de göster', 'file': 'dosya', 'Send to Recycle Bin': 'Geri Dönüşüm Kutusu’na gönder', 'Send to the Recycle Bin?': 'Geri Dönüşüm Kutusu’na gönderilsin mi?',
  'You can bring it back from the Recycle Bin.': 'Geri Dönüşüm Kutusu’ndan geri getirebilirsin.', 'Sent to the Recycle Bin': 'Geri Dönüşüm Kutusu’na gönderildi',
  'This drive has no Recycle Bin, so nothing was deleted.': 'Bu diskte Geri Dönüşüm Kutusu yok, hiçbir şey silinmedi.', 'Could not do that.': 'Bu yapılamadı.',
  'Other files': 'Diğer dosyalar', 'files': 'dosya',
  'Sorts the files in a folder into type folders. You see the plan first; one click puts everything back.': 'Bir klasördeki dosyaları türlerine göre klasörlere ayırır. Önce planı görürsün; tek tıkla her şey geri döner.',
  'Show plan': 'Planı göster', 'Move {n} files': '{n} dosyayı taşı', 'Move the files?': 'Dosyalar taşınsın mı?', 'Move': 'Taşı',
  'Files only move inside this folder. Nothing is deleted, and Undo puts every file back.': 'Dosyalar sadece bu klasörün içinde taşınır. Hiçbir şey silinmez, Geri al her dosyayı yerine koyar.',
  'Nothing to sort: every file is already in a type folder.': 'Ayrılacak dosya yok: hepsi zaten tür klasörlerinde.', 'Undo last organize': 'Son düzenlemeyi geri al',
  '{n} files can be put back where they were.': '{n} dosya eski yerine konabilir.', '{n} files moved': '{n} dosya taşındı', '{n} files put back': '{n} dosya geri kondu',
  '{n} files were left because a new file has the same name.': '{n} dosya, aynı adla yeni bir dosya olduğu için bırakıldı.', 'more': 'tane daha',
  'Half-finished downloads, hidden files and shortcuts stay where they are.': 'Yarım kalmış indirmeler, gizli dosyalar ve kısayollar yerinde kalır.',
  'This folder cannot be organized (system folder, drive root or link).': 'Bu klasör düzenlenemez (sistem klasörü, disk kökü ya da bağlantı).', 'Folder not found.': 'Klasör bulunamadı.',
  'Finds files with exactly the same content (compared byte by byte with a hash), not just the same name.': 'Sadece adı aynı olanları değil, içeriği birebir aynı olan dosyaları bulur (özet değeriyle karşılaştırılır).',
  'Smallest file': 'En küçük dosya', 'Find duplicates': 'Kopyaları bul', 'No duplicates found.': 'Kopya bulunamadı.', '{n} copies': '{n} kopya', 'wasted': 'boşa',
  'keep': 'kalsın', 'Send {n} files to the Recycle Bin': '{n} dosyayı Geri Dönüşüm Kutusu’na gönder', 'Keep at least one copy in each group.': 'Her grupta en az bir kopya kalmalı.',
  'Hashing {a} of {b} groups…': '{b} grubun {a} tanesi karşılaştırılıyor…', 'Listing files… {n}': 'Dosyalar listeleniyor… {n}',
  'Programs that start with Windows. Turning one off works like Task Manager: nothing is deleted and you can turn it on again.': 'Windows ile açılan programlar. Kapatmak Görev Yöneticisi gibi çalışır: hiçbir şey silinmez, istediğinde tekrar açarsın.',
  'Startup apps can only be read on Windows.': 'Başlangıç uygulamaları sadece Windows’ta okunabilir.', 'No startup apps found.': 'Başlangıç uygulaması bulunamadı.',
  'This user': 'Bu kullanıcı', 'All users': 'Tüm kullanıcılar', 'All users (32-bit)': 'Tüm kullanıcılar (32-bit)', 'Startup folder': 'Başlangıç klasörü', 'Startup folder (all users)': 'Başlangıç klasörü (tüm kullanıcılar)',
  'Needs administrator rights: start ATG Panel as administrator to change this one.': 'Yönetici izni gerekiyor: bunu değiştirmek için ATG Panel’i yönetici olarak başlat.', 'On': 'Açık', 'Off': 'Kapalı',
  'Installed games from Steam and Epic, biggest first. Sizes are what the launchers report.': 'Steam ve Epic’ten kurulu oyunlar, en büyük önce. Boyutlar başlatıcıların bildirdiği gibidir.',
  'No Steam or Epic games found.': 'Steam ya da Epic oyunu bulunamadı.', 'games': 'oyun', 'Reading…': 'Okunuyor…', 'Total': 'Toplam', '{n} files': '{n} dosya',
});
const TOOLS = { tab: 'clean', clean: null, cleanSel: null, cleanBusy: false, drives: null, sto: null, stoJob: null, org: null, orgDir: '', dup: null, dupJob: null, dupSel: new Set(), dupMin: 1, startup: null, games: null, defaults: null };
const tf = (s, o) => String(t(s)).replace(/\{(\w)\}/g, (m, k) => (o && o[k] != null ? o[k] : m));
const nf = (v, d = 1) => new Intl.NumberFormat(LANG === 'tr' ? 'tr-TR' : 'en-US', { maximumFractionDigits: d }).format(v);
const fmtB = (b) => { b = +b || 0; const u = ['B', 'KB', 'MB', 'GB', 'TB']; let i = 0; while (b >= 1000 && i < u.length - 1) { b /= 1024; i++; } return nf(b, i < 2 ? 0 : b < 10 ? 1 : 0) + ' ' + u[i]; };
async function tApi(method, p, body) {
  const r = await fetch('/api/tools/' + p, { method, headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
  let j = {}; try { j = await r.json(); } catch {} j.__code = r.status; return j;
}
function tDlg(title, text, okLabel, onOk, danger) {
  const d = document.createElement('div'); d.className = 'mdlg'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  d.innerHTML = `<div><h3>${esc(title)}</h3><div class="note">${esc(text)}</div><div class="row2"><button class="sec sm" data-x="0">${t('Cancel')}</button><button class="${danger ? 'danger' : ''}" data-x="1">${esc(okLabel)}</button></div></div>`;
  d.onclick = (e) => { const x = e.target.dataset && e.target.dataset.x; if (e.target === d || x === '0') d.remove(); if (x === '1') { d.remove(); onOk(); } };
  d.onkeydown = (e) => { if (e.key === 'Escape') d.remove(); };
  document.body.appendChild(d); const b = d.querySelector('[data-x="1"]'); if (b) b.focus();
}
const toolErr = (e) => toast(e === 'windows-only' ? 'Windows only' : e === 'no-recycle-bin' ? 'This drive has no Recycle Bin, so nothing was deleted.' : 'Could not do that.');
const TTABS = [['clean', 'Cleanup'], ['storage', 'Storage'], ['org', 'Organize'], ['dup', 'Duplicates'], ['startup', 'Startup'], ['games', 'Game sizes']];
const TTAB_FN = {};   // extra tools added later: window.addToolTab('apps', 'Apps', (el) => { ... }) puts a tab after the others
window.addToolTab = (id, name, render) => { if (!TTABS.some((x) => x[0] === id)) TTABS.push([id, name]); TTAB_FN[id] = render; };
function renderTools() {
  const el = $('p-tools'); if (!el) return;
  if (!LIVE) { el.innerHTML = `<div class="note">${t('Open ATG Panel itself to use the PC tools (this page was opened as a file).')}</div>`; return; }
  if (!TOOLS.defaults) tApi('GET', 'defaults').then((d) => { TOOLS.defaults = d; if (!TOOLS.orgDir) TOOLS.orgDir = d.downloads || ''; if (!TOOLS.dupDir) TOOLS.dupDir = d.downloads || ''; renderTools(); });
  let tabs = el.querySelector('.tl-tabs'), body = el.querySelector('.tl-body');
  if (!tabs) {
    el.innerHTML = `<div class="tl-tabs" role="tablist"></div><div class="tl-body" role="tabpanel"></div>`; tabs = el.querySelector('.tl-tabs'); body = el.querySelector('.tl-body');
    tabs.onclick = (e) => { const b = e.target.closest('[data-tt]'); if (b) { TOOLS.tab = b.dataset.tt; renderTools(); } };
  }
  tabs.innerHTML = TTABS.map(([k, n]) => `<button role="tab" aria-selected="${TOOLS.tab === k}" class="${TOOLS.tab === k ? 'on' : ''}" data-tt="${k}">${t(n)}</button>`).join('');
  body.dataset.tab = TOOLS.tab;
  const fn = ({ clean: tClean, storage: tStorage, org: tOrg, dup: tDup, startup: tStartup, games: tGames, ...TTAB_FN })[TOOLS.tab] || tClean; fn(body);
}
window.renderTools = renderTools;

/* ---- 1. cleanup ---- */
const CLEAN_TXT = {
  temp: ['Temporary files', 'Your own temp folder. Files newer than one day are left alone.'], wintemp: ['Windows temporary files', 'Files newer than one day are left alone. Needs administrator rights; skipped without them.'],
  dx: ['DirectX shader cache', 'Games build it again; the next start of a game can take a little longer.'], nvidia: ['NVIDIA shader cache', 'Games build it again; the next start of a game can take a little longer.'],
  amd: ['AMD shader cache', 'Games build it again; the next start of a game can take a little longer.'], intel: ['Intel shader cache', 'Games build it again; the next start of a game can take a little longer.'],
  browser: ['Browser cache', 'Edge, Chrome, Brave and Firefox cache only. Cookies, passwords and history are never touched. Close the browser first for the best result.'],
  thumbs: ['Thumbnail cache', 'Windows draws the small pictures again when it needs them.'], dumps: ['Crash dumps', 'Error reports left behind after programs crashed.'],
  wu: ['Windows Update downloads', 'Update files that are already installed. Needs administrator rights.'], recycle: ['Recycle Bin', 'Empties the Recycle Bin. Files in it cannot be brought back after this.'],
};
async function cleanScan() {
  TOOLS.cleanBusy = true; renderTools();
  const r = await tApi('POST', 'cleanup/scan', {}); TOOLS.cleanBusy = false;
  TOOLS.clean = r.results || [];
  if (!TOOLS.cleanSel) TOOLS.cleanSel = new Set(TOOLS.clean.filter((c) => c.id !== 'recycle' && c.bytes > 0).map((c) => c.id));
  renderTools();
}
function tClean(el) {
  if (!TOOLS.clean && !TOOLS.cleanBusy) { cleanScan(); }
  const R = TOOLS.clean || [], sel = TOOLS.cleanSel || new Set();
  const total = R.filter((c) => sel.has(c.id)).reduce((a, c) => a + c.bytes, 0);
  const rows = R.map((c) => { const [n, d] = CLEAN_TXT[c.id] || [c.id, '']; const none = !c.found && !c.unsupported; const off = none || c.unsupported || !c.bytes;
    return `<label class="cl-row${off ? ' dim' : ''}"><input type="checkbox" data-cl="${c.id}" ${sel.has(c.id) && !off ? 'checked' : ''} ${off ? 'disabled' : ''}><span class="cl-t"><b>${t(n)}</b><small>${t(d)}</small></span><span class="cl-tag">${c.admin ? t('Needs administrator') : ''}</span><span class="cl-s${c.unsupported || none ? ' na' : ''}">${c.unsupported ? t('Windows only') : none ? t('Not on this PC') : fmtB(c.bytes)}${c.files ? `<small>${nf(c.files, 0)} ${t(c.files === 1 ? 'file' : 'files')}</small>` : ''}</span></label>`; }).join('');
  const live = R.filter((c) => c.bytes > 0 && !c.unsupported), sum = live.reduce((a, c) => a + c.bytes, 0), SEGC = ['#2fd3f5', '#5fb2f7', '#7d97fa', '#9d7bff', '#c58bc4', '#e29a8a', '#ffa83a'];
  const strip = live.length ? `<div class="cl-hero"><div class="cl-big"><b>${fmtB(total)}</b><span>${t('selected to free')}</span></div><div class="cl-strip" role="group" aria-label="${t('What can be cleaned')}">${live.map((c, i) => { const [n] = CLEAN_TXT[c.id] || [c.id]; return `<button type="button" class="cl-seg${sel.has(c.id) ? ' on' : ''}" data-seg="${c.id}" style="flex:${Math.max(c.bytes / sum, .02).toFixed(4)} 1 0;--sc:${SEGC[i % SEGC.length]}" title="${esc(t(n))} · ${fmtB(c.bytes)}" aria-pressed="${sel.has(c.id)}"><i></i></button>`; }).join('')}</div><div class="cl-leg">${live.map((c, i) => { const [n] = CLEAN_TXT[c.id] || [c.id]; return `<span class="${sel.has(c.id) ? 'on' : ''}" style="--sc:${SEGC[i % SEGC.length]}"><i></i>${t(n)} <b>${fmtB(c.bytes)}</b></span>`; }).join('')}</div></div>` : (TOOLS.cleanBusy ? '' : `<div class="emptyst cl-empty"><b>${t('Nothing to clean right now.')}</b><button class="sec" id="clRe2">${t('Scan again')}</button></div>`);
  el.innerHTML = `${strip}<div class="cl-sec"><div class="tl-list">${rows || `<div class="note">${t('Scanning…')}</div>`}</div>
    <div class="tl-act"><span>${t('Selected')}: <b>${fmtB(total)}</b></span><span class="sp"></span><button class="sec" id="clRe" ${TOOLS.cleanBusy ? 'disabled' : ''}>${TOOLS.cleanBusy ? t('Scanning…') : t('Scan again')}</button><button id="clGo" ${!total || TOOLS.cleanBusy ? 'disabled' : ''}>${tf('Clean {s}', { s: fmtB(total) })}</button></div></div><div class="cl-sec jk" id="jkSec"></div>`;
  if (window.renderCare) careJunk($('jkSec'));
  el.querySelectorAll('[data-cl]').forEach((i) => i.onchange = () => { if (!TOOLS.cleanSel) TOOLS.cleanSel = new Set(); i.checked ? TOOLS.cleanSel.add(i.dataset.cl) : TOOLS.cleanSel.delete(i.dataset.cl); renderTools(); });
  $('clRe').onclick = cleanScan; if ($('clRe2')) $('clRe2').onclick = cleanScan;
  el.querySelectorAll('[data-seg]').forEach((b) => b.onclick = () => { if (!TOOLS.cleanSel) TOOLS.cleanSel = new Set(); const id = b.dataset.seg; TOOLS.cleanSel.has(id) ? TOOLS.cleanSel.delete(id) : TOOLS.cleanSel.add(id); renderTools(); });
  $('clGo').onclick = () => tDlg(t('Delete these files?'), t('Caches and temporary files are deleted for good. Programs make them again when they need them. Files in use are skipped.') + ' (' + fmtB(total) + ')', t('Delete'), async () => {
    const melt = document.querySelector('.cl-strip'); if (melt && !(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) { melt.classList.add('melt'); await new Promise((ok) => setTimeout(ok, 700)); }
    TOOLS.cleanBusy = true; renderTools();
    const r = await tApi('POST', 'cleanup/run', { ids: [...sel], dryRun: false, confirm: true }); TOOLS.cleanBusy = false;
    toast(r.freed > 0 ? tf('{s} freed', { s: fmtB(r.freed) }) : 'Nothing to free here.'); TOOLS.clean = null; TOOLS.cleanSel = null; renderTools();
  }, true);
}

/* ---- 2. storage: drives, then a treemap of the biggest folders and a list of the biggest files ---- */
function squarify(items, x, y, w, h) {   // items sorted by size, desc -> [{...item, x, y, w, h}]
  const out = [], total = items.reduce((a, i) => a + i.size, 0) || 1; let rest = items.slice(), X = x, Y = y, W = w, H = h, left = total;
  while (rest.length) {
    const short = Math.min(W, H), scale = (W * H) / left; let row = [], best = Infinity;
    for (const it of rest) { const r2 = [...row, it], s = r2.reduce((a, i) => a + i.size * scale, 0), mx = Math.max(...r2.map((i) => i.size * scale)), mn = Math.min(...r2.map((i) => i.size * scale)); const worst = Math.max((short * short * mx) / (s * s), (s * s) / (short * short * mn)); if (worst > best) break; best = worst; row = r2; }
    const s = row.reduce((a, i) => a + i.size * scale, 0), thick = s / short; let off = 0;
    for (const it of row) { const len = (it.size * scale) / thick; if (W >= H) out.push({ ...it, x: X, y: Y + off, w: thick, h: len }); else out.push({ ...it, x: X + off, y: Y, w: len, h: thick }); off += len; }
    if (W >= H) { X += thick; W -= thick; } else { Y += thick; H -= thick; }
    left -= row.reduce((a, i) => a + i.size, 0); rest = rest.slice(row.length); if (left <= 0) break;
  }
  return out;
}
async function stoPoll() {
  const j = await tApi('GET', 'storage/job'); TOOLS.stoJob = j;
  if (j.state === 'running') { setTimeout(() => { if (TOOLS.tab === 'storage') stoPoll(); }, 700); }
  else if (j.state === 'done') { await stoView(j.result.root); }
  else if (j.state === 'error') toast(j.error === 'missing' ? 'Folder not found.' : 'Could not do that.');
  if (TOOLS.tab === 'storage') renderTools();
}
async function stoView(p) { const v = await tApi('GET', 'storage/view?path=' + encodeURIComponent(p)); if (v.__code === 200) TOOLS.sto = v; if (TOOLS.tab === 'storage') renderTools(); }
async function stoScan(p) { if (!p) return; TOOLS.sto = null; TOOLS.stoPath = p; const r = await tApi('POST', 'storage/scan', { path: p }); if (r.__code !== 202) { toast('Folder not found.'); return; } TOOLS.stoJob = { state: 'running', progress: {} }; renderTools(); stoPoll(); }
function recycleAsk(paths, size, after) {
  tDlg(t('Send to the Recycle Bin?'), (paths.length === 1 ? paths[0].split(/[\\/]/).pop() : tf('{n} files', { n: paths.length }) ) + ' (' + fmtB(size) + '). ' + t('You can bring it back from the Recycle Bin.'), t('Send to Recycle Bin'), async () => {
    const r = await tApi('POST', 'recycle', { paths, confirm: true });
    if (r.error) return toolErr(r.error);
    const bad = (r.results || []).find((x) => !x.ok); if (bad) toolErr(bad.error); else toast('Sent to the Recycle Bin');
    after && after(r);
  }, true);
}
const openEx = async (p) => { const r = await tApi('POST', 'open', { path: p }); if (!r.ok) toolErr(r.error); };
const ICO_DIR = '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>', ICO_FILE = '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>';
const ICO_EX = '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/></svg>', ICO_BIN = '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>';
function tStorage(el) {
  if (!TOOLS.drives) { TOOLS.drives = []; tApi('GET', 'drives').then((r) => { TOOLS.drives = r.drives || []; renderTools(); }); }
  const D = TOOLS.drives || [], J = TOOLS.stoJob, V = TOOLS.sto, running = J && J.state === 'running';
  const drives = D.map((d, i) => { const p = d.usedBytes / d.totalBytes * 100; return `<button class="dv${V && V.root === d.path ? ' on' : ''}" data-dv="${i}"><b translate="no">${esc(d.name)}</b><span class="dvbar"><i style="width:${p.toFixed(1)}%;${p > 90 ? 'background:var(--bad)' : ''}"></i></span><small>${fmtB(d.freeBytes)} ${t('free of')} ${fmtB(d.totalBytes)}</small></button>`; }).join('');
  let res = '';
  if (running) { const pr = J.progress || {}; res = `<div class="tl-run"><span class="spin"></span>${tf('{n} files read, {s}', { n: nf(pr.files || 0, 0), s: fmtB(pr.bytes || 0) })}<span class="sp"></span><button class="sec sm" id="stStop">${t('Stop')}</button></div>`; }
  else if (V) {
    const kids = V.children.filter((c) => c.size > 0).slice(0, 28), rest = V.size - kids.reduce((a, c) => a + c.size, 0);
    const items = [...kids.map((c, i) => ({ ...c, i })), ...(rest > V.size * 0.02 ? [{ name: t('Other files'), size: rest, i: -1 }] : [])];
    const tiles = squarify(items.sort((a, b) => b.size - a.size), 0, 0, 100, 100);
    const tm = tiles.map((r, k) => `<button class="tm${r.i < 0 ? ' tmf' : ''}" ${r.i >= 0 ? `data-tm="${r.i}"` : 'tabindex="-1"'} style="left:${r.x}%;top:${r.y}%;width:${r.w}%;height:${r.h}%;--k:${Math.min(1, k / 14)}" title="${esc(r.name)} · ${fmtB(r.size)}"><b>${esc(r.name)}</b><small>${fmtB(r.size)}</small></button>`).join('');
    const big = [...V.children.slice(0, 12).map((c, i) => ({ dir: 1, i, name: c.name, path: c.path, size: c.size })), ...V.largest.slice(0, 16).map((f, i) => ({ dir: 0, i, name: f.path.split(/[\\/]/).pop(), path: f.path, size: f.size }))].sort((a, b) => b.size - a.size).slice(0, 18);
    TOOLS.stoRows = big;
    const list = big.map((r, k) => `<div class="bg-row"><i>${r.dir ? ICO_DIR : ICO_FILE}</i>${r.dir ? `<button class="lnk" translate="no" data-dr="${r.i}">${esc(r.name)}</button>` : `<span translate="no" title="${esc(r.path)}">${esc(r.name)}</span>`}<b>${fmtB(r.size)}</b><button class="ib" data-ex="${k}" title="${t('Show in Explorer')}" aria-label="${t('Show in Explorer')}">${ICO_EX}</button><button class="ib bad" data-rb="${k}" title="${t('Send to Recycle Bin')}" aria-label="${t('Send to Recycle Bin')}">${ICO_BIN}</button></div>`).join('');
    res = `<div class="st-path">${V.parent ? `<button class="sec sm" id="stUp">↑ ${t('Up')}</button>` : ''}<b translate="no" title="${esc(V.path)}">${esc(V.path)}</b><span>${fmtB(V.size)} · ${nf(V.files, 0)} ${t(V.files === 1 ? 'file' : 'files')}</span></div>
      ${V.partial ? `<div class="note warnt">${t('Not finished: the scan stopped early, so sizes are lower than real.')}</div>` : ''}
      <div class="st-grid"><div class="tmap" translate="no">${tm}</div><div class="bg-list"><h4>${t('Biggest here')}</h4>${list}</div></div>`;
  } else res = `<div class="note">${t('Pick a drive or type a folder, then scan.')}</div>`;
  el.innerHTML = `<div class="dvs">${drives}</div><div class="tl-in"><input type="text" translate="no" id="stIn" placeholder="${t('Folder')}" value="${esc(TOOLS.stoPath || '')}" aria-label="${t('Folder')}"><button id="stGo" ${running ? 'disabled' : ''}>${t('Scan')}</button></div>${res}`;
  el.querySelectorAll('[data-dv]').forEach((b) => b.onclick = () => stoScan(D[+b.dataset.dv].path));
  $('stGo').onclick = () => stoScan($('stIn').value.trim()); $('stIn').onkeydown = (e) => { if (e.key === 'Enter') stoScan($('stIn').value.trim()); };
  if ($('stStop')) $('stStop').onclick = () => tApi('POST', 'storage/cancel');
  if ($('stUp')) $('stUp').onclick = () => stoView(V.parent);
  el.querySelectorAll('[data-tm]').forEach((b) => b.onclick = () => stoView(V.children[+b.dataset.tm].path));
  el.querySelectorAll('[data-dr]').forEach((b) => b.onclick = () => stoView(V.children[+b.dataset.dr].path));
  el.querySelectorAll('[data-ex]').forEach((b) => b.onclick = () => openEx(TOOLS.stoRows[+b.dataset.ex].path));
  el.querySelectorAll('[data-rb]').forEach((b) => b.onclick = () => { const r = TOOLS.stoRows[+b.dataset.rb]; recycleAsk([r.path], r.size, () => { TOOLS.drives = null; stoScan(V.root); }); });
}

/* ---- 3. organize ---- */
async function orgPlan() { const d = TOOLS.orgDir; TOOLS.org = { busy: true }; renderTools(); TOOLS.org = await tApi('GET', 'organize/plan?dir=' + encodeURIComponent(d) + '&lang=' + LANG); renderTools(); }
function tOrg(el) {
  const O = TOOLS.org;
  if (!O && TOOLS.orgDir) { orgPlan(); }
  let res = '';
  if (O && O.busy) res = `<div class="note">${t('Reading…')}</div>`;
  else if (O && !O.ok) res = `<div class="note warnt">${t(O.error === 'missing' ? 'Folder not found.' : 'This folder cannot be organized (system folder, drive root or link).')}</div>`;
  else if (O) {
    const by = {}; for (const m of O.moves) (by[m.folder] = by[m.folder] || []).push(m);
    const cols = Object.keys(by).sort((a, b) => by[b].length - by[a].length).map((f) => `<div class="og-col"><h4>${ICO_DIR}<b>${esc(f)}</b><span>${by[f].length}</span></h4>${by[f].slice(0, 6).map((m) => `<div class="og-f" translate="no" title="${esc(m.name)}">${esc(m.name)}${path_base(m.to) !== m.name ? ` <small>→ ${esc(path_base(m.to))}</small>` : ''}</div>`).join('')}${by[f].length > 6 ? `<div class="og-more">+${by[f].length - 6} ${t('more')}</div>` : ''}</div>`).join('');
    res = `${O.journal ? `<div class="og-undo"><span>${tf('{n} files can be put back where they were.', { n: O.journal })}</span><button class="sec sm" id="ogUndo">${t('Undo last organize')}</button></div>` : ''}
      ${O.moves.length ? `<div class="og-grid">${cols}</div>` : `<div class="note">${t('Nothing to sort: every file is already in a type folder.')}</div>`}
      <div class="tl-act"><span class="note">${t('Half-finished downloads, hidden files and shortcuts stay where they are.')}</span><span class="sp"></span><button id="ogGo" ${O.moves.length ? '' : 'disabled'}>${tf('Move {n} files', { n: O.moves.length })}</button></div>`;
  }
  el.innerHTML = `<p class="tl-lead">${t('Sorts the files in a folder into type folders. You see the plan first; one click puts everything back.')}</p><div class="tl-in"><input type="text" id="ogIn" value="${esc(TOOLS.orgDir)}" aria-label="${t('Folder')}"><button class="sec" id="ogPlan">${t('Show plan')}</button></div>${res}`;
  const go = () => { TOOLS.orgDir = $('ogIn').value.trim(); orgPlan(); };
  $('ogPlan').onclick = go; $('ogIn').onkeydown = (e) => { if (e.key === 'Enter') go(); };
  if ($('ogGo')) $('ogGo').onclick = () => tDlg(t('Move the files?'), t('Files only move inside this folder. Nothing is deleted, and Undo puts every file back.'), t('Move'), async () => {
    const r = await tApi('POST', 'organize/apply', { dir: O.dir, lang: LANG, confirm: true }); if (!r.ok) return toolErr(r.error); toast(tf('{n} files moved', { n: r.moved })); orgPlan(); });
  if ($('ogUndo')) $('ogUndo').onclick = async () => { const r = await tApi('POST', 'organize/undo', { dir: O.dir }); if (!r.ok) return toolErr(r.error); toast(tf('{n} files put back', { n: r.restored }) + (r.conflicts ? '. ' + tf('{n} files were left because a new file has the same name.', { n: r.conflicts }) : '')); orgPlan(); };
}
const path_base = (p) => String(p).split(/[\\/]/).pop();

/* ---- 4. duplicates ---- */
async function dupPoll() {
  const j = await tApi('GET', 'dupes/job'); TOOLS.dupJob = j;
  if (j.state === 'running') setTimeout(() => { if (TOOLS.tab === 'dup') dupPoll(); }, 700);
  else if (j.state === 'done') { TOOLS.dup = j.result; TOOLS.dupSel = new Set(); j.result.groups.forEach((g, gi) => g.files.forEach((f, fi) => { if (fi > 0) TOOLS.dupSel.add(gi + ':' + fi); })); }
  else if (j.state === 'error') toast(j.error === 'missing' ? 'Folder not found.' : 'Could not do that.');
  if (TOOLS.tab === 'dup') renderTools();
}
function tDup(el) {
  const J = TOOLS.dupJob, R = TOOLS.dup, running = J && J.state === 'running', S = TOOLS.dupSel;
  let res = '';
  if (running) { const p = J.progress || {}; res = `<div class="tl-run"><span class="spin"></span>${p.phase === 'hash' ? tf('Hashing {a} of {b} groups…', { a: p.done, b: p.total }) : tf('Listing files… {n}', { n: nf(p.files || 0, 0) })}<span class="sp"></span><button class="sec sm" id="dpStop">${t('Stop')}</button></div>`; }
  else if (R) {
    if (!R.groups.length) res = `<div class="note">${t('No duplicates found.')}</div>`;
    else {
      const selBytes = R.groups.reduce((a, g, gi) => a + g.files.filter((_, fi) => S.has(gi + ':' + fi)).length * g.size, 0), n = S.size;
      res = `${R.partial ? `<div class="note warnt">${t('Not finished: the scan stopped early, so sizes are lower than real.')}</div>` : ''}<div class="dp-list">${R.groups.slice(0, 120).map((g, gi) => `<div class="dp-g"><h4><b>${tf('{n} copies', { n: g.files.length })}</b><span>${fmtB(g.size)}</span><span class="wst">${fmtB(g.wasted)} ${t('wasted')}</span></h4>${g.files.map((f, fi) => `<label class="dp-f"><input type="checkbox" data-bs="1" data-dp="${gi}:${fi}" ${S.has(gi + ':' + fi) ? 'checked' : ''}><span translate="no" title="${esc(f.path)}">${esc(f.path)}</span>${S.has(gi + ':' + fi) ? '' : `<em>${t('keep')}</em>`}</label>`).join('')}</div>`).join('')}</div>
        <div class="tl-act"><span>${t('Total')}: <b>${fmtB(R.wasted)}</b> ${t('wasted')}</span><span class="sp"></span><button id="dpGo" class="danger" ${n ? '' : 'disabled'}>${tf('Send {n} files to the Recycle Bin', { n })} (${fmtB(selBytes)})</button></div>`;
    }
  }
  const sizes = [[1, '1 MB'], [10, '10 MB'], [100, '100 MB'], [1024, '1 GB']];
  el.innerHTML = `<p class="tl-lead">${t('Finds files with exactly the same content (compared byte by byte with a hash), not just the same name.')}</p><div class="tl-in"><input type="text" id="dpIn" value="${esc(TOOLS.dupDir || '')}" aria-label="${t('Folder')}"><label class="tl-sel"><span>${t('Smallest file')}</span><select id="dpMin">${sizes.map(([v, l]) => `<option value="${v}" ${TOOLS.dupMin === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label><button id="dpScan" ${running ? 'disabled' : ''}>${t('Find duplicates')}</button></div>${res}`;
  $('dpMin').onchange = () => { TOOLS.dupMin = +$('dpMin').value; };
  $('dpScan').onclick = async () => { TOOLS.dupDir = $('dpIn').value.trim(); const r = await tApi('POST', 'dupes/scan', { path: TOOLS.dupDir, minMB: TOOLS.dupMin }); if (r.__code !== 202) return toast('Folder not found.'); TOOLS.dup = null; TOOLS.dupJob = { state: 'running', progress: {} }; renderTools(); dupPoll(); };
  if ($('dpStop')) $('dpStop').onclick = () => tApi('POST', 'dupes/cancel');
  el.querySelectorAll('[data-dp]').forEach((i) => i.onchange = () => {
    const [gi] = i.dataset.dp.split(':'), g = R.groups[+gi];
    if (i.checked && g.files.every((_, fi) => fi === +i.dataset.dp.split(':')[1] || S.has(gi + ':' + fi))) { i.checked = false; return toast('Keep at least one copy in each group.'); }
    i.checked ? S.add(i.dataset.dp) : S.delete(i.dataset.dp); renderTools();
  });
  if ($('dpGo')) $('dpGo').onclick = () => { const paths = [], keys = [...S]; let size = 0; keys.forEach((k) => { const [gi, fi] = k.split(':').map(Number); paths.push(R.groups[gi].files[fi].path); size += R.groups[gi].size; });
    recycleAsk(paths, size, (r) => { const gone = new Set((r.results || []).filter((x) => x.ok).map((x) => x.path)); R.groups.forEach((g) => { g.files = g.files.filter((f) => !gone.has(f.path)); g.wasted = g.size * (g.files.length - 1); }); R.groups = R.groups.filter((g) => g.files.length > 1); R.wasted = R.groups.reduce((a, g) => a + g.wasted, 0); TOOLS.dupSel = new Set(); renderTools(); }); };
}

/* ---- 5. startup apps ---- */
const SU_SRC = { hkcu: 'This user', hklm: 'All users', hklm32: 'All users (32-bit)', fuser: 'Startup folder', fall: 'Startup folder (all users)' };
async function suLoad() { TOOLS.startup = { busy: true }; renderTools(); TOOLS.startup = await tApi('GET', 'startup'); renderTools(); }
function tStartup(el) {
  const S = TOOLS.startup; if (!S) { suLoad(); return; }
  let res = '';
  if (S.busy) res = `<div class="note">${t('Reading…')}</div>`;
  else if (!S.available) res = `<div class="note">${t('Startup apps can only be read on Windows.')}</div>`;
  else if (!S.items.length) res = `<div class="note">${t('No startup apps found.')}</div>`;
  else res = `<div class="su-list">${S.items.map((it, i) => `<div class="su-row${it.enabled ? '' : ' off'}"><label class="xsw"><input type="checkbox" data-su="${i}" ${it.enabled ? 'checked' : ''} aria-label="${esc(it.name)}"><em></em></label><span class="su-n" translate="no"><b>${esc(it.name)}</b><small title="${esc(it.cmd)}">${esc(it.cmd)}</small></span><span class="su-s">${t(SU_SRC[it.src] || '')}</span><span class="su-st">${t(it.enabled ? 'On' : 'Off')}</span></div>`).join('')}</div>`;
  el.innerHTML = `<p class="tl-lead">${t('Programs that start with Windows. Turning one off works like Task Manager: nothing is deleted and you can turn it on again.')}</p>${res}`;
  el.querySelectorAll('[data-su]').forEach((i) => i.onchange = async () => { const it = S.items[+i.dataset.su]; const r = await tApi('POST', 'startup/set', { id: it.id, enabled: i.checked });
    if (!r.ok) { i.checked = !i.checked; return toast(r.error === 'needs-admin' ? 'Needs administrator rights: start ATG Panel as administrator to change this one.' : r.error === 'windows-only' ? 'Windows only' : 'Could not do that.'); } it.enabled = i.checked; renderTools(); });
}

/* ---- 6. game sizes ---- */
async function gmLoad() { TOOLS.games = { busy: true }; renderTools(); TOOLS.games = await tApi('GET', 'games'); renderTools(); }
function tGames(el) {
  const G = TOOLS.games; if (!G) { gmLoad(); return; }
  let res = '';
  if (G.busy) res = `<div class="note">${t('Reading…')}</div>`;
  else if (!G.games || !G.games.length) res = `<div class="note">${t('No Steam or Epic games found.')}</div>`;
  else { const mx = G.games[0].bytes || 1; res = `<div class="gs-head"><b>${fmtB(G.total)}</b><span>${G.games.length} ${t('games')}</span></div><div class="gs-list">${G.games.map((g, i) => `<div class="gs-row"><span class="gs-n" translate="no"><b>${esc(g.name)}</b><small title="${esc(g.path)}">${esc(g.path)}</small></span><span class="gs-l ${g.launcher}">${g.launcher === 'steam' ? 'Steam' : 'Epic'}</span><span class="gs-bar"><i style="width:${(g.bytes / mx * 100).toFixed(1)}%"></i></span><b class="gs-s">${fmtB(g.bytes)}</b><button class="ib" data-gx="${i}" title="${t('Show in Explorer')}" aria-label="${t('Show in Explorer')}">${ICO_EX}</button></div>`).join('')}</div>`; }
  el.innerHTML = `<p class="tl-lead">${t('Installed games from Steam and Epic, biggest first. Sizes are what the launchers report.')}</p>${res}`;
  el.querySelectorAll('[data-gx]').forEach((b) => b.onclick = () => openEx(G.games[+b.dataset.gx].path));
}
document.getElementById('lang') && document.getElementById('lang').addEventListener('change', () => setTimeout(() => { const sw = $('langSw'); if (sw) sw.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.l === LANG)); const hk = $('hkBox'); if (hk) { hk.remove(); try { hkRender(); } catch {} } TOOLS.org = null; const p = $('p-tools'); if (p && p.classList.contains('on')) { p.innerHTML = ''; renderTools(); } }, 150));

/* ================= PC care: apps (uninstall + leftovers), speed-up, health, extra cleanup =================
   Talks to /api/pccare/* (src/pccare.js). Every server string (program names, publishers, paths) is put in the page
   with textContent, never innerHTML. Every change asks first and says what it does; deletions go to the Recycle Bin
   or are done by Windows' own tools. */
Object.assign(TR, {
  'Apps': 'Uygulamalar', 'Speed up': 'Hızlandır', 'Health': 'Sağlık',
  'Uninstall programs cleanly: each one with its own uninstaller, then the leftovers go to the Recycle Bin.': 'Programları temiz kaldır: her biri kendi kaldırıcısıyla, sonra artıkları Geri Dönüşüm Kutusu’na gider.',
  'Gamer settings in one click, and one click to put everything back.': 'Tek tıkla oyun ayarları, tek tıkla her şeyi eski haline getir.',
  'Disks, free space, memory and updates at a glance. Nothing is changed here.': 'Diskler, boş alan, bellek ve güncellemeler tek bakışta. Burada hiçbir şey değiştirilmez.',
  'This works only on Windows.': 'Bu yalnızca Windows’ta çalışır.', 'Only the main window on this PC can use this.': 'Bunu yalnızca bu bilgisayardaki ana pencere kullanabilir.',
  'Could not do that.': 'Bu yapılamadı.', 'Try again': 'Tekrar dene',
  // apps
  'Reading installed programs… this takes a few seconds.': 'Kurulu programlar okunuyor… birkaç saniye sürer.',
  'Search programs': 'Program ara', 'All': 'Tümü', 'Desktop': 'Masaüstü', 'Microsoft Store': 'Microsoft Store', 'Sort': 'Sırala',
  'Name': 'Ad', 'Size': 'Boyut', 'Version': 'Sürüm', 'Install date': 'Kurulum tarihi', 'Refresh': 'Yenile',
  '{n} programs, {size} reported by the programs': '{n} program, programların bildirdiği toplam {size}',
  'No program matches the search.': 'Aramaya uyan program yok.', 'Store': 'Store', 'For this user': 'Bu kullanıcı',
  'Runtime: protected': 'Çalışma zamanı: korunuyor', 'Windows part: protected': 'Windows bileşeni: korunuyor', 'Driver: protected': 'Sürücü: korunuyor', 'Cannot be removed': 'Kaldırılamaz',
  'System/runtime component: protected.': 'Sistem/çalışma zamanı bileşeni: korunuyor.',
  '{n} selected': '{n} seçili', 'Silent': 'Sessiz', 'no windows; {k} of {n} support it': 'pencere açılmaz; {n} programın {k} tanesi destekler', 'no windows': 'pencere açılmaz', 'Uninstall': 'Kaldır',
  'Uninstall {n}': '{n} programı kaldır', 'Uninstall programs?': 'Programlar kaldırılsın mı?',
  '**{n} programs will be uninstalled** one at a time, each with its own uninstaller. Silent mode shows no windows. Continue?': '**{n} program kaldırılacak.** Her biri kendi kaldırıcısıyla, sırayla çalışır. Sessiz mod seçilirse pencere açılmaz. Devam edilsin mi?',
  '{n} of them have no silent uninstall and will be skipped. Run them again without silent mode.': 'Bunların {n} tanesinin sessiz kaldırması yok, atlanacak. Onları sessiz mod kapalıyken tekrar çalıştırın.',
  'and {n} more': 've {n} tane daha',
  'Uninstalling {i} of {n}': 'Kaldırılıyor: {n} programın {i}. sırası', 'Finish each uninstaller window that opens. ATG Panel waits for it.': 'Açılan kaldırıcı pencerelerini tamamlayın. ATG Panel bekler.',
  'Uninstall result': 'Kaldırma sonucu', 'Removed': 'Kaldırıldı', 'Back to the list': 'Listeye dön',
  'Its helper may still be running in the background.': 'Yardımcı programı arka planda hâlâ çalışıyor olabilir.',
  'Looking for leftovers…': 'Artıklar aranıyor…', 'No leftovers found.': 'Artık bulunmadı.',
  'Uninstall finished. Found {size} of leftovers. Selected items go to the Recycle Bin (can be restored).': 'Kaldırma bitti. {size} artık bulundu. Seçilenler Geri Dönüşüm Kutusu’na taşınacak (geri alınabilir).',
  'Install folder': 'Kurulum klasörü', 'App data': 'Uygulama verisi', 'Start menu': 'Başlat menüsü',
  'over 2 GB: check it first': '2 GB üstü: önce kontrol edin', 'at least': 'en az',
  'Move {size} to the Recycle Bin': '{size} Geri Dönüşüm Kutusu’na taşı', 'Move to the Recycle Bin?': 'Geri Dönüşüm Kutusu’na taşınsın mı?',
  '{count} items, {size}, will move to the Recycle Bin. The space is freed when you empty the bin.': '{count} öğe, {size} Geri Dönüşüm Kutusu’na taşınacak. Disk alanı kutuyu boşaltınca açılır.',
  '{n} will be skipped: {why}': '{n} öğe atlanacak: {why}', 'Move': 'Taşı',
  '{size} moved to the Recycle Bin': '{size} Geri Dönüşüm Kutusu’na taşındı', 'Nothing to move.': 'Taşınacak bir şey yok.',
  // errors
  'Admin permission was declined; nothing changed.': 'Yönetici izni verilmedi, hiçbir şey değişmedi.', 'Close {apps} first.': 'Önce {apps} kapatılmalı.',
  'The program is still installed (the uninstaller may have been cancelled).': 'Program hâlâ kurulu (kaldırıcı iptal edilmiş olabilir).',
  'No silent uninstall for this program; use normal uninstall.': 'Bu programın sessiz kaldırması yok; normal kaldırmayı kullanın.',
  'Unrecognised uninstaller; remove it from Windows Settings > Apps.': 'Kaldırıcı tanınmadı; Windows Ayarlar > Uygulamalar’dan kaldırın.',
  'Its uninstaller is missing; remove it from Windows Settings > Apps.': 'Kaldırıcısı bulunamadı; Windows Ayarlar > Uygulamalar’dan kaldırın.',
  'Skipped for safety.': 'Güvenlik nedeniyle atlandı.', 'Cancelled.': 'İptal edildi.', 'No Recycle Bin on this drive; skipped.': 'Bu sürücüde Geri Dönüşüm Kutusu yok; atlandı.',
  'Not found; the list was old. Refresh it.': 'Bulunamadı; liste eskimiş. Yenileyin.', 'Could not check the result.': 'Sonuç kontrol edilemedi.',
  'Access denied; skipped.': 'Erişim engellendi; atlandı.', 'Only part of it was moved (files in use).': 'Yalnızca bir kısmı taşındı (kullanımdaki dosyalar).',
  'Another job is still running. Wait for it to finish.': 'Başka bir iş hâlâ çalışıyor. Bitmesini bekleyin.', 'The list is out of date. Scan again.': 'Liste eskimiş. Yeniden tarayın.',
  'Already gone.': 'Zaten yok.',
  // extra cleanup
  'Extra cleanup': 'Ek temizlik',
  'Windows’ own tools and game launcher caches. Files go to the Recycle Bin; Windows tools ask for admin permission.': 'Windows’un kendi araçları ve oyun başlatıcı önbellekleri. Dosyalar Geri Dönüşüm Kutusu’na gider; Windows araçları yönetici izni ister.',
  'Windows Update leftovers (component store)': 'Windows Update artıkları (bileşen deposu)', 'Previous Windows installation': 'Eski Windows kurulumu (Windows.old, $Windows.~BT/~WS)',
  'Delivery Optimization cache': 'Teslim İyileştirme önbelleği', 'Installer Package Cache': 'Kurulum paketi önbelleği',
  'Steam shader cache': 'Steam gölgelendirici önbelleği', 'Epic launcher web cache': 'Epic başlatıcı önbelleği', 'Battle.net cache': 'Battle.net önbelleği', 'EA app cache': 'EA uygulaması önbelleği',
  'Old NVIDIA driver installer files': 'Eski NVIDIA sürücü kurulum dosyaları (C:\\NVIDIA)', 'NVIDIA downloaded driver packages': 'NVIDIA indirilen sürücü paketleri',
  'Old update parts Windows keeps. Windows’ own DISM tool cleans them; installed updates stay removable.': 'Windows’un sakladığı eski güncelleme parçaları. Windows’un kendi DISM aracı temizler; yüklü güncellemeler kaldırılabilir kalır.',
  'Left after a big Windows upgrade. Windows Disk Cleanup removes it; after that you cannot go back.': 'Büyük bir Windows yükseltmesinden kalır. Windows Disk Temizleme siler; sonra geri dönülemez.',
  'Update files Windows shares with other PCs. Cleared with Windows’ own command.': 'Windows’un diğer bilgisayarlarla paylaştığı güncelleme dosyaları. Windows’un kendi komutuyla silinir.',
  'Keep it: programs need it to repair and uninstall. Shown for information only.': 'Silmeyin: programlar onarım ve kaldırma için buna ihtiyaç duyar. Yalnızca bilgi için gösterilir.',
  'Games build it again; the first minutes of the next start can stutter.': 'Oyunlar yeniden oluşturur; bir sonraki açılışın ilk dakikalarında takılma olabilir.',
  'Web pages the launcher saved. It downloads them again.': 'Başlatıcının sakladığı web sayfaları. Gerekince yeniden indirir.',
  'Unpacked setup files left after a driver install.': 'Sürücü kurulduktan sonra kalan açılmış kurulum dosyaları.',
  'Driver packages the NVIDIA app downloaded. Not selected: you may want one to go back to.': 'NVIDIA uygulamasının indirdiği sürücü paketleri. Seçili gelmez: eski bir sürücüye dönmek isteyebilirsiniz.',
  'Not on this PC': 'Bu bilgisayarda yok', 'needs admin to measure': 'ölçmek için yönetici gerekli', 'measured by analysis': 'analizle ölçülür',
  'Analyze': 'Analiz et', 'Clean': 'Temizle', '{apps} must be closed': '{apps} kapalı olmalı', '{n} games': '{n} oyun', 'Show all {n}': '{n} tanesinin hepsini göster', 'Show fewer': 'Daha az göster',
  'Steam game {id}': 'Steam oyunu {id}', 'Windows tool running': 'Windows aracı çalışıyor',
  '{n} packages can be removed': '{n} paket kaldırılabilir', 'Windows recommends a cleanup.': 'Windows temizlik öneriyor.', 'Windows does not recommend a cleanup now.': 'Windows şu an temizlik önermiyor.',
  'Measure the component store?': 'Bileşen deposu ölçülsün mü?', 'Windows’ own DISM tool measures the component store. Nothing is deleted. Needs admin.': 'Windows’un kendi DISM aracı bileşen deposunu ölçer. Hiçbir şey silinmez. Yönetici izni istenir.',
  'Clean Windows Update leftovers?': 'Windows Update artıkları temizlensin mi?', 'Remove the previous Windows installation?': 'Eski Windows kurulumu silinsin mi?', 'Clear the Delivery Optimization cache?': 'Teslim İyileştirme önbelleği temizlensin mi?',
  'Windows’ own DISM tool will clean old update components. Needs admin and can take a while. Installed updates stay removable.': 'Windows’un kendi aracı (DISM) eski güncelleme bileşenlerini temizleyecek. Yönetici izni istenir, uzun sürebilir. Yüklü güncellemeler kaldırılabilir kalır.',
  'Windows Disk Cleanup will remove only ‘Previous Windows installations’ and ‘Temporary setup files’. **You will no longer be able to go back to the previous Windows version.**': 'Windows Disk Temizleme yalnızca ‘Önceki Windows kurulumları’ ve ‘Geçici kurulum dosyaları’nı silecek. **Bundan sonra önceki Windows sürümüne geri dönemezsiniz.**',
  'Windows’ download-sharing cache will be cleared with Windows’ own command (admin).': 'Windows’un indirme paylaşım önbelleği Windows’un kendi komutuyla silinecek (yönetici).',
  'Continue': 'Devam et', 'Analysis done.': 'Analiz bitti.', '{size} freed': '{size} boşaldı', 'Done. Windows reported no freed space.': 'Bitti. Windows boşalan alan bildirmedi.',
  // speed-up
  'Game settings': 'Oyun ayarları', '{k} of {n} on': '{n} ayarın {k} tanesi açık',
  'Power plan, Game Mode, Game Bar captures, animations and background apps in one click. The old values are saved first.': 'Güç planı, Oyun Modu, Game Bar kayıtları, animasyonlar ve arka plan uygulamaları tek tıkla. Önce eski değerler kaydedilir.',
  'Apply game settings': 'Oyun ayarlarını uygula', 'Undo all': 'Hepsini geri al', 'All game settings are on.': 'Tüm oyun ayarları açık.',
  'Apply game settings?': 'Oyun ayarları uygulansın mı?', 'Gamer settings will be applied: {list}. Old values are saved; ‘Undo all’ brings them back.': 'Oyun ayarları uygulanacak: {list}. Eski değerler kaydedilir; ‘Hepsini geri al’ ile geri dönebilirsiniz.',
  'Put everything back?': 'Her şey eski haline dönsün mü?', 'Every setting changed here goes back to the value it had before ({n} settings).': 'Burada değiştirilen her ayar önceki değerine döner ({n} ayar).',
  'Power plan': 'Güç planı', 'High performance': 'Yüksek performans', 'Ultimate Performance': 'Nihai performans', 'Power saver': 'Güç tasarrufu', 'Balanced': 'Dengeli', 'High': 'Yüksek', 'Ultimate': 'Nihai', 'Active: {name}': 'Etkin: {name}',
  'High keeps the CPU clock up. Ultimate also stops power saving for disks and USB; it is meant for desktops.': 'Yüksek, işlemci hızını yüksek tutar. Nihai ayrıca disk ve USB güç tasarrufunu da kapatır; masaüstü bilgisayarlar içindir.',
  'Game Mode': 'Oyun Modu', 'Windows gives the game priority and holds back Windows Update installs while you play.': 'Windows oyuna öncelik verir ve oynarken Windows Update kurulumlarını bekletir.',
  'Turn off Xbox Game Bar captures (incl. background recording)': 'Xbox Game Bar kayıtlarını kapat (arka plan kaydı dahil)', 'Background recording costs FPS. Game Bar itself stays.': 'Arka plan kaydı FPS düşürür. Game Bar’ın kendisi kalır.',
  'Turn off animations only': 'Animasyonları kapat (yalnızca animasyonlar)', 'Window and taskbar animations. Font smoothing and thumbnails stay.': 'Pencere ve görev çubuğu animasyonları. Yazı yumuşatma ve küçük resimler kalır.',
  'Turn off background apps (this user)': 'Arka plan uygulamalarını kapat (bu kullanıcı)', 'Store apps stop running in the background for this user.': 'Store uygulamaları bu kullanıcı için arka planda çalışmaz.',
  'Windows 11 may ignore this switch; change background permission per app in Settings > Apps.': 'Windows 11 bu anahtarı yok sayabilir; arka plan iznini Ayarlar > Uygulamalar’dan uygulama başına değiştirin.',
  'Hardware-accelerated GPU scheduling (restart needed)': 'Donanım hızlandırmalı GPU zamanlaması (yeniden başlatma gerekir)', 'Needed for DLSS Frame Generation on RTX 40 cards.': 'RTX 40 kartlarda DLSS Kare Oluşturma için gerekir.',
  'Fast Startup (info)': 'Hızlı Başlatma (bilgi)', 'When on, Shut down is not a full shutdown; use Restart for driver issues.': 'Açıkken ‘Kapat’ tam kapanma değildir; sürücü sorunlarında ‘Yeniden başlat’ kullanın.',
  'Needs admin': 'Yönetici gerekli', 'Restart needed': 'Yeniden başlatma gerekir', 'Old value saved': 'Eski değer kayıtlı', 'Not supported on this PC': 'Bu bilgisayarda desteklenmiyor', 'Not in the one-click set': 'Tek tık setinde değil',
  'Change GPU scheduling?': 'GPU zamanlaması değişsin mi?', 'GPU scheduling will change. Needs admin, takes effect after a restart.': 'GPU zamanlaması değişecek. Yönetici izni ister ve yeniden başlatınca etkinleşir.',
  'Change': 'Değiştir', 'Apply': 'Uygula', 'Put back': 'Geri al', '{n} settings applied': '{n} ayar uygulandı', '{n} settings put back': '{n} ayar geri alındı', 'Nothing to change.': 'Değişecek bir şey yok.',
  'Takes effect after a restart.': 'Yeniden başlatınca etkinleşir.', 'Saved.': 'Kaydedildi.', 'Some settings could not be changed.': 'Bazı ayarlar değiştirilemedi.',
  'Reading settings…': 'Ayarlar okunuyor…',
  // health
  'Checking disks, memory and updates… this takes a few seconds.': 'Diskler, bellek ve güncellemeler kontrol ediliyor… birkaç saniye sürer.',
  'Check again': 'Yeniden kontrol et', 'Checked at {time}': 'Kontrol: {time}', 'Nothing needs attention.': 'İlgilenmeniz gereken bir şey yok.',
  'Disk {target} does not look healthy. Back up what is on it.': '{target} diski sağlıklı görünmüyor. Üzerindekileri yedekleyin.',
  'Drive {target} is almost full.': '{target} sürücüsü neredeyse dolu.', 'Drive {target} is getting full.': '{target} sürücüsünde yer azalıyor.',
  'Memory is {p} % used.': 'Bellek %{p} dolu.', 'Windows is waiting for a restart.': 'Windows yeniden başlatma bekliyor.', 'The last Windows update was {n} days ago.': 'Son Windows güncellemesi {n} gün önce yapıldı.',
  'Free up space': 'Yer aç', 'Disks': 'Diskler', 'Drives': 'Sürücüler', 'Memory': 'Bellek', 'Updates': 'Güncellemeler',
  'Healthy': 'Sağlıklı', 'Warning': 'Uyarı', 'Unhealthy': 'Sağlıksız', 'Unknown': 'Bilinmiyor',
  'Temperature': 'Sıcaklık', 'Wear': 'Yıpranma', 'Read errors': 'Okuma hatası', 'Admin needed to read this.': 'Bunu okumak için yönetici gerekli.',
  '{free} free of {size}': '{size} içinde {free} boş', 'used': 'dolu', 'Biggest programs in memory': 'Bellekte en büyük programlar',
  'Last update': 'Son güncelleme', '{n} days ago': '{n} gün önce', 'Restart': 'Yeniden başlatma', 'Waiting: {why}': 'Bekliyor: {why}', 'Not needed': 'Gerekmiyor', 'never seen': 'görülmedi',
  'Windows components': 'Windows bileşenleri', 'Computer name change': 'Bilgisayar adı değişikliği', 'File moves': 'Dosya taşıma',
  'from Windows Update history': 'Windows Update geçmişinden', 'from installed hotfixes': 'kurulu düzeltmelerden',
});
const PC = { apps: null, appsErr: null, q: '', kind: 'all', sort: 'name', sel: new Set(), silent: false, job: null, result: null, left: null, leftBusy: false,
  junk: null, junkSel: null, junkBusy: false, steamAll: false, admin: null, dism: null, boost: null, boostBusy: false, health: null };
const pf = (s, o) => String(t(s)).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : m));
async function pcApi(method, p, body) {
  try {
    const r = await fetch('/api/pccare/' + p, { method, headers: { 'x-token': TOKEN, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
    let j = {}; try { j = await r.json(); } catch {} if (!j || typeof j !== 'object') j = {}; j.__code = r.status; return j;
  } catch { return { ok: false, code: 'failed', __code: 0 }; }
}
// tiny DOM builder: strings become text nodes, so server data can never become markup
function h(tag, a, ...kids) {
  const e = document.createElement(tag);
  if (a) for (const [k, v] of Object.entries(a)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on') && typeof v === 'function') e[k] = v; else if (k === 'checked' || k === 'value') e[k] = v; else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(9)) if (c != null && c !== false) e.append(c instanceof Node ? c : String(c));
  return e;
}
const rich = (s) => String(s).split('**').map((p, i) => (i % 2 ? h('b', null, p) : p));
const svgI = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = d; return s; };   // fixed icon markup only
const IC = { lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', warn: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.5"/>' };
const pcNum = (v, d = 0) => nf(v, d);
const pct = (v) => (LANG === 'tr' ? '%' + pcNum(v) : pcNum(v) + ' %');   // Turkish writes the sign first
const pcDate = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); if (!m) return '—'; return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(LANG === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
const pcOn = (id) => { const p = $('p-' + id); return !!(p && p.classList.contains('on')); };
const LAUNCH_NAME = { 'steam.exe': 'Steam', 'epicgameslauncher.exe': 'Epic Games', 'battle.net.exe': 'Battle.net', 'agent.exe': 'Battle.net', 'eadesktop.exe': 'EA app', 'ealauncher.exe': 'EA app' };
const appNames = (list) => [...new Set((list || []).map((x) => LAUNCH_NAME[String(x).toLowerCase()] || String(x)))].join(', ');
const PC_ERR = { uac_declined: 'Admin permission was declined; nothing changed.', app_running: 'Close {apps} first.', still_installed: 'The program is still installed (the uninstaller may have been cancelled).',
  no_quiet: 'No silent uninstall for this program; use normal uninstall.', unsupported_uninstaller: 'Unrecognised uninstaller; remove it from Windows Settings > Apps.', missing_uninstaller: 'Its uninstaller is missing; remove it from Windows Settings > Apps.',
  protected: 'System/runtime component: protected.', link: 'Skipped for safety.', in_use_by_other_app: 'Skipped for safety.', outside_root: 'Skipped for safety.', bad_depth: 'Skipped for safety.', not_recyclable: 'Skipped for safety.',
  cancelled: 'Cancelled.', no_recycle_bin: 'No Recycle Bin on this drive; skipped.', not_found: 'Not found; the list was old. Refresh it.', unknown: 'Could not check the result.', access_denied: 'Access denied; skipped.',
  partly: 'Only part of it was moved (files in use).', busy: 'Another job is still running. Wait for it to finish.', scan_expired: 'The list is out of date. Scan again.', already_gone: 'Already gone.',
  windows_only: 'This works only on Windows.', 'main-only': 'Only the main window on this PC can use this.' };
const pcErr = (r) => pf(PC_ERR[(r && (r.code || r.error))] || 'Could not do that.', { apps: appNames(r && r.apps) });
const pcGate = (r) => (r && (r.code === 'windows_only' || r.error === 'main-only') ? h('div', { class: 'note pc-gate' }, svgI(IC.info), t(PC_ERR[r.code || r.error])) : null);
const pcSpin = (txt) => h('div', { class: 'tl-run' }, h('span', { class: 'spin' }), txt);
const sizeCell = (bytes, denied) => (bytes == null ? '—' : (denied ? t('at least') + ' ' : '') + fmtB(bytes));

function pcDlg({ title, body, ok, danger, onOk }) {
  const prev = document.activeElement, id = 'pcdlg' + Date.now();
  const close = () => { d.remove(); try { prev && prev.focus && prev.focus(); } catch {} };
  const cB = h('button', { class: 'sec sm', type: 'button', onclick: close }, t('Cancel'));
  const oB = h('button', { class: danger ? 'danger' : '', type: 'button', onclick: () => { close(); onOk(); } }, ok);
  const d = h('div', { class: 'mdlg pcdlg', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id },
    h('div', null, h('h3', { id }, title), h('div', { class: 'pcd-b' }, body), h('div', { class: 'row2' }, cB, oB)));
  d.onclick = (e) => { if (e.target === d) close(); };
  d.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } if (e.key === 'Tab') { const f = [cB, oB]; const i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); } };
  document.body.append(d); (danger ? cB : oB).focus();
}
const nameList = (names, max = 6) => h('ul', { class: 'pcd-l', translate: 'no' }, names.slice(0, max).map((n) => h('li', null, n)), names.length > max ? h('li', { class: 'more' }, pf('and {n} more', { n: names.length - max })) : null);

/* ---- shared: dry run, confirm, then the Recycle Bin (leftovers and extra cleanup) ---- */
async function pcRecycle(groups, after, label) {
  let count = 0, total = 0; const skipped = [], go = [];
  for (const g of groups) {
    if (!g.ids.length) continue;
    const r = await pcApi('POST', 'recycle', { scanId: g.scanId, ids: g.ids, dryRun: true });
    if (!r.results) { toast(pcErr(r)); if (r.code === 'scan_expired' && after) after(); return; }
    const good = r.results.filter((x) => x.ok && x.wouldMoveBytes != null);
    skipped.push(...r.results.filter((x) => !x.ok));
    if (good.length) go.push({ scanId: g.scanId, ids: good.map((x) => x.id) });
    count += good.length; total += good.reduce((s, x) => s + (x.wouldMoveBytes || 0), 0);
  }
  if (!count) { toast(skipped.length ? pcErr(skipped[0]) : 'Nothing to move.'); return; }
  const why = [...new Set(skipped.map(pcErr))].join(' ');
  pcDlg({ title: t('Move to the Recycle Bin?'), danger: true, ok: pf('Move {size} to the Recycle Bin', { size: fmtB(total) }),
    body: [h('p', null, pf('{count} items, {size}, will move to the Recycle Bin. The space is freed when you empty the bin.', { count: pcNum(count), size: fmtB(total) })),
      nameList(go.flatMap((g) => g.ids.map((id) => (label && label(g.scanId, id)) || id))),
      skipped.length ? h('p', { class: 'warnt' }, pf('{n} will be skipped: {why}', { n: skipped.length, why })) : null],
    onOk: async () => {
      let moved = 0; const fails = [];
      for (const g of go) { const r = await pcApi('POST', 'recycle', { scanId: g.scanId, ids: g.ids, confirm: true }); moved += +r.movedBytes || 0; if (r.results) fails.push(...r.results.filter((x) => !x.ok)); else fails.push(r); }
      toast(moved ? pf('{size} moved to the Recycle Bin', { size: fmtB(moved) }) + (fails.length ? ' ' + pcErr(fails[0]) : '') : fails.length ? pcErr(fails[0]) : 'Nothing to move.');
      after && after();
    } });
}

/* ================= Apps: list, uninstall one at a time, then leftovers ================= */
async function apLoad() {
  PC.apps = null; PC.appsErr = null; PC.appsBusy = true; if (pcOn('apps')) renderCare('apps');
  const r = await pcApi('GET', 'apps'); PC.appsBusy = false;
  if (r.ok && Array.isArray(r.apps)) { PC.apps = r.apps; const ids = new Set(r.apps.map((a) => a.id)); PC.sel.forEach((id) => { if (!ids.has(id)) PC.sel.delete(id); }); } else PC.appsErr = r;
  if (pcOn('apps')) renderCare('apps');
}
const PROT = { runtime: 'Runtime: protected', system: 'Windows part: protected', driver: 'Driver: protected', 'no-remove': 'Cannot be removed' };
function apView() {
  const q = PC.q.trim().toLocaleLowerCase(LANG), loc = LANG === 'tr' ? 'tr' : 'en';
  let L = PC.apps.filter((a) => (PC.kind === 'all' || a.kind === PC.kind) && (!q || String(a.name || '').toLocaleLowerCase(LANG).includes(q) || String(a.publisher || '').toLocaleLowerCase(LANG).includes(q)));
  const byName = (a, b) => String(a.name || '').localeCompare(String(b.name || ''), loc, { sensitivity: 'base' });
  L.sort(PC.sort === 'size' ? (a, b) => (b.sizeBytes ?? -1) - (a.sizeBytes ?? -1) || byName(a, b) : PC.sort === 'date' ? (a, b) => String(b.installDate || '').localeCompare(String(a.installDate || '')) || byName(a, b) : byName);
  return L;
}
function apRow(a) {
  const prot = !!a.protected, on = PC.sel.has(a.id);
  const cb = prot ? h('span', { class: 'ap-lock', title: t('System/runtime component: protected.') }, svgI(IC.lock))
    : h('input', { type: 'checkbox', 'data-bs': '1', checked: on, 'aria-label': a.name || '', onchange: (e) => { e.target.checked ? PC.sel.add(a.id) : PC.sel.delete(a.id); apFill(); } });
  return h('label', { class: 'ap-row' + (prot ? ' lock' : '') + (on ? ' sel' : '') },
    cb,
    h('span', { class: 'ap-n', translate: 'no' }, h('b', { title: a.name || '' }, a.name || '—'), h('small', { title: a.publisher || '' }, a.publisher || '')),
    h('span', { class: 'ap-tag' }, prot ? h('em', { class: 'lk' }, t(PROT[a.protectReason] || 'Cannot be removed')) : a.kind === 'appx' ? h('em', null, t('Store')) : a.scope === 'user' ? h('em', { class: 'u' }, t('For this user')) : null),
    h('span', { class: 'ap-v', translate: 'no', title: a.version || '' }, a.version || ''),
    h('span', { class: 'ap-d' }, pcDate(a.installDate)),
    h('span', { class: 'ap-s' }, a.sizeBytes != null ? fmtB(a.sizeBytes) : '—'));
}
function apFill() {   // the list and the action bar; the toolbar (search box) stays so typing keeps focus
  const reg = $('apReg'); if (!reg || !PC.apps) return;
  const L = apView(), sel = PC.apps.filter((a) => PC.sel.has(a.id)), quiet = sel.filter((a) => a.hasQuiet).length;
  const head = h('div', { class: 'ap-row ap-hd', 'aria-hidden': 'true' }, h('span'), h('span', null, t('Name')), h('span'), h('span', null, t('Version')), h('span', null, t('Install date')), h('span', { class: 'ap-s' }, t('Size')));
  const list = L.length ? h('div', { class: 'ap-list' }, head, L.map(apRow)) : h('div', { class: 'note' }, t('No program matches the search.'));
  const sw = h('label', { class: 'ap-sil' + (sel.length ? '' : ' dim') }, h('span', { class: 'xsw' }, h('input', { type: 'checkbox', checked: PC.silent, disabled: !sel.length, onchange: (e) => { PC.silent = e.target.checked; } }), h('em')),
    h('span', null, h('b', null, t('Silent')), sel.length ? h('small', null, pf('no windows; {k} of {n} support it', { k: quiet, n: sel.length })) : h('small', null, t('no windows'))));
  const act = h('div', { class: 'tl-act' }, h('span', null, h('b', null, pf('{n} selected', { n: sel.length }))), sw, h('span', { class: 'sp' }),
    h('button', { class: 'danger', disabled: !sel.length, onclick: apAsk }, sel.length ? pf('Uninstall {n}', { n: sel.length }) : t('Uninstall')));
  reg.replaceChildren(list, act);
}
function apAsk() {
  const sel = PC.apps.filter((a) => PC.sel.has(a.id) && !a.protected); if (!sel.length) return;
  const noQ = PC.silent ? sel.filter((a) => !a.hasQuiet) : [];
  pcDlg({ title: t('Uninstall programs?'), danger: true, ok: pf('Uninstall {n}', { n: sel.length }),
    body: [h('p', null, rich(pf('**{n} programs will be uninstalled** one at a time, each with its own uninstaller. Silent mode shows no windows. Continue?', { n: sel.length }))),
      nameList(sel.map((a) => a.name || a.id)), noQ.length ? h('p', { class: 'warnt' }, pf('{n} of them have no silent uninstall and will be skipped. Run them again without silent mode.', { n: noQ.length })) : null],
    onOk: async () => {
      const ids = sel.map((a) => a.id), silent = PC.silent;
      const r = await pcApi('POST', 'apps/uninstall', { ids, silent, confirm: true });
      if (r.__code === 409 && r.jobId) { toast(pcErr(r)); PC.job = { id: r.jobId, state: 'running', progress: {}, silent }; renderCare('apps'); return apPoll(); }
      if (!r.ok || !r.jobId) return toast(pcErr(r));
      PC.job = { id: r.jobId, state: 'running', progress: { index: 0, total: ids.length }, silent }; PC.result = null; PC.left = null; renderCare('apps'); apPoll();
    } });
}
async function apPoll() {
  if (!PC.job) return;
  const j = await pcApi('GET', 'job?id=' + encodeURIComponent(PC.job.id));
  if (j.state === 'running') { PC.job = { ...PC.job, ...j }; if (pcOn('apps')) renderCare('apps'); setTimeout(apPoll, 1200); return; }
  const res = j.state === 'done' && j.result ? j.result : { ok: false, results: [] };
  PC.job = null; PC.result = res; PC.sel.clear(); PC.left = []; PC.leftBusy = true; if (pcOn('apps')) { renderCare('apps'); $('right').scrollTop = 0; }
  for (const x of (res.results || []).filter((x) => x.removed)) {
    const r = await pcApi('POST', 'apps/leftovers', { id: x.id });
    if (r.ok && r.items && r.items.length) PC.left.push({ name: (r.app && r.app.name) || x.name || '', scanId: r.scanId, items: r.items, sel: new Set(r.items.filter((i) => i.preselect && !i.large).map((i) => i.id)) });
  }
  PC.leftBusy = false; apLoad();
}
const KIND = { installDir: 'Install folder', appData: 'App data', startMenu: 'Start menu' };
function apResult(el) {
  const R = PC.result, res = R.results || [];
  const rows = res.map((x) => h('div', { class: 'ar-row ' + (x.ok ? 'ok' : 'bad') }, svgI(x.ok ? IC.ok : IC.x), h('b', { translate: 'no' }, x.name || x.id),
    h('span', null, x.ok ? t('Removed') + (x.helperStillRunning ? '. ' + t('Its helper may still be running in the background.') : '') : pcErr(x))));
  const box = [h('div', { class: 'ar-head' }, h('h3', { class: 'pc-h' }, t('Uninstall result')), h('span', { class: 'sp' }), h('button', { class: 'sec sm', onclick: () => { PC.result = null; PC.left = null; renderCare('apps'); $('right').scrollTop = 0; } }, t('Back to the list'))),
    h('div', { class: 'ar-list' }, rows)];
  if (PC.leftBusy) box.push(pcSpin(t('Looking for leftovers…')));
  else if (res.some((x) => x.removed)) {
    const G = PC.left || [], all = G.flatMap((g) => g.items);
    if (!all.length) box.push(h('div', { class: 'note' }, t('No leftovers found.')));
    else {
      const selB = G.reduce((s, g) => s + g.items.filter((i) => g.sel.has(i.id)).reduce((a, i) => a + (i.bytes || 0), 0), 0);
      box.push(h('p', { class: 'tl-lead lf-lead' }, pf('Uninstall finished. Found {size} of leftovers. Selected items go to the Recycle Bin (can be restored).', { size: fmtB(all.reduce((s, i) => s + (i.bytes || 0), 0)) })));
      for (const g of G) box.push(h('div', { class: 'lf-g' }, h('h4', { translate: 'no' }, g.name), g.items.map((i) => h('label', { class: 'lf-row' + (i.large ? ' large' : '') },
        h('input', { type: 'checkbox', 'data-bs': '1', checked: g.sel.has(i.id), 'aria-label': i.path, onchange: (e) => { e.target.checked ? g.sel.add(i.id) : g.sel.delete(i.id); renderCare('apps'); } }),
        h('span', { class: 'lf-k' }, t(KIND[i.kind] || 'App data')),
        h('span', { class: 'lf-p', translate: 'no', title: i.path }, i.path),
        h('span', { class: 'lf-s' }, sizeCell(i.bytes, i.denied), i.large ? h('small', { class: 'warnt' }, t('over 2 GB: check it first')) : null)))));
      box.push(h('div', { class: 'tl-act' }, h('span', null, t('Selected') + ': ', h('b', null, fmtB(selB))), h('span', { class: 'sp' }),
        h('button', { class: 'danger', disabled: !selB && !G.some((g) => g.sel.size), onclick: () => pcRecycle(G.map((g) => ({ scanId: g.scanId, ids: [...g.sel] })), () => { PC.left = []; PC.result = null; renderCare('apps'); $('right').scrollTop = 0; }, (sid, id) => { const g = G.find((x) => x.scanId === sid), i = g && g.items.find((x) => x.id === id); return i ? i.path : null; }) }, pf('Move {size} to the Recycle Bin', { size: fmtB(selB) }))));
    }
  }
  el.replaceChildren(...box);
}
function careApps(el) {
  if (!PC.apps && !PC.appsBusy && !PC.appsErr) { apLoad(); }
  if (PC.job) {
    const p = PC.job.progress || {}, i = (p.index || 0) + 1, n = p.total || 1;
    el.replaceChildren(h('div', { class: 'ap-job' }, h('div', { class: 'tl-run' }, h('span', { class: 'spin' }), h('b', null, pf('Uninstalling {i} of {n}', { i: Math.min(i, n), n })), p.current ? h('span', { class: 'ap-cur', translate: 'no' }, p.current) : null),
      h('div', { class: 'mi-rule ap-rule', style: '--mic:var(--sig)' }, h('i', { style: `width:${Math.min(100, (((p.index || 0)) / n) * 100).toFixed(1)}%` })),
      PC.job.silent ? null : h('p', { class: 'tl-lead' }, t('Finish each uninstaller window that opens. ATG Panel waits for it.'))));
    return;
  }
  if (PC.result) return apResult(el);
  if (PC.appsErr) { el.replaceChildren(pcGate(PC.appsErr) || h('div', { class: 'note' }, pcErr(PC.appsErr), ' ', h('button', { class: 'sec sm', onclick: apLoad }, t('Try again')))); return; }
  if (!PC.apps) { el.replaceChildren(pcSpin(t('Reading installed programs… this takes a few seconds.'))); return; }
  const cnt = (k) => PC.apps.filter((a) => k === 'all' || a.kind === k).length;
  const total = PC.apps.reduce((s, a) => s + (a.sizeBytes || 0), 0);
  const search = h('input', { type: 'text', role: 'searchbox', class: 'ap-q', placeholder: t('Search programs'), 'aria-label': t('Search programs'), value: PC.q, oninput: (e) => { PC.q = e.target.value; apFill(); } });
  const seg = h('div', { class: 'pc-seg', role: 'group' }, [['all', 'All'], ['win32', 'Desktop'], ['appx', 'Microsoft Store']].map(([k, n]) =>
    h('button', { type: 'button', class: PC.kind === k ? 'on' : '', 'aria-pressed': String(PC.kind === k), onclick: () => { PC.kind = k; renderCare('apps'); } }, t(n), h('small', null, cnt(k)))));
  const sort = h('label', { class: 'tl-sel' }, h('span', null, t('Sort')), h('select', { onchange: (e) => { PC.sort = e.target.value; apFill(); } }, [['name', 'Name'], ['size', 'Size'], ['date', 'Install date']].map(([v, n]) => h('option', { value: v, selected: PC.sort === v }, t(n)))));
  el.replaceChildren(h('div', { class: 'tl-in ap-bar' }, search, seg, sort, h('button', { class: 'sec', onclick: apLoad }, t('Refresh'))),
    h('div', { class: 'ap-sum' }, pf('{n} programs, {size} reported by the programs', { n: PC.apps.length, size: fmtB(total) })), h('div', { id: 'apReg' }));
  apFill();
}

/* ================= Extra cleanup (second section of the Cleanup tab) ================= */
const JK = { dism: ['Windows Update leftovers (component store)', 'Old update parts Windows keeps. Windows’ own DISM tool cleans them; installed updates stay removable.'],
  windowsOld: ['Previous Windows installation', 'Left after a big Windows upgrade. Windows Disk Cleanup removes it; after that you cannot go back.'],
  deliveryOptimization: ['Delivery Optimization cache', 'Update files Windows shares with other PCs. Cleared with Windows’ own command.'],
  epicCache: ['Epic launcher web cache', 'Web pages the launcher saved. It downloads them again.'], battlenetCache: ['Battle.net cache', 'Web pages the launcher saved. It downloads them again.'], eaCache: ['EA app cache', 'Web pages the launcher saved. It downloads them again.'],
  nvidiaInstaller: ['Old NVIDIA driver installer files', 'Unpacked setup files left after a driver install.'], nvidiaDownloader: ['NVIDIA downloaded driver packages', 'Driver packages the NVIDIA app downloaded. Not selected: you may want one to go back to.'],
  steamShader: ['Steam shader cache', 'Games build it again; the first minutes of the next start can stutter.'], packageCache: ['Installer Package Cache', 'Keep it: programs need it to repair and uninstall. Shown for information only.'] };
const JK_ORDER = ['dism', 'windowsOld', 'deliveryOptimization', 'nvidiaInstaller', 'nvidiaDownloader', 'epicCache', 'battlenetCache', 'eaCache', 'steamShader', 'packageCache'];
async function jkScan() {
  PC.junkBusy = true; jkRender();
  const r = await pcApi('GET', 'junk'); PC.junkBusy = false; PC.junk = r;
  if (r.ok && r.items) { const keep = PC.junkSel; PC.junkSel = new Set(r.items.filter((i) => i.action === 'recycle' && (keep ? keep.has(i.id) : i.preselect)).map((i) => i.id)); }
  jkRender();
}
function jkRender() { const el = $('jkSec'); if (el) careJunk(el); }
const ADMIN_TXT = {
  'dism-analyze': ['Measure the component store?', 'Windows’ own DISM tool measures the component store. Nothing is deleted. Needs admin.', 'Analyze', false],
  'dism-cleanup': ['Clean Windows Update leftovers?', 'Windows’ own DISM tool will clean old update components. Needs admin and can take a while. Installed updates stay removable.', 'Clean', true],
  'windows-old': ['Remove the previous Windows installation?', 'Windows Disk Cleanup will remove only ‘Previous Windows installations’ and ‘Temporary setup files’. **You will no longer be able to go back to the previous Windows version.**', 'Clean', true],
  'do-cache': ['Clear the Delivery Optimization cache?', 'Windows’ download-sharing cache will be cleared with Windows’ own command (admin).', 'Clean', true] };
function jkAdmin(task) {
  const [title, txt, ok, danger] = ADMIN_TXT[task];
  pcDlg({ title: t(title), danger, ok: t(ok), body: h('p', null, rich(t(txt))), onOk: async () => {
    const r = await pcApi('POST', 'junk/admin', { task, confirm: true });
    if (!r.jobId) return toast(pcErr(r));
    if (r.__code === 409) toast(pcErr(r));
    PC.admin = { id: r.jobId, task: r.__code === 409 ? null : task, t0: Date.now() }; jkRender(); jkPoll();
  } });
}
async function jkPoll() {
  if (!PC.admin) return;
  const j = await pcApi('GET', 'job?id=' + encodeURIComponent(PC.admin.id));
  if (j.state === 'running') { jkRender(); setTimeout(jkPoll, 1500); return; }
  const task = PC.admin.task; PC.admin = null; const r = j.result || { ok: false };
  if (!r.ok) { toast(pcErr(r)); jkRender(); return; }
  if (task === 'dism-analyze') { PC.dism = r.before; toast('Analysis done.'); jkRender(); return; }
  if (task === 'dism-cleanup') PC.dism = r.after || null;
  toast(r.freedBytes ? pf('{size} freed', { size: fmtB(r.freedBytes) }) : 'Done. Windows reported no freed space.'); jkScan();
}
function careJunk(el) {
  if (!PC.junk && !PC.junkBusy) { jkScan(); }
  const head = [h('h3', { class: 'pc-h' }, t('Extra cleanup')), h('p', { class: 'tl-lead' }, t('Windows’ own tools and game launcher caches. Files go to the Recycle Bin; Windows tools ask for admin permission.'))];
  const J = PC.junk;
  if (!J || PC.junkBusy && !J.items) { el.replaceChildren(...head, pcSpin(t('Scanning…'))); return; }
  if (!J.ok || !J.items) { el.replaceChildren(...head, pcGate(J) || h('div', { class: 'note' }, pcErr(J))); return; }
  const S = PC.junkSel, busy = !!PC.admin, rows = [];
  const by = {}; J.items.forEach((i) => (by[i.cat] = by[i.cat] || []).push(i));
  const txt = (cat) => JK[cat] || [cat, ''];
  const tick = (i, small) => h('input', { type: 'checkbox', 'data-bs': small ? '1' : null, checked: S.has(i.id), 'aria-label': i.game || t(txt(i.cat)[0]), onchange: (e) => { e.target.checked ? S.add(i.id) : S.delete(i.id); jkRender(); } });
  const closeTag = (i) => (i.requiresClosed && i.requiresClosed.length ? h('span', { class: 'jk-tag' }, pf('{apps} must be closed', { apps: appNames(i.requiresClosed) })) : h('span'));
  const sizeEl = (bytes, denied, small) => h('span', { class: 'cl-s' + (bytes == null ? ' na' : '') }, denied && !bytes ? '—' : sizeCell(bytes, denied), small ? h('small', null, small) : null);
  for (const cat of JK_ORDER) {
    const L = by[cat]; if (!L) continue; const [name, desc] = txt(cat);
    if (cat === 'dism' || cat === 'windowsOld' || cat === 'deliveryOptimization') {
      const i = L[0], tasks = cat === 'dism' ? ['dism-analyze', 'dism-cleanup'] : [cat === 'windowsOld' ? 'windows-old' : 'do-cache'];
      const missing = cat === 'windowsOld' && i.exists === false, running = PC.admin && tasks.includes(PC.admin.task);
      let size;
      if (cat === 'dism') { const D = PC.dism; size = D && D.actualSize != null ? h('span', { class: 'cl-s' }, fmtB(D.actualSize), D.reclaimablePackages != null ? h('small', null, pf('{n} packages can be removed', { n: D.reclaimablePackages })) : null) : sizeEl(null, 0, t('measured by analysis')); }
      else size = missing ? h('span', { class: 'cl-s na' }, t('Not on this PC')) : sizeEl(i.bytes, i.denied, i.denied ? t('needs admin to measure') : '');
      const act = running ? h('span', { class: 'jk-run' }, h('span', { class: 'spin' }), t('Windows tool running'), ' ', h('b', null, mmss(Date.now() - PC.admin.t0)))
        : h('span', { class: 'jk-btns' }, tasks.map((k) => h('button', { class: 'sec sm', disabled: busy || missing, onclick: () => jkAdmin(k) }, t(ADMIN_TXT[k][2]))));
      const D = PC.dism, sub = cat === 'dism' && D ? (D.recommended === true ? t('Windows recommends a cleanup.') : D.recommended === false ? t('Windows does not recommend a cleanup now.') : null) : null;
      rows.push(h('div', { class: 'jk-row adm' + (missing ? ' dim' : '') }, h('i', { class: 'jk-ic', title: t('Needs administrator') }, svgI(IC.shield)), h('span', { class: 'cl-t' }, h('b', null, t(name)), h('small', null, t(desc), sub ? ' ' + sub : '')), size, act));
    } else if (cat === 'packageCache') {
      const b = L.reduce((s, i) => s + (i.bytes || 0), 0), dn = L.reduce((s, i) => s + (i.denied || 0), 0);
      rows.push(h('div', { class: 'jk-row info' }, h('i', { class: 'jk-ic' }, svgI(IC.info)), h('span', { class: 'cl-t' }, h('b', null, t(name)), h('small', null, t(desc))), sizeEl(b, dn), h('span')));
    } else if (cat === 'steamShader') {
      const sorted = [...L].sort((a, b) => (b.bytes || 0) - (a.bytes || 0)), shown = PC.steamAll ? sorted : sorted.slice(0, 5), allOn = L.every((i) => S.has(i.id)), some = L.some((i) => S.has(i.id));
      const gcb = h('input', { type: 'checkbox', checked: allOn, 'aria-label': t(name), onchange: (e) => { L.forEach((i) => (e.target.checked ? S.add(i.id) : S.delete(i.id))); jkRender(); } }); void some;
      rows.push(h('label', { class: 'jk-row' }, gcb, h('span', { class: 'cl-t' }, h('b', null, t(name)), h('small', null, t(desc))), sizeEl(L.reduce((s, i) => s + (i.bytes || 0), 0), 0, pf('{n} games', { n: L.length })), closeTag(L[0])));
      rows.push(h('div', { class: 'jk-sub' }, shown.map((i) => h('label', { class: 'jk-g' }, tick(i, true), h('span', { translate: i.game ? 'no' : null, title: i.path }, i.game || pf('Steam game {id}', { id: i.appid || '?' })), h('b', null, fmtB(i.bytes || 0)))),
        L.length > 5 ? h('button', { class: 'lnk jk-more', type: 'button', onclick: () => { PC.steamAll = !PC.steamAll; jkRender(); } }, PC.steamAll ? t('Show fewer') : pf('Show all {n}', { n: L.length })) : null));
    } else for (const i of L) rows.push(h('label', { class: 'jk-row' }, tick(i), h('span', { class: 'cl-t' }, h('b', null, t(name)), h('small', null, t(desc), ' ', h('span', { class: 'jk-path', translate: 'no', title: i.path }, i.path))), sizeEl(i.bytes, i.denied), closeTag(i)));
  }
  const selB = J.items.filter((i) => S.has(i.id)).reduce((s, i) => s + (i.bytes || 0), 0);
  el.replaceChildren(...head, h('div', { class: 'tl-list' }, rows), h('div', { class: 'tl-act' }, h('span', { class: 'sp' }),
    h('button', { class: 'sec', disabled: PC.junkBusy, onclick: jkScan }, PC.junkBusy ? t('Scanning…') : t('Scan again')),
    h('button', { class: 'danger', disabled: !S.size || PC.junkBusy || !!PC.admin, onclick: () => pcRecycle([{ scanId: J.scanId, ids: [...S].filter((id) => J.items.some((i) => i.id === id)) }], jkScan, (sid, id) => { const i = J.items.find((x) => x.id === id); return i ? (i.cat === 'steamShader' ? t(txt(i.cat)[0]) + ': ' + (i.game || pf('Steam game {id}', { id: i.appid || '?' })) : t(txt(i.cat)[0])) : null; }) }, pf('Move {size} to the Recycle Bin', { size: fmtB(selB) }))));
}
const mmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
setInterval(() => { if (PC.admin && $('jkSec') && document.querySelector('.jk-run')) jkRender(); }, 1000);

/* ================= Speed up ================= */
const BOOST = { gameMode: ['Game Mode', 'Windows gives the game priority and holds back Windows Update installs while you play.'], gameDvr: ['Turn off Xbox Game Bar captures (incl. background recording)', 'Background recording costs FPS. Game Bar itself stays.'],
  animations: ['Turn off animations only', 'Window and taskbar animations. Font smoothing and thumbnails stay.'], backgroundApps: ['Turn off background apps (this user)', 'Store apps stop running in the background for this user.'],
  hags: ['Hardware-accelerated GPU scheduling (restart needed)', 'Needed for DLSS Frame Generation on RTX 40 cards.'], fastStartup: ['Fast Startup (info)', 'When on, Shut down is not a full shutdown; use Restart for driver issues.'] };
async function bsLoad() { PC.boostBusy = true; if (pcOn('boost')) renderCare('boost'); const r = await pcApi('GET', 'boost'); PC.boostBusy = false; PC.boost = r; if (pcOn('boost')) renderCare('boost'); }
function bsDone(r, okMsg) {
  if (r && r.state) PC.boost = r.state;
  const bad = r && (r.ok === false) && ((r.admin && r.admin.code) || (r.user && r.user.code) || r.code);
  if (r && r.ok === false) toast(bad ? pcErr({ code: bad }) : 'Some settings could not be changed.'); else if (r && r.reboot) toast('Takes effect after a restart.'); else if (okMsg) toast(okMsg);
  renderCare('boost');
}
async function bsSet(body, okMsg) { PC.boostBusy = true; renderCare('boost'); const r = await pcApi('POST', 'boost/set', body); PC.boostBusy = false; if (!r.state && !r.ok) { toast(pcErr(r)); renderCare('boost'); return; } bsDone(r, okMsg || 'Saved.'); }
function careBoost(el) {
  if (!PC.boost && !PC.boostBusy) { bsLoad(); }
  const B = PC.boost;
  if (!B) { el.replaceChildren(pcSpin(t('Reading settings…'))); return; }
  if (!B.ok || !B.items) { el.replaceChildren(pcGate(B) || h('div', { class: 'note' }, pcErr(B), ' ', h('button', { class: 'sec sm', onclick: bsLoad }, t('Try again')))); return; }
  const I = Object.fromEntries(B.items.map((i) => [i.id, i])), set = B.items.filter((i) => i.inGamerSet), onN = set.filter((i) => i.on).length, busy = PC.boostBusy;
  const label = (id) => (id === 'power' ? t('Power plan') : t(BOOST[id][0]));
  const ticks = h('div', { class: 'bs-ticks', 'aria-hidden': 'true' }, set.map((i) => h('i', { class: i.on ? 'on' : '' })));
  const hero = h('div', { class: 'bs-hero' }, h('div', { class: 'bs-ht' }, h('div', { class: 'bs-k' }, h('b', null, onN), h('span', null, '/ ' + set.length)), ticks),
    h('div', { class: 'bs-hx' }, h('h3', null, t('Game settings')), h('p', null, t('Power plan, Game Mode, Game Bar captures, animations and background apps in one click. The old values are saved first.'))),
    h('div', { class: 'bs-hb' }, h('button', { class: 'sec', disabled: busy || !(B.saved && B.saved.length), onclick: () => pcDlg({ title: t('Put everything back?'), ok: t('Undo all'), body: h('p', null, pf('Every setting changed here goes back to the value it had before ({n} settings).', { n: B.saved.length })),
      onOk: async () => { PC.boostBusy = true; renderCare('boost'); const r = await pcApi('POST', 'boost/undo', { confirm: true }); PC.boostBusy = false; bsDone(r, pf('{n} settings put back', { n: r.restored || 0 })); } }) }, t('Undo all')),
    h('button', { disabled: busy || onN === set.length, onclick: () => { const off = set.filter((i) => !i.on).map((i) => label(i.id)); pcDlg({ title: t('Apply game settings?'), ok: t('Apply'), body: [h('p', null, pf('Gamer settings will be applied: {list}. Old values are saved; ‘Undo all’ brings them back.', { list: off.join(', ') }))],
      onOk: async () => { PC.boostBusy = true; renderCare('boost'); const r = await pcApi('POST', 'boost/apply', { confirm: true, includeHags: false }); PC.boostBusy = false; bsDone(r, r.changed ? pf('{n} settings applied', { n: r.changed }) : 'Nothing to change.'); } }); } }, onN === set.length ? t('All game settings are on.') : t('Apply game settings'))));
  const tags = (i) => [i.admin ? h('em', null, t('Needs admin')) : null, i.saved ? h('em', { class: 'sv' }, t('Old value saved')) : null, !i.inGamerSet && i.kind !== 'info' ? h('em', { class: 'mu' }, t('Not in the one-click set')) : null];
  const rows = [];
  const P = I.power;
  if (P) {
    const plans = P.plans || [], act = plans.find((p) => p.active), known = act ? act.known : null;
    const pick = (k) => { if (busy) return; if (k === 'balanced') bsSet({ id: 'power', on: false }); else bsSet({ id: 'power', plan: k }); };
    const seg = h('div', { class: 'pc-seg', role: 'radiogroup', 'aria-label': t('Power plan') }, [['balanced', 'Balanced'], ['high', 'High'], ['ultimate', 'Ultimate']].map(([k, n]) =>
      h('button', { type: 'button', role: 'radio', 'aria-checked': String(known === k), class: known === k ? 'on' : '', disabled: busy, onclick: () => { if (known !== k) pick(k); } }, t(n))));
    rows.push(h('div', { class: 'bs-row' + (P.on ? ' on' : '') }, h('span', { class: 'bs-st' }), h('span', { class: 'cl-t' }, h('b', null, t('Power plan')), h('small', null, t('High keeps the CPU clock up. Ultimate also stops power saving for disks and USB; it is meant for desktops.')),
      h('span', { class: 'bs-tags' }, act ? h('em', { class: 'mu', translate: 'no' }, pf('Active: {name}', { name: planName(act) })) : null, tags(P))), seg));
  }
  for (const id of ['gameMode', 'gameDvr', 'animations', 'backgroundApps', 'hags']) {
    const i = I[id]; if (!i) continue; const unsup = id === 'hags' && i.supported === false;
    const sw = h('label', { class: 'xsw', title: unsup ? t('Not supported on this PC') : null }, h('input', { type: 'checkbox', checked: !!i.on, disabled: busy || unsup, 'aria-label': label(id), onchange: (e) => {
      const on = e.target.checked; e.target.checked = !on;
      if (id === 'hags') pcDlg({ title: t('Change GPU scheduling?'), ok: t('Change'), body: h('p', null, t('GPU scheduling will change. Needs admin, takes effect after a restart.')), onOk: () => bsSet({ id, on, confirm: true }) });
      else bsSet({ id, on });
    } }), h('em'));
    rows.push(h('div', { class: 'bs-row' + (i.on ? ' on' : '') }, h('span', { class: 'bs-st' }), h('span', { class: 'cl-t' }, h('b', null, label(id)), h('small', null, t(BOOST[id][1]), i.note === 'win11-ignored' ? h('span', { class: 'warnt' }, ' ' + t('Windows 11 may ignore this switch; change background permission per app in Settings > Apps.')) : null),
      h('span', { class: 'bs-tags' }, unsup ? h('em', { class: 'mu' }, t('Not supported on this PC')) : null, tags(i))), sw));
  }
  const F = I.fastStartup;
  if (F) rows.push(h('div', { class: 'bs-row info' }, h('i', { class: 'jk-ic' }, svgI(IC.info)), h('span', { class: 'cl-t' }, h('b', null, t(BOOST.fastStartup[0])), h('small', null, t(BOOST.fastStartup[1]))), h('span', { class: 'bs-val' }, F.on == null ? '—' : t(F.on ? 'On' : 'Off'))));
  el.replaceChildren(hero, h('div', { class: 'bs-list' + (busy ? ' busy' : '') }, rows));
}

/* ================= Health (read only) ================= */
async function hlLoad() { PC.health = { busy: true }; if (pcOn('health')) renderCare('health'); PC.health = await pcApi('GET', 'health'); if (pcOn('health')) renderCare('health'); }
const LV = { ok: 'ok', warn: 'warn', bad: 'bad', unknown: 'unk', low: 'warn', critical: 'bad' };
function hlWarn(w, H) {
  const lvl = w.level === 'critical' || w.level === 'bad' ? 'bad' : 'warn';
  let txt, act = null;
  if (w.code === 'disk_health') txt = pf('Disk {target} does not look healthy. Back up what is on it.', { target: w.target || '' });
  else if (w.code === 'low_space') { txt = pf(w.level === 'critical' ? 'Drive {target} is almost full.' : 'Drive {target} is getting full.', { target: w.target || '' }); act = h('button', { class: 'sec sm', onclick: () => { TOOLS.tab = 'clean'; showSettingsPage('tools'); } }, t('Free up space')); }
  else if (w.code === 'ram_high') txt = pf('Memory is {p} % used.', { p: H.memory ? Math.round(H.memory.usedPct) : '?' });
  else if (w.code === 'reboot_pending') txt = t('Windows is waiting for a restart.');
  else if (w.code === 'updates_old') txt = pf('The last Windows update was {n} days ago.', { n: w.days ?? H.daysSinceUpdate ?? '?' });
  else txt = w.code;
  return h('div', { class: 'hl-w ' + lvl }, svgI(IC.warn), h('span', null, txt), act);
}
/* Windows writes plan names in the language of Windows ("Dengeli"), so an English page would show Turkish. Known plan GUIDs (the server marks them in `known`) are named by the page's own language. */
const PLAN_NAMES = { balanced: 'Balanced', high: 'High performance', ultimate: 'Ultimate Performance', saver: 'Power saver' };
const planName = (p) => (p && p.known && PLAN_NAMES[p.known] ? t(PLAN_NAMES[p.known]) : (p && p.name) || '');
const nil = (v, f) => (v == null ? h('span', { class: 'pc-na', title: t('Admin needed to read this.') }, '—') : f(v));
const HEALTH_W = { Healthy: 'Healthy', Warning: 'Warning', Unhealthy: 'Unhealthy' };
function careHealth(el) {
  if (!PC.health) { hlLoad(); }
  const H = PC.health;
  if (!H || H.busy) { el.replaceChildren(pcSpin(t('Checking disks, memory and updates… this takes a few seconds.'))); return; }
  if (!H.ok) { el.replaceChildren(pcGate(H) || h('div', { class: 'note' }, pcErr(H), ' ', h('button', { class: 'sec sm', onclick: hlLoad }, t('Try again')))); return; }
  const at = H.at ? new Date(H.at).toLocaleTimeString(LANG === 'tr' ? 'tr-TR' : 'en-GB', { hour: '2-digit', minute: '2-digit' }) : '';
  const W = H.warnings || [];
  const top = h('div', { class: 'hl-top' }, W.length ? h('div', { class: 'hl-ws' }, W.map((w) => hlWarn(w, H))) : h('div', { class: 'hl-w ok' }, svgI(IC.ok), h('span', null, t('Nothing needs attention.'))),
    h('div', { class: 'hl-re' }, h('span', null, pf('Checked at {time}', { time: at })), h('button', { class: 'sec sm', onclick: hlLoad }, t('Check again'))));
  const disks = h('section', { class: 'hl-c' }, h('h3', { class: 'pc-h' }, t('Disks')), (H.disks || []).map((d) => h('div', { class: 'hl-dk ' + (LV[d.level] || 'unk') },
    h('i', { class: 'dot' }), h('span', { class: 'hl-dn', translate: 'no' }, h('b', { title: d.name || '' }, d.name || '—'), h('small', null, [d.media, d.bus, d.sizeBytes ? fmtB(d.sizeBytes) : null].filter((x) => x && x !== 'Unspecified').join(', '))),
    h('span', { class: 'hl-st' }, t(HEALTH_W[d.health] || 'Unknown')),
    h('span', { class: 'hl-kv' }, h('small', null, t('Temperature')), nil(d.temperatureC, (v) => h('b', null, pcNum(v) + ' °C'))),
    h('span', { class: 'hl-kv' }, h('small', null, t('Wear')), nil(d.wearPct, (v) => h('b', null, pct(v)))),
    h('span', { class: 'hl-kv' }, h('small', null, t('Read errors')), nil(d.readErrors, (v) => h('b', { class: v > 0 ? 'warnt' : '' }, pcNum(v)))))));
  const vols = h('section', { class: 'hl-c' }, h('h3', { class: 'pc-h' }, t('Drives')), (H.volumes || []).map((v) => { const used = v.sizeBytes ? (1 - v.freeBytes / v.sizeBytes) * 100 : 0;
    return h('div', { class: 'hl-vol ' + (LV[v.level] || 'ok') }, h('span', { class: 'hl-vn', translate: 'no' }, h('b', null, v.drive || ''), h('small', { title: v.label || '' }, v.label || '')),
      h('span', { class: 'dvbar' }, h('i', { style: `width:${Math.max(0, Math.min(100, used)).toFixed(1)}%` })), h('span', { class: 'hl-vf' }, pf('{free} free of {size}', { free: fmtB(v.freeBytes), size: fmtB(v.sizeBytes) }))); }));
  const M = H.memory || {};
  const mem = h('section', { class: 'hl-c' }, h('h3', { class: 'pc-h' }, t('Memory')),
    h('div', { class: 'hl-mem' + (M.usedPct >= 90 ? ' hi' : '') }, h('b', null, pct(M.usedPct || 0)), h('span', null, t('used') + ', ' + fmtB((M.totalBytes || 0) - (M.freeBytes || 0)) + ' / ' + fmtB(M.totalBytes || 0))),
    h('div', { class: 'mi-rule', style: '--mic:var(--ram)' }, h('i', { style: `width:${Math.min(100, M.usedPct || 0)}%` })),
    h('h4', { class: 'hl-sub' }, t('Biggest programs in memory')),
    h('div', { class: 'hl-top5' }, (M.top || []).slice(0, 8).map((p) => h('div', { class: 'hl-p' }, h('span', { translate: 'no', title: p.name || '' }, p.name || '—', p.count > 1 ? h('small', null, ' ×' + p.count) : null), h('b', null, fmtB(p.bytes || 0))))));
  const RS = { cbs: 'Windows components', wu: 'Windows Update', rename: 'File moves', computerName: 'Computer name change' }, Pn = H.pending || {};
  const upd = h('section', { class: 'hl-c' }, h('h3', { class: 'pc-h' }, t('Updates')),
    h('div', { class: 'hl-kvr' }, h('span', null, t('Last update')), h('b', { class: H.daysSinceUpdate > 45 ? 'warnt' : '' }, H.lastUpdate ? pcDate(H.lastUpdate) : t('never seen')), h('small', null, H.daysSinceUpdate != null ? pf('{n} days ago', { n: H.daysSinceUpdate }) + ', ' : '', t(H.lastUpdateSource === 'hotfix' ? 'from installed hotfixes' : 'from Windows Update history'))),
    h('div', { class: 'hl-kvr' }, h('span', null, t('Restart')), h('b', { class: Pn.required ? 'warnt' : '' }, Pn.required ? pf('Waiting: {why}', { why: (Pn.reasons || []).map((r) => t(RS[r] || r)).join(', ') }) : t('Not needed'))));
  el.replaceChildren(top, h('div', { class: 'hl-grid' }, h('div', null, disks, vols), h('div', null, mem, upd)));
}

function renderCare(id) {
  const el = $('p-' + id); if (!el) return;
  if (!LIVE) { el.replaceChildren(h('div', { class: 'note' }, t('Open ATG Panel itself to use the PC tools (this page was opened as a file).'))); if (id === 'boost') readyInsert(el); return; }
  try { ({ apps: careApps, boost: careBoost, health: careHealth })[id](el); } catch (e) { console.warn('pccare render', e); }
  if (id === 'boost') readyInsert(el);
}
window.renderCare = renderCare;
document.getElementById('lang') && document.getElementById('lang').addEventListener('change', () => setTimeout(() => { ['apps', 'boost', 'health'].forEach((id) => { if (pcOn(id)) renderCare(id); }); }, 160));
