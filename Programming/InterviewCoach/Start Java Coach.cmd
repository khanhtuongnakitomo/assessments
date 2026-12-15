@echo off
setlocal
cd /d "%~dp0"
node --disable-warning=ExperimentalWarning server.mjs --open
if errorlevel 1 pause
