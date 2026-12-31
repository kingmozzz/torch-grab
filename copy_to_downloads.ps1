$Source = "C:\Users\Mo\.gemini\antigravity\scratch\autommyro-desktop"
$DestFolder = "C:\Users\Mo\Downloads\Myro-Education-Platform"
$DestZip = "C:\Users\Mo\Downloads\Myro-Education-Platform.zip"

Write-Host "1. Preparing destination directory in Downloads..."
if (Test-Path $DestFolder) {
    Remove-Item -Path $DestFolder -Recurse -Force
}
if (Test-Path $DestZip) {
    Remove-Item -Path $DestZip -Force
}

Write-Host "2. Copying complete Myro platform files to: $DestFolder ..."
New-Item -ItemType Directory -Path $DestFolder -Force | Out-Null

# Copy all files and folders excluding any temporary caches
$Items = Get-ChildItem -Path $Source
foreach ($item in $Items) {
    if ($item.Name -notmatch "^\.temp") {
        Copy-Item -Path $item.FullName -Destination $DestFolder -Recurse -Force
    }
}

Write-Host "3. Generating compressed portable archive: $DestZip ..."
Compress-Archive -Path "$DestFolder\*" -DestinationPath $DestZip -CompressionLevel Optimal -Force

Write-Host "4. Verification:"
$FolderItems = (Get-ChildItem -Path $DestFolder -Recurse).Count
$ZipSizeMb = ((Get-Item $DestZip).Length / 1MB).ToString("0.00")

Write-Host "Successfully copied $FolderItems files and directories to: $DestFolder"
Write-Host "Successfully generated zip archive ($ZipSizeMb MB) at: $DestZip"
