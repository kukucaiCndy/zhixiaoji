import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class WechatService {
  private readonly logger = new Logger(WechatService.name);
  private readonly appId: string;
  private readonly secret: string;
  private readonly loginUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.appId = this.configService.get('WECHAT_APPID', '');
    this.secret = this.configService.get('WECHAT_SECRET', '');
    this.loginUrl =
      this.configService.get(
        'WECHAT_LOGIN_URL',
        'https://api.weixin.qq.com/sns/jscode2session',
      );
    this.logger.log(`[WechatService] 初始化 - appId: ${this.appId ? '已配置' : '未配置'}, secret: ${this.secret ? '已配置' : '未配置'}`);
  }

  async code2Session(code: string) {
    this.logger.log(`[code2Session] 开始调用 - code: ${code ? code.substring(0, 10) + '...' : '空'}`);
    this.logger.log(`[code2Session] 配置信息 - appId: ${this.appId ? '已配置' : '未配置'}, secret: ${this.secret ? '已配置' : '未配置'}`);

    if (!this.appId || !this.secret) {
      this.logger.error('[code2Session] 错误: 微信配置缺失 - 请检查 WECHAT_APPID 和 WECHAT_SECRET 环境变量');
      throw new HttpException(
        '服务器微信配置错误',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    const url = `${this.loginUrl}?appid=${this.appId}&secret=${this.secret}&js_code=${code}&grant_type=authorization_code`;
    this.logger.log(`[code2Session] 请求URL: ${this.loginUrl}?appid=${this.appId}&secret=***&js_code=${code ? code.substring(0, 10) + '...' : '空'}&grant_type=authorization_code`);

    try {
      const response = await fetch(url);
      const data = await response.json();

      this.logger.log(`[code2Session] 微信响应: ${JSON.stringify(data)}`);

      if (data.errcode) {
        this.logger.error(`[code2Session] 微信返回错误 - errcode: ${data.errcode}, errmsg: ${data.errmsg}`);
        throw new HttpException(
          `微信登录失败: ${data.errmsg} (errcode: ${data.errcode})`,
          HttpStatus.UNAUTHORIZED,
        );
      }

      this.logger.log(`[code2Session] 成功获取 openid: ${data.openid ? data.openid.substring(0, 10) + '...' : '空'}`);

      return {
        openid: data.openid as string,
        unionid: data.unionid as string | undefined,
        sessionKey: data.session_key as string,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error(`[code2Session] 调用微信服务异常: ${error instanceof Error ? error.message : String(error)}`);
      throw new HttpException(
        '微信登录服务调用失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
