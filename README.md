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
