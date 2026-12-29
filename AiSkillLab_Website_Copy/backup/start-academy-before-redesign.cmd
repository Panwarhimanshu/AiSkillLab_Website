@echo off
cd /d "%~dp0"
set PORT=4322
start "" http://localhost:4322
node apps\backend\server.mjs
pause
