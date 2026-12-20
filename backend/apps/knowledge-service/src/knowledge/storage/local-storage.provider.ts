import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import * as http from 'http';
import * as https from 'https';
import { URL } from 'url';
import { IStorageProvider } from './storage-provider.interface';

@Injectable()
export class LocalStorageProvider implements IStorageProvider {
  private readonly logger = new Logger(LocalStorageProvider.name);
  private readonly baseDir: string;
  private readonly publicBase: string;

  constructor(private readonly configService: ConfigService) {
    this.baseDir = path.resolve(process.cwd(), 'html-pages');
    const port = this.configService.get('KNOWLEDGE_SERVICE_PORT', '12303');
    const host = this.configService.get('HOST', 'localhost');
    this.publicBase = `http://${host}:${port}/html-pages`;
    this.ensureDir('');
  }

  async writeTextFile(relativePath: string, content: string): Promise<void> {
    const fullPath = path.join(this.baseDir, relativePath);
    fs.writeFileSync(fullPath, content, 'utf-8');
  }

  readTextFile(relativePath: string): string | null {
    const fullPath = path.join(this.baseDir, relativePath);
    if (!fs.existsSync(fullPath)) return null;
    return fs.readFileSync(fullPath, 'utf-8');
  }

  async downloadAndSaveImage(relativePath: string, sourceUrl: string): Promise<void> {
    const fullPath = path.join(this.baseDir, relativePath);
    return new Promise<void>((resolve, reject) => {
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

        const fileStream = fs.createWriteStream(fullPath);
        response.pipe(fileStream);

        fileStream.on('finish', () => {
          fileStream.close();
          resolve();
        });

        fileStream.on('error', (err) => {
          fileStream.close();
          if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
          reject(err);
        });
      });

      request.on('error', (err) => {
        if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
        reject(err);
      });

      request.on('timeout', () => {
        request.destroy();
        if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
        reject(new Error('Request timeout'));
      });
    });
  }

  getPublicUrl(relativePath: string): string {
    return `${this.publicBase}/${relativePath}`;
  }

  exists(relativePath: string): boolean {
    return fs.existsSync(path.join(this.baseDir, relativePath));
  }

  delete(relativePath: string): void {
    const fullPath = path.join(this.baseDir, relativePath);
    if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
  }

  deleteDirectory(relativePath: string): void {
    const fullPath = path.join(this.baseDir, relativePath);
    if (fs.existsSync(fullPath)) fs.rmSync(fullPath, { recursive: true, force: true });
  }

  ensureDir(relativePath: string): void {
    const fullPath = path.join(this.baseDir, relativePath);
    if (!fs.existsSync(fullPath)) fs.mkdirSync(fullPath, { recursive: true });
  }

  isOwnUrl(url: string): boolean {
    return url.includes('/html-pages/');
  }
}
