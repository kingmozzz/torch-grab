Add-Type -AssemblyName System.Drawing

$paths = @(
  'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08\.user_uploaded\media_1792366905933_80d301ac.png',
  'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08\.user_uploaded\media_1792366912768_5b3fdd30.png',
  'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08\.user_uploaded\media_1792366918517_ae6d3aa1.png',
  'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08\.user_uploaded\media_1792366925010_7da3b35b.jpg'
)

$labels = @('Image A (Science Student)', 'Image B (Computer Lab)', 'Image C (Science Lab Class)', 'Image D (Community Plants)')

for ($i = 0; $i -lt $paths.Count; $i++) {
  $file = $paths[$i]
  $img = [System.Drawing.Image]::FromFile($file)
  Write-Host ($labels[$i] + " -> Dimensions: " + $img.Width + " x " + $img.Height)
  $img.Dispose()
}
