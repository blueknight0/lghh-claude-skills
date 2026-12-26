param(
  [Parameter(Mandatory = $true)][string]$deck,
  [Parameter(Mandatory = $true)][string]$outDir,
  [int]$w = 1600,
  [int]$h = 900
)
# Render check for Windows (no LibreOffice needed).
# Opens the deck in PowerPoint read-only, exports every slide as slide-NN.png,
# and writes qa.json with text that overflows its box ("over") and shapes outside the slide ("outside").
# A PowerPoint window that was already open is left running.
$ErrorActionPreference = "Stop"
$deckPath = (Resolve-Path -LiteralPath $deck).Path
if (-not (Test-Path -LiteralPath $outDir)) { New-Item -ItemType Directory -Path $outDir | Out-Null }
$outPath = (Resolve-Path -LiteralPath $outDir).Path
Get-ChildItem -LiteralPath $outPath -Filter "slide-*.png" -ErrorAction SilentlyContinue | Remove-Item -Force
$jsonPath = Join-Path $outPath "qa.json"

$wasRunning = @(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -gt 0
$result = @{ deck = $deckPath; opened = $false; slides = 0; over = @(); outside = @(); images = @(); error = "" }
$app = New-Object -ComObject PowerPoint.Application

function Test-Shape($sl, $sh, $slideH, $slideW) {
  $items = @()
  if ($sh.Type -eq 6) { foreach ($g in $sh.GroupItems) { $items += $g } } else { $items += $sh }
  foreach ($s in $items) {
    if (($s.Top + $s.Height) -gt ($slideH + 1) -or ($s.Left + $s.Width) -gt ($slideW + 1) -or $s.Top -lt -1 -or $s.Left -lt -1) {
      $script:result.outside += @{ slide = $sl.SlideIndex; name = $s.Name; top = [math]::Round($s.Top / 72, 2); height = [math]::Round($s.Height / 72, 2) }
    }
    if ($s.HasTextFrame -eq -1 -and $s.TextFrame.HasText -eq -1) {
      $bh = $s.TextFrame.TextRange.BoundHeight
      $bw = $s.TextFrame.TextRange.BoundWidth
      if ($bh -gt ($s.Height + 3) -or $bw -gt ($s.Width + 3)) {
        $t = $s.TextFrame.TextRange.Text
        if ($t.Length -gt 60) { $t = $t.Substring(0, 60) }
        $script:result.over += @{ slide = $sl.SlideIndex; name = $s.Name; boxH = [math]::Round($s.Height / 72, 2); textH = [math]::Round($bh / 72, 2); text = $t }
      }
    }
  }
}

try {
  $pres = $app.Presentations.Open($deckPath, $true, $false, $false)
  $result.opened = $true
  $result.slides = $pres.Slides.Count
  $slideH = $pres.PageSetup.SlideHeight
  $slideW = $pres.PageSetup.SlideWidth
  foreach ($sl in $pres.Slides) {
    foreach ($sh in $sl.Shapes) { Test-Shape $sl $sh $slideH $slideW }
    $png = Join-Path $outPath ("slide-{0:D2}.png" -f $sl.SlideIndex)
    $eh = [int][math]::Round($w * $slideH / $slideW)  # height follows the slide aspect (A4 landscape or 16:9)
    $sl.Export($png, "PNG", $w, $eh)
    $result.images += $png
  }
  $pres.Close()
} catch {
  $result.error = $_.Exception.Message
} finally {
  if (-not $wasRunning) { $app.Quit() }
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($app) | Out-Null
}
$result | ConvertTo-Json -Depth 5 | Out-File -Encoding utf8 $jsonPath
Write-Output ("opened=" + $result.opened + " slides=" + $result.slides + " over=" + $result.over.Count + " outside=" + $result.outside.Count + " json=" + $jsonPath + " " + $result.error)
