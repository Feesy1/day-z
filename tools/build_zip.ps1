Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$root = Split-Path -Parent $PSScriptRoot
$zipPath = Join-Path $root 'dead-journal-yandex.zip'
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
$zip = [System.IO.Compression.ZipFile]::Open($zipPath, 'Create')
$files = @(Get-Item (Join-Path $root 'index.html')) +
  (Get-ChildItem (Join-Path $root 'css') -File -Recurse) +
  (Get-ChildItem (Join-Path $root 'js') -File -Recurse) +
  (Get-ChildItem (Join-Path $root 'assets') -File -Recurse)
foreach ($f in $files) {
  $rel = $f.FullName.Substring($root.Length + 1) -replace '\\', '/'
  [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
}
$zip.Dispose()
$check = [System.IO.Compression.ZipFile]::OpenRead($zipPath)
$badSlashes = ($check.Entries | Where-Object { $_.FullName -like '*\*' }).Count
$badDirs = ($check.Entries | Where-Object { $_.FullName -match '^(docs|tools|store)/' }).Count
$cnt = $check.Entries.Count
$check.Dispose()
$mb = [math]::Round((Get-Item $zipPath).Length / 1MB, 2)
Write-Output "ZIP OK: $cnt files, $mb MB, badSlashes=$badSlashes, badDirs=$badDirs"
