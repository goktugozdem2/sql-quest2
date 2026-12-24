# Tasarım incelemesi — ses kaydı "Dessert More" (49 dk), 2026-12-16

Kaynak: kurucunun 49 dakikalık ses kaydı (bir tasarımcıyla birlikte uygulama
turu), yerel whisper large-v3-turbo ile Türkçe yazıya döküldü. Ham ses ve metin
repoda değil.
Bir tasarımcı arkadaşın uygulamayı kullanıcı gibi gezip yorum yapıyor.
Ekran görüntüsü yok; "şurası/burası" denen yerler aşağıda en olası ekrana
göre yazıldı, emin olmadıklarım (?) ile işaretli.

## A. Genel — her ekrana uyan kurallar (en çok tekrar edilenler)

1. **Çok sıkışık, çok küçük.** "Klostrofobik oldum", "45 yaşında bir yazılımcı
   için bu site çok zor". Alanlar dar, satır araları dar, iki kolon her şeyi
   daraltıyor. Daha ferah, daha geniş.
2. **Yazılar küçük.** 11 px → en az 12–13 px. Aynı ekranda bir yazı küçük bir
   yazı büyük; boyutlar dengesiz.
3. **Çok renk.** "Unicorn kusmuş gibi." Mavi, yeşil, gradient karışmış (bir
   kısmı Claude'a bir kısmı başka araca yaptırıldığı için). Kural:
   - 3 renk: **mor (ana) · sarı (aksiyon) · yeşil (başarı)**; kırmızı sadece
     hata; uyarı sarı, hata kırmızı, başarı yeşil ("trafik ışığı").
   - Mavi yok. Gradient yok, düz renk.
   - Her yerde mor kullanmak zorunda değilsin; koyu tonlarla da gidilir.
4. **Emoji değil ikon.** "Emoji bunlar ikon değil." Minimalist çizgi ikonlar;
   şu anki ikonlar "2010'lar, çipleşmiş". İkonları da azalt: "her yerde ikon,
   göz yoruyor".
5. **Hover her tıklanabilir şeyde olsun, sarı.** Neyin tıklanabilir olduğu
   görünmüyor; tıklanamayan şey tıklanabilir gibi duruyor.
6. **Hizalama.** Kutuların içindeki yazılar ortalı değil (2–3 px sağda);
   boşluklar eşit değil; "+" butonları üstle hizasız. Padding sabit olsun,
   içerik zıplamasın.
7. **Sadeleştir.** "Gereksiz kalabalık." Fazla açıklama metni, fazla bilgi.
   Gereksiz cümleleri sil (örnek: "Click the button anywhere outside to
   continue" — "ne gerek var buna").
8. **Kolay gezinme.** "Tık tık tık gidebilecek yollar." Üst menü/sekmeler
   kaydırınca da erişilebilir (sabit) olsun; sayfa çok uzun, yukarı çıkmak
   zor. Her yerde geri dönüş yolu olsun (sol üstte "geri", sadece "Quit"
   değil).
9. Başlıklar/isimler baş harfi büyük (Title Case), küçük harf etiketler yok.

## B. Ekran ekran

### İlk giriş / onboarding / seviye ölçme (placement)
- Çok kalabalık, tek sayfa yorucu → **iki sayfaya böl**, daha sade.
- 3 seçenekten birini seçince geri dönüp değiştirmenin yolu yok (yanlışlıkla
  seçilen geri alınamıyor).
- Kilitli sonraki adımlar seçilebilir gibi duruyor (satır seçimi hissi) →
  kilitli olduğu belli olsun.
- Sürükle-bırak sorusu anlaşılmıyor: **tek kolon, seçenekler üstte, bırakma
  alanı altta.** Yazı boyutları dengesiz.
- Çıkan pop-up çok dar ve yazısı ortalı değil (sağa kaymış).

### Learning Path
- Konular sürekli açıklanıyor; o alanı **aç-kapa (akordeon) menü** yap,
  istersen açarsın. Alan genişler, yazılar büyür, ferahlar.
- İlerleme çubuğunda mavi/yeşil karışıyor (mavi = "şu an buradasın", yeşil =
  bitti) — mavi marka rengi değil.

### Challenge (soru) ekranı
- "Read HR table before writing SQL" satırı: tablo/veri adı **sarı ve baş
  harfi büyük** olsun ("Read **HR** table…", "**E-commerce Data**"), göz
  direkt yakalasın. Padding sabit, zıplamasın.
- Sonuç karşılaştırma: eşleşince bir şey gösterme; **eşleşmiyorsa kırmızıya
  dönsün.**
- Adımlar 1-2-3-4 sıralı, satırları daralt ki scroll gerekmesin; "next" ile
  geçsin.
- Kutuları biraz büyüt; alt başlıkları italik yap (başlıktan ayrışsın).
  **Yapıldı (2026-12-23):** 1 Read the Question · 2 Write Your Query ·
  3 Check the Result · 4 Next Question. Geniş ekranda soru solda, editör
  yanında: Submit 1440×900'de 1.219. pikselden 655'e çıktı ve 1024×720'de de
  ilk ekranda. "4 Next Question" sonucun hemen altında. Tekrar eden Table
  Schema kartı kalktı, beş büyük buton tek sade satır oldu, alt başlıklar
  italik, kutular geniş ekranda 20 px dolgulu. Telefonda sıra aynı, tek kolon.
- Yıldızlar (favori?) tıklanınca büyümesin, sadece içi dolsun.
  **Yapıldı (2026-12-21):** uygulamada tıklanabilir yıldız yok (⭐'lar A2/A2b'de
  çizgi ikon oldu); kural genel uygulandı: üzerine gelince ya da tıklanınca
  hiçbir şey büyümüyor. Yedi `hover:scale` kaldırıldı (challenge kartları,
  hata çipleri, speed-run kartları ve butonları, geri bildirim butonu);
  geri bildirim butonu artık sarıya dönüyor. Kural DESIGN.md'de ("Nothing
  grows").
- "+" ile direkt içine giriliyor, geri dönüş yok.
- Can sistemi (3 can) — "ölüyor muyum?" Oyun kalıntısı; kafa karıştırıyor (?).
  **Yapıldı (2026-12-21):** ölçüldü, hiçbir şey can düşürmüyordu; her yüklemede
  3'e kuruluyor, hiç azalmıyordu. Başlıktaki üç kalp herkes için kaldırıldı
  (state, kayıt alanı ve çizim de); seri ve XP duruyor.

### Challenges listesi ve filtreler
- **Şirket filtresi ürünün asıl satış noktası, gömülmüş.** En üste/öne al.
  "Ana özelliğin, asıl satman gereken yer burası."
- **Sektörler de önemli, gizlenmiş.**
- Şirket seçimi açılır liste (dropdown) olsun; 25–30 şirketten sonra önce
  sektöre göre (ör. finans) adım adım filtre gerekir.
- Fikir: "derdini anlat, sana ona göre sorular getireyim" diye bir yapay zekâ
  filtresi.

### Skillmap (yetenek radarı)
- Yerleşimi ve boyutu kötü; ilk girişte hiçbir şey göstermiyor. **İkili blok:
  büyük ve anlaşılır** radar + yanında açıklama; altına diğer kartlar.

### Interview (mock) ekranı
- Soru alanı çok daraltılmış; düzen 2-2-2-2 gibi dengeli bloklar.
  **Yapıldı (2026-12-23):** mock'ta soru ve tablolar solda, editör, sonuç ve
  beklenen çıktı sağda; pencere 1.152'den 1.280 piksele genişledi, tablolar
  artık küçük kutuda kaymıyor, ipucu sorunun hemen altında. Mock listesi geniş
  ekranda ikişer kart (1440×900'de sayfa 3.445'ten 2.663 piksele, ilk kart
  795'ten 605'e). İlk denemeden önce boş sayılar ve ikinci "ücretsiz dene"
  kutusu görünmüyor; telefonda sayılar 2-2.
- "1 completed" yazıyor ama hangisini bitirdiğim belli değil; bitmemiş olanı
  bitmiş sayıyor olabilir (?) — kontrol edilmeli.
  **Yapıldı (2026-12-21):** doğruydu. Ücretsiz soruların önizlemesi ve
  yalnız yanlışların tekrarı (retry) da "tamamlandı" sayılıyordu; 2 soruluk
  bir retry'ı doğru yapan mock'u geçmiş görünüyordu. Artık yalnız gerçek
  oturumlar sayılıyor (`mockSittings`); Recent Attempts retry'ı ve
  önizlemeyi adıyla gösteriyor.

### Paylaşım / sosyal
- Sosyal ikonlar (X, LinkedIn, YouTube, Reddit) uydurma: **gerçek logolarını
  marka kurallarına göre** kullan; X artık bu logo değil. Çalışıp
  çalışmadığından da emin değil.
  **Yapıldı (2026-12-21):** X, Reddit ve WhatsApp butonlarında gerçek logolar
  (simple-icons, CC0; X siyah, eski mavi Twitter rengi gitti); LinkedIn için
  logo yok (simple-icons'tan LinkedIn'in isteğiyle kaldırılmış), kurucunun
  kararıyla "LinkedIn" yazısı (çanta ikonu ve "in" yazısı gitti). Uygulamada
  YouTube paylaşımı yok. Logolar `data.js`'te, `app.js`'e bayt eklemiyor.
  Butonlar çalışıyor: dördü de `share_clicked` yazıyor (Copy maddesindeki
  rakamlar).
- Bir yerdeki "copy" butonunu kaldır — "kullanmıyorlar".
  **Karar (2026-12-21, kurucu): kalıyor.** Veri tersini söyledi: paylaşım
  şeridinde Copy en çok kullanılan seçenekti (Eylül'den beri 10 tıklama / 8
  kişi; LinkedIn 9, Reddit 4, X 2). Hard çözüm kartı hiç ölçülmüyordu; artık
  `share_clicked {shareKind: 'hard_solve'}` yazıyor. Okuma 2027-01-20.
- Bir ikon telefondan konmuş gibi duruyor, değiştir.
  Büyük olasılıkla 𝕏 emojisiydi (telefon klavyesinden gelen karakter); artık
  yok.
- Bir panel kapatıp tekrar açınca hep aynı yere dönüyor (?).

## C. Ürün ve büyüme fikirleri (tasarım değil)

1. **Kitle seviyesi verisi topla.** İlk adımlarda (deneme sırasında) junior /
   mid / senior / lead mi, yeni mezun mu deneyimli mi öğren; çoğunluk hangi
   seviyedeyse arayüzü ona göre sadeleştir. "Deneyimli biri zaten bu kadar
   mülakatla uğraşmaz."
2. **Kayıttan sonra aboneliğe geçiş zayıf.** "1000 kişi geldi, SEO'dan
   yakaladım, subscriber olsun istiyorum." Öneri: test/ilk 2–3 dersten sonra
   abonelik iste; ilk saat/ilk adımlar ücretsiz deneme.
3. **Canlı sesli yapay zekâ mülakatı** — "en etkili şey, henüz yok". Ses
   dalgası arayüzü (insan karakteri yok), soruyu sesli soruyor, cevaba göre
   puanlıyor. Kredi başına ücret fikri (ör. $1 = yarım saat).
4. **SEO uzmanı** lazım (kurucunun notu).

## D. Yapılanlar
- 2026-12-15/16, #727: ana sayfada şirket linklerinde sarı hover, "Choose
  annual" sarı, Skillmap paragrafında kalın vurgular.
- 2026-12-16, pass A (agent/design-pass-a): `DESIGN.md` kuralları (mor · sarı ·
  yeşil; mavi yok; gradient yok; 12 px taban; emoji değil ikon; sarı hover);
  uygulamada mavi/camgöbeği/indigo/pembe → mor, teal/emerald → yeşil,
  gradient → düz renk, 12 px altı → 12 px, 30 günlük yolun hafta renkleri
  mor; `tests/design-rules.test.js`. Bilerek dokunulmayanlar: SQL sözdizimi
  renkleri (marka), yazdırılan sertifika/paylaşım kartı şablonları, seviye
  atlama ışığı (kazanma anı).

## E. Sıradakiler (önerilen sıra)
1. ~~**A1b — turuncu ve amber elle.**~~ Yapıldı (2026-12-16): seri, skor ve
   uyarılar sarı; yanlış cevap ve eşleşmeyen sonuç kırmızı; filtre, seçim,
   başlık, buton mor. Ölçek olarak kalanlar: şifre gücü, zorluk merdiveni.
2. ~~**A2 — emoji → çizgi ikon.**~~ Yapıldı (2026-12-16): ikon yükleyicisi
   düzeltildi (Lucide 1.x ikonları büyük harfle tutuyor; uygulamadaki bütün
   ikonlar boş çiziliyordu), JSX ve i18n metinlerinde emoji kalmadı.
   İlk merge (#736) geri alındı (#738): smoke testi kilitli satırı "🔒 Pro"
   yazısından buluyordu. Testler artık `data-testid` / `data-nav-tab` ile
   buluyor; kilit rozeti çizgi ikonlu ve zorluk yazısının üstüne binmiyor.
   **Kural:** arayüz metnini değiştiren her adımda PR'dan önce
   `npm run smoke` yerelde çalışır.
   ~~**A2b — kalanlar.**~~ Yapıldı (2026-12-18): değer olarak tutulan emoji'ler
   (seviye, rozet, başarı, arketip, sektör, hedef, milestone, menü etiketi)
   `<Glyph>` ile çizgi ikon olarak çiziliyor (tek eşleme tablosu
   `EMOJI_ICON`); veri cümlelerindeki emoji'ler silindi. Paylaşım görseli ve
   sosyal paylaşım metni arayüz değil, bırakıldı.
3. **A3 — sarı hover uygulamada.** Link ve metin butonları (ana sayfada var).
4. **B1 — şirket filtresi öne**, sektör görünür, şirket seçimi açılır liste.
5. **B2 — onboarding iki sayfaya**, seçimi geri alma, kilitli adımlar
   seçilebilir görünmesin, sürükle-bırak tek kolon.
6. **B3 — Skillmap ikili blok**, Learning Path akordeon, "Read HR table"
   satırında sarı tablo adı, eşleşmeyen sonuç kırmızı.
7. **B4 — gezinme**: sabit üst menü, her ekranda geri yolu, "Click … anywhere
   outside" gibi gereksiz cümleler çıkar.
8. ~~Hizalama turu (2–3 px kaymalar) her B adımında ekran ekran.~~ Yapıldı
   (2026-12-21, A6): önizlemede ölçüldü. Metin içindeki ikonlar 2,3 px
   yukarıdaydı (0,3 px'e indi); "All" çipinde görünmeyen mor nokta yazıyı
   sağa itiyordu; çiplerde ikon-yazı aralığı eşitlendi; telefonda üç ana
   sekme aynı yükseklikte ve başlıklar aynı hizada. "+" butonu uygulamada
   bulunamadı, hangi ekran olduğu kurucuya soruldu.
