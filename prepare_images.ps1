Add-Type -AssemblyName System.Drawing

$imgDir = "C:\Users\Mo\.gemini\antigravity\scratch\autommyro-desktop\assets\images"
if (!(Test-Path $imgDir)) {
  New-Item -ItemType Directory -Path $imgDir -Force | Out-Null
}

# Image A: Science student (Hero)
$srcA = 'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08\.user_uploaded\media_1792366905933_80d301ac.png'
Copy-Item $srcA "$imgDir\raw_student_science.png" -Force

$bmpA = New-Object System.Drawing.Bitmap($srcA)
$rectA = New-Object System.Drawing.Rectangle(0, 382, $bmpA.Width, 259)
$cropA = $bmpA.Clone($rectA, $bmpA.PixelFormat)
$cropA.Save("$imgDir\hero_student_science.png", [System.Drawing.Imaging.ImageFormat]::Png)
$cropA.Dispose()
$bmpA.Dispose()
Write-Host "Created hero_student_science.png (457 x 259)"

# Image B: Computer learning lab
$srcB = 'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08\.user_uploaded\media_1792366912768_5b3fdd30.png'
Copy-Item $srcB "$imgDir\raw_computer_lab.png" -Force

$bmpB = New-Object System.Drawing.Bitmap($srcB)
$rectB = New-Object System.Drawing.Rectangle(0, 383, $bmpB.Width, 258)
$cropB = $bmpB.Clone($rectB, $bmpB.PixelFormat)
$cropB.Save("$imgDir\classroom_computer_lab.png", [System.Drawing.Imaging.ImageFormat]::Png)
$cropB.Dispose()
$bmpB.Dispose()
Write-Host "Created classroom_computer_lab.png (457 x 258)"

# Image C: Science lab practical
$srcC = 'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08\.user_uploaded\media_1792366918517_ae6d3aa1.png'
Copy-Item $srcC "$imgDir\raw_science_lab.png" -Force

$bmpC = New-Object System.Drawing.Bitmap($srcC)
$rectC = New-Object System.Drawing.Rectangle(0, 382, $bmpC.Width, 259)
$cropC = $bmpC.Clone($rectC, $bmpC.PixelFormat)
$cropC.Save("$imgDir\science_classroom_practical.png", [System.Drawing.Imaging.ImageFormat]::Png)
$cropC.Dispose()
$bmpC.Dispose()
Write-Host "Created science_classroom_practical.png (457 x 259)"

# Image D: Community plants & outdoor learning
$srcD = 'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08\.user_uploaded\media_1792366925010_7da3b35b.jpg'
Copy-Item $srcD "$imgDir\raw_community_plants.jpg" -Force

$bmpD = New-Object System.Drawing.Bitmap($srcD)
# Save cropped version that excludes the bottom watermark cleanly: Y=0..635
$rectD = New-Object System.Drawing.Rectangle(0, 0, $bmpD.Width, 635)
$cropD = $bmpD.Clone($rectD, $bmpD.PixelFormat)
$cropD.Save("$imgDir\community_learning_agriculture.jpg", [System.Drawing.Imaging.ImageFormat]::Jpeg)
$cropD.Dispose()
$bmpD.Dispose()
Write-Host "Created community_learning_agriculture.jpg (1024 x 635)"
