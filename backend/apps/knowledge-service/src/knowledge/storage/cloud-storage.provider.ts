import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import * as http from 'http';
import * as https from 'https';
import { URL } from 'url';
import { IStorageProvider } from './storage-provider.interface';

@Injectable()
export class CloudStorageProvider implements IStorageProvider {
  private readonly logger = new Logger(CloudStorageProvider.name);
  private readonly publicBase: string;
  private readonly tmpDir: string;

  constructor(private readonly configService: ConfigService) {
    this.publicBase = this.configService.get('STORAGE_CLOUD_PUBLIC_BASE', '');
    this.tmpDir = path.join(os.tmpdir(), 'zhixiaoji-storage-tmp');
    if (!fs.existsSync(this.tmpDir)) {
      fs.mkdirSync(this.tmpDir, { recursive: true });
    }
    if (!this.publicBase) {
      this.logger.warn('STORAGE_CLOUD_PUBLIC_BASE 未配置，云存储返回的 URL 可能不正确');
    }
  }

  private async uploadToCloud(localPath: string, remotePath: string): Promise<void> {
    const provider = this.configService.get('STORAGE_CLOUD_PROVIDER', '');
    const endpoint = this.configService.get('STORAGE_CLOUD_ENDPOINT', '');
    const bucket = this.configService.get('STORAGE_CLOUD_BUCKET', '');
    const accessKey = this.configService.get('STORAGE_CLOUD_ACCESS_KEY', '');
    const secretKey = this.configService.get('STORAGE_CLOUD_SECRET_KEY', '');

    if (!provider || !endpoint || !bucket) {
      this.logger.warn(`云存储未完整配置 (provider=${provider}, endpoint=${endpoint}, bucket=${bucket})，跳过上传: ${remotePath}`);
      return;
    }

    this.logger.log(`TODO: 上传 ${localPath} → ${provider}/${bucket}/${remotePath}`);
    this.logger.log(`      endpoint=${endpoint}, accessKey=${accessKey ? '***' : '(未配置)'}`);
  }

  async writeTextFile(relativePath: string, content: string): Promise<void> {
    const tmpPath = path.join(this.tmpDir, relativePath);
    const tmpDir = path.dirname(tmpPath);
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
    fs.writeFileSync(tmpPath, content, 'utf-8');
    await this.uploadToCloud(tmpPath, relativePath);
  }

  readTextFile(relativePath: string): string | null {
    const tmpPath = path.join(this.tmpDir, relativePath);
    if (fs.existsSync(tmpPath)) return fs.readFileSync(tmpPath, 'utf-8');
    return null;
  }

  async downloadAndSaveImage(relativePath: string, sourceUrl: string): Promise<void> {
    const tmpPath = path.join(this.tmpDir, relativePath);
    const tmpDir = path.dirname(tmpPath);
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });

    await new Promise<void>((resolve, reject) => {
      const parsedUrl = new URL(sourceUrl);
      const httpModule = parsedUrl.protocol === 'https:' ? https : http;

      const request = httpModule.get(sourceUrl, { timeout: 30000 }, (response) => {
        if (response.statusCode && response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
          response.destroy();
          return this.downloadAndSaveImage(relativePath, response.headers.location).then(resolve).catch(reject);
        }

        if (!response.statusCode || response.statusCode < 200 || response.statusCode >= 300) {
          response.destroy();
          return reject(new Error(`HTTP ${response.statusCode}`));
        }

        const contentType = response.headers['content-type'] || '';
        if (!contentType.startsWith('image/')) {
          response.destroy();
          return reject(new Error(`Not an image: ${contentType}`));
        }

        const fileStream = fs.createWriteStream(tmpPath);
        response.pipe(fileStream);

        fileStream.on('finish', () => {
          fileStream.close();
          resolve();
        });

        fileStream.on('error', (err) => {
          fileStream.close();
          if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
          reject(err);
        });
      });

      request.on('error', (err) => {
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
        reject(err);
      });

      request.on('timeout', () => {
        request.destroy();
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
        reject(new Error('Request timeout'));
      });
    });

    await this.uploadToCloud(tmpPath, relativePath);
  }

  getPublicUrl(relativePath: string): string {
    return `${this.publicBase}/${relativePath}`;
  }

  exists(relativePath: string): boolean {
    return fs.existsSync(path.join(this.tmpDir, relativePath));
  }

  delete(relativePath: string): void {
    const tmpPath = path.join(this.tmpDir, relativePath);
    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
  }

  deleteDirectory(relativePath: string): void {
    const tmpPath = path.join(this.tmpDir, relativePath);
    if (fs.existsSync(tmpPath)) fs.rmSync(tmpPath, { recursive: true, force: true });
  }

  ensureDir(relativePath: string): void {
    const fullPath = path.join(this.tmpDir, relativePath);
    if (!fs.existsSync(fullPath)) fs.mkdirSync(fullPath, { recursive: true });
  }

  isOwnUrl(url: string): boolean {
    if (!this.publicBase) return false;
    return url.startsWith(this.publicBase);
  }
}
