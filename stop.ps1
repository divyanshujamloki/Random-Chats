# Stop All Running Services

Write-Host "🛑 Stopping Video Chat Services..." -ForegroundColor Yellow
Write-Host ""

# Find and kill processes on port 3000 (backend)
Write-Host "Stopping backend (port 3000)..." -ForegroundColor Cyan
$backend = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
if ($backend) {
    $backendPid = $backend.OwningProcess
    Stop-Process -Id $backendPid -Force -ErrorAction SilentlyContinue
    Write-Host "✅ Backend stopped (PID: $backendPid)" -ForegroundColor Green
} else {
    Write-Host "ℹ️  No backend process found on port 3000" -ForegroundColor Gray
}

# Find and kill processes on port 5173 (frontend)
Write-Host "Stopping frontend (port 5173)..." -ForegroundColor Cyan
$frontend = Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue
if ($frontend) {
    $frontendPid = $frontend.OwningProcess
    Stop-Process -Id $frontendPid -Force -ErrorAction SilentlyContinue
    Write-Host "✅ Frontend stopped (PID: $frontendPid)" -ForegroundColor Green
} else {
    Write-Host "ℹ️  No frontend process found on port 5173" -ForegroundColor Gray
}

Write-Host ""
Write-Host "✅ All services stopped!" -ForegroundColor Green
Write-Host ""
