import { promises as fs } from 'fs';
import path from 'path';
import { getEncryptionService } from '../encryption';

export class SecureStorageService {
  private storageDir: string;
  private encryptionService = getEncryptionService();

  constructor(storageDir?: string) {
    this.storageDir = storageDir || path.join(process.cwd(), 'storage', 'secure');
  }

  async ensureStorageDir(): Promise<void> {
    await fs.mkdir(this.storageDir, { recursive: true });
  }

  // Save encrypted file
  async saveFile(
    fileName: string,
    data: Buffer | string,
    userId: string
  ): Promise<string> {
    await this.ensureStorageDir();

    const userDir = path.join(this.storageDir, userId);
    await fs.mkdir(userDir, { recursive: true });

    const filePath = path.join(userDir, fileName);
    
    // Convert string to buffer if needed
    const buffer = typeof data === 'string' ? Buffer.from(data) : data;
    
    // Encrypt the data
    const encryptedData = this.encryptionService.encryptBuffer(buffer);
    
    // Save encrypted file
    await fs.writeFile(filePath, encryptedData);
    
    // Return relative path
    return path.relative(this.storageDir, filePath);
  }

  // Read encrypted file
  async readFile(relativePath: string): Promise<Buffer> {
    const filePath = path.join(this.storageDir, relativePath);
    
    // Check if file exists
    try {
      await fs.access(filePath);
    } catch {
      throw new Error('File not found');
    }
    
    // Read encrypted file
    const encryptedData = await fs.readFile(filePath);
    
    // Decrypt and return
    return this.encryptionService.decryptBuffer(encryptedData);
  }

  // Delete file
  async deleteFile(relativePath: string): Promise<void> {
    const filePath = path.join(this.storageDir, relativePath);
    
    try {
      await fs.unlink(filePath);
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  }

  // Delete all user files
  async deleteUserFiles(userId: string): Promise<void> {
    const userDir = path.join(this.storageDir, userId);
    
    try {
      await fs.rmdir(userDir, { recursive: true });
    } catch (error) {
      console.error('Error deleting user directory:', error);
    }
  }

  // Get file metadata (without decrypting)
  async getFileMetadata(relativePath: string): Promise<{
    size: number;
    created: Date;
    modified: Date;
  }> {
    const filePath = path.join(this.storageDir, relativePath);
    const stats = await fs.stat(filePath);
    
    return {
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime,
    };
  }

  // List user files
  async listUserFiles(userId: string): Promise<string[]> {
    const userDir = path.join(this.storageDir, userId);
    
    try {
      const files = await fs.readdir(userDir);
      return files.map(file => path.join(userId, file));
    } catch {
      return [];
    }
  }

  // Save encrypted JSON data
  async saveJson(
    fileName: string,
    data: any,
    userId: string
  ): Promise<string> {
    const jsonString = JSON.stringify(data);
    return this.saveFile(fileName, jsonString, userId);
  }

  // Read encrypted JSON data
  async readJson<T>(relativePath: string): Promise<T> {
    const buffer = await this.readFile(relativePath);
    const jsonString = buffer.toString('utf8');
    return JSON.parse(jsonString) as T;
  }
}

// Singleton instance
let secureStorage: SecureStorageService | null = null;

export function getSecureStorage(): SecureStorageService {
  if (!secureStorage) {
    secureStorage = new SecureStorageService();
  }
  return secureStorage;
}