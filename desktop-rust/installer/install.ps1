$ErrorActionPreference = 'Stop'

$installRoot = Join-Path $env:LOCALAPPDATA 'POLCORD'
$appPath = Join-Path $installRoot 'POLCORD.exe'
$sourcePath = Join-Path $PSScriptRoot 'polcord-desktop.exe'

New-Item -ItemType Directory -Path $installRoot -Force | Out-Null
Copy-Item -LiteralPath $sourcePath -Destination $appPath -Force

$shell = New-Object -ComObject WScript.Shell
$startMenuRoot = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs'
$desktopRoot = [Environment]::GetFolderPath('Desktop')

function New-PolcordShortcut([string]$shortcutPath) {
    $shortcut = $shell.CreateShortcut($shortcutPath)
    $shortcut.TargetPath = $appPath
    $shortcut.WorkingDirectory = $installRoot
    $shortcut.IconLocation = "$appPath,0"
    $shortcut.Save()
}

New-PolcordShortcut (Join-Path $startMenuRoot 'POLCORD.lnk')
New-PolcordShortcut (Join-Path $desktopRoot 'POLCORD.lnk')

Write-Host 'POLCORD instalado com sucesso.'
