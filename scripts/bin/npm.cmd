@echo off
setlocal

REM Turbo runs `npm config get registry` from within workspaces, which npm rejects.
REM Intercept that one call and forward it with `--location=global`.

set "REAL_NPM=%ProgramFiles%\nodejs\npm.cmd"

if /I "%~1"=="config" if /I "%~2"=="get" if /I "%~3"=="registry" if "%~4"=="" (
  call "%REAL_NPM%" config get registry --location=global
  exit /b %errorlevel%
)

call "%REAL_NPM%" %*
exit /b %errorlevel%

