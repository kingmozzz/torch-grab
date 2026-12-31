$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edgePath)) { $edgePath = "C:\Program Files\Microsoft\Edge\Application\msedge.exe" }

$artifactDir = "C:\Users\Mo\.gemini\antigravity\brain\c65f3439-8822-4099-a4a0-a646ba762c08"
$port = 9445
$userDataDir = "$env:TEMP\edge_phase2_test_$(Get-Random)"

# Start Edge with remote debugging
$proc = Start-Process -FilePath $edgePath -ArgumentList @(
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--window-size=1600,1050",
    "--remote-debugging-port=$port",
    "--user-data-dir=$userDataDir",
    "http://localhost:3030/"
) -PassThru

Start-Sleep -Seconds 3

function Send-CdpMsg($ws, $msg) {
    $cts = [System.Threading.CancellationTokenSource]::new(15000)
    $b = [System.Text.Encoding]::UTF8.GetBytes($msg)
    $ws.SendAsync([System.ArraySegment[byte]]::new($b), [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $cts.Token).Wait()

    $buffer = [byte[]]::new(4194304)
    $ms = [System.IO.MemoryStream]::new()
    $done = $false
    while (-not $done -and $ws.State -eq [System.Net.WebSockets.WebSocketState]::Open) {
        $seg = [System.ArraySegment[byte]]::new($buffer)
        $t = $ws.ReceiveAsync($seg, [System.Threading.CancellationToken]::None)
        $t.Wait(15000)
        $ms.Write($buffer, 0, $t.Result.Count)
        if ($t.Result.EndOfMessage) { $done = $true }
    }
    return [System.Text.Encoding]::UTF8.GetString($ms.ToArray())
}

function Capture-Screenshot($ws, $id, $outPath) {
    $shotCmd = '{"id":' + $id + ',"method":"Page.captureScreenshot","params":{"format":"png"}}'
    $resp = Send-CdpMsg $ws $shotCmd
    $json = ConvertFrom-Json $resp
    if ($json.result -and $json.result.data) {
        $bytes = [System.Convert]::FromBase64String($json.result.data)
        [System.IO.File]::WriteAllBytes($outPath, $bytes)
        Write-Host "Captured: $outPath ($($bytes.Length) bytes)"
        return $true
    } else {
        Write-Host "Screenshot failed: $resp"
        return $false
    }
}

function Eval-Js($ws, $id, $code) {
    $escaped = $code.Replace('\', '\\').Replace('"', '\"').Replace("`n", '\n').Replace("`r", '')
    $evalCmd = '{"id":' + $id + ',"method":"Runtime.evaluate","params":{"expression":"' + $escaped + '","returnByValue":true}}'
    $resp = Send-CdpMsg $ws $evalCmd
    return ConvertFrom-Json $resp
}

try {
    $tabs = Invoke-RestMethod -Uri "http://127.0.0.1:$port/json"
    $pageTab = $tabs | Where-Object { $_.type -eq "page" } | Select-Object -First 1
    if ($pageTab) {
        $wsUrl = [System.Uri]$pageTab.webSocketDebuggerUrl
        $ws = [System.Net.WebSockets.ClientWebSocket]::new()
        $cts = [System.Threading.CancellationTokenSource]::new(10000)
        $ws.ConnectAsync($wsUrl, $cts.Token).Wait()

        # Enable runtime & console
        Send-CdpMsg $ws '{"id":100,"method":"Console.enable"}' | Out-Null
        Send-CdpMsg $ws '{"id":101,"method":"Runtime.enable"}' | Out-Null

        Start-Sleep -Milliseconds 800

        # Check console errors
        $chk = Eval-Js $ws 102 "document.title"
        Write-Host "Page Title: $($chk.result.result.value)"

        # 1. Capture Learner Hub (Mohamed Naser active, soft teal name, dynamic greeting, clean sidebar, compact rank)
        Capture-Screenshot $ws 103 "$artifactDir\phase2_learner_hub.png"

        # 2. Open Account Switcher Modal
        Eval-Js $ws 104 "openAccountSwitcherModal()" | Out-Null
        Start-Sleep -Milliseconds 500
        Capture-Screenshot $ws 105 "$artifactDir\phase2_account_switcher_modal.png"

        # 3. Switch to Alex Taylor (Clean Level 0 Student)
        Eval-Js $ws 106 "switchAccount('student-new')" | Out-Null
        Start-Sleep -Milliseconds 800
        Capture-Screenshot $ws 107 "$artifactDir\phase2_clean_account_learner_hub.png"

        # 4. Switch back to Mohamed Naser
        Eval-Js $ws 108 "switchAccount('student-mohamed')" | Out-Null
        Start-Sleep -Milliseconds 500

        # 5. Navigate to Revision Centre
        Eval-Js $ws 109 "navigateTo('revision')" | Out-Null
        Start-Sleep -Milliseconds 600
        Capture-Screenshot $ws 110 "$artifactDir\phase2_revision_centre_initial.png"

        # 6. Switch to Chemistry in Revision Centre (Verify Chemistry question loads, not math!)
        Eval-Js $ws 111 "document.getElementById('quiz-subject-select').value = 'chemistry'; changeQuizSubject('chemistry');" | Out-Null
        Start-Sleep -Milliseconds 600
        Capture-Screenshot $ws 112 "$artifactDir\phase2_revision_chemistry_isolated.png"

        # 7. Switch to Physics in Revision Centre (Verify Physics F=ma question loads!)
        Eval-Js $ws 113 "document.getElementById('quiz-subject-select').value = 'physics'; changeQuizSubject('physics');" | Out-Null
        Start-Sleep -Milliseconds 600
        Capture-Screenshot $ws 114 "$artifactDir\phase2_revision_physics_isolated.png"

        # 8. Open Pre-Session Customisation Modal
        Eval-Js $ws 115 "openRevisionConfigModal()" | Out-Null
        Start-Sleep -Milliseconds 500
        Capture-Screenshot $ws 116 "$artifactDir\phase2_revision_customise_modal.png"
        Eval-Js $ws 117 "closeRevisionConfigModal()" | Out-Null

        # 9. Complete a quick Revision Quiz to test Session Completion Screen and XP recording
        Eval-Js $ws 118 "startRevisionQuiz('maths')" | Out-Null
        Start-Sleep -Milliseconds 500
        # Answer Question 1 (math-quad-01 -> option 0 is correct)
        Eval-Js $ws 119 "selectQuizAnswer(0)" | Out-Null
        Start-Sleep -Milliseconds 400
        Capture-Screenshot $ws 120 "$artifactDir\phase2_revision_question_feedback.png"

        # Advance to completion
        Eval-Js $ws 121 "nextQuizQuestion()" | Out-Null
        Start-Sleep -Milliseconds 300
        Eval-Js $ws 122 "selectQuizAnswer(0); nextQuizQuestion();" | Out-Null
        Start-Sleep -Milliseconds 300
        Eval-Js $ws 123 "selectQuizAnswer(0); nextQuizQuestion();" | Out-Null
        Start-Sleep -Milliseconds 300
        Eval-Js $ws 124 "selectQuizAnswer(0); nextQuizQuestion();" | Out-Null
        Start-Sleep -Milliseconds 300
        Eval-Js $ws 125 "selectQuizAnswer(0); nextQuizQuestion();" | Out-Null
        Start-Sleep -Milliseconds 600
        Capture-Screenshot $ws 126 "$artifactDir\phase2_revision_completion_summary.png"

        # 10. Navigate to Leaderboards to verify 25 students table is preserved
        Eval-Js $ws 127 "navigateTo('leaderboards')" | Out-Null
        Start-Sleep -Milliseconds 500
        Capture-Screenshot $ws 128 "$artifactDir\phase2_leaderboards_table.png"

        # 11. Navigate to Badges to verify badge trophy grid is preserved
        Eval-Js $ws 129 "navigateTo('badges')" | Out-Null
        Start-Sleep -Milliseconds 500
        Capture-Screenshot $ws 130 "$artifactDir\phase2_badges_trophy_grid.png"

        Write-Host "All CDP test steps completed successfully."
        $ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, "Done", [System.Threading.CancellationToken]::None).Wait()
    }
} catch {
    Write-Host "CDP Error: $_"
} finally {
    Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
    Remove-Item -Recurse -Force $userDataDir -ErrorAction SilentlyContinue
}
