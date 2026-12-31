Add-Type -AssemblyName System.Drawing

$path = 'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08\.user_uploaded\media_1792366925010_7da3b35b.jpg'
$bmp = New-Object System.Drawing.Bitmap($path)

# Let's check rows 600 to 767 in the bottom-left area x from 20 to 400
for ($y = 620; $y -lt 768; $y += 5) {
  $whiteCount = 0
  for ($x = 20; $x -lt 400; $x++) {
    $p = $bmp.GetPixel($x, $y)
    # The watermark text is bright white (R>240, G>240, B>240)
    if ($p.R -gt 240 -and $p.G -gt 240 -and $p.B -gt 240) {
      $whiteCount++
    }
  }
  if ($whiteCount -gt 10) {
    Write-Host ("Watermark text detected around Y = " + $y + " (white pixels: " + $whiteCount + ")")
  }
}
$bmp.Dispose()
