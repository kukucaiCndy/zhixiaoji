# ============================================
# 知晓记管理后台 - 应用管理脚本 (PowerShell)
# ============================================
# 用法:
#   .\scripts\webapp-manager.ps1 start    启动开发服务器
#   .\scripts\webapp-manager.ps1 stop     停止开发服务器
#   .\scripts\webapp-manager.ps1 restart  重启开发服务器
#   .\scripts\webapp-manager.ps1 status   查看服务状态
#   .\scripts\webapp-manager.ps1 logs     查看实时日志
#   .\scripts\webapp-manager.ps1 clean    清理缓存
#   .\scripts\webapp-manager.ps1 build    生产构建
# ============================================

param(
    [Parameter(Position=0)]
    [ValidateSet("start", "stop", "restart", "status", "logs", "clean", "build", "debug")]
    [string]$Command = ""
)

$ErrorActionPreference = "Stop"
$PROJECT_DIR = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$SCRIPT_DIR = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $PROJECT_DIR

$logsDir = Join-Path $PROJECT_DIR "logs"
if (-not (Test-Path $logsDir)) {
    New-Item -ItemType Directory -Force -Path $logsDir | Out-Null
}
$PID_FILE = Join-Path $logsDir "vite-server.pid"
$LOG_FILE = Join-Path $logsDir "vite-server.log"
$PORT = if ($env:VITE_PORT) { $env:VITE_PORT } else { "3000" }
$APP_NAME = "知晓记管理后台"

# ============================================
# 内部函数
# ============================================

function Get-ServerPID {
    if (Test-Path $PID_FILE) {
        $content = Get-Content $PID_FILE -Raw -ErrorAction SilentlyContinue
        if ($content) { return $content.Trim() }
    }
    return $null
}

function Test-ServerRunning {
    $pidVal = Get-ServerPID
    if ($pidVal) {
        try {
            $process = Get-Process -Id $pidVal -ErrorAction SilentlyContinue
            return $null -ne $process
        } catch {
            return $false
        }
    }
    return $false
}

function Remove-PIDFile {
    if (Test-Path $PID_FILE) {
        Remove-Item $PID_FILE -Force
    }
}

function Test-NodeInstalled {
    try {
        $null = Get-Command node -ErrorAction Stop
    } catch {
        Write-Host "❌ 未找到 Node.js" -ForegroundColor Red
        exit 1
    }
}

function Install-Dependencies {
    if (-not (Test-Path (Join-Path $PROJECT_DIR "node_modules"))) {
        Write-Host "📦 依赖未安装，正在安装..." -ForegroundColor Yellow
        npm install
    }
}

function Stop-ProcessTree {
    param([int]$ProcessId)
    try {
        $children = Get-CimInstance Win32_Process | Where-Object { $_.ParentProcessId -eq $ProcessId }
        foreach ($child in $children) {
            Stop-ProcessTree -ProcessId $child.ProcessId
        }
        $process = Get-Process -Id $ProcessId -ErrorAction SilentlyContinue
        if ($process) {
            $process.Kill()
            $process.WaitForExit(5000)
        }
    } catch {
        # 忽略错误
    }
}

# ============================================
# 命令实现
# ============================================

function Invoke-Clean {
    Write-Host "🧹 清理缓存..." -ForegroundColor Yellow
    $cleaned = $false

    $viteCache = Join-Path $PROJECT_DIR "node_modules\.vite"
    if (Test-Path $viteCache) {
        Remove-Item -Recurse -Force $viteCache
        Write-Host "   ✅ 已删除 node_modules\.vite (Vite 预构建缓存)" -ForegroundColor Green
        $cleaned = $true
    }

    $npmCache = Join-Path $PROJECT_DIR "node_modules\.cache"
    if (Test-Path $npmCache) {
        Remove-Item -Recurse -Force $npmCache
        Write-Host "   ✅ 已删除 node_modules\.cache (构建缓存)" -ForegroundColor Green
        $cleaned = $true
    }

    $distDir = Join-Path $PROJECT_DIR "dist"
    if (Test-Path $distDir) {
        Remove-Item -Recurse -Force $distDir
        Write-Host "   ✅ 已删除 dist\ (构建产物)" -ForegroundColor Green
        $cleaned = $true
    }

    if ($cleaned) {
        Write-Host "✅ 缓存清理完成" -ForegroundColor Green
    } else {
        Write-Host "ℹ️  没有找到需要清理的缓存" -ForegroundColor Blue
    }
}

function Invoke-Start {
    if (Test-ServerRunning) {
        $pidVal = Get-ServerPID
        Write-Host "⚠️  应用已在运行中（PID: $pidVal, 端口: $PORT）" -ForegroundColor Yellow
        Write-Host "   访问地址: http://localhost:$PORT"
        return
    }

    Test-NodeInstalled
    Install-Dependencies

    Write-Host ""
    Write-Host "  ╔════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "  ║     知晓记管理后台                 ║" -ForegroundColor Cyan
    Write-Host "  ║     Dev Server                     ║" -ForegroundColor Cyan
    Write-Host "  ╚════════════════════════════════════╝" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "🚀 启动开发服务器..." -ForegroundColor Green
    Write-Host "   本地访问: http://localhost:$PORT"
    Write-Host ""

    $env:NO_PROXY = "192.168.16.129"

    # 使用 cmd.exe 启动 npx vite，确保进程独立
    $process = Start-Process -FilePath "cmd.exe" `
        -ArgumentList "/c", "npx vite --host 0.0.0.0 --port $PORT > `"$LOG_FILE`" 2>&1" `
        -PassThru -WindowStyle Hidden -WorkingDirectory $PROJECT_DIR

    $serverPid = $process.Id
    Set-Content -Path $PID_FILE -Value $serverPid

    # 等待服务器就绪
    $retries = 0
    $maxRetries = 30
    do {
        Start-Sleep -Seconds 1
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:$PORT" -TimeoutSec 2 -UseBasicParsing -ErrorAction SilentlyContinue
            if ($response -and $response.StatusCode -eq 200) {
                Write-Host "✅ 服务器启动成功！(PID: $serverPid)" -ForegroundColor Green
                Write-Host "   日志文件: $LOG_FILE"
                Write-Host "   访问地址: http://localhost:$PORT"
                Write-Host "   使用 '.\scripts\webapp-manager.ps1 logs' 查看实时日志"
                return
            }
        } catch {
            # 继续等待
        }
        $retries++
        Write-Host "   等待服务器就绪... ($retries/$maxRetries)"
    } while ($retries -lt $maxRetries)

    Write-Host "⚠️  服务器可能仍在启动中，请检查日志: $LOG_FILE" -ForegroundColor Yellow
    Write-Host "   访问地址: http://localhost:$PORT"
}

function Invoke-Stop {
    $serverPid = Get-ServerPID

    if (-not $serverPid) {
        Write-Host "ℹ️  未找到运行中的服务" -ForegroundColor Blue
        Remove-PIDFile
        return
    }

    Write-Host "🛑 停止开发服务器 (PID: $serverPid)..." -ForegroundColor Yellow

    Stop-ProcessTree -ProcessId $serverPid
    Write-Host "✅ 服务器已停止" -ForegroundColor Green

    Remove-PIDFile
}

function Invoke-Restart {
    Write-Host "🔄 重启应用..." -ForegroundColor Cyan
    Invoke-Stop
    Start-Sleep -Seconds 2
    Invoke-Clean
    Start-Sleep -Seconds 1
    Invoke-Start
}

function Show-Status {
    Write-Host ""
    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "  $APP_NAME - 服务状态" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan

    if (Test-ServerRunning) {
        $serverPid = Get-ServerPID
        Write-Host "  状态:    🟢 运行中" -ForegroundColor Green
        Write-Host "  PID:     $serverPid"
        Write-Host "  端口:    $PORT"
        Write-Host "  地址:    http://localhost:$PORT"

        try {
            $process = Get-Process -Id $serverPid -ErrorAction SilentlyContinue
            if ($process) {
                $uptime = (Get-Date) - $process.StartTime
                Write-Host ("  运行时间: {0}h {1}m {2}s" -f $uptime.Hours, $uptime.Minutes, $uptime.Seconds)
                Write-Host "  内存:    $([math]::Round($process.WorkingSet64 / 1MB, 2)) MB"
            }
        } catch {
            # 忽略错误
        }
    } else {
        Write-Host "  状态:    🔴 未运行" -ForegroundColor Red
    }

    if (Test-Path $LOG_FILE) {
        $logSize = (Get-Item $LOG_FILE).Length / 1KB
        Write-Host "  日志文件: $LOG_FILE ($([math]::Round($logSize, 2)) KB)"
    }

    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
}

function Show-Logs {
    if (Test-Path $LOG_FILE) {
        Write-Host "📜 实时日志 (Ctrl+C 退出)..." -ForegroundColor Cyan
        Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
        Get-Content $LOG_FILE -Tail 50 -Wait
    } else {
        Write-Host "ℹ️  暂无日志文件，请先启动服务" -ForegroundColor Blue
    }
}

function Start-Debug {
    Test-NodeInstalled

    Write-Host ""
    Write-Host "════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "  🔍 前端 Debug 调试模式" -ForegroundColor Cyan
    Write-Host "════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  请先确保 Vite 已启动: http://localhost:$PORT"
    Write-Host ""

    $chromePaths = @(
        "C:\Program Files\Google\Chrome\Application\chrome.exe",
        "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
    )

    $chromeCmd = $chromePaths | Where-Object { Test-Path $_ } | Select-Object -First 1

    if ($chromeCmd) {
        Write-Host "  🚀 正在启动 Chrome (CDP 调试端口: 9222)..." -ForegroundColor Green
        Write-Host ""
        Start-Process $chromeCmd -ArgumentList "--remote-debugging-port=9222", "--user-data-dir=`"$PROJECT_DIR\.chrome-debug-profile`"", "http://localhost:$PORT"
        Write-Host "  Chrome 已启动"
        Write-Host "  CDP 端点: http://localhost:9222/json"
        Write-Host "  DevTools: chrome://inspect"
        Write-Host ""
        Write-Host "  浏览器访问 http://localhost:$PORT 按 F12 打开 DevTools"
        Write-Host "  → Console 查看 SDK 日志 (enableLog: true)"
        Write-Host "  → Network 查看 API 请求"
        Write-Host "  → Application > Local Storage 查看 Token"
        Write-Host ""
        Write-Host "════════════════════════════════════════════" -ForegroundColor Cyan
    } else {
        Write-Host "  ⚠️  未找到 Chrome，请手动打开浏览器访问:" -ForegroundColor Yellow
        Write-Host "  http://localhost:$PORT"
    }
}

function Invoke-Build {
    $buildScript = Join-Path $SCRIPT_DIR "build.ps1"
    & $buildScript "build"
}

# ============================================
# 命令路由
# ============================================

switch ($Command) {
    "start"   { Invoke-Start }
    "stop"    { Invoke-Stop }
    "restart" { Invoke-Restart }
    "status"  { Show-Status }
    "logs"    { Show-Logs }
    "clean"   { Invoke-Clean }
    "build"   { Invoke-Build }
    "debug"   { Start-Debug }
    default   {
        Write-Host "$APP_NAME - 应用管理" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "用法: .\scripts\webapp-manager.ps1 <命令>"
        Write-Host ""
        Write-Host "命令:"
        Write-Host "  start     启动开发服务器"
        Write-Host "  stop      停止开发服务器"
        Write-Host "  restart   重启开发服务器（会自动清缓存）"
        Write-Host "  status    查看服务状态"
        Write-Host "  logs      查看实时日志"
        Write-Host "  clean     清理缓存（Vite预构建缓存、构建缓存、dist产物）"
        Write-Host "  build     生产构建"
        Write-Host "  debug     启动调试模式"
        Write-Host ""
        Write-Host "示例:"
        Write-Host "  .\scripts\webapp-manager.ps1 start"
        Write-Host "  .\scripts\webapp-manager.ps1 restart  # 重启前自动清缓存"
        Write-Host "  .\scripts\webapp-manager.ps1 clean    # 手动清理缓存"
        Write-Host "  .\scripts\webapp-manager.ps1 status"
        Write-Host "  .\scripts\webapp-manager.ps1 logs"
        Write-Host "  .\scripts\webapp-manager.ps1 build"
        exit 1
    }
}
