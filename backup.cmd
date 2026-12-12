@echo off
rem Copies the user database (data\pardis.db) to the backups folder, named by date and time.
rem Safe to run while the site is running. Keep copies somewhere other than this computer too.
setlocal
for /d %%D in ("%~dp0..\.tools\node\node-v*-win-x64") do set "PATH=%%~fD;%PATH%"
cd /d "%~dp0"
node scripts\backup.ts
echo.
pause
