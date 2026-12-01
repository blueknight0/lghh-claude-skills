param(
  [Parameter(Mandatory = $true)][string]$deck,
  [string]$out = ""
)
# Embed the TrueType fonts used in a deck (e.g. NanumSquare Neo) so PCs without the font show it correctly.
# Opens the deck in PowerPoint and saves it with EmbedTrueTypeFonts. With no -out, the deck is replaced in place.
# A PowerPoint window that was already open is left running.
$ErrorActionPreference = "Stop"
$deckPath = (Resolve-Path -LiteralPath $deck).Path
if ($out -eq "") { $outPath = $deckPath } else { $outPath = [System.IO.Path]::GetFullPath($out) }
$tmp = [System.IO.Path]::Combine([System.IO.Path]::GetDirectoryName($outPath), "_embed_" + [System.IO.Path]::GetFileName($outPath))

$wasRunning = @(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -gt 0
$app = New-Object -ComObject PowerPoint.Application
$msg = ""
try {
  $pres = $app.Presentations.Open($deckPath, 0, 0, 0)
  $fonts = @()
  foreach ($f in $pres.Fonts) { $fonts += ("{0} (embeddable={1})" -f $f.Name, $f.Embeddable) }
  $pres.SaveAs($tmp, 24, -1)
  $pres.Close()
  Move-Item -Force -LiteralPath $tmp -Destination $outPath
  $msg = "saved=" + $outPath + " fonts: " + ($fonts -join "; ")
} catch {
  $msg = "error: " + $_.Exception.Message
  if (Test-Path -LiteralPath $tmp) { Remove-Item -Force -LiteralPath $tmp }
} finally {
  if (-not $wasRunning) { $app.Quit() }
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($app) | Out-Null
}
Write-Output $msg
