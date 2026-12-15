param(
  [ValidateSet('yandex', 'vk')]
  [string]$Platform = 'yandex'
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$root = Split-Path -Parent $PSScriptRoot
$zipPath = Join-Path $root "dead-journal-$Platform.zip"
$temporaryPath = "$zipPath.tmp"
if (Test-Path -LiteralPath $temporaryPath) { Remove-Item -LiteralPath $temporaryPath -Force }
$files = @(Get-Item (Join-Path $root 'index.html')) +
  (Get-ChildItem (Join-Path $root 'css') -File -Recurse) +
  (Get-ChildItem (Join-Path $root 'js') -File -Recurse) +
  (Get-ChildItem (Join-Path $root 'assets') -File -Recurse)
$zip = [System.IO.Compression.ZipFile]::Open($temporaryPath, 'Create')
try {
  foreach ($f in $files) {
    $rel = $f.FullName.Substring($root.Length + 1) -replace '\\', '/'
    if ($Platform -eq 'vk' -and $rel -eq 'index.html') {
      # A VK package must also work in the platform preview without launch parameters.
      $html = [IO.File]::ReadAllText($f.FullName)
      $start = $html.IndexOf('<!-- Platform SDK Bootstrap')
      $end = $html.IndexOf('</script>', $start)
      if ($start -lt 0 -or $end -lt 0) { throw 'Platform bootstrap not found' }
      $bootstrap = @"
<script>
    window.__VK_GAMES_BUILD__ = true;
    window.__VK_GAMES_ENV__ = true;
    window.__YANDEX_SDK_OFFLINE__ = true;
    window.__DEFAULT_LANG__ = 'ru';
    document.documentElement.classList.add('is-vk-games');
  </script>
"@
      $page = $html.Substring(0,$start) + $bootstrap + $html.Substring($end+9)
      if ($page.Contains('/sdk.js')) { throw 'Unexpected SDK URL in VK package' }
      $writer = [IO.StreamWriter]::new($zip.CreateEntry($rel).Open(), [Text.UTF8Encoding]::new($false))
      try { $writer.Write($page) } finally { $writer.Dispose() }
    } else {
      [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
  }
} finally { $zip.Dispose() }

$check = [System.IO.Compression.ZipFile]::OpenRead($temporaryPath)
try {
  $cnt = $check.Entries.Count
  $bad = @($check.Entries | Where-Object { $_.FullName -match '\\|^(docs|tools|store)/' })
  if ($bad.Count -or $cnt -ne $files.Count) { throw 'Unexpected archive contents' }
  foreach ($item in @('index.html','css/ink.css','js/main.js','assets/cover.jpg','js/vendor/vk-bridge.min.js')) {
    if (!$check.GetEntry($item)) { throw "Missing $item" }
  }
} finally { $check.Dispose() }
Move-Item -LiteralPath $temporaryPath -Destination $zipPath -Force
$mb = [math]::Round((Get-Item $zipPath).Length / 1MB, 2)
Write-Output "$Platform ZIP OK: $cnt files, $mb MB"
