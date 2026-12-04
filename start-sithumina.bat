
@echo off
title Sithumina Bakery Website

echo ========================================
echo       SITHUMINA BAKERY SYSTEM
echo ========================================
echo.

cd /d "C:\Users\lenovo\sithumina-bakery-management-system\frontend"

echo Starting Sithumina Bakery Website...
echo.

start "" http://localhost:3000/home

npm run dev

pause
