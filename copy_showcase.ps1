$artDir = 'C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08'
$imgDir = 'assets\images'

Copy-Item "$artDir\phase5_10_learner_hub_authenticated.png" "$imgDir\showcase_learner_hub.png" -Force
Copy-Item "$artDir\phase5_11_learning_areas_directory.png" "$imgDir\showcase_learning_areas.png" -Force
Copy-Item "$artDir\phase5_12_revision_centre_maths.png" "$imgDir\showcase_revision.png" -Force
Copy-Item "$artDir\phase5_14_homework_workspace_kes.png" "$imgDir\showcase_homework.png" -Force
Copy-Item "$artDir\phase5_15_ai_copilot_kiswahili.png" "$imgDir\showcase_copilot.png" -Force

Write-Host "All showcase screenshots copied successfully to $imgDir"
