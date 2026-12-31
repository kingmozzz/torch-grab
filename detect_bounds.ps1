Add-Type -AssemblyName System.Drawing

function Get-ContentBox($path) {
  $bmp = New-Object System.Drawing.Bitmap($path)
  $w = $bmp.Width
  $h = $bmp.Height
  
  $minY = $h
  $maxY = 0
  
  for ($y = 0; $y -lt $h; $y++) {
    $rowHasContent = $false
    for ($x = 0; $x -lt $w; $x += 4) {
      $pixel = $bmp.GetPixel($x, $y)
      # Check if pixel is not black (brightness > 15)
      if ($pixel.R -gt 15 -or $pixel.G -gt 15 -or $pixel.B -gt 15) {
        $rowHasContent = $true
        break
      }
    }
    if ($rowHasContent) {
      if ($y -lt $minY) { $minY = $y }
      if ($y -gt $maxY) { $maxY = $y }
    }
  }
  
  $bmp.Dispose()
  return @{ Width = $w; Height = $h; MinY = $minY; MaxY = $maxY; ContentHeight = ($maxY - $minY + 1) }
}

$files = @(
  'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08\.user_uploaded\media_1792366905933_80d301ac.png',
  'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08\.user_uploaded\media_1792366912768_5b3fdd30.png',
  'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08\.user_uploaded\media_1792366918517_ae6d3aa1.png'
)

$names = @('Image A (Hero Student)', 'Image B (Computer Lab)', 'Image C (Science Class)')

for ($i = 0; $i -lt $files.Count; $i++) {
  $res = Get-ContentBox($files[$i])
  Write-Host ($names[$i] + ": W=" + $res.Width + " H=" + $res.Height + " MinY=" + $res.MinY + " MaxY=" + $res.MaxY + " ContentH=" + $res.ContentHeight)
}
