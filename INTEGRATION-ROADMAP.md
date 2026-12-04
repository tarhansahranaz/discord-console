# Canlı entegrasyon yol haritası

## Bu sürüm
- OAuth2 Authorization Code flow (`identify guilds`)
- OAuth state doğrulaması
- AES-256-GCM ile şifrelenmiş HttpOnly oturum çerezi
- Discord kullanıcısı ve yönetilebilir sunucu listesini alma
- Vercel serverless API

## Sonraki aşamalar
- Sunucu seçimi ve botun sunucuya davet edilmesi
- Bot tabanlı kanal, rol, üye ve moderasyon API'leri
- Yetki kontrolü ve denetim kayıtları
- PostgreSQL ile kalıcı ayarlar ve işlem geçmişi
- Melody için sürekli çalışan Discord Gateway/voice worker ve paylaşılan kuyruk
- Voice Insight: görünür bot, katılımcı bilgilendirmesi ve açık onay

Vercel serverless fonksiyonları sürekli açık Discord Gateway veya ses botu worker'ının yerine geçmez. Uzun çalışan bot süreçleri ayrı bir worker hosting ortamında çalıştırılmalıdır.
