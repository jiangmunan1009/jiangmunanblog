@echo off
cd /d "%~dp0"
chcp 65001 >nul
title Blog Admin
echo Starting local admin at http://localhost:4310 ...
node scripts/admin.mjs --open
echo.
echo Admin stopped. Press any key to close this window.
pause >nul
