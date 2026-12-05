// VELOSHOP — Vercel Serverless Function (/api/order)
// Validates product IDs & prices strictly against server-side catalog.json
// Sends secure order notification to Telegram Bot API

const fs = require("fs");
const path = require("path");

// Simple in-memory IP rate limiter (max 5 requests per minute per IP)
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 5;

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitMap.get(ip) || { count: 0, startTime: now };
  if (now - entry.startTime > RATE_LIMIT_WINDOW_MS) {
    entry.count = 1;
    entry.startTime = now;
  } else {
    entry.count += 1;
  }
  rateLimitMap.set(ip, entry);
  return entry.count <= RATE_LIMIT_MAX;
}

function formatPrice(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method Not Allowed. Faqat POST so‘rov qabul qilinadi." });
  }

  const clientIp = req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown";
  if (!checkRateLimit(clientIp)) {
    return res.status(429).json({
      success: false,
      error: "Juda ko‘p so‘rov yuborildi. Iltimos, 1 daqiqadan so‘ng qayta urinib ko‘ring."
    });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.error("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID in Environment Variables.");
    return res.status(500).json({
      success: false,
      error: "Server konfiguratsiyasi tugallanmagan (Telegram Environment Variables sozlanmagan)."
    });
  }

  try {
    const { customerName, customerPhone, customerAddress, note, items } = req.body || {};

    if (!customerName || typeof customerName !== "string" || customerName.trim().length < 2) {
      return res.status(400).json({ success: false, error: "Ism va familiyani to‘liq kiriting." });
    }
    if (!customerPhone || typeof customerPhone !== "string" || customerPhone.trim().length < 7) {
      return res.status(400).json({ success: false, error: "Telefon raqamini to‘g‘ri kiriting." });
    }
    if (!customerAddress || typeof customerAddress !== "string" || customerAddress.trim().length < 4) {
      return res.status(400).json({ success: false, error: "Yetkazib berish manzilini kiriting." });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: "Savatchada kamida 1 ta mahsulot bo‘lishi kerak." });
    }

    // Load authoritative server catalog
    const catalogPath = path.join(process.cwd(), "api", "catalog.json");
    const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));

    let grandTotal = 0;
    const orderLines = [];

    for (const item of items) {
      const pid = Number(item.id);
      const qty = Number(item.qty);

      if (!Number.isInteger(pid) || !catalog[pid]) {
        return res.status(400).json({ success: false, error: `Noto‘g‘ri mahsulot ID: ${item.id}` });
      }
      if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
        return res.status(400).json({ success: false, error: "Mahsulot soni 1 dan 50 gacha bo‘lishi kerak." });
      }

      const dbProduct = catalog[pid];
      const lineTotal = dbProduct.price * qty;
      grandTotal += lineTotal;

      orderLines.push(
        `- <b>${escapeHTML(dbProduct.name)}</b>\n` +
        `  • Soni: ${qty} dona\n` +
        `  • Bir dona narxi: ${formatPrice(dbProduct.price)} so‘m\n` +
        `  • Umumiy narxi: ${formatPrice(lineTotal)} so‘m`
      );
    }

    const telegramMessage =
      `🛒 <b>YANGI VELOSHOP BUYURTMASI!</b>\n\n` +
      `👤 <b>Mijoz:</b> ${escapeHTML(customerName.trim())}\n` +
      `📞 <b>Telefon:</b> ${escapeHTML(customerPhone.trim())}\n` +
      `📍 <b>Manzil:</b> ${escapeHTML(customerAddress.trim())}\n\n` +
      `🚲 <b>BUYURTMA:</b>\n${orderLines.join("\n")}\n\n` +
      `💰 <b>JAMI:</b> ${formatPrice(grandTotal)} so‘m\n` +
      `📝 <b>Izoh:</b> ${escapeHTML((note || "Izoh yo‘q").trim())}`;

    const tgResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: telegramMessage,
        parse_mode: "HTML"
      })
    });

    const tgResult = await tgResponse.json();

    if (!tgResponse.ok || !tgResult.ok) {
      console.error("Telegram API Error:", tgResult);
      return res.status(502).json({
        success: false,
        error: "Telegram botga xabar yuborishda xatolik yuz berdi. Token va Chat ID ni tekshiring."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Buyurtma muvaffaqiyatli qabul qilindi!",
      total: grandTotal
    });
  } catch (error) {
    console.error("Server error in /api/order:", error);
    return res.status(500).json({
      success: false,
      error: "Ichki server xatoligi yuz berdi."
    });
  }
};
