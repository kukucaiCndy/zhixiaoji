import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createSign, randomUUID } from 'crypto';
import { readFileSync, existsSync } from 'fs';

interface TokenInfo {
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: number;
}

@Injectable()
export class CozeOAuthService {
  private readonly logger = new Logger(CozeOAuthService.name);

  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly apiBase: string;
  private readonly authEndpoint: string;

  private readonly privateKey: string;
  private readonly publicKeyFingerprint: string;

  private readonly tokenInfo: TokenInfo = {
    accessToken: null,
    refreshToken: null,
    expiresAt: 0,
  };

  constructor(private readonly configService: ConfigService) {
    this.clientId = this.configService.get<string>('COZE_CLIENT_ID', '');
    this.clientSecret = this.configService.get<string>('COZE_CLIENT_SECRET', '');
    this.apiBase = this.configService.get<string>('COZE_BASE_URL', 'https://api.coze.cn');
    this.authEndpoint = this.configService.get<string>(
      'COZE_AUTH_ENDPOINT',
      'https://api.coze.cn/api/permission/oauth2/token',
    );

    this.publicKeyFingerprint = this.configService.get<string>('COZE_PUBLIC_KEY_FINGERPRINT', '');
    this.privateKey = this.loadPrivateKey();

    this.validateConfig();
  }

  private loadPrivateKey(): string {
    let key = this.configService.get<string>('COZE_PRIVATE_KEY', '');

    if ((!key || key.length < 100)) {
      const keyPath = this.configService.get<string>('COZE_PRIVATE_KEY_PATH', './coze_private_key.pem');
      try {
        if (existsSync(keyPath)) {
          key = readFileSync(keyPath, 'utf8');
          this.logger.log(`从文件读取 Coze 私钥成功，长度: ${key.length}`);
        } else {
          this.logger.warn(`Coze 私钥文件不存在: ${keyPath}`);
        }
      } catch (error: any) {
        this.logger.warn(`从文件读取 Coze 私钥失败: ${error.message}`);
      }
    } else {
      this.logger.log(`使用环境变量中的 Coze 私钥，长度: ${key.length}`);
    }

    return key;
  }

  private validateConfig(): void {
    const missing: string[] = [];
    if (!this.clientId) missing.push('COZE_CLIENT_ID');
    if (!this.clientSecret) missing.push('COZE_CLIENT_SECRET');
    if (!this.privateKey) missing.push('COZE_PRIVATE_KEY');
    if (!this.publicKeyFingerprint) missing.push('COZE_PUBLIC_KEY_FINGERPRINT');

    if (missing.length > 0) {
      this.logger.warn(`缺少 Coze OAuth 配置: ${missing.join(', ')}`);
      this.logger.warn('JWT OAuth2 认证将无法工作，请检查 .env 配置');
    }
  }

  private base64url(buffer: Buffer): string {
    return buffer
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
  }

  generateJWT(): string {
    if (!this.privateKey) {
      throw new Error('缺少 Coze 私钥');
    }
    if (!this.publicKeyFingerprint) {
      throw new Error('缺少 Coze 公钥指纹');
    }

    let key = this.privateKey;
    if (!key.includes('-----BEGIN PRIVATE KEY-----')) {
      key = '-----BEGIN PRIVATE KEY-----\n' + key;
    }
    if (!key.includes('-----END PRIVATE KEY-----')) {
      key = key + '\n-----END PRIVATE KEY-----';
    }

    const header = { alg: 'RS256', kid: this.publicKeyFingerprint, typ: 'JWT' };
    const now = Math.floor(Date.now() / 1000);
    const payload = {
      iat: now,
      exp: now + 600,
      jti: randomUUID(),
      aud: 'api.coze.cn',
      iss: this.clientId,
    };

    const encodedHeader = this.base64url(Buffer.from(JSON.stringify(header)));
    const encodedPayload = this.base64url(Buffer.from(JSON.stringify(payload)));
    const signingInput = `${encodedHeader}.${encodedPayload}`;

    const sign = createSign('RSA-SHA256');
    sign.update(signingInput);
    const signature = sign.sign(key, 'base64url');

    this.logger.log(`JWT 生成成功，长度: ${signingInput.length + signature.length + 3}`);
    return `${signingInput}.${signature}`;
  }

  async getAccessTokenByJWT(): Promise<string> {
    this.logger.log('使用 JWT 获取 Coze Access Token...');

    const jwtToken = this.generateJWT();

    const response = await fetch(this.authEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${jwtToken}`,
      },
      body: JSON.stringify({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        duration_seconds: 86399,
      }),
    });

    const data = await response.json();

    if (response.status !== 200 || !data.access_token) {
      const errorMsg = data.error_message || data.error || `HTTP ${response.status}`;
      this.logger.error(`JWT 认证失败: ${errorMsg}`);
      throw new Error(`Coze JWT 认证失败: ${errorMsg}`);
    }

    this.tokenInfo.accessToken = data.access_token;
    this.tokenInfo.refreshToken = data.refresh_token || null;
    this.tokenInfo.expiresAt = Date.now() + (data.expires_in * 1000);

    this.logger.log(`Coze Access Token 获取成功，过期时间: ${new Date(this.tokenInfo.expiresAt).toISOString()}`);
    return this.tokenInfo.accessToken!;
  }

  async getCurrentAccessToken(): Promise<string> {
    if (this.tokenInfo.accessToken && this.tokenInfo.expiresAt > Date.now() + 60000) {
      this.logger.log('使用缓存的 Coze Access Token');
      return this.tokenInfo.accessToken;
    }

    if (this.tokenInfo.refreshToken) {
      this.logger.log('Token 将过期，尝试刷新');
      try {
        return await this.refreshAccessToken();
      } catch (error: any) {
        this.logger.warn(`Token 刷新失败: ${error.message}，尝试 JWT 认证`);
      }
    }

    return this.getAccessTokenByJWT();
  }

  private async refreshAccessToken(): Promise<string> {
    if (!this.tokenInfo.refreshToken) {
      throw new Error('没有可用的 Refresh Token');
    }

    this.logger.log('刷新 Coze Access Token...');

    const response = await fetch(this.authEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        grant_type: 'refresh_token',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        refresh_token: this.tokenInfo.refreshToken,
      }),
    });

    const data = await response.json();

    if (response.status !== 200 || !data.access_token) {
      this.clearToken();
      throw new Error(`Token 刷新失败: ${data.error || data.error_description || `HTTP ${response.status}`}`);
    }

    this.tokenInfo.accessToken = data.access_token;
    this.tokenInfo.refreshToken = data.refresh_token || null;
    this.tokenInfo.expiresAt = Date.now() + (data.expires_in * 1000);

    this.logger.log('Coze Access Token 刷新成功');
    return this.tokenInfo.accessToken!;
  }

  private clearToken(): void {
    this.tokenInfo.accessToken = null;
    this.tokenInfo.refreshToken = null;
    this.tokenInfo.expiresAt = 0;
    this.logger.log('Token 缓存已清空');
  }
}
