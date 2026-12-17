@echo off
chcp 65001 > nul
title ปิดระบบ STARBUGS
echo ===================================================
echo    กำลังปิดระบบและหยุดการทำงานเซิร์ฟเวอร์...
echo ===================================================
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000 ^| findstr LISTENING') do taskkill /f /pid %%a 2>nul
echo.
echo เซิร์ฟเวอร์ปิดการทำงานเรียบร้อยแล้วครับ!
timeout /t 2 > nul
