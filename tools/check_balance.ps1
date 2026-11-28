# Automated Weapon DPS, Boss TTK & Economy Balance Verifier
# Run after ANY edit to weapon/enemy/day balance tables!
$js = Get-Content (Join-Path $PSScriptRoot '..\js\data.js') -Raw
$wMatches = [regex]::Matches($js, "\{\s*id:\s*'([^']+)'[\s\S]*?color:\s*'[^']+'\s*\}")
Write-Output '=== WEAPON BALANCE MATRIX (LV1 / LV5) ==='
$rows = @()
foreach ($m in $wMatches) {
  $b = $m.Value
  $id = [regex]::Match($b, "id:\s*'([^']+)'").Groups[1].Value
  $price = [double][regex]::Match($b, "price:\s*([0-9.]+)").Groups[1].Value
  $curr = [regex]::Match($b, "currency:\s*'([^']+)'").Groups[1].Value
  $dmg = [double][regex]::Match($b, "damage:\s*([0-9.]+)").Groups[1].Value
  $rate = [double][regex]::Match($b, "fireRate:\s*([0-9.]+)").Groups[1].Value
  $mag = [double][regex]::Match($b, "magSize:\s*([0-9.]+)").Groups[1].Value
  $rel = [double][regex]::Match($b, "reloadTime:\s*([0-9.]+)").Groups[1].Value
  $pel = [double][regex]::Match($b, "pellets:\s*([0-9.]+)").Groups[1].Value
  $prc = [double][regex]::Match($b, "pierce:\s*([0-9.]+)").Groups[1].Value
  $bossM = if ($b -match "bossMult:\s*([0-9.]+)") { [double]$Matches[1] } else { 1.0 }
  $bCrit = if ($b -match "bonusCrit:\s*([0-9.]+)") { [double]$Matches[1] } else { 0.0 }
  $shotDmg = $dmg * $pel
  $critEv = 1 + (0.10 + $bCrit) * 0.90
  $burst = [math]::Round($shotDmg * $rate, 1)
  $sust = if ($id -eq 'katana') { $burst } else { [math]::Round(($shotDmg * $mag) / (($mag / $rate) + $rel), 1) }
  $bossSust = [math]::Round($sust * $bossM * $critEv, 1)
  $rows += [PSCustomObject]@{
    ID=$id; Price="$price $curr"; Burst=$burst; Sust=$sust; BossSust=$bossSust; Pierce=$prc; BossMult=$bossM
  }
}
$rows | Format-Table -AutoSize
