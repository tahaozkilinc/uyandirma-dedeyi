# Uyandırma Dedeyi

Dede uyuyor, iş çok. Karagöz gölge oyunu tarzında, tek parmakla ve internetsiz oynanan iOS oyunu: 4 perde, 24 bölüm, 12 rüya, 50 uyanış repliği.

- `web/`: oyunun tamamı (Canvas + WebAudio, bağımlılık ve derleme adımı yok). Denemek için `web/index.html` dosyasını tarayıcıda açın.
- `ios/`: Swift kabuğu (WKWebView, Core Haptics, kayıt). `ios/UyandirmaDedeyi.xcodeproj` Xcode'da açılır; Signing altında takımınızı seçin, gerekiyorsa paket kimliğini değiştirin.
- `web/js/levels.js`: bölümler, eşyalar, rüyalar. Yeni bölüm eklemek için tek dosya.

Testler (son üçü Playwright ister):

    node tests/bot.js      # 24 bölümü üç oyuncu tipiyle oynar, dengeyi denetler
    node tests/e2e.js      # gerçek dokunuşla uçtan uca akış
    node tests/audio.js    # her sesi işleyip seviyesini ölçer
    node tests/ikon.js     # uygulama ikonunu yeniden üretir

Yazı tipleri Rakkas ve Alegreya Sans, SIL Open Font License ile dağıtılır (`web/fonts/`). Diğer tüm çizim ve sesler bu depodaki kodla üretilir.
