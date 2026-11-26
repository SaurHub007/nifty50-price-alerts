// Nifty 50 Alerts - WhatsApp sender
// Aapke apne WhatsApp ko "Linked device" bana ke alerts bhejta hai.
// Run:  npm install   (sirf pehli baar)
//       node bot.js
// Pehli baar QR aayega -> phone pe WhatsApp > Linked devices > Link a device > scan.
// Uske baad login save rehta hai (.wwebjs_auth folder), dobara scan nahi karna padega.

const http = require("http");
const { Client, LocalAuth } = require("whatsapp-web.js");
const qrTerminal = require("qrcode-terminal");
const QRCode = require("qrcode");

const PORT = 8051;
let state = "starting";   // starting | qr | ready | disconnected
let lastQr = null;

// PC pe already installed Google Chrome use karo (alag download ki zaroorat nahi)
const fs = require("fs");
const path = require("path");
function findChrome() {
  const env = process.env;
  const list = [
    env.CHROME_PATH,
    path.join(env["ProgramFiles"] || "C:\\Program Files", "Google\\Chrome\\Application\\chrome.exe"),
    path.join(env["ProgramFiles(x86)"] || "C:\\Program Files (x86)", "Google\\Chrome\\Application\\chrome.exe"),
    path.join(env.LOCALAPPDATA || "", "Google\\Chrome\\Application\\chrome.exe"),
    path.join(env["ProgramFiles(x86)"] || "C:\\Program Files (x86)", "Microsoft\\Edge\\Application\\msedge.exe"),
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ];
  return list.find((p) => p && fs.existsSync(p));
}
const chromePath = findChrome();
console.log(chromePath ? "Browser: " + chromePath : "[!] Chrome nahi mila - puppeteer ka default try kar raha hun");

const SHOW = process.argv.includes("--show");   // "node bot.js --show" = WhatsApp window dikhega (debug)
let client, tries = 0;
function makeClient() {
client = new Client({
  authStrategy: new LocalAuth({ clientId: "nifty-alerts" }),
  authTimeoutMs: 180000,          // slow network pe 3 min tak wait
  qrMaxRetries: 0,
  puppeteer: {
    headless: !SHOW,
    protocolTimeout: 300000,
    ...(chromePath ? { executablePath: chromePath } : {}),
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  },
});

client.on("qr", (qr) => {
  state = "qr"; lastQr = qr;
  console.log("\nPhone pe WhatsApp > Linked devices > Link a device, aur ye QR scan karo:");
  console.log("(QR theek na dikhe to browser mein kholo: http://localhost:" + PORT + "/qr)\n");
  qrTerminal.generate(qr, { small: true });
});
client.on("authenticated", () => console.log("Login ho gaya, WhatsApp load ho raha hai..."));
client.on("ready", () => { state = "ready"; lastQr = null; console.log("✅ WhatsApp ready. Alerts bhejne ke liye taiyaar."); });
client.on("auth_failure", (m) => { state = "disconnected"; console.log("❌ Login fail:", m); });
client.on("disconnected", (r) => {
  state = "disconnected"; console.log("⚠️ WhatsApp disconnect:", r, "- 10 sec mein dobara try karunga");
  tries = 0; setTimeout(start, 10000);
});
}

function normalize(num) {
  let d = String(num).replace(/\D/g, "");
  if (d.length === 10) d = "91" + d;           // 10 digit Indian number -> +91
  if (d.length === 11 && d.startsWith("0")) d = "91" + d.slice(1);
  return d;
}

async function sendTo(num, text) {
  const n = normalize(num);
  const id = await client.getNumberId(n);
  if (!id) return { number: n, ok: false, error: "Ye number WhatsApp pe nahi hai" };
  await client.sendMessage(id._serialized, text);
  return { number: n, ok: true };
}

function json(res, code, obj) {
  res.writeHead(code, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Private-Network": "true",   // GitHub page -> localhost allow
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(obj));
}

// ---- Windows startup: "node bot.js --install-startup" / "--remove-startup" ----
if (process.argv.includes("--install-startup") || process.argv.includes("--remove-startup")) {
  const dir = path.join(process.env.APPDATA || "", "Microsoft\\Windows\\Start Menu\\Programs\\Startup");
  const file = path.join(dir, "nifty-alerts-bot.cmd");
  if (process.argv.includes("--remove-startup")) {
    try { fs.unlinkSync(file); console.log("✅ Startup se hata diya."); } catch (e) { console.log("Startup mein tha hi nahi."); }
  } else {
    fs.writeFileSync(file, `@echo off\r\ncd /d "${__dirname}"\r\nstart "Nifty Alerts - WhatsApp Bot" /min cmd /k node bot.js\r\n`);
    console.log("✅ Ho gaya! Ab PC on hote hi bot apne aap (minimized window mein) chalu ho jayega.");
    console.log("   File: " + file);
  }
  process.exit(0);
}

http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return json(res, 204, {});
  const url = new URL(req.url, "http://localhost");

  if (url.pathname === "/status") return json(res, 200, { state });

  // QR as JSON -> GitHub page pe hi QR dikhane ke liye
  if (url.pathname === "/qr.json") {
    const img = (state === "qr" && lastQr) ? await QRCode.toDataURL(lastQr, { width: 280, margin: 1 }) : null;
    return json(res, 200, { state, img });
  }

  // Live prices (Yahoo) -> page ko alag Python server ki zaroorat nahi
  if (url.pathname === "/api/quotes") {
    const syms = (url.searchParams.get("s") || "").split(",").map(x => x.trim().toUpperCase()).filter(Boolean).slice(0, 200);
    const out = {};
    const one = async (sym) => {
      try {
        const r = await fetch("https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(sym + ".NS") + "?interval=1m&range=1d",
          { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36" } });
        const m = (await r.json()).chart.result[0].meta;
        out[sym] = { price: m.regularMarketPrice, prev: m.chartPreviousClose ?? m.previousClose, time: m.regularMarketTime };
      } catch (e) { /* skip */ }
    };
    for (let i = 0; i < syms.length; i += 12) await Promise.all(syms.slice(i, i + 12).map(one));
    return json(res, 200, out);
  }

  if (url.pathname === "/qr") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    if (state === "ready") return res.end("<h2 style='font-family:sans-serif'>✅ WhatsApp already connected hai.</h2>");
    if (!lastQr) return res.end("<meta http-equiv='refresh' content='3'><p style='font-family:sans-serif'>QR ka wait... (auto refresh)</p>");
    const img = await QRCode.toDataURL(lastQr, { width: 320 });
    return res.end(`<meta http-equiv='refresh' content='20'><div style='font-family:sans-serif;text-align:center;margin-top:40px'>
      <h2>WhatsApp > Linked devices > Link a device</h2><img src='${img}'><p>Scan ke baad ye page band kar do.</p></div>`);
  }

  if (url.pathname === "/send" && req.method === "POST") {
    let body = "";
    req.on("data", (c) => { body += c; if (body.length > 1e5) req.destroy(); });
    req.on("end", async () => {
      try {
        const { numbers, message } = JSON.parse(body || "{}");
        if (state !== "ready") return json(res, 503, { ok: false, error: "WhatsApp connected nahi hai (state: " + state + ")" });
        if (!Array.isArray(numbers) || !numbers.length || !message) return json(res, 400, { ok: false, error: "numbers aur message chahiye" });
        const results = [];
        for (const n of numbers) {
          try { results.push(await sendTo(n, message)); }
          catch (e) { results.push({ number: normalize(n), ok: false, error: String(e.message || e) }); }
          await new Promise((r) => setTimeout(r, 800)); // thoda gap, spam jaisa na lage
        }
        console.log(new Date().toLocaleTimeString("en-IN"), "sent:", results.map(r => r.number + (r.ok ? " ✓" : " ✗ " + r.error)).join(", "));
        json(res, 200, { ok: results.some(r => r.ok), results });
      } catch (e) { json(res, 500, { ok: false, error: String(e.message || e) }); }
    });
    return;
  }
  json(res, 404, { error: "not found" });
}).on("error", (e) => {
  if (e.code === "EADDRINUSE") {
    console.log("\n[!] Bot pehle se kisi aur window mein chal raha hai (port " + PORT + ").");
    console.log("    Purana band karne ke liye:  taskkill /F /IM node.exe   phir dobara: node bot.js\n");
  } else console.error(e);
  process.exit(1);
}).listen(PORT, "127.0.0.1", () => console.log("WhatsApp bot: http://localhost:" + PORT + "  (ye window khuli rakho)"));

async function start() {
  tries++;
  state = "starting";
  console.log(`WhatsApp load ho raha hai... (try ${tries})`);
  try {
    makeClient();
    await client.initialize();
  } catch (e) {
    state = "disconnected";
    console.error("Start nahi hua:", e.message || e);
    if (tries < 5) {
      console.log("20 sec mein dobara try karunga...");
      try { await client.destroy(); } catch (_) {}
      setTimeout(start, 20000);
    } else {
      console.log("\n[X] 5 baar fail hua. Check karo: normal Chrome mein web.whatsapp.com khulta hai? (office network pe block ho sakta hai)");
      console.log("    Debug ke liye chalao:  node bot.js --show   (WhatsApp window dikhegi)");
    }
  }
}
start();
