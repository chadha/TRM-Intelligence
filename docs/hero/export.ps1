# Renders hero.html to hero-dark.png and hero-light.png (3360x1680) with headless Chrome.
param([string]$Chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe")
$page = ([Uri](Join-Path $PSScriptRoot 'hero.html')).AbsoluteUri
$tempProfile = Join-Path $env:TEMP "trm-hero-$PID"
foreach ($theme in 'dark', 'light') {
  $png = Join-Path $PSScriptRoot "hero-$theme.png"
  $chromeArgs = '--headless=new', '--hide-scrollbars', '--force-device-scale-factor=2', '--window-size=1680,840',
    '--virtual-time-budget=8000', "--user-data-dir=`"$tempProfile`"", "--screenshot=`"$png`"", "`"${page}?theme=$theme`""
  Start-Process -FilePath $Chrome -ArgumentList $chromeArgs -Wait -WindowStyle Hidden
  Get-Item $png
}
Remove-Item $tempProfile -Recurse -Force -ErrorAction SilentlyContinue
