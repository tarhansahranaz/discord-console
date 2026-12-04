# Discord Console — OAuth2 ilk canlı bağlantı paketi

Bu paket, Vercel üzerinde Discord OAuth2 Authorization Code akışını ve oturum açan kullanıcının yönetme yetkisi bulunan sunucularının listesini etkinleştirir.

## Bu sürümde gerçekten çalışanlar
- Discord OAuth2 giriş yönlendirmesi (`/api/auth/discord/login`)
- OAuth callback ve `state` doğrulaması (`/api/auth/discord/callback`)
- Şifrelenmiş, HttpOnly, Secure oturum çerezi
- Oturum bilgisi (`/api/auth/me`)
- Kullanıcının yönetebildiği sunucuları listeleme (`/api/discord/guilds`)
- Oturum kapatma (`/api/auth/logout`)
- Dashboard ve sol menüde gerçek sunucu listesini gösterme

## 1. GitHub'a yükleme
ZIP'i bilgisayarında aç. İçindeki `index.html`, `api` klasörü, `vercel.json`, `.env.example`, `README.md` ve `INTEGRATION-ROADMAP.md` dosyalarını GitHub deposunun kök dizinine yükle; `index.html` dosyasının üzerine yaz. ZIP dosyasını doğrudan yükleme.

## 2. Vercel Environment Variables
Vercel > discord-console projesi > Settings > Environment Variables bölümünde şu değişkenleri ekle:

- `DISCORD_CLIENT_ID`: Developer Portal'daki Client ID
- `DISCORD_CLIENT_SECRET`: Developer Portal'daki Client Secret (gizli tut)
- `DISCORD_REDIRECT_URI`: `https://discord-console-pearl.vercel.app/api/auth/discord/callback`
- `SESSION_SECRET`: En az 32 karakterlik rastgele gizli değer

`SESSION_SECRET` üretmek için terminalde `openssl rand -base64 48` kullanabilirsin. Bu değerleri HTML'e, GitHub'a veya sohbete yazma.

Environment Variables kaydedildikten sonra yeniden deployment yap (Deployments > son deployment > Redeploy) veya GitHub'a yeni commit gönder.

## 3. Discord Developer Portal
OAuth2 > General > Redirects bölümüne şu adresi birebir ekle:

`https://discord-console-pearl.vercel.app/api/auth/discord/callback`

Scope olarak `identify` ve `guilds` seçilir. Herkese Açık İstemci kapalı kalır. Client Secret resetlenmez; sadece Vercel Environment Variables'a girilir.

## 4. Test
Siteyi açıp "Discord hesabını bağla" butonuna tıkla. Discord izin ekranında onay ver. Geri döndüğünde kullanıcı profilin ve yönetme yetkisi bulunan sunucuların görünmelidir.

## Sınırlar
Bu OAuth2 paketi kullanıcı kimliğini ve yönetilebilir sunucu listesini getirir. Henüz kanalları/üyeleri düzenlemez, mesaj silmez, moderasyon yapmaz ve bot eklemez. Bu işlemler için ayrı bot uygulaması, botun sunucuya eklenmesi, bot izinleri, backend API uçları ve yetki denetimleri gerekir.

Bot token'ı, Client Secret veya SESSION_SECRET hiçbir zaman GitHub deposuna ya da frontend'e konmaz.
