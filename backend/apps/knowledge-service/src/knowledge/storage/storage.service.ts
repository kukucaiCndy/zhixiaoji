import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LocalStorageProvider } from './local-storage.provider';
import { CloudStorageProvider } from './cloud-storage.provider';
import { IStorageProvider } from './storage-provider.interface';

@Injectable()
export class StorageService {
  private readonly provider: IStorageProvider;

  constructor(
    private readonly configService: ConfigService,
    localProvider: LocalStorageProvider,
    cloudProvider: CloudStorageProvider,
  ) {
    const storageType = this.configService.get('STORAGE_TYPE', 'local');
    this.provider = storageType === 'cloud' ? cloudProvider : localProvider;
  }

  async writeTextFile(relativePath: string, content: string): Promise<void> {
    return this.provider.writeTextFile(relativePath, content);
  }

  readTextFile(relativePath: string): string | null {
    return this.provider.readTextFile(relativePath);
  }

  async downloadAndSaveImage(relativePath: string, sourceUrl: string): Promise<void> {
    return this.provider.downloadAndSaveImage(relativePath, sourceUrl);
  }

  getPublicUrl(relativePath: string): string {
    return this.provider.getPublicUrl(relativePath);
  }

  exists(relativePath: string): boolean {
    return this.provider.exists(relativePath);
  }

  delete(relativePath: string): void {
    this.provider.delete(relativePath);
  }

  deleteDirectory(relativePath: string): void {
    this.provider.deleteDirectory(relativePath);
  }

  ensureDir(relativePath: string): void {
    this.provider.ensureDir(relativePath);
  }

  isOwnUrl(url: string): boolean {
    return this.provider.isOwnUrl(url);
  }
}
