@echo off
cd /d "%~dp0"
set PORT=4322
rem Demo codes: one-time codes appear on the page because no email or SMS service is connected.
rem Delete the next line before real learners use this. See apps\backend\learners.mjs for the settings.
set OTP_DEMO=1
start "" http://localhost:4322
node apps\backend\server.mjs
pause
