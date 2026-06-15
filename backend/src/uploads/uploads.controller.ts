
import { Controller, Post, UseInterceptors, UploadedFile, Req } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

const BACKEND_URL = process.env.BACKEND_URL || process.env.RAILWAY_PUBLIC_DOMAIN
    ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
    : 'https://shateracdemy1-production.up.railway.app';

@Controller('uploads')
export class UploadsController {
    @Post()
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads',
            filename: (req, file, callback) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                const ext = extname(file.originalname);
                callback(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
            },
        }),
        limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
    }))
    uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
        // Build full absolute URL so the frontend can display it directly
        const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
        const host = req.headers['x-forwarded-host'] || req.get('host') || 'shateracdemy1-production.up.railway.app';
        const baseUrl = `${protocol}://${host}`;
        const fullUrl = `${baseUrl}/uploads/${file.filename}`;
        return {
            filename: file.filename,
            url: fullUrl,
        };
    }
}
