# VELOSHOP — Premium Velosipedlar Internet-Do‘koni

**VELOSHOP** — HTML5, CSS3, Vanilla JavaScript hamda **Vercel Serverless Functions (`/api/order`)** asosida qurilgan, 168 xil original velosiped katalogi, savatcha, 3 til (O‘zbek, English, Русский), Kun/Tun rejimi va xavfsiz Telegram Bot buyurtma tizimiga ega to‘liq internet-do‘kon.

---

## Loyiha Tuzilishi

```text
VELOSHOP/
├── index.html          # Asosiy sahifa va modallar
├── css/
│   ├── style.css       # Asosiy dizayn tizimi (Dark/Light tema)
│   └── responsive.css  # Telefon, planshet va desktop moslashuvi
├── js/
│   ├── products.js     # 12 kategoriya va 168 ta velosiped katalogi
│   ├── language.js     # Markaziy 3 tilli tarjima tizimi (UZ/EN/RU)
│   ├── cart.js         # localStorage savatcha va Telegram API integratsiyasi
│   ├── auth.js         # Ro‘yxatdan o‘tish va kirish modali
│   └── app.js          # Carousel, filter, saralash, qidiruv va tema boshqaruvi
├── api/
│   ├── order.js        # Vercel Serverless Function (Telegram Bot API)
│   └── catalog.json    # Server tomondan narxlarni tekshirish bazasi
├── .env.example        # Namunaviy muhit o‘zgaruvchilari
├── .gitignore
├── package.json
├── vercel.json
└── README.md
```

---

## GitHub va Vercel orqali Deploy qilish (Bosqichma-bosqich)

### 1. Telegram Bot va Chat ID olish
1. Telegram'da **@BotFather** ga kiring, `/newbot` buyrug‘ini bering va yangi bot yarating. Sizga `TELEGRAM_BOT_TOKEN` (masalan: `7123456789:AAH...`) beriladi.
2. Buyurtmalar kelishi kerak bo‘lgan guruhga botni admin qiling yoki **@userinfobot** orqali shaxsiy/guruh `TELEGRAM_CHAT_ID` raqamingizni oling.

### 2. GitHub'da Repository ochish va yuklash
1. [GitHub.com](https://github.com) saytiga kiring va **New repository** tugmasini bosing.
2. Repository nomini `VELOSHOP` deb nomlang va **Create repository** ni bosing.
3. Kompyuteringizda loyiha papkasida terminalni oching va quyidagi buyruqlarni bajaring:
```bash
git init
git add .
git commit -m "Initial commit: VELOSHOP full e-commerce"
git branch -M main
git remote add origin https://github.com/SIZNING_USERNAME/VELOSHOP.git
git push -u origin main
```

### 3. Vercel'ga ulash va Deploy qilish
1. [Vercel.com](https://vercel.com) saytiga GitHub hisobingiz orqali kiring.
2. **Add New... → Project** tugmasini bosing.
3. Ro‘yxatdan `VELOSHOP` repository'ni tanlab **Import** tugmasini bosing.
4. Dastlabki **Deploy** tugmasini bosing.

### 4. Environment Variables (Telegram Token va Chat ID) ni sozlash
1. Vercel dashboard'da loyihangizga kiring: **Project → Settings → Environment Variables**.
2. Birinchi o‘zgaruvchini qo‘shing:
   - **Key:** `TELEGRAM_BOT_TOKEN`
   - **Value:** `@BotFather` bergan bot tokeni
   - **Environments:** `Production`, `Preview`, `Development` barchasini belgilang va **Save** bosing.
3. Ikkinchi o‘zgaruvchini qo‘shing:
   - **Key:** `TELEGRAM_CHAT_ID`
   - **Value:** Admin yoki guruh ID raqami (masalan: `-1001234567890`)
   - **Environments:** `Production`, `Preview`, `Development` barchasini belgilang va **Save** bosing.

### 5. Qayta Deploy qilish va Test
1. **Deployments** bo‘limiga o‘ting, oxirgi deployment yonidagi uch nuqta (`...`) menyusidan **Redeploy** tugmasini bosing (yangi Environment Variables kuchga kirishi uchun).
2. Tayyor bo‘lgan Vercel havolasini oching, istalgan velosipedni savatchaga qo‘shing, **Buyurtma berish** tugmasini bosing va formani to‘ldirib yuboring.
3. Telegram botingizga buyurtma xabari bir zumda yetib keladi!

---

## Xavfsizlik va Ishlab chiqarish (Production) Arxitekturasi
- **Bot Token himoyasi:** `TELEGRAM_BOT_TOKEN` faqat Vercel server muhitida (`process.env`) saqlanadi, frontend kodlarida umuman ko‘rinmaydi.
- **Narxlar yaxlitligi:** `/api/order` endpointi frontenddan kelgan narxlarga ishonmaydi, mahsulot ID va soniga qarab narxlarni serverdagi `api/catalog.json` bazasidan qayta hisoblaydi.
- **Spam himoyasi:** API endpointida IP manzil bo‘yicha rate-limiting joriy qilingan.
- **Haqiqiy Autentifikatsiya (Production uchun):** Hozirgi `js/auth.js` demo rejimida `localStorage` orqali ishlaydi. Real loyihada foydalanuvchi akkauntlari uchun **Supabase Auth**, **Firebase Authentication** yoki **Vercel Postgres + bcrypt/JWT** backend API (`/api/auth/register`, `/api/auth/login`) ulanishi tavsiya etiladi.
