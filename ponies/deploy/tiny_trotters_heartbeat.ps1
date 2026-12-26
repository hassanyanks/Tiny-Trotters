# 3. Execute the companion Node script
Write-Host "Handing text dispatch over to Node.js..."
Set-Location $PSScriptRoot
node --env-file=../.env .\tiny_trotters_heartbeat.js > heartbeat.log 2>&1 #2>&1 > heartbeat_log.txt
