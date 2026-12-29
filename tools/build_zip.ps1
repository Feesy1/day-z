param(
  [ValidateSet('yandex', 'vk', 'web')]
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
if ($Platform -eq 'web') {
  & node (Join-Path $PSScriptRoot 'prepare_web.cjs')
  if ($LASTEXITCODE -ne 0) { throw 'Unable to prepare standalone asset list' }
  foreach ($name in @('offline-pack.json','manifest.webmanifest','day-z-worker.js','store/yandex_icon_512x512.png')) {
    $files += Get-Item -LiteralPath (Join-Path $root $name)
  }
} else {
  $files = @($files | Where-Object { $_.FullName -ne (Join-Path $root 'js/offline.js') })
}
$zip = [System.IO.Compression.ZipFile]::Open($temporaryPath, 'Create')
try {
  foreach ($f in $files) {
    $rel = $f.FullName.Substring($root.Length + 1) -replace '\\', '/'
    if ($rel -eq 'index.html') {
      $html = [IO.File]::ReadAllText($f.FullName)
      if ($Platform -ne 'web') {
        $html = $html -replace '(?s)<!-- Standalone web app -->.*?<!-- End standalone web app -->', ''
        $html = $html -replace '<script src="\./js/offline\.js[^"]*"></script>', ''
        if ($html.Contains('manifest.webmanifest') -or $html.Contains('./js/offline.js')) { throw 'Unexpected offline bootstrap' }
      }
      $page = $html
      if ($Platform -ne 'yandex') {
        $start = $html.IndexOf('<!-- Platform SDK Bootstrap')
        if ($start -lt 0) { throw 'Platform bootstrap not found' }
        $end = $html.IndexOf('</script>', $start)
        if ($end -lt 0) { throw 'Unclosed platform bootstrap' }
        if ($Platform -eq 'vk') {
          # VK preview does not always supply launch parameters.
          $bootstrap = @"
<script>
    window.__VK_GAMES_BUILD__ = true;
    window.__VK_GAMES_ENV__ = true;
    window.__YANDEX_SDK_OFFLINE__ = true;
    window.__DEFAULT_LANG__ = 'ru';
    document.documentElement.classList.add('is-vk-games');
  </script>
"@
        } else {
          $bootstrap = @"
<script>
    window.__YANDEX_SDK_OFFLINE__ = true;
    document.documentElement.classList.add('is-standalone-web');
  </script>
"@
        }
        $page = $html.Substring(0,$start) + $bootstrap + $html.Substring($end+9)
        if ($page.Contains('/sdk.js')) { throw "Unexpected SDK URL in $Platform package" }
      }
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
  $bad = @($check.Entries | Where-Object {
    $_.FullName -match '\\|^(docs|tools|store)/' -and
    !($Platform -eq 'web' -and $_.FullName -eq 'store/yandex_icon_512x512.png')
  })
  if ($bad.Count -or $cnt -ne $files.Count) { throw 'Unexpected archive contents' }
  foreach ($item in @('index.html','css/ink.css','css/mobile.css','js/main.js','js/mobile.js',
      'assets/pier-cover99.webp','assets/pier-phone99.webp','css/title.css',
      'js/render/dock_suit.js','js/render/title_screen.js','js/vendor/vk-bridge.min.js')) {
    if (!$check.GetEntry($item)) { throw "Missing $item" }
  }
  foreach ($item in @('js/offline.js','day-z-worker.js','manifest.webmanifest','offline-pack.json','store/yandex_icon_512x512.png')) {
    if ([bool]$check.GetEntry($item) -ne ($Platform -eq 'web')) { throw "Wrong $Platform package file: $item" }
  }
} finally { $check.Dispose() }
Move-Item -LiteralPath $temporaryPath -Destination $zipPath -Force
$mb = [math]::Round((Get-Item $zipPath).Length / 1MB, 2)
Write-Output "$Platform ZIP OK: $cnt files, $mb MB"
