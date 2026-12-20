#!/usr/bin/env node

/**
 * Debug 版本发布脚本
 * 
 * 功能：
 * 1. 自动增加版本号（添加 debug 后缀）
 * 2. 发布到本地 Verdaccio 仓库
 * 3. 添加 debug 标记和构建时间
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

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

function generateDebugVersion(baseVersion) {
  const timestamp = new Date();
  const dateStr = timestamp.toISOString().replace(/[:.]/g, '').slice(0, -5); // YYYYMMDDHHmmss
  return `${baseVersion}-debug.${dateStr}`;
}

function updatePackageJson(version, isDebug = true) {
  const packageJson = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf-8'));
  
  const originalVersion = packageJson.version;
  packageJson.version = version;
  
  if (isDebug) {
    packageJson.debug = true;
    packageJson.buildTime = new Date().toISOString();
    packageJson.description = `${packageJson.description} (Debug Build)`;
  } else {
    delete packageJson.debug;
    delete packageJson.buildTime;
  }
  
  fs.writeFileSync(PACKAGE_JSON_PATH, JSON.stringify(packageJson, null, 2) + '\n');
  
  return originalVersion;
}

function restorePackageJson(originalVersion, originalDescription) {
  const packageJson = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf-8'));
  packageJson.version = originalVersion;
  packageJson.description = originalDescription;
  delete packageJson.debug;
  delete packageJson.buildTime;
  fs.writeFileSync(PACKAGE_JSON_PATH, JSON.stringify(packageJson, null, 2) + '\n');
}

async function main() {
  try {
    log('🚀 开始发布 Debug 版本...', 'cyan');
    
    // 1. 获取当前版本
    const currentVersion = getCurrentVersion();
    log(`📦 当前版本：${currentVersion}`, 'blue');
    
    // 2. 生成 Debug 版本号
    const debugVersion = generateDebugVersion(currentVersion);
    log(`📋 Debug 版本：${debugVersion}`, 'blue');
    
    // 3. 保存原始 package.json
    const originalContent = fs.readFileSync(PACKAGE_JSON_PATH, 'utf-8');
    const originalPackage = JSON.parse(originalContent);
    const originalVersion = originalPackage.version;
    const originalDescription = originalPackage.description;
    
    // 4. 更新为 Debug 版本
    updatePackageJson(debugVersion, true);
    log('✅ 已更新 package.json', 'green');
    
    // 5. 构建
    log('🔨 开始构建...', 'cyan');
    exec('pnpm build:debug');
    log('✅ 构建完成', 'green');
    
    // 6. 发布
    log(`📤 发布到 ${REGISTRY}...`, 'cyan');
    const publishCmd = `pnpm publish --registry ${REGISTRY} --access public --no-git-checks`;
    exec(publishCmd);
    log('✅ 发布成功！', 'green');
    
    // 7. 恢复原始 package.json
    restorePackageJson(originalVersion, originalDescription);
    log('✅ 已恢复 package.json', 'green');
    
    log('\n===========================================', 'cyan');
    log('🎉 Debug 版本发布完成！', 'green');
    log(`📦 包名：@zhixiaoji/api-sdk`);
    log(`🏷️  版本：${debugVersion}`);
    log(`🔗 地址：${REGISTRY}@zhixiaoji/api-sdk/`);
    log('===========================================', 'cyan');
    
  } catch (error) {
    log('\n❌ 发布失败！', 'red');
    log(`错误信息：${error.message}`, 'red');
    
    // 尝试恢复
    try {
      const originalContent = fs.readFileSync(PACKAGE_JSON_PATH, 'utf-8');
      const originalPackage = JSON.parse(originalContent);
      originalPackage.debug = false;
      delete originalPackage.buildTime;
      fs.writeFileSync(PACKAGE_JSON_PATH, JSON.stringify(originalPackage, null, 2) + '\n');
      log('✅ 已恢复 package.json', 'yellow');
    } catch (e) {
      log('⚠️  恢复 package.json 失败，请手动恢复！', 'red');
    }
    
    process.exit(1);
  }
}

main();
