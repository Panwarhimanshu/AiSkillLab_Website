@echo off
cd /d "%~dp0"
start "" http://localhost:4330
node serve-schemas.mjs
pause
