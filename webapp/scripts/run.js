#!/usr/bin/env node
// ============================================
// 知晓记管理后台 - 跨平台脚本运行器
// ============================================
// 自动检测操作系统，运行对应的脚本
// Windows: PowerShell 脚本 (.ps1)
// Unix/Linux/Mac: Bash 脚本 (.sh)

import { platform } from 'os';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const args = process.argv.slice(2);
const command = args[0] || 'help';

const isWindows = platform() === 'win32';
const scriptsDir = join(__dirname, '..', 'scripts');

// 命令到脚本的映射
const commandMap = {
  start: { ps1: 'webapp-manager.ps1', sh: 'webapp-manager.sh', arg: 'start' },
  stop: { ps1: 'webapp-manager.ps1', sh: 'webapp-manager.sh', arg: 'stop' },
  restart: { ps1: 'webapp-manager.ps1', sh: 'webapp-manager.sh', arg: 'restart' },
  status: { ps1: 'webapp-manager.ps1', sh: 'webapp-manager.sh', arg: 'status' },
  logs: { ps1: 'webapp-manager.ps1', sh: 'webapp-manager.sh', arg: 'logs' },
  clean: { ps1: 'webapp-manager.ps1', sh: 'webapp-manager.sh', arg: 'clean' },
  debug: { ps1: 'webapp-manager.ps1', sh: 'webapp-manager.sh', arg: 'debug' },
  build: { ps1: 'build.ps1', sh: 'build.sh', arg: 'build' },
  check: { ps1: 'build.ps1', sh: 'build.sh', arg: 'check' },
};

function runBashScript(scriptName, scriptArg) {
  const scriptPath = join(scriptsDir, scriptName);
  const child = spawn('bash', [scriptPath, scriptArg], {
    stdio: 'inherit',
    shell: false,
  });
  child.on('exit', (code) => process.exit(code || 0));
}

function runPowerShellScript(scriptName, scriptArg) {
  const scriptPath = join(scriptsDir, scriptName);
  const child = spawn('powershell', [
    '-ExecutionPolicy', 'Bypass',
    '-NoProfile',
    '-File', scriptPath,
    scriptArg
  ], {
    stdio: 'inherit',
    shell: false,
  });
  child.on('exit', (code) => process.exit(code || 0));
}

function showHelp() {
  console.log('');
  console.log('  知晓记管理后台 - 脚本运行器');
  console.log('');
  console.log('用法: node scripts/run.js <命令>');
  console.log('');
  console.log('命令:');
  console.log('  start     启动开发服务器');
  console.log('  stop      停止开发服务器');
  console.log('  restart   重启开发服务器（会自动清缓存）');
  console.log('  status    查看服务状态');
  console.log('  logs      查看实时日志');
  console.log('  clean     清理缓存（Vite预构建缓存、构建缓存、dist产物）');
  console.log('  build     生产构建');
  console.log('  check     类型检查 + 构建验证');
  console.log('  debug     启动调试模式');
  console.log('');
  console.log('示例:');
  console.log('  node scripts/run.js start');
  console.log('  node scripts/run.js restart');
  console.log('  node scripts/run.js clean');
  console.log('');
  console.log('提示: 脚本会自动检测操作系统，Windows 使用 PowerShell，Unix 使用 Bash');
  console.log('');
}

if (!commandMap[command]) {
  showHelp();
  process.exit(1);
}

const mapping = commandMap[command];

if (isWindows) {
  runPowerShellScript(mapping.ps1, mapping.arg);
} else {
  runBashScript(mapping.sh, mapping.arg);
}
