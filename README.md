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

## Setup guide – no cap, anyone can do this 🚀

**Just want price alerts + desktop pings?** Zero installs. Open the link, hit *Enable PC notifications*, smash **Allow**. Done.
(Heads up: live prices need the bot below running too.)

**Want WhatsApp alerts + live prices? One-time setup, ~10 mins:**
1. **Get Node.js** – open `cmd` from the Start menu and run:
   `winget install OpenJS.NodeJS.LTS` → then **restart your PC** (don't skip this, fr).
2. **Grab the files** – green **Code** button up top → **Download ZIP**.
   Right-click the ZIP → *Properties* → tick **Unblock** → OK. Then right-click → **Extract All** (Desktop is fine).
3. **Fire up the bot** – open the `whatsapp-bot` folder → double-click **start-bot.bat**.
   Windows being dramatic and blocking it? Type `cmd` in the folder's address bar → run `npm install` → `node bot.js`.
4. **Scan the QR** – the page opens and the QR shows up right in the WhatsApp panel →
   on your phone: WhatsApp → ⋮ → **Linked devices** → **Link a device** → scan.
   If Chrome asks for *local network access*, hit **Allow**.
5. **Add your numbers** on the page → hit **Test WhatsApp** → set your alerts. You're cooking. 🔥
6. **(Optional) Set it and forget it** – make the bot auto-start with your PC. In the `whatsapp-bot` folder's cmd:
   `node bot.js --install-startup` (changed your mind? `node bot.js --remove-startup`)

**Daily vibe:** bot running (`start-bot.bat` or auto-start) + link open. That's literally it.

**Something broke? Don't panic:**
| You see | Do this |
|---|---|
| `Node.js nahi mila` (Node.js not found) / `'npm' is not recognized` | Redo step 1, restart your PC |
| `EADDRINUSE ... 8051` | Bot's already running somewhere. Run `taskkill /F /IM node.exe`, then start it again |
| `Could not find Chrome` | Install Google Chrome – the bot runs on it |
| `TimeoutError` / WhatsApp won't load | Does web.whatsapp.com open in your normal Chrome? Office Wi-Fi might be blocking it. Debug with `node bot.js --show` |
| Page says "Bot band hai" (bot is off) | You closed the bot window – redo step 3 |

**Privacy check ✅** Your stocks, alerts and numbers live in *your* browser, and your WhatsApp login stays on *your* PC. Nothing gets shared with anyone, ever.

## Notes
- Prices are from Yahoo Finance and can lag the exchange by a few seconds; not for tick-by-tick trading.
- The WhatsApp bot uses `whatsapp-web.js` (unofficial WhatsApp Web automation). Keep message volume low.
- The login session is stored locally in `.wwebjs_auth/` and is git-ignored — never commit it.

*For educational purposes only. Not investment advice.*
