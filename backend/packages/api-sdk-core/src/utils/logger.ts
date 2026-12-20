export interface LoggerConfig {
  enabled: boolean;
}

let globalLoggerConfig: LoggerConfig = {
  enabled: false,
};

export function setLoggerEnabled(enabled: boolean): void {
  globalLoggerConfig.enabled = enabled;
}

export function isLoggerEnabled(): boolean {
  return globalLoggerConfig.enabled;
}

export function logApiRequest(method: string, url: string, headers: Record<string, string>, body?: any): void {
  if (!globalLoggerConfig.enabled) return;

  console.log('[SDK Request]', method, url);
  console.log('[SDK Headers]', JSON.stringify(headers, null, 2));
  if (body) {
    console.log('[SDK Body]', JSON.stringify(body, null, 2));
  }
}

export function logApiResponse(method: string, url: string, response: any): void {
  if (!globalLoggerConfig.enabled) return;

  console.log('[SDK Response]', method, url);
  console.log('[SDK Result]', JSON.stringify(response, null, 2));
}

export function logApiError(method: string, url: string, error: any): void {
  if (!globalLoggerConfig.enabled) return;

  console.error('[SDK Error]', method, url);
  console.error('[SDK Error Detail]', error);
}
