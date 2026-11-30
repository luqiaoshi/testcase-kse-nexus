#!/usr/bin/env pwsh
# Stop headless Chrome instances started by kse_probe.
# Matches only processes whose CommandLine contains -Profile (default "kse"),
# so the user's own Chrome windows are never touched.
# Usage: tools/kse_probe/stop-chrome.ps1            # stop all kse headless instances
#        tools/kse_probe/stop-chrome.ps1 -Port 9350 # stop only that debug port
# NOTE: keep this file ASCII-only; Windows PowerShell 5.1 reads .ps1 as ANSI and
#       non-ASCII text without BOM breaks parsing.
param(
    [int]$Port = 0,
    [string]$Profile = 'kse'
)

$procs = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object {
    $cl = $_.CommandLine
    if (-not $cl) { return $false }
    if ($cl -notlike "*$Profile*") { return $false }
    if ($Port -gt 0) { return $cl -match "remote-debugging-port=$Port(\s|$)" }
    return $true
})

if ($procs.Count -eq 0) {
    Write-Output "No matching headless Chrome (Profile=$Profile, Port=$Port)."
    exit 0
}

Write-Output "Stopping $($procs.Count) instance(s):"
foreach ($p in $procs) {
    $mb = [math]::Round($p.WorkingSetSize / 1MB, 0)
    Write-Output ("  PID " + $p.ProcessId + "  " + $mb + " MB")
    Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
}

Start-Sleep -Seconds 3
$left = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object { $_.CommandLine -like "*$Profile*" })
Write-Output ("Remaining: " + $left.Count)
if ($Port -gt 0) {
    $ok = (Test-NetConnection -ComputerName 127.0.0.1 -Port $Port -WarningAction SilentlyContinue).TcpTestSucceeded
    Write-Output ("Port " + $Port + " still reachable: " + $ok)
}
