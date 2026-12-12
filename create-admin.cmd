@echo off
rem Creates an administrator account for the user panel. It asks for a name, a mobile
rem number and a password (typed twice, shown as stars), then saves the account in the
rem site's database (data\pardis.db). Run it once to make the first administrator.
rem Uses the portable Node.js beside this project (E:\Claude\.tools\node), as dev.cmd does.
setlocal
for /d %%D in ("%~dp0..\.tools\node\node-v*-win-x64") do set "PATH=%%~fD;%PATH%"
cd /d "%~dp0"
node scripts\create-admin.ts
echo.
pause
