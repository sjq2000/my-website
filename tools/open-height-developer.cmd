@echo off
setlocal
where.exe pwsh.exe >nul 2>&1
if not errorlevel 1 (
    pwsh.exe -NoProfile -File "%~dp0open-height-developer.ps1" %*
    if errorlevel 1 pause
    exit /b
)
for /f "usebackq delims=" %%I in (`powershell.exe -NoProfile -Command "(Get-AppxPackage OpenAI.CodexPrimaryRuntime).InstallLocation"`) do set "CODEX_RUNTIME=%%I"
if defined CODEX_RUNTIME (
    "%CODEX_RUNTIME%\dependencies\native\powershell\pwsh.exe" -NoProfile -File "%~dp0open-height-developer.ps1" %*
    if errorlevel 1 pause
    exit /b
)
echo PowerShell 7 was not found.
pause
exit /b 1
