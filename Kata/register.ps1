param([Parameter(Mandatory=$true)][ValidatePattern('^[a-p]{32}$')][string]$ExtensionId,[switch]$Wasm)
$ErrorActionPreference='Stop'
$dir=$PSScriptRoot
$id=$ExtensionId
$entry=if($Wasm){'host.cjs'}else{'gpu.cjs'}
$node=(Get-Command node.exe -CommandType Application).Source
@('@echo off', ('"'+$node+'" "%~dp0'+$entry+'"')) | Set-Content -LiteralPath "$dir\start.cmd" -Encoding ascii
@{name='com.hexlens.kata';description='Hex Lens local KataHex engine';path="$dir\start.cmd";type='stdio';allowed_origins=@("chrome-extension://$id/")} | ConvertTo-Json | Set-Content -LiteralPath "$dir\host.json" -Encoding ascii
$key='HKCU:\Software\Google\Chrome\NativeMessagingHosts\com.hexlens.kata'
New-Item -Path $key -Force | Out-Null
Set-Item -Path $key -Value "$dir\host.json"
Get-Content "$dir\host.json"

