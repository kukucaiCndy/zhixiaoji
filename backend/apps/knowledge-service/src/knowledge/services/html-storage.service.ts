import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class HtmlStorageService {
  private readonly logger = new Logger(HtmlStorageService.name);
  private readonly publicBaseUrl: string;
  private readonly isCloudStorage: boolean;

  constructor(
    private readonly storageService: StorageService,
    private readonly configService: ConfigService,
  ) {
    this.publicBaseUrl = this.configService.get('PUBLIC_BASE_URL', 'http://localhost:12302');
    this.publicBaseUrl = this.publicBaseUrl.replace(/\/$/, '');
    this.isCloudStorage = this.configService.get('STORAGE_TYPE', 'local') === 'cloud';
  }

  async processAndStoreImages(chapterId: string, sectionId: string, htmlContent: string): Promise<string> {
    const sectionPrefix = `${chapterId}/${sectionId}`;
    const imagesDir = `${sectionPrefix}/images`;
    const mappingPath = `${imagesDir}/mapping.json`;

    this.storageService.ensureDir(sectionPrefix);

    const oldMapping = this.loadMapping(mappingPath);
    const { processedHtml, newMapping } = await this.processImages(htmlContent, chapterId, sectionId, imagesDir);

    if (Object.keys(newMapping).length > 0) {
      this.cleanupStaleImages(oldMapping, newMapping, imagesDir);
    }

    const mergedMapping = { ...oldMapping, ...newMapping };

    if (Object.keys(mergedMapping).length > 0) {
      this.storageService.ensureDir(imagesDir);
      this.storageService.writeTextFile(mappingPath, JSON.stringify(mergedMapping, null, 2));
    } else {
      this.storageService.delete(mappingPath);
    }

    this.logger.log(`Processed images for ${sectionPrefix}: ${Object.keys(newMapping).length} new, ${Object.keys(oldMapping).length} old, ${Object.keys(mergedMapping).length} total`);
    return processedHtml;
  }

  writeHtmlPage(chapterId: string, sectionId: string, htmlContent: string): void {
    const htmlPath = `${chapterId}/${sectionId}.html`;
    this.storageService.ensureDir(`${chapterId}`);
    this.storageService.writeTextFile(htmlPath, htmlContent);
    this.logger.log(`Generated HTML page: ${htmlPath}`);
  }

  private loadMapping(mappingPath: string): Record<string, string> {
    const content = this.storageService.readTextFile(mappingPath);
    if (!content) return {};
    try {
      return JSON.parse(content);
    } catch {
      return {};
    }
  }

  private async processImages(
    html: string,
    chapterId: string,
    sectionId: string,
    imagesDir: string,
  ): Promise<{ processedHtml: string; newMapping: Record<string, string> }> {
    const newMapping: Record<string, string> = {};
    const rewriteMapping: Record<string, string> = {};
    const imgRegex = /<img[^>]+src\s*=\s*["']([^"']+)["'][^>]*>/gi;
    const imageUrls: string[] = [];
    let match: RegExpExecArray | null;

    while ((match = imgRegex.exec(html)) !== null) {
      const src = match[1];
      if (src.startsWith('data:')) continue;
      if (this.storageService.isOwnUrl(src)) {
        if (this.isCloudStorage) {
          this.logger.log(`Skipping cloud-hosted image: ${src}`);
          continue;
        }
        const marker = '/html-pages/';
        const idx = src.indexOf(marker);
        if (idx === -1) continue;
        const relativePath = src.substring(idx + marker.length);
        const fullUrl = `${this.publicBaseUrl}${marker}${relativePath}`;
        if (src === fullUrl) {
          this.logger.log(`Skipping already-hosted image: ${src}`);
          continue;
        }
        if (!imageUrls.includes(src)) {
          imageUrls.push(src);
          rewriteMapping[src] = fullUrl;
        }
        this.logger.log(`Rewriting hosted image: ${src} → ${fullUrl}`);
        continue;
      }
      if (!imageUrls.includes(src)) {
        imageUrls.push(src);
      }
    }

    if (imageUrls.length === 0) {
      return { processedHtml: html, newMapping };
    }

    this.storageService.ensureDir(imagesDir);

    const downloadTasks = imageUrls.map(async (originalUrl) => {
      const urlHash = crypto.createHash('md5').update(originalUrl).digest('hex');
      const ext = this.guessExtension(originalUrl);
      const imageFileName = `${urlHash}${ext}`;
      const imageRelativePath = `${imagesDir}/${imageFileName}`;

      try {
        if (this.storageService.exists(imageRelativePath)) {
          this.logger.log(`Skipping existing image: ${imageFileName}`);
        } else {
          await this.storageService.downloadAndSaveImage(imageRelativePath, originalUrl);
        }
        const localUrl = `${this.publicBaseUrl}/html-pages/${imagesDir}/${imageFileName}`;
        newMapping[originalUrl] = localUrl;
      } catch (error: any) {
        this.logger.warn(`Failed to download image: ${originalUrl}, ${error.message}`);
      }
    });

    await Promise.all(downloadTasks);

    let processedHtml = html;
    for (const [originalUrl, localUrl] of Object.entries(rewriteMapping)) {
      processedHtml = processedHtml.split(originalUrl).join(localUrl);
    }
    for (const [originalUrl, localUrl] of Object.entries(newMapping)) {
      processedHtml = processedHtml.split(originalUrl).join(localUrl);
    }

    return { processedHtml, newMapping };
  }

  private cleanupStaleImages(
    oldMapping: Record<string, string>,
    newMapping: Record<string, string>,
    imagesDir: string,
  ): void {
    const newValues = new Set(Object.values(newMapping));
    for (const localUrl of Object.values(oldMapping)) {
      if (newValues.has(localUrl)) continue;
      const filePath = this.extractStoragePath(localUrl);
      if (!filePath) continue;
      if (this.storageService.exists(filePath)) {
        this.storageService.delete(filePath);
        this.logger.log(`Cleaned up stale image: ${filePath}`);
      }
    }
  }

  private extractStoragePath(url: string): string | null {
    const marker = '/html-pages/';
    const idx = url.indexOf(marker);
    if (idx === -1) return null;
    return url.substring(idx + marker.length);
  }

  private guessExtension(url: string): string {
    const cleanUrl = url.split('?')[0].split('#')[0];
    const extMatch = cleanUrl.match(/\.(png|jpg|jpeg|gif|svg|webp|bmp|ico)$/i);
    return extMatch ? `.${extMatch[1].toLowerCase()}` : '.jpg';
  }

  getAccessUrl(chapterId: string, sectionId: string): string {
    return `${this.publicBaseUrl}/html-pages/${chapterId}/${sectionId}.html`;
  }

  getFallbackPageUrl(): string {
    return `${this.publicBaseUrl}/html-pages/404.html`;
  }

  deleteSectionDirectory(chapterId: string, sectionId: string): void {
    this.storageService.deleteDirectory(`${chapterId}/${sectionId}`);
    this.storageService.delete(`${chapterId}/${sectionId}.html`);
    this.logger.log(`Deleted section directory: ${chapterId}/${sectionId}`);
  }

  deleteChapterDirectory(chapterId: string): void {
    this.storageService.deleteDirectory(chapterId);
    this.logger.log(`Deleted chapter directory: ${chapterId}`);
  }
}
