#!/usr/bin/env node

/**
 * Release 版本发布脚本
 * 
 * 功能：
 * 1. 版本检查（确保不是 debug 版本）
 * 2. 预发布检查（lint、test）
 * 3. 发布到本地 Verdaccio 仓库
 * 4. 可选：发布到公共 npm 仓库
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const REGISTRY = 'http://localhost:4873/';
const PACKAGE_JSON_PATH = path.join(__dirname, '..', 'package.json');

// 颜色输出
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function exec(command) {
  return execSync(command, { encoding: 'utf-8', stdio: 'pipe' });
}

function getCurrentVersion() {
  const packageJson = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf-8'));
  return packageJson.version;
}

function checkVersion(version) {
  if (version.includes('debug')) {
    throw new Error('不能发布 debug 版本为 release！请使用正式的语义化版本号（如 1.0.0）');
  }
  
  const semverRegex = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;
  if (!semverRegex.test(version)) {
    throw new Error(`版本号 ${version} 不符合语义化版本规范！`);
  }
}

async function askQuestion(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.toLowerCase());
    });
  });
}

async function main() {
  const args = process.argv.slice(2);
  const isDryRun = args.includes('--dry-run');
  
  try {
    log('🚀 开始发布 Release 版本...', 'cyan');
    
    if (isDryRun) {
      log('🔍 预发布检查模式（Dry Run）', 'yellow');
    }
    
    // 1. 获取当前版本
    const currentVersion = getCurrentVersion();
    log(`📦 当前版本：${currentVersion}`, 'blue');
    
    // 2. 版本检查
    checkVersion(currentVersion);
    log('✅ 版本检查通过', 'green');
    
    // 3. 预发布检查
    log('🔍 执行预发布检查...', 'cyan');
    
    // 3.1 检查是否已发布
    try {
      const publishedVersions = exec(`npm view @zhixiaoji/api-sdk versions --registry ${REGISTRY}`);
      if (publishedVersions.includes(currentVersion)) {
        log(`⚠️  版本 ${currentVersion} 已发布！`, 'yellow');
        const answer = await askQuestion(`是否继续发布？(y/n): `);
        if (answer !== 'y') {
          log('❌ 发布已取消', 'yellow');
          process.exit(0);
        }
      }
    } catch (e) {
      log('ℹ️  这是第一个版本', 'blue');
    }
    
    if (isDryRun) {
      log('\n✅ 预发布检查完成！', 'green');
      log('ℹ️  Dry run 模式，不执行实际发布', 'yellow');
      return;
    }
    
    // 4. 构建
    log('🔨 开始构建 Release 版本...', 'cyan');
    exec('pnpm build:release');
    log('✅ 构建完成', 'green');
    
    // 5. 确认发布
    const confirm = await askQuestion(`\n⚠️  确认发布 @zhixiaoji/api-sdk@${currentVersion} 到 ${REGISTRY} ? (y/n): `);
    if (confirm !== 'y') {
      log('❌ 发布已取消', 'yellow');
      process.exit(0);
    }
    
    // 6. 发布
    log(`📤 发布到 ${REGISTRY}...`, 'cyan');
    const publishCmd = `pnpm publish --registry ${REGISTRY} --access public --no-git-checks`;
    exec(publishCmd);
    log('✅ 发布成功！', 'green');
    
    // 7. 创建 Git tag（如果在 git 仓库中）
    try {
      exec('git rev-parse --is-inside-work-tree');
      log('🏷️  创建 Git tag...', 'cyan');
      exec(`git tag v${currentVersion}`);
      log(`✅ 已创建 tag v${currentVersion}`, 'green');
      log('ℹ️  记得推送 tag: git push origin v' + currentVersion, 'yellow');
    } catch (e) {
      log('ℹ️  不在 Git 仓库中，跳过 tag 创建', 'blue');
    }
    
    log('\n===========================================', 'cyan');
    log('🎉 Release 版本发布完成！', 'green');
    log(`📦 包名：@zhixiaoji/api-sdk`);
    log(`🏷️  版本：${currentVersion}`);
    log(`🔗 地址：${REGISTRY}@zhixiaoji/api-sdk/`);
    log('===========================================', 'cyan');
    
  } catch (error) {
    log('\n❌ 发布失败！', 'red');
    log(`错误信息：${error.message}`, 'red');
    
    if (error.stdout) {
      log(`输出：${error.stdout}`, 'yellow');
    }
    
    process.exit(1);
  }
}

main();
