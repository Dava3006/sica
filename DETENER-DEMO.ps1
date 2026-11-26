# DETENER-DEMO.ps1
# Detiene el backend de SICA y el tunel de Cloudflare.
# Usalo solo cuando termines de exponer.

Write-Host ''
Write-Host '  Deteniendo la demo de SICA...' -ForegroundColor Cyan
Write-Host ''

# Backend en el puerto 4000
$connections = Get-NetTCPConnection -LocalPort 4000 -State Listen -ErrorAction SilentlyContinue
if ($connections) {
  $pids = $connections | Select-Object -ExpandProperty OwningProcess -Unique
  foreach ($processId in $pids) {
    try {
      Stop-Process -Id $processId -Force -ErrorAction Stop
      Write-Host "  [OK] Backend detenido (PID $processId)." -ForegroundColor Green
    } catch {
      Write-Host "  [AVISO] No se pudo detener el PID $processId." -ForegroundColor Yellow
    }
  }
} else {
  Write-Host '  [OK] El backend no estaba corriendo.' -ForegroundColor Gray
}

# Tunel
$tunnels = Get-Process cloudflared -ErrorAction SilentlyContinue
if ($tunnels) {
  $tunnels | Stop-Process -Force
  Write-Host '  [OK] Tunel de Cloudflare detenido.' -ForegroundColor Green
} else {
  Write-Host '  [OK] El tunel no estaba corriendo.' -ForegroundColor Gray
}

Write-Host ''
Write-Host '  Demo detenida. El link ya no respondera.' -ForegroundColor Yellow
Write-Host ''
Read-Host '  Presiona ENTER para cerrar'
