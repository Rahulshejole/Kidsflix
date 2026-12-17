@echo off
setlocal
pushd "%~dp0"

where node.exe >nul 2>&1
if errorlevel 1 (
  echo Node.js is required to run KidsFlix.
  goto failed
)

if not exist "dist\index.html" (
  call npm.cmd run build
  if errorlevel 1 goto failed
)

if not exist "backend\dist\server.js" (
  call npm.cmd --prefix backend run build
  if errorlevel 1 goto failed
)

set "KIDSFLIX_LOCAL_PREVIEW=1"
set "PORT=4174"
pushd backend
node.exe dist\server.js
set "SERVER_EXIT=%ERRORLEVEL%"
popd
if not "%SERVER_EXIT%"=="0" goto failed
popd
exit /b 0

:failed
popd
echo KidsFlix stopped. Check the message above.
pause
exit /b 1
