@echo off
rem Builds the finished site and opens it from this computer at http://127.0.0.1:4173,
rem for presenting without an internet connection. Close this window to stop it.
rem Uses the portable Node.js beside this project (E:\Claude\.tools\node), as dev.cmd does.
setlocal
for /d %%D in ("%~dp0..\.tools\node\node-v*-win-x64") do set "PATH=%%~fD;%PATH%"
cd /d "%~dp0"
rem Keeps the local server from checking the internet for a newer version of itself.
set "NO_UPDATE_CHECK=1"
call npm run build
if errorlevel 1 (
  echo.
  echo The build failed; see the messages above.
  pause
  exit /b 1
)
rem Opens the browser once the server has had a moment to start.
start "" /b cmd /c "ping -n 4 127.0.0.1 >nul & start "" http://127.0.0.1:4173/"
call npm run serve
