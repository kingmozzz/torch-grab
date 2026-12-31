Add-Type -AssemblyName System.Drawing

$path = 'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08\.user_uploaded\media_1792366925010_7da3b35b.jpg'
$bmp = New-Object System.Drawing.Bitmap($path)

for ($y = 620; $y -lt 765; $y += 10) {
  $p = $bmp.GetPixel(60, $y)
  Write-Host ("Y=${y} - R=" + $p.R + " G=" + $p.G + " B=" + $p.B)
}

$bmp.Dispose()
