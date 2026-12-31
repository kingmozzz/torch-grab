Add-Type -AssemblyName System.Drawing

$path = 'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08\.user_uploaded\media_1792366925010_7da3b35b.jpg'
$bmp = New-Object System.Drawing.Bitmap($path)
Write-Host ("Image D Dimensions: " + $bmp.Width + " x " + $bmp.Height)

# Let's inspect lines 600 to 768 to see where the text/watermark is situated
# The text is white watermark in the bottom-left corner.
# Let's see the height: 768. The text usually starts around y=640 or y=650.
$bmp.Dispose()
