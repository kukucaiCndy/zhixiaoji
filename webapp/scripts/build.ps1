# ============================================
# 知晓记管理后台 - 编译构建脚本 (PowerShell)
# ============================================
# 用法:
#   .\scripts\build.ps1         编译项目
#   .\scripts\build.ps1 check   仅类型检查
#   .\scripts\build.ps1 clean   清理构建产物
# ============================================

param(
    [Parameter(Position=0)]
    [ValidateSet("build", "check", "clean")]
    [string]$Command = "build"
)

$PROJECT_DIR = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $PROJECT_DIR

function Print-Banner {
    Write-Host ""
    Write-Host "  ╔════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "  ║     知晓记管理后台 - Build         ║" -ForegroundColor Cyan
    Write-Host "  ╚════════════════════════════════════╝" -ForegroundColor Cyan
    Write-Host ""
}

function Test-NodeInstalled {
    try {
        $null = Get-Command node -ErrorAction Stop
        Write-Host "   Node.js: $(node --version)" -ForegroundColor Blue
        Write-Host "   npm:     $(npm --version)" -ForegroundColor Blue
    } catch {
        Write-Host "❌ 未找到 Node.js，请先安装 Node.js" -ForegroundColor Red
        exit 1
    }
}

function Install-Dependencies {
    if (-not (Test-Path (Join-Path $PROJECT_DIR "node_modules"))) {
        Write-Host ""
        Write-Host "📦 依赖未安装，正在安装..." -ForegroundColor Yellow
        npm install
        Write-Host "✅ 依赖安装完成" -ForegroundColor Green
    }
}

function Invoke-TypeCheck {
    Write-Host ""
    Write-Host "🔍 TypeScript 类型检查..." -ForegroundColor Cyan
    npx vue-tsc --noEmit
    Write-Host "✅ 类型检查通过" -ForegroundColor Green
}

function Invoke-Build {
    Print-Banner
    Test-NodeInstalled
    Install-Dependencies
    Write-Host ""

    Write-Host "🔍 Step 1/2: TypeScript 类型检查..." -ForegroundColor Cyan
    npx vue-tsc --noEmit
    Write-Host ""

    Write-Host "📦 Step 2/2: Vite 生产构建..." -ForegroundColor Cyan
    npx vite build

    Write-Host ""
    Write-Host "════════════════════════════════════" -ForegroundColor Green
    Write-Host "  ✅ 构建完成！" -ForegroundColor Green
    Write-Host "  产出目录: dist\"
    if (Test-Path "dist") {
        $fileCount = (Get-ChildItem -Path "dist" -Recurse -File).Count
        $size = (Get-ChildItem -Path "dist" -Recurse -File | Measure-Object -Property Length -Sum).Sum / 1KB
        Write-Host "  文件数量: $fileCount"
        Write-Host "  总大小:   $([math]::Round($size / 1KB, 2)) MB"
    }
    Write-Host "════════════════════════════════════" -ForegroundColor Green
    Write-Host ""
}

function Invoke-Check {
    Print-Banner
    Test-NodeInstalled
    Install-Dependencies
    Write-Host ""

    Write-Host "🔍 TypeScript 类型检查..." -ForegroundColor Cyan
    npx vue-tsc --noEmit
    Write-Host ""

    Write-Host "📦 Vite 构建验证（dry-run）..." -ForegroundColor Cyan
    npx vite build --emptyOutDir

    Write-Host ""
    Write-Host "✅ 全部检查通过！" -ForegroundColor Green
}

function Invoke-Clean {
    Write-Host ""
    Write-Host "🧹 清理构建产物..." -ForegroundColor Yellow

    if (Test-Path "dist") {
        Remove-Item -Recurse -Force "dist"
        Write-Host "   ✅ 已删除 dist\" -ForegroundColor Green
    }

    $viteCache = Join-Path $PROJECT_DIR "node_modules\.vite"
    if (Test-Path $viteCache) {
        Remove-Item -Recurse -Force $viteCache
        Write-Host "   ✅ 已删除 node_modules\.vite" -ForegroundColor Green
    }

    Write-Host "✅ 已清理 dist\ 和 .vite\" -ForegroundColor Green
}

switch ($Command) {
    "build"  { Invoke-Build }
    "check"  { Invoke-Check }
    "clean"  { Invoke-Clean }
    default  {
        Write-Host "用法: .\scripts\build.ps1 [build|check|clean]"
        exit 1
    }
}
