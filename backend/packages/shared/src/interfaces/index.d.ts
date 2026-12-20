export interface TokenPair {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}
export interface RefreshTokenPayload {
    tokenId: string;
    userId: string;
    userType: 'user' | 'admin';
}
export interface WechatLoginResult {
    openid: string;
    unionid?: string;
    sessionKey: string;
}
