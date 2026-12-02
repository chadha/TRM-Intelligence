# Renders both README diagrams in dark and light (2400x1320 PNG) with headless Chrome.
param([string]$Chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe")
$page = ([Uri](Join-Path $PSScriptRoot 'diagrams.html')).AbsoluteUri
$tempProfile = Join-Path $env:TEMP "trm-diagrams-$PID"
foreach ($name in 'business', 'agents') {
  foreach ($theme in 'dark', 'light') {
    $png = Join-Path $PSScriptRoot "$name-$theme.png"
    $chromeArgs = '--headless=new', '--hide-scrollbars', '--force-device-scale-factor=2', '--window-size=1200,660',
      '--virtual-time-budget=8000', "--user-data-dir=`"$tempProfile`"", "--screenshot=`"$png`"", "`"${page}?d=$name&theme=$theme`""
    Start-Process -FilePath $Chrome -ArgumentList $chromeArgs -Wait -WindowStyle Hidden
    Get-Item $png
  }
}
Remove-Item $tempProfile -Recurse -Force -ErrorAction SilentlyContinue
