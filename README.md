# Nifty 50 Price Alerts

A lightweight price-alert dashboard for the Nifty 50 constituents with **desktop notifications** and optional **WhatsApp alerts**.

**Live app:** https://saurhub007.github.io/nifty50-price-alerts/

## Features
- Live LTP, change and % change for all Nifty 50 stocks (add / remove any NSE symbol)
- Price alerts (≥ / ≤ or auto-direction) with optional notes, one-shot with re-arm
- Native OS (Windows) notifications + sound when an alert triggers
- WhatsApp alerts to one or more numbers via a small local Node.js bot (`whatsapp-bot/`)
- Sortable table, quick alert per row, everything saved in the browser (localStorage)

## Architecture
```
GitHub Pages (index.html)  ──►  http://localhost:8051  (whatsapp-bot/bot.js on your PC)
        │                          ├── /api/quotes   live prices (Yahoo Finance)
        │                          ├── /qr.json      WhatsApp link QR (shown inside the page)
        │                          └── /send         sends the alert to WhatsApp
        └── browser Notification API → desktop notification
```
GitHub Pages only serves static files, so the bot that keeps the WhatsApp session and sends messages runs on your own PC.

## Setup guide (Hinglish) – koi bhi kar sakta hai

**Sirf price alert + PC notification chahiye?** Kuch install nahi karna — bas link kholo:
https://saurhub007.github.io/nifty50-price-alerts/ → *Enable PC notifications* → Allow.
(Live prices ke liye neeche wala bot bhi chalana padega.)

**WhatsApp alert + live prices ke liye (ek baar ka setup, ~10 min):**
1. **Node.js install karo** – Start menu mein `cmd` kholo aur chalao:
   `winget install OpenJS.NodeJS.LTS` → install ke baad **PC restart**.
2. **Files download karo** – is page pe upar green **Code** button → **Download ZIP**.
   ZIP pe right-click → *Properties* → **Unblock** tick → OK. Phir right-click → **Extract All** (jaise Desktop pe).
3. **Bot chalao** – extract kiye folder mein `whatsapp-bot` kholo → **start-bot.bat** double-click.
   (Windows block kare to: folder ke address bar mein `cmd` likho → `npm install` → `node bot.js`)
4. **QR scan karo** – page khulega, WhatsApp section mein QR dikhega →
   phone pe WhatsApp → ⋮ → **Linked devices** → **Link a device** → scan.
   Chrome *local network access* maange to **Allow**.
5. Page pe apne **WhatsApp numbers** add karo → **Test WhatsApp** → phir alerts lagao.
6. (Optional) Har baar PC on hote hi bot chalu ho: `whatsapp-bot` folder ke cmd mein
   `node bot.js --install-startup`

**Roz ka use:** bot chalu ho (`start-bot.bat` ya startup) + link khula ho. Bas.

**Problem aaye to:**
| Error | Fix |
|---|---|
| `Node.js nahi mila` / `'npm' is not recognized` | Step 1 karo, PC restart |
| `EADDRINUSE ... 8051` | Bot pehle se chal raha hai: `taskkill /F /IM node.exe` phir dobara |
| `Could not find Chrome` | Google Chrome install karo |
| `TimeoutError` / load nahi hota | Normal Chrome mein web.whatsapp.com khulta hai? Office network block kar sakta hai. Debug: `node bot.js --show` |
| Page pe "Bot band hai" | Bot window band ho gayi – step 3 dobara |

Har user ka data (stocks, alerts, numbers) uske apne browser mein save hota hai, aur WhatsApp login uske apne PC pe — kisi aur ke saath share nahi hota.

## Setup (Windows)
1. Install Node.js LTS: `winget install OpenJS.NodeJS.LTS`
2. Download this repo (Code → Download ZIP), extract it, open a terminal in `whatsapp-bot/`:
   ```
   npm install
   node bot.js
   ```
3. Open the live app in Chrome → allow notifications (and *local network access* if Chrome asks).
4. Scan the QR shown in the WhatsApp panel: WhatsApp → Linked devices → Link a device.
5. Optional – start the bot automatically with Windows: `node bot.js --install-startup`
   (undo: `node bot.js --remove-startup`)

The bot uses your installed Google Chrome. If the port is busy: `taskkill /F /IM node.exe`, then `node bot.js` again.

## Notes
- Prices are from Yahoo Finance and can lag the exchange by a few seconds; not for tick-by-tick trading.
- The WhatsApp bot uses `whatsapp-web.js` (unofficial WhatsApp Web automation). Keep message volume low.
- The login session is stored locally in `.wwebjs_auth/` and is git-ignored — never commit it.

*For educational purposes only. Not investment advice.*
