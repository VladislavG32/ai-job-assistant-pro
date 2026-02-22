import { Injectable } from '@nestjs/common';
import { mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

@Injectable()
export class FilesService {
  constructor() {
    this.getUploadDir();
  }

  getUploadDir() {
    const dir = process.env.UPLOAD_DIR || './uploads';
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    return dir;
  }

  buildLocalPath(filename: string) {
    return join(this.getUploadDir(), filename);
  }
}
