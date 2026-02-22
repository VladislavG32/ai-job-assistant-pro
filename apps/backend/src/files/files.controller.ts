import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { diskStorage } from 'multer';
import { extname } from 'node:path';
import { FilesService } from './files.service';

function safeFilename(originalname: string) {
  const ext = extname(originalname).toLowerCase();
  const base = originalname.replace(ext, '').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 50);
  return `${Date.now()}_${base}${ext}`;
}

@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @UseGuards(JwtAuthGuard)
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => cb(null, process.env.UPLOAD_DIR || './uploads'),
        filename: (req, file, cb) => cb(null, safeFilename(file.originalname)),
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter(req, file, cb) {
        const okExts = ['.pdf', '.doc', '.docx'];
        const ext = extname(file.originalname).toLowerCase();
        if (!okExts.includes(ext)) return cb(new BadRequestException('Допустимы только PDF/DOC/DOCX') as any, false);
        cb(null, true);
      },
    }),
  )
  upload(@CurrentUser() user: any, @UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Файл не загружен');

    return {
      ok: true,
      userId: user.id,
      file: {
        originalName: file.originalname,
        filename: file.filename,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path,
      },
      note: 'На проде подключить S3/MinIO + антивирус и MIME validation',
    };
  }
}
