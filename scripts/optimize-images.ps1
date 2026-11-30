param(
    [string]$TargetDir = "public/images/foods",
    [int]$MaxWidth = 960,
    [long]$Quality = 85,
    [switch]$Force,
    [switch]$DryRun
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing

$rootDir = Split-Path -Parent $PSScriptRoot
$resolvedDir = if ([System.IO.Path]::IsPathRooted($TargetDir)) {
    $TargetDir
} else {
    Join-Path $rootDir $TargetDir
}

if (-not (Test-Path -LiteralPath $resolvedDir)) {
    throw "Target directory not found: $resolvedDir"
}

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
    Where-Object { $_.MimeType -eq "image/jpeg" } |
    Select-Object -First 1

if ($null -eq $jpegCodec) {
    throw "JPEG encoder not available in System.Drawing"
}

$encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
    [System.Drawing.Imaging.Encoder]::Quality,
    $Quality
)

$files = Get-ChildItem -LiteralPath $resolvedDir -File |
    Where-Object { $_.Extension -match '^\.(jpg|jpeg|png)$' } |
    Sort-Object Name

$totalBefore = [long]0
$totalAfter = [long]0
$processed = 0
$skipped = 0
$failed = 0

Write-Host "============================================================"
Write-Host "BiteDecide Image Optimizer (MaxWidth=${MaxWidth}px, JPEG Q=${Quality})"
Write-Host "Target: $resolvedDir ($($files.Count) files)"
Write-Host "============================================================"

foreach ($file in $files) {
    $srcPath = $file.FullName
    $beforeSize = $file.Length
    $totalBefore += $beforeSize

    $bytes = [System.IO.File]::ReadAllBytes($srcPath)
    $isJpegHeader = ($bytes.Length -ge 2 -and $bytes[0] -eq 0xFF -and $bytes[1] -eq 0xD8)

    $ms = New-Object System.IO.MemoryStream(,$bytes)
    $img = $null
    try {
        $img = [System.Drawing.Image]::FromStream($ms, $false, $false)
        $origW = $img.Width
        $origH = $img.Height

        # Skip already-optimized JPEGs unless -Force is set
        if (-not $Force -and $isJpegHeader -and $origW -le $MaxWidth -and $beforeSize -le 262144) {
            $skipped += 1
            $totalAfter += $beforeSize
            continue
        }

        if ($origW -gt $MaxWidth) {
            $targetW = $MaxWidth
            $targetH = [int][Math]::Round($origH * ($MaxWidth / [double]$origW))
        } else {
            $targetW = $origW
            $targetH = $origH
        }

        if ($DryRun) {
            Write-Host "[DRY-RUN] $($file.Name): ${origW}x${origH} ($([Math]::Round($beforeSize / 1KB, 1)) KB) -> ${targetW}x${targetH} JPEG Q=$Quality"
            $processed += 1
            $totalAfter += $beforeSize
            continue
        }

        $bmp = New-Object System.Drawing.Bitmap($targetW, $targetH, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
        $g = $null
        $wrapAttr = $null
        try {
            $bmp.SetResolution(96, 96)
            $g = [System.Drawing.Graphics]::FromImage($bmp)
            $g.Clear([System.Drawing.Color]::FromArgb(255, 255, 248, 238))
            $g.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
            $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
            $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
            $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

            $wrapAttr = New-Object System.Drawing.Imaging.ImageAttributes
            $wrapAttr.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)

            $destRect = New-Object System.Drawing.Rectangle(0, 0, $targetW, $targetH)
            $g.DrawImage(
                $img,
                $destRect,
                0, 0, $origW, $origH,
                [System.Drawing.GraphicsUnit]::Pixel,
                $wrapAttr
            )

            $tmpPath = "$srcPath.opt.tmp"
            $bmp.Save($tmpPath, $jpegCodec, $encoderParams)

            # Verify temporary file integrity before replacing original
            $tmpInfo = Get-Item -LiteralPath $tmpPath
            if ($tmpInfo.Length -lt 2048) {
                Remove-Item -LiteralPath $tmpPath -Force -ErrorAction SilentlyContinue
                throw "Encoded file unexpectedly small ($($tmpInfo.Length) bytes)"
            }

            $outBytes = [System.IO.File]::ReadAllBytes($tmpPath)
            if ($outBytes[0] -ne 0xFF -or $outBytes[1] -ne 0xD8) {
                Remove-Item -LiteralPath $tmpPath -Force -ErrorAction SilentlyContinue
                throw "Encoded file missing JPEG header"
            }

            # Dispose reader stream before overwriting target
            $img.Dispose()
            $img = $null
            $ms.Dispose()
            $ms = $null

            Move-Item -LiteralPath $tmpPath -Destination $srcPath -Force
            $afterSize = $tmpInfo.Length
            $totalAfter += $afterSize
            $processed += 1

            if (($processed % 50 -eq 0) -or ($files.Count -le 10)) {
                Write-Host "  [OK $processed/$($files.Count)] $($file.Name): $([Math]::Round($beforeSize / 1KB, 0)) KB -> $([Math]::Round($afterSize / 1KB, 0)) KB (${targetW}x${targetH})"
            }
        } finally {
            if ($null -ne $wrapAttr) { $wrapAttr.Dispose() }
            if ($null -ne $g) { $g.Dispose() }
            if ($null -ne $bmp) { $bmp.Dispose() }
        }
    } catch {
        $failed += 1
        $totalAfter += $beforeSize
        Write-Warning "Failed to optimize $($file.Name): $_"
    } finally {
        if ($null -ne $img) { $img.Dispose() }
        if ($null -ne $ms) { $ms.Dispose() }
    }
}

$beforeMB = [Math]::Round($totalBefore / 1MB, 2)
$afterMB = [Math]::Round($totalAfter / 1MB, 2)
$savedPct = if ($totalBefore -gt 0) {
    [Math]::Round((1.0 - ($totalAfter / [double]$totalBefore)) * 100.0, 1)
} else {
    0
}

Write-Host "============================================================"
Write-Host "Done: processed=$processed, skipped=$skipped, failed=$failed"
Write-Host "Total size: ${beforeMB} MB -> ${afterMB} MB (saved ${savedPct}%)"
Write-Host "============================================================"

if ($failed -gt 0) {
    exit 1
}
