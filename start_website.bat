@echo off
chcp 65001 > nul
title STARBUGS Web Server
echo ===================================================
echo    กำลังเริ่มต้นเซิร์ฟเวอร์ STARBUGS...
echo ===================================================
start http://localhost:5000
node server.js
pause
