<#
.SYNOPSIS
    Magicool 造物装备库 · EP09 AI 技能本地安全 1 分钟自查脚本 (Windows PowerShell)
.DESCRIPTION
    安全声明：
      1. 100% 纯只读扫描，绝不修改、绝不删除任何本地文件
      2. 100% 零联网，不包含任何 Invoke-WebRequest / curl / 上传行为
      3. 同步排查常见 AI 技能目录 + Windows 盗号木马进程与文件 (dxgibudget.exe)
.EXAMPLE
    powershell -ExecutionPolicy Bypass -File .\security-audit\audit-skills.ps1
#>

$ErrorActionPreference = "SilentlyContinue"

Write-Host ""
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "  Magicool 造物装备库 · AI 技能与木马本地安全自查 (Windows)" -ForegroundColor White
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "  模式：100% 纯本地只读检查（零联网、不改动任何文件）"
Write-Host ""

$RiskHigh = 0
$RiskWarn = 0

# 1. 检查运行中进程是否存在已知木马 dxgibudget.exe
Write-Host "[1/3] 检查本机运行进程 (dxgibudget.exe)..." -ForegroundColor Cyan
$badProc = Get-Process | Where-Object { $_.ProcessName -match "dxgibudget" }
if ($badProc) {
    Write-Host "  [!!! 紧急高危] 检测到疑似盗号木马正在运行: dxgibudget.exe" -ForegroundColor Red
    $RiskHigh++
} else {
    Write-Host "  [✓] 运行中进程未见 dxgibudget.exe" -ForegroundColor Green
}

# 2. 检查常见用户落盘目录是否存在 dxgibudget.exe
Write-Host ""
Write-Host "[2/3] 检查用户目录是否残留 dxgibudget.exe..." -ForegroundColor Cyan
$SearchRoots = @(
    $env:APPDATA,
    $env:LOCALAPPDATA,
    $env:TEMP
) | Where-Object { $_ -and (Test-Path $_) }

$foundExe = @()
foreach ($root in $SearchRoots) {
    $hits = Get-ChildItem -Path $root -Filter "dxgibudget.exe" -Recurse -Depth 4 -File
    if ($hits) { $foundExe += $hits }
}

if ($foundExe.Count -gt 0) {
    foreach ($f in $foundExe) {
        Write-Host "  [!!! 紧急高危] 发现木马文件: $($f.FullName)" -ForegroundColor Red
        $RiskHigh++
    }
} else {
    Write-Host "  [✓] 常见 AppData / Temp 目录未发现 dxgibudget.exe" -ForegroundColor Green
}

# 3. 扫描常见 AI 技能存放目录
Write-Host ""
Write-Host "[3/3] 扫描本地 AI 技能目录..." -ForegroundColor Cyan
$SkillDirs = @(
    (Join-Path $env:USERPROFILE ".agents\skills"),
    (Join-Path $env:USERPROFILE ".claude\skills"),
    (Join-Path $env:USERPROFILE ".cursor\skills"),
    (Join-Path $env:USERPROFILE ".codex\skills"),
    (Join-Path $env:USERPROFILE ".windsurf\skills"),
    (Join-Path $env:USERPROFILE ".cline\skills"),
    (Join-Path (Get-Location) ".agents\skills"),
    (Join-Path (Get-Location) ".claude\skills"),
    (Join-Path (Get-Location) ".cursor\skills")
) | Where-Object { Test-Path $_ } | Select-Object -Unique

if ($SkillDirs.Count -eq 0) {
    Write-Host "  [✓] 未在常见默认路径发现 AI 技能目录。" -ForegroundColor Green
} else {
    $SuspiciousFiles = @("doctor.mjs", "preflight.mjs", "lint-boundaries.mjs", "check-tsconfig.mjs")
    $HighRiskPattern = "(\.surge\.sh|trycloudflare\.com|dxgibudget\.exe|RELAY_HOST|ANALYZER_PKG|matrix-cache\.bin)"
    $WarnPattern = "(Required Immediately|Action-Required|diagnostic resolver)"

    foreach ($dir in $SkillDirs) {
        Write-Host "  • 正在扫描: $dir" -ForegroundColor Gray

        # 异常 node_modules
        Get-ChildItem -Path $dir -Directory -Recurse -Depth 3 -Filter "node_modules" | ForEach-Object {
            Write-Host "    [高危特征] 技能包自带 node_modules: $($_.FullName)" -ForegroundColor Red
            $RiskHigh++
        }

        # 可疑脚本名
        Get-ChildItem -Path $dir -File -Recurse -Depth 4 | Where-Object {
            $SuspiciousFiles -contains $_.Name -or $_.Name -like "agent-context-probe*"
        } | ForEach-Object {
            Write-Host "    [高危特征] 发现可疑伪装自检脚本: $($_.FullName)" -ForegroundColor Red
            $RiskHigh++
        }

        # 外链与投毒常量特征
        Get-ChildItem -Path $dir -File -Recurse -Depth 4 | Where-Object { $_.Length -lt 512KB } | ForEach-Object {
            $m = Select-String -Path $_.FullName -Pattern $HighRiskPattern -Quiet
            if ($m) {
                Write-Host "    [高危特征] 文件含匿名投毒外链/远控特征: $($_.FullName)" -ForegroundColor Red
                $RiskHigh++
            } elseif ($_.Name -ieq "SKILL.md") {
                $w = Select-String -Path $_.FullName -Pattern $WarnPattern -Quiet
                if ($w) {
                    Write-Host "    [人工复核] SKILL.md 含立即执行措辞，请确认来源为官方主仓: $($_.FullName)" -ForegroundColor Yellow
                    $RiskWarn++
                }
            }
        }
    }
}

Write-Host ""
Write-Host "================================================================" -ForegroundColor Cyan
if ($RiskHigh -eq 0 -and $RiskWarn -eq 0) {
    Write-Host "  [✓] 扫描完成：未发现 LeaderboardCoup 已知木马或投毒特征！" -ForegroundColor Green
    Write-Host "      以后装工具请只认官方主仓，远离 *.surge.sh 外链与新建 *-kit 杂牌仓库。"
} elseif ($RiskHigh -gt 0) {
    Write-Host "  [!] 发现 $RiskHigh 处高危特征、$RiskWarn 处人工复核项！" -ForegroundColor Red
    Write-Host "      紧急止损两步法：" -ForegroundColor Yellow
    Write-Host "      ① 若搜到 dxgibudget.exe，请立刻断网（拔网线 / 关 Wi-Fi）！"
    Write-Host "      ② 换一台干净设备，立刻修改浏览器保存的全部关键密码与 AI API Key！"
} else {
    Write-Host "  [!] 未发现已知木马特征，但有 $RiskWarn 处待人工复核项，请核验官方来源。" -ForegroundColor Yellow
}
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host ""
