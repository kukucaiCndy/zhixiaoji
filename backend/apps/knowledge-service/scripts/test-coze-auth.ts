import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { CozeOAuthService } from '../src/coze-oauth/coze-oauth.service';

async function test() {
  console.log('\n========== Coze OAuth2 认证测试 ==========\n');

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log', 'debug'],
  });
  const cozeOAuth = app.get(CozeOAuthService);

  try {
    console.log('[1/3] 生成 JWT...');
    const jwt = cozeOAuth.generateJWT();
    const jwtParts = jwt.split('.');
    console.log(`  ✅ JWT 生成成功`);
    console.log(`  Header:  ${Buffer.from(jwtParts[0], 'base64url').toString()}`);
    console.log(`  Payload: ${Buffer.from(jwtParts[1], 'base64url').toString()}`);
    console.log(`  长度: ${jwt.length}\n`);

    console.log('[2/3] 用 JWT 换取 Access Token...');
    console.log('  请求 POST https://api.coze.cn/api/permission/oauth2/token');
    console.log('  grant_type: jwt-bearer, duration_seconds: 86399\n');

    const accessToken = await cozeOAuth.getAccessTokenByJWT();
    console.log(`  ✅ Access Token 获取成功`);
    console.log(`  Token 前缀: ${accessToken.substring(0, 30)}...\n`);

    console.log('[3/3] 验证缓存...');
    const cachedToken = await cozeOAuth.getCurrentAccessToken();
    if (cachedToken === accessToken) {
      console.log('  ✅ 缓存 Token 与 JWT 返回一致，缓存正常工作\n');
    } else {
      console.log('  ⚠️ 缓存 Token 不一致\n');
    }

    console.log('========== 认证测试通过 ✅ ==========\n');
    console.log('OAuth2 认证链路正常工作，可以继续对接工作流执行。');
  } catch (error: any) {
    console.error('\n❌ 认证测试失败:', error.message);
    if (error.stack) {
      console.error('\n错误堆栈:');
      console.error(error.stack);
    }
    process.exit(1);
  } finally {
    await app.close();
  }
}

test();
