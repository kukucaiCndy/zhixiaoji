import { Global, Module } from '@nestjs/common';
import { CozeOAuthService } from './coze-oauth.service';

@Global()
@Module({
  providers: [CozeOAuthService],
  exports: [CozeOAuthService],
})
export class CozeOAuthModule {}
