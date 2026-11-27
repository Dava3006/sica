# ACTUALIZAR-APK.ps1
# Recompila el APK apuntando a la URL HTTPS definitiva (Render) y lo deja
# listo en backend/public para que se descargue desde la web.
#
# Uso:
#   .\ACTUALIZAR-APK.ps1 -ApiUrl https://sica.onrender.com
#
# Requiere Node 20+, JDK 21 y Android SDK 36 (Android Studio).

param(
  [Parameter(Mandatory = $true)]
  [string]$ApiUrl
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

# Acepta la URL aunque se haya copiado como enlace de Markdown: [url](url).
$apiUrl = $ApiUrl.Trim()
if ($apiUrl -match '^\[(https?://[^\]]+)\]\([^)]*\)$') {
  $apiUrl = $Matches[1]
}
$apiUrl = $apiUrl.TrimEnd('/')
if ($apiUrl -notmatch '^https?://[^\s\[\]()]+$') {
  throw "URL invalida: '$ApiUrl'. Pasa solo la URL, por ejemplo: -ApiUrl https://sica-s84e.onrender.com"
}
if ($apiUrl -notmatch '/api$') {
  $apiUrl += '/api'
}

Write-Host ''
Write-Host "  API configurada: $apiUrl" -ForegroundColor Cyan

# --- 1. Actualizar .env.mobile -------------------------------------------
$envFile = Join-Path $root 'frontend\.env.mobile'
if (-not (Test-Path $envFile)) {
  Set-Content -Path $envFile -Value "VITE_API_URL=$apiUrl"
} else {
  $lines = Get-Content $envFile
  $found = $false
  $lines = $lines | ForEach-Object {
    if ($_ -match '^\s*VITE_API_URL\s*=') {
      $found = $true
      "VITE_API_URL=$apiUrl"
    } else {
      $_
    }
  }
  if (-not $found) { $lines += "VITE_API_URL=$apiUrl" }
  Set-Content -Path $envFile -Value $lines
}
Write-Host '  [OK] frontend/.env.mobile actualizado.' -ForegroundColor Green

# --- 2. Compilar y sincronizar -------------------------------------------
Push-Location (Join-Path $root 'frontend')
try {
  Write-Host '  Compilando y sincronizando con Android...' -ForegroundColor Yellow
  npm run mobile:sync
  Write-Host '  Generando APK...' -ForegroundColor Yellow
  npm run mobile:apk
} finally {
  Pop-Location
}

# --- 3. Copiar al directorio servido por la web --------------------------
$source = Join-Path $root 'frontend\android\app\build\outputs\apk\debug\app-debug.apk'
$target = Join-Path $root 'backend\public\SICA-android.apk'
if (-not (Test-Path $source)) {
  throw "No se encontro el APK generado en: $source"
}
Copy-Item -Path $source -Destination $target -Force
$size = [math]::Round((Get-Item $target).Length / 1MB, 1)
Write-Host "  [OK] APK actualizado en backend/public/SICA-android.apk ($size MB)" -ForegroundColor Green
Write-Host '  Ahora haz commit de ese APK y haz push para que Render lo sirva.' -ForegroundColor Yellow
Write-Host ''
