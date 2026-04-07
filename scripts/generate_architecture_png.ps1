Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$outputDir = Join-Path $root "docs"
New-Item -ItemType Directory -Force -Path $outputDir | Out-Null
$outputPath = Join-Path $outputDir "system-architecture.png"

$width = 1800
$height = 1080
$bmp = New-Object System.Drawing.Bitmap($width, $height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

$bg = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(246, 248, 252))
$g.FillRectangle($bg, 0, 0, $width, $height)

$titleFont = New-Object System.Drawing.Font("Segoe UI", 26, [System.Drawing.FontStyle]::Bold)
$subtitleFont = New-Object System.Drawing.Font("Segoe UI", 11, [System.Drawing.FontStyle]::Regular)
$sectionFont = New-Object System.Drawing.Font("Segoe UI", 16, [System.Drawing.FontStyle]::Bold)
$cardFont = New-Object System.Drawing.Font("Segoe UI", 11, [System.Drawing.FontStyle]::Bold)
$bodyFont = New-Object System.Drawing.Font("Segoe UI", 9, [System.Drawing.FontStyle]::Regular)
$smallFont = New-Object System.Drawing.Font("Segoe UI", 8, [System.Drawing.FontStyle]::Regular)

$textBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(36, 42, 54))
$mutedBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(92, 104, 125))
$whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$linePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(95, 111, 255), 3)
$linePen.EndCap = [System.Drawing.Drawing2D.LineCap]::ArrowAnchor
$softLinePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(148, 163, 184), 2)
$softLinePen.EndCap = [System.Drawing.Drawing2D.LineCap]::ArrowAnchor

function New-RoundRectPath {
    param(
        [float]$X,
        [float]$Y,
        [float]$W,
        [float]$H,
        [float]$R
    )
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $R * 2
    $path.AddArc($X, $Y, $d, $d, 180, 90)
    $path.AddArc($X + $W - $d, $Y, $d, $d, 270, 90)
    $path.AddArc($X + $W - $d, $Y + $H - $d, $d, $d, 0, 90)
    $path.AddArc($X, $Y + $H - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    return $path
}

function Draw-RoundedBox {
    param(
        [float]$X,
        [float]$Y,
        [float]$W,
        [float]$H,
        [string]$Title,
        [string[]]$Lines,
        [System.Drawing.Color]$FillColor,
        [System.Drawing.Color]$BorderColor
    )
    $path = New-RoundRectPath -X $X -Y $Y -W $W -H $H -R 18
    $fill = New-Object System.Drawing.SolidBrush($FillColor)
    $pen = New-Object System.Drawing.Pen($BorderColor, 2)
    $g.FillPath($fill, $path)
    $g.DrawPath($pen, $path)
    $g.DrawString($Title, $cardFont, $textBrush, $X + 18, $Y + 14)
    $lineY = $Y + 46
    foreach ($line in $Lines) {
        $g.DrawString($line, $bodyFont, $mutedBrush, $X + 18, $lineY)
        $lineY += 18
    }
    $fill.Dispose()
    $pen.Dispose()
    $path.Dispose()
}

function Draw-Arrow {
    param(
        [float]$X1,
        [float]$Y1,
        [float]$X2,
        [float]$Y2,
        [string]$Label = "",
        [switch]$Soft
    )
    $pen = if ($Soft) { $softLinePen } else { $linePen }
    $g.DrawLine($pen, $X1, $Y1, $X2, $Y2)
    if ($Label) {
        [single]$midX = ($X1 + $X2) / 2
        [single]$midY = ($Y1 + $Y2) / 2
        $size = $g.MeasureString($Label, $smallFont)
        [single]$padX = 10
        [single]$padY = 4
        [single]$rectX = $midX - ($size.Width / 2) - $padX
        [single]$rectY = $midY - ($size.Height / 2) - $padY
        [single]$rectW = $size.Width + ($padX * 2)
        [single]$rectH = $size.Height + ($padY * 2)
        $g.FillRectangle($whiteBrush, $rectX, $rectY, $rectW, $rectH)
        $g.DrawString($Label, $smallFont, $mutedBrush, $rectX + $padX, $rectY + $padY)
    }
}

$g.DrawString("Smart Academic Benchmark System", $titleFont, $textBrush, 56, 34)
$g.DrawString("Runtime architecture view based on the current React + Express + JSON store implementation", $subtitleFont, $mutedBrush, 58, 78)

Draw-RoundedBox -X 55 -Y 140 -W 220 -H 120 -Title "Users" -Lines @("Student", "Faculty", "Admin") -FillColor ([System.Drawing.Color]::FromArgb(234, 244, 255)) -BorderColor ([System.Drawing.Color]::FromArgb(90, 157, 255))

$fePath = New-RoundRectPath -X 330 -Y 120 -W 500 -H 790 -R 24
$feFill = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 251, 235))
$fePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(245, 158, 11), 3)
$g.FillPath($feFill, $fePath)
$g.DrawPath($fePen, $fePath)
$g.DrawString("Frontend", $sectionFont, $textBrush, 355, 145)
$g.DrawString("React 19 + Vite + React Router + Recharts", $subtitleFont, $mutedBrush, 355, 176)

Draw-RoundedBox -X 360 -Y 220 -W 200 -H 110 -Title "Routing Layer" -Lines @("React Router", "ProtectedRoute", "Role-based page access") -FillColor ([System.Drawing.Color]::White) -BorderColor ([System.Drawing.Color]::FromArgb(251, 191, 36))
Draw-RoundedBox -X 585 -Y 220 -W 210 -H 110 -Title "Session Layer" -Lines @("AuthContext", "localStorage token", "role and user profile") -FillColor ([System.Drawing.Color]::White) -BorderColor ([System.Drawing.Color]::FromArgb(251, 191, 36))
Draw-RoundedBox -X 360 -Y 370 -W 435 -H 110 -Title "API Access Layer" -Lines @("src/api/client.js", "fetch calls", "Bearer token in Authorization header") -FillColor ([System.Drawing.Color]::White) -BorderColor ([System.Drawing.Color]::FromArgb(251, 191, 36))
Draw-RoundedBox -X 360 -Y 530 -W 190 -H 150 -Title "Student UI" -Lines @("Dashboard", "Benchmark", "Academics", "Subjects", "PS analytics", "Career and support") -FillColor ([System.Drawing.Color]::White) -BorderColor ([System.Drawing.Color]::FromArgb(251, 191, 36))
Draw-RoundedBox -X 570 -Y 530 -W 225 -H 150 -Title "Faculty UI" -Lines @("Department dashboard", "Support shortlist", "Intervention tracking") -FillColor ([System.Drawing.Color]::White) -BorderColor ([System.Drawing.Color]::FromArgb(251, 191, 36))
Draw-RoundedBox -X 360 -Y 710 -W 435 -H 150 -Title "Admin UI" -Lines @("Overview dashboard", "Data lab / import", "Analytics", "Reports", "Create student", "Reset demo data") -FillColor ([System.Drawing.Color]::White) -BorderColor ([System.Drawing.Color]::FromArgb(251, 191, 36))

$bePath = New-RoundRectPath -X 885 -Y 120 -W 520 -H 790 -R 24
$beFill = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(236, 253, 245))
$bePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(16, 185, 129), 3)
$g.FillPath($beFill, $bePath)
$g.DrawPath($bePen, $bePath)
$g.DrawString("Backend", $sectionFont, $textBrush, 910, 145)
$g.DrawString("Node.js + Express API", $subtitleFont, $mutedBrush, 910, 176)

Draw-RoundedBox -X 915 -Y 220 -W 210 -H 110 -Title "HTTP Entry" -Lines @("server.js", "CORS", "JSON body parsing") -FillColor ([System.Drawing.Color]::White) -BorderColor ([System.Drawing.Color]::FromArgb(52, 211, 153))
Draw-RoundedBox -X 1150 -Y 220 -W 220 -H 110 -Title "Auth Middleware" -Lines @("JWT verify", "requireAuth", "requireRole") -FillColor ([System.Drawing.Color]::White) -BorderColor ([System.Drawing.Color]::FromArgb(52, 211, 153))
Draw-RoundedBox -X 915 -Y 380 -W 455 -H 130 -Title "Route Layer" -Lines @("/auth", "/students", "/rankings", "/admin", "Role-specific endpoint handling") -FillColor ([System.Drawing.Color]::White) -BorderColor ([System.Drawing.Color]::FromArgb(52, 211, 153))
Draw-RoundedBox -X 915 -Y 550 -W 455 -H 150 -Title "Analytics / Business Logic" -Lines @("lib/analytics.js", "Rankings", "Benchmark payloads", "Readiness score", "Recommendations", "Admin and faculty overviews") -FillColor ([System.Drawing.Color]::White) -BorderColor ([System.Drawing.Color]::FromArgb(52, 211, 153))
Draw-RoundedBox -X 915 -Y 740 -W 220 -H 120 -Title "Store Layer" -Lines @("lib/store.js", "readStore", "writeStore", "updateStore") -FillColor ([System.Drawing.Color]::White) -BorderColor ([System.Drawing.Color]::FromArgb(52, 211, 153))
Draw-RoundedBox -X 1150 -Y 740 -W 220 -H 120 -Title "Seed Layer" -Lines @("data/seedData.js", "demo users", "students", "academics", "PS and interventions") -FillColor ([System.Drawing.Color]::White) -BorderColor ([System.Drawing.Color]::FromArgb(52, 211, 153))

$dbPath = New-RoundRectPath -X 1460 -Y 220 -W 290 -H 390 -R 24
$dbFill = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(239, 246, 255))
$dbPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(59, 130, 246), 3)
$g.FillPath($dbFill, $dbPath)
$g.DrawPath($dbPen, $dbPath)
$g.DrawString("Data Store", $sectionFont, $textBrush, 1485, 245)
$g.DrawString("Current runtime storage", $subtitleFont, $mutedBrush, 1485, 276)
Draw-RoundedBox -X 1490 -Y 315 -W 230 -H 125 -Title "backend/data/store.json" -Lines @("Users", "Students", "Academics", "Subjects", "PS results", "Activities", "Announcements", "Interventions") -FillColor ([System.Drawing.Color]::White) -BorderColor ([System.Drawing.Color]::FromArgb(96, 165, 250))
Draw-RoundedBox -X 1490 -Y 465 -W 230 -H 110 -Title "Important Note" -Lines @("MongoDB packages exist in dependencies,", "but live app data currently comes from", "the JSON file store shown above.") -FillColor ([System.Drawing.Color]::White) -BorderColor ([System.Drawing.Color]::FromArgb(96, 165, 250))

Draw-Arrow -X1 275 -Y1 200 -X2 330 -Y2 200 -Label "web app access"
Draw-Arrow -X1 560 -Y1 275 -X2 585 -Y2 275 -Label "session state" -Soft
Draw-Arrow -X1 578 -Y1 330 -X2 578 -Y2 370 -Label "token"
Draw-Arrow -X1 795 -Y1 425 -X2 915 -Y2 275 -Label "HTTP + Bearer JWT"
Draw-Arrow -X1 1125 -Y1 275 -X2 1150 -Y2 275 -Label "verify roles" -Soft
Draw-Arrow -X1 1140 -Y1 330 -X2 1140 -Y2 380 -Label "authorized request"
Draw-Arrow -X1 1140 -Y1 510 -X2 1140 -Y2 550 -Label "domain logic"
Draw-Arrow -X1 1140 -Y1 700 -X2 1025 -Y2 740 -Label "read / update store"
Draw-Arrow -X1 1135 -Y1 800 -X2 1460 -Y2 380 -Label "persisted JSON data"
Draw-Arrow -X1 1260 -Y1 740 -X2 1260 -Y2 700 -Label "seed if missing" -Soft
Draw-Arrow -X1 1370 -Y1 800 -X2 1460 -Y2 520 -Label "bootstrap dataset" -Soft

$footerRect = New-Object System.Drawing.RectangleF(55, 945, 1690, 80)
$footerBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(227, 232, 240))
$g.FillRectangle($footerBrush, $footerRect)
$g.DrawString("Flow: Users -> React role-based UI -> API client -> Express routes -> JWT middleware -> analytics engine -> JSON store", $cardFont, $textBrush, 78, 968)
$g.DrawString("Generated locally from the current codebase structure on 2026-04-06.", $subtitleFont, $mutedBrush, 78, 996)

$bmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)

$footerBrush.Dispose()
$bg.Dispose()
$titleFont.Dispose()
$subtitleFont.Dispose()
$sectionFont.Dispose()
$cardFont.Dispose()
$bodyFont.Dispose()
$smallFont.Dispose()
$textBrush.Dispose()
$mutedBrush.Dispose()
$whiteBrush.Dispose()
$linePen.Dispose()
$softLinePen.Dispose()
$feFill.Dispose()
$fePen.Dispose()
$fePath.Dispose()
$beFill.Dispose()
$bePen.Dispose()
$bePath.Dispose()
$dbFill.Dispose()
$dbPen.Dispose()
$dbPath.Dispose()
$g.Dispose()
$bmp.Dispose()

Write-Output $outputPath
