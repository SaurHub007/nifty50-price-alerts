@echo off
title Nifty Alerts - WhatsApp Bot
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [X] Node.js nahi mila.
  echo     cmd mein chalao:  winget install OpenJS.NodeJS.LTS
  echo     phir PC restart karke ye file dobara chalao.
  pause
  exit /b
)

if not exist "node_modules\whatsapp-web.js" (
  echo Pehli baar setup ho raha hai, 2-5 min lag sakte hain...
  call npm install
  if errorlevel 1 (
    echo [X] npm install fail hua. Upar ka error dekho.
    pause
    exit /b
  )
)

start "" "https://saurhub007.github.io/nifty50-price-alerts/"
node bot.js
echo.
echo [X] WhatsApp bot band ho gaya. Upar ka error dekho.
pause
