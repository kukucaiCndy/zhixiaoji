export interface IStorageProvider {
  writeTextFile(relativePath: string, content: string): Promise<void>;

  readTextFile(relativePath: string): string | null;

  downloadAndSaveImage(relativePath: string, sourceUrl: string): Promise<void>;

  getPublicUrl(relativePath: string): string;

  exists(relativePath: string): boolean;

  delete(relativePath: string): void;

  deleteDirectory(relativePath: string): void;

  ensureDir(relativePath: string): void;

  isOwnUrl(url: string): boolean;
}
