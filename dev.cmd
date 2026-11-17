@echo off
rem Starts the dev server with the portable Node.js that lives beside this project
rem (E:\Claude\.tools\node). If Node.js is installed system-wide, "npm run dev" works too.
setlocal
for /d %%D in ("%~dp0..\.tools\node\node-v*-win-x64") do set "PATH=%%~fD;%PATH%"
cd /d "%~dp0"
call npm run dev
