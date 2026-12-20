# API SDK 发布指南

## 📋 版本类型

本项目支持两种版本类型：

| 类型 | 说明 | 版本号格式 | 使用场景 |
|------|------|-----------|---------|
| **Debug** | 调试版本 | `1.0.0-debug.20260508123456` | 开发测试、快速迭代 |
| **Release** | 正式版本 | `1.0.0` | 生产环境、稳定版本 |

## 🚀 快速开始

### 发布 Debug 版本

```bash
cd packages/api-sdk

# 一键发布 debug 版本
pnpm run publish:debug
```

**自动完成：**
- ✅ 自动生成版本号（添加时间戳）
- ✅ 自动构建（包含 source map）
- ✅ 发布到本地 Verdaccio
- ✅ 自动恢复原始版本号

### 发布 Release 版本

```bash
cd packages/api-sdk

# 预发布检查（推荐）
pnpm run publish:release:dry

# 正式发布
pnpm run publish:release
```

**包含步骤：**
- ✅ 版本检查（语义化版本）
- ✅ 预发布验证
- ✅ 构建（优化后）
- ✅ 发布确认
- ✅ Git tag 创建

## 📝 详细流程

### Debug 版本发布流程

#### 1. 修改代码

```bash
# 进行你的代码修改
vim src/xxx.ts
```

#### 2. 发布 Debug 版本

```bash
pnpm run publish:debug
```

**输出示例：**
```
🚀 开始发布 Debug 版本...
📦 当前版本：0.2.0
📋 Debug 版本：0.2.0-debug.20260508173045
✅ 已更新 package.json
🔨 开始构建...
✅ 构建完成
📤 发布到 http://localhost:4873/...
✅ 发布成功！
✅ 已恢复 package.json

===========================================
🎉 Debug 版本发布完成！
📦 包名：@zhixiaoji/api-sdk
🏷️  版本：0.2.0-debug.20260508173045
🔗 地址：http://localhost:4873/@zhixiaoji/api-sdk/
===========================================
```

#### 3. 在其他项目中使用

```bash
# 安装最新版本（包括 debug）
npm install @zhixiaoji/api-sdk@latest

# 或安装指定 debug 版本
npm install @zhixiaoji/api-sdk@0.2.0-debug.20260508173045
```

### Release 版本发布流程

#### 1. 版本号管理

```bash
# 升级版本号（根据语义化版本规范）
pnpm run version:patch    # 0.2.0 -> 0.2.1（bug 修复）
pnpm run version:minor    # 0.2.0 -> 0.3.0（新功能）
pnpm run version:major    # 0.2.0 -> 1.0.0（破坏性变更）

# 或手动修改 package.json 中的 version 字段
```

#### 2. 预发布检查

```bash
pnpm run publish:release:dry
```

**检查项目：**
- ✅ 版本号格式验证
- ✅ 是否已发布
- ✅ 构建是否成功

#### 3. 正式发布

```bash
pnpm run publish:release
```

**交互式确认：**
```
🚀 开始发布 Release 版本...
📦 当前版本：0.3.0
✅ 版本检查通过
🔍 执行预发布检查...
🔨 开始构建 Release 版本...
✅ 构建完成

⚠️  确认发布 @zhixiaoji/api-sdk@0.3.0 到 http://localhost:4873/ ? (y/n): y

📤 发布到 http://localhost:4873/...
✅ 发布成功！
🏷️  创建 Git tag...
✅ 已创建 tag v0.3.0
ℹ️  记得推送 tag: git push origin v0.3.0

===========================================
🎉 Release 版本发布完成！
📦 包名：@zhixiaoji/api-sdk
🏷️  版本：0.3.0
🔗 地址：http://localhost:4873/@zhixiaoji/api-sdk/
===========================================
```

#### 4. 推送 Git Tag

```bash
git push origin v0.3.0
```

## 🔧 手动发布

### 手动发布 Debug 版本

```bash
cd packages/api-sdk

# 1. 构建 debug 版本
pnpm run build:debug

# 2. 修改版本号为 debug 格式
# 编辑 package.json，添加 -debug.TIMESTAMP 后缀

# 3. 发布
pnpm publish --registry http://localhost:4873/ --access public --no-git-checks

# 4. 恢复版本号
git checkout package.json
```

### 手动发布 Release 版本

```bash
cd packages/api-sdk

# 1. 构建 release 版本
pnpm run build:release

# 2. 发布
pnpm publish --registry http://localhost:4873/ --access public --no-git-checks

# 3. 创建 git tag
git tag v1.0.0
git push origin v1.0.0
```

## 📊 版本对比

| 特性 | Debug 版本 | Release 版本 |
|------|-----------|-------------|
| **版本号** | `x.y.z-debug.TIMESTAMP` | `x.y.z` |
| **Source Map** | ✅ 包含 | ❌ 不包含 |
| **构建速度** | 快 | 较慢 |
| **包体积** | 较大 | 优化后较小 |
| **适用场景** | 开发调试 | 生产环境 |
| **发布确认** | 自动 | 交互式确认 |
| **Git Tag** | ❌ 不创建 | ✅ 自动创建 |

## 🎯 最佳实践

### 1. 日常开发

```bash
# 频繁发布 debug 版本进行测试
pnpm run publish:debug

# 在其他项目中安装
npm install @zhixiaoji/api-sdk@next
```

### 2. 功能完成

```bash
# 发布 minor 版本
pnpm run version:minor
pnpm run publish:release
```

### 3. 紧急修复

```bash
# 发布 patch 版本
pnpm run version:patch
pnpm run publish:release
```

### 4. 重大更新

```bash
# 发布 major 版本
pnpm run version:major
pnpm run publish:release
```

## 📦 查看已发布版本

### 本地 Verdaccio

```bash
# 查看所有版本
npm view @zhixiaoji/api-sdk versions --registry http://localhost:4873/

# 查看详细信息
npm view @zhixiaoji/api-sdk --registry http://localhost:4873/

# 访问 Web 界面
open http://localhost:4873/@zhixiaoji/api-sdk/
```

### 版本信息

```json
{
  "name": "@zhixiaoji/api-sdk",
  "versions": [
    "0.1.0",
    "0.2.0",
    "0.2.0-debug.20260508173045",
    "0.3.0"
  ]
}
```

## ⚠️ 注意事项

### Debug 版本

1. **不要发布到生产环境**
2. **版本号包含时间戳，每次不同**
3. **包含 source map，包体积较大**
4. **适合快速迭代测试**

### Release 版本

1. **遵循语义化版本规范**
2. **发布前充分测试**
3. **创建 Git tag 便于追溯**
4. **及时推送 tag 到远程仓库**

## 🔍 故障排查

### 问题：发布失败

```bash
# 查看详细错误
pnpm run publish:release 2>&1 | tee publish.log

# 检查 Verdaccio 日志
tail -f verdaccio/logs/verdaccio.log
```

### 问题：版本号错误

```bash
# 重置版本号
git checkout package.json

# 重新设置
pnpm run version:patch
```

### 问题：构建失败

```bash
# 清理缓存
rm -rf dist/
rm -rf node_modules/
pnpm install

# 重新构建
pnpm run build:release
```

## 📚 相关文档

- [Verdaccio 使用指南](../../verdaccio/README.md)
- [凭据信息](../../verdaccio/credentials.md)
- [语义化版本规范](https://semver.org/lang/zh-CN/)

---

**最后更新**: 2026-05-08  
**维护者**: 知晓记团队
