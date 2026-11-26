# MANTENER-ACTIVO.ps1
# Evita que Windows se suspenda mientras expones.
# No necesita permisos de administrador.
# Dejalo corriendo en su ventana. Para detenerlo: cierra la ventana o Ctrl+C.

Add-Type -Namespace Win32 -Name Power -MemberDefinition @'
[DllImport("kernel32.dll", SetLastError = true)]
public static extern uint SetThreadExecutionState(uint esFlags);
'@

$ES_CONTINUOUS       = 0x80000000
$ES_SYSTEM_REQUIRED  = 0x00000001

# Evita la suspension; permite que la pantalla se apague si quieres.
[Win32.Power]::SetThreadExecutionState($ES_CONTINUOUS -bor $ES_SYSTEM_REQUIRED) | Out-Null

Write-Host ''
Write-Host '  Equipo mantenido activo: Windows no se suspendera.' -ForegroundColor Green
Write-Host '  NO cierres esta ventana mientras dure la exposicion.' -ForegroundColor Yellow
Write-Host '  Para detenerlo: Ctrl+C o cierra la ventana.' -ForegroundColor Gray
Write-Host ''

while ($true) {
  Start-Sleep -Seconds 30
  [Win32.Power]::SetThreadExecutionState($ES_CONTINUOUS -bor $ES_SYSTEM_REQUIRED) | Out-Null
}
