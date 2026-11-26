# INICIAR-DEMO.ps1
# Levanta el backend de SICA y el tunel HTTPS de Cloudflare.
# Deja dos ventanas abiertas: NO las cierres mientras expones.
#
# Uso: clic derecho -> Ejecutar con PowerShell
#   o:  powershell -ExecutionPolicy Bypass -File .\INICIAR-DEMO.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root 'backend'
$cf = Join-Path $env:TEMP 'cloudflared.exe'
$log = Join-Path $env:TEMP 'sica-demo-tunnel.log'
$envFile = Join-Path $root 'frontend\.env.mobile'

Write-Host ''
Write-Host '  SICA - Iniciando demo' -ForegroundColor Cyan
Write-Host '  =====================' -ForegroundColor Cyan
Write-Host ''

# --- 1. Evitar que el equipo se suspenda -------------------------------
try {
  powercfg /change standby-timeout-ac 0  | Out-Null
  powercfg /change hibernate-timeout-ac 0 | Out-Null
  powercfg /change disk-timeout-ac 0      | Out-Null
  Write-Host '  [OK] Suspension desactivada mientras este conectado a la corriente.' -ForegroundColor Green
} catch {
  Write-Host '  [AVISO] No se pudo cambiar la configuracion de suspension.' -ForegroundColor Yellow
}

# Refuerzo: mantiene el equipo despierto sin necesitar administrador
$keepAwake = Join-Path $root 'MANTENER-ACTIVO.ps1'
if (Test-Path $keepAwake) {
  Start-Process powershell.exe -ArgumentList '-NoExit', '-ExecutionPolicy', 'Bypass', '-File', $keepAwake -WindowStyle Minimized
  Write-Host '  [OK] Equipo mantenido despierto (ventana minimizada).' -ForegroundColor Green
}

# --- 2. Backend --------------------------------------------------------
$portBusy = $false
try {
  $client = New-Object System.Net.Sockets.TcpClient
  $client.Connect('127.0.0.1', 4000)
  $portBusy = $client.Connected
  $client.Close()
} catch { $portBusy = $false }

if ($portBusy) {
  Write-Host '  [OK] El backend ya esta corriendo en el puerto 4000.' -ForegroundColor Green
} else {
  Write-Host '  Iniciando backend...' -ForegroundColor Yellow
  $backendCmd = "`$env:DATABASE_URL='file:./demo-tunnel.db'; `$env:PORT='4000'; Set-Location '$backend'; Write-Host 'BACKEND SICA - NO CERRAR ESTA VENTANA' -ForegroundColor Green; node src/index.js"
  Start-Process powershell.exe -ArgumentList '-NoExit', '-Command', $backendCmd
  Start-Sleep -Seconds 4
  Write-Host '  [OK] Backend iniciado en una ventana aparte.' -ForegroundColor Green
}

# --- 3. cloudflared ----------------------------------------------------
if (-not (Test-Path $cf)) {
  Write-Host '  Descargando cloudflared...' -ForegroundColor Yellow
  Invoke-WebRequest -Uri 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile $cf
}

Remove-Item $log -ErrorAction SilentlyContinue
Write-Host '  Abriendo tunel HTTPS...' -ForegroundColor Yellow
$tunnelCmd = "& '$cf' tunnel --url http://localhost:4000 --no-autoupdate --logfile '$log' --loglevel info"
Start-Process powershell.exe -ArgumentList '-NoExit', '-Command', $tunnelCmd

# --- 4. Esperar la URL -------------------------------------------------
$url = $null
for ($i = 0; $i -lt 60; $i++) {
  Start-Sleep -Milliseconds 500
  if (Test-Path $log) {
    $match = Select-String -Path $log -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' -ErrorAction SilentlyContinue |
      Select-Object -Last 1
    if ($match) {
      $url = [regex]::Match($match.Line, 'https://[a-z0-9-]+\.trycloudflare\.com').Value
      break
    }
  }
}

Write-Host ''
if ($url) {
  Write-Host '  ================================================================' -ForegroundColor Cyan
  Write-Host "   LINK DE LA DEMO:  $url" -ForegroundColor White
  Write-Host '  ================================================================' -ForegroundColor Cyan
  Set-Clipboard -Value $url
  Write-Host '  (El link ya esta copiado al portapapeles)' -ForegroundColor Gray
  Write-Host ''

  # Comparar con la URL que tiene compilada la app
  if (Test-Path $envFile) {
    $envUrl = (Get-Content $envFile | Select-String 'VITE_API_URL').Line
    if ($envUrl -and $envUrl -notmatch [regex]::Escape($url)) {
      Write-Host '  [IMPORTANTE] La URL cambio respecto a la del APK.' -ForegroundColor Yellow
      Write-Host '  La app Android necesita recompilarse para apuntar a este link:' -ForegroundColor Yellow
      Write-Host '      cd frontend' -ForegroundColor White
      Write-Host "      `$env:VITE_API_URL='$url/api'" -ForegroundColor White
      Write-Host '      npm run mobile:sync; npm run mobile:apk' -ForegroundColor White
      Write-Host ''
    }
  }

  Start-Process $url
  Write-Host '  Se abrio el navegador con la demo.' -ForegroundColor Green
} else {
  Write-Host '  [ERROR] No se pudo obtener la URL del tunel.' -ForegroundColor Red
  Write-Host "  Revisa el log: $log" -ForegroundColor Yellow
}

Write-Host ''
Write-Host '  NO CIERRES las dos ventanas nuevas (backend y tunel).' -ForegroundColor Yellow
Write-Host '  Si el equipo se apaga o se suspende, el link deja de funcionar.' -ForegroundColor Yellow
Write-Host ''
Read-Host '  Presiona ENTER para cerrar esta ventana'
