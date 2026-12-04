# Discord Console — v2 arayüz ve entegrasyon başlangıcı

Bu paket, mevcut koyu Discord Console tasarımını koruyan etkileşimli web arayüzü güncellemesidir.

## Bu sürümde
- Örnek FiveM Roleplay / Community / Novain Hub sunucuları kaldırıldı.
- Gerçek Discord sunucusu verisi yokken boş/bağlantı bekleyen durum gösterilir.
- Genel Bakış, Moderasyon, Müzik Botu, Bot Yönetimi, Ses Analiz Sistemi ve Ayarlar arasında gezinme bulunur.
- Sunucu ekleme ve Discord OAuth2 bağlantı akışları için açıklamalı arayüzler eklendi.
- Bot ekleme taslakları, bot detayları ve Voice Insight onay akışı arayüzü eklendi.
- Mobil uyumlu yönetim kartları ve modal pencereler eklendi.

## Önemli: canlı entegrasyon henüz kurulmadı
Bu statik frontend Discord'a giriş yapmaz, gerçek sunucu/kanal/üye verisi çekmez, moderasyon API çağrısı yapmaz ve ses oynatmaz. Arayüzdeki yerel taslaklar Discord'da bot oluşturmaz. Bunların canlı olması için güvenli backend, Discord Developer Portal uygulaması, OAuth2, bot uygulamaları ve çalışan bot worker'ı gerekir.

## Discord OAuth2 için sonraki teknik kurulum
1. Discord Developer Portal'da uygulama oluştur.
2. OAuth2 redirect URI tanımla.
3. Client ID, Client Secret, bot token ve session secret değerlerini sadece backend ortam değişkenlerinde sakla.
4. Backend üzerinden OAuth2 authorization-code akışı ve oturum yönetimi kur.
5. Discord REST API çağrılarını sunucu tarafında yetki kontrolüyle yap.
6. Bot Gateway ve ses worker'larını Vercel frontend'den ayrı, sürekli çalışan bir servis üzerinde çalıştır.

## Güvenlik
- Bot token'ı, Client Secret veya session secret'ı frontend koduna, GitHub deposuna ya da sohbet mesajına koyma.
- Discord davet URL'si sunucu yönetim yetkisi sağlamaz. Yönetim için OAuth2 kimliği, kullanıcı yetkileri ve bot izinleri gerekir.
- Voice Insight gizli dinleme yapmaz. Ses kanalında görünür olur; katılımcılar bilgilendirilir ve gerekli onay olmadan kayıt/transkripsiyon başlatılmaz.

## Vercel'e yükleme
`index.html` ve `README.md` dosyalarını GitHub deposunun kök dizinine yükleyip commit et. Vercel GitHub bağlantısı otomatik deployment başlatır.
