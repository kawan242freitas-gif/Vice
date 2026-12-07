$ErrorActionPreference = 'Stop'

$projectRoot = $PSScriptRoot
$binaryPath = Join-Path $projectRoot 'target-menu2\debug\polcord-desktop.exe'
$installerRoot = Join-Path $projectRoot 'installer'
$stagingRoot = Join-Path $installerRoot 'staging'
$outputRoot = Join-Path (Split-Path $projectRoot -Parent) 'dist'
$outputPath = Join-Path $outputRoot 'POLCORD-Setup-0.1.0.exe'
$sedPath = Join-Path $stagingRoot 'polcord-installer.sed'

if (-not (Test-Path -LiteralPath $binaryPath)) {
    throw "Build não encontrada: $binaryPath. Execute cargo build --target-dir target-lucide antes."
}

New-Item -ItemType Directory -Path $stagingRoot -Force | Out-Null
New-Item -ItemType Directory -Path $outputRoot -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $installerRoot 'install.cmd') -Destination $stagingRoot -Force
Copy-Item -LiteralPath (Join-Path $installerRoot 'install.ps1') -Destination $stagingRoot -Force
Copy-Item -LiteralPath $binaryPath -Destination (Join-Path $stagingRoot 'polcord-desktop.exe') -Force

$sed = @"
[Version]
Class=IEXPRESS
SEDVersion=3
[Options]
PackagePurpose=InstallApp
ShowInstallProgramWindow=1
HideExtractAnimation=1
UseLongFileName=1
InsideCompressed=1
CAB_FixedSize=0
CAB_ResvCodeSigning=0
RebootMode=N
InstallPrompt=%InstallPrompt%
DisplayLicense=
FinishMessage=%FinishMessage%
TargetName=%TargetName%
FriendlyName=%FriendlyName%
AppLaunched=%AppLaunched%
PostInstallCmd=%PostInstallCmd%
AdminQuietInstCmd=%AdminQuietInstCmd%
UserQuietInstCmd=%UserQuietInstCmd%
SourceFiles=SourceFiles
[Strings]
InstallPrompt=Instalar o POLCORD?
FinishMessage=POLCORD instalado com sucesso.
TargetName=$outputPath
FriendlyName=POLCORD
AppLaunched=cmd.exe /c install.cmd
PostInstallCmd=<None>
AdminQuietInstCmd=
UserQuietInstCmd=
FILE0="install.cmd"
FILE1="install.ps1"
FILE2="polcord-desktop.exe"
[SourceFiles]
SourceFiles0=$stagingRoot
[SourceFiles0]
%FILE0%=
%FILE1%=
%FILE2%=
"@

Set-Content -LiteralPath $sedPath -Value $sed -Encoding ASCII
$iexpressPath = Join-Path $env:WINDIR 'System32\iexpress.exe'
$process = Start-Process -FilePath $iexpressPath -ArgumentList @('/N', '/Q', '/M', $sedPath) -Wait -PassThru
if ($process.ExitCode -ne 0) {
    throw "IExpress falhou com código $($process.ExitCode)."
}

if (-not (Test-Path -LiteralPath $outputPath)) {
    throw "O instalador não foi gerado em: $outputPath"
}

Write-Host "Instalador gerado: $outputPath"
