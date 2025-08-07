import crypto from 'crypto';

const algorithm = 'aes-256-gcm';
const keyLength = 32;
const ivLength = 16;
const saltLength = 64;
const tagLength = 16;
const pbkdf2Iterations = 100000;

export class EncryptionService {
  private secretKey: string;

  constructor(secretKey?: string) {
    this.secretKey = secretKey || process.env.ENCRYPTION_KEY || '';
    
    if (!this.secretKey || this.secretKey.length < 32) {
      throw new Error('Encryption key must be at least 32 characters long');
    }
  }

  // Encrypt sensitive data
  encrypt(text: string): string {
    const salt = crypto.randomBytes(saltLength);
    const key = crypto.pbkdf2Sync(this.secretKey, salt, pbkdf2Iterations, keyLength, 'sha256');
    const iv = crypto.randomBytes(ivLength);
    
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    
    const encrypted = Buffer.concat([
      cipher.update(text, 'utf8'),
      cipher.final()
    ]);
    
    const tag = cipher.getAuthTag();
    
    return Buffer.concat([salt, iv, tag, encrypted]).toString('base64');
  }

  // Decrypt sensitive data
  decrypt(encryptedData: string): string {
    const buffer = Buffer.from(encryptedData, 'base64');
    
    const salt = buffer.slice(0, saltLength);
    const iv = buffer.slice(saltLength, saltLength + ivLength);
    const tag = buffer.slice(saltLength + ivLength, saltLength + ivLength + tagLength);
    const encrypted = buffer.slice(saltLength + ivLength + tagLength);
    
    const key = crypto.pbkdf2Sync(this.secretKey, salt, pbkdf2Iterations, keyLength, 'sha256');
    
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    decipher.setAuthTag(tag);
    
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final()
    ]);
    
    return decrypted.toString('utf8');
  }

  // Hash data (one-way, for comparison)
  hash(data: string): string {
    return crypto
      .createHash('sha256')
      .update(data)
      .digest('hex');
  }

  // Generate a random token
  generateToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  // Encrypt object (converts to JSON first)
  encryptObject(obj: any): string {
    return this.encrypt(JSON.stringify(obj));
  }

  // Decrypt object (parses JSON after decryption)
  decryptObject<T>(encryptedData: string): T {
    const decrypted = this.decrypt(encryptedData);
    return JSON.parse(decrypted) as T;
  }

  // Mask sensitive data for logging
  maskSensitiveData(data: string, visibleChars: number = 4): string {
    if (data.length <= visibleChars) {
      return '*'.repeat(data.length);
    }
    
    const visible = data.slice(0, visibleChars);
    const masked = '*'.repeat(Math.max(data.length - visibleChars, 8));
    
    return `${visible}${masked}`;
  }

  // Encrypt file buffer
  encryptBuffer(buffer: Buffer): Buffer {
    const salt = crypto.randomBytes(saltLength);
    const key = crypto.pbkdf2Sync(this.secretKey, salt, pbkdf2Iterations, keyLength, 'sha256');
    const iv = crypto.randomBytes(ivLength);
    
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    
    const encrypted = Buffer.concat([
      cipher.update(buffer),
      cipher.final()
    ]);
    
    const tag = cipher.getAuthTag();
    
    return Buffer.concat([salt, iv, tag, encrypted]);
  }

  // Decrypt file buffer
  decryptBuffer(encryptedBuffer: Buffer): Buffer {
    const salt = encryptedBuffer.slice(0, saltLength);
    const iv = encryptedBuffer.slice(saltLength, saltLength + ivLength);
    const tag = encryptedBuffer.slice(saltLength + ivLength, saltLength + ivLength + tagLength);
    const encrypted = encryptedBuffer.slice(saltLength + ivLength + tagLength);
    
    const key = crypto.pbkdf2Sync(this.secretKey, salt, pbkdf2Iterations, keyLength, 'sha256');
    
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    decipher.setAuthTag(tag);
    
    return Buffer.concat([
      decipher.update(encrypted),
      decipher.final()
    ]);
  }
}

// Singleton instance
let encryptionService: EncryptionService | null = null;

export function getEncryptionService(): EncryptionService {
  if (!encryptionService) {
    encryptionService = new EncryptionService();
  }
  return encryptionService;
}