# Startup script for SovereignPath Real-Time Runtime

# 1. Start HITL Server (FastAPI)
Write-Host "[*] Starting HITL Server..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "python server.py" -NoNewWindow
Start-Sleep -s 2

# 2. Start HITL Overlay UI (Vite)
Write-Host "[*] Starting HITL Overlay UI..." -ForegroundColor Cyan
Set-Location hitl_overlay
Start-Process powershell -ArgumentList "npm run dev" -NoNewWindow
Set-Location ..
Start-Sleep -s 5

# 3. Start Main Runtime
Write-Host "[*] Starting Main Runtime..." -ForegroundColor Cyan
python main_runtime.py
