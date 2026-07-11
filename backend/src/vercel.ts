import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ExpressAdapter } from '@nestjs/platform-express';
import express from 'express';
import { Request, Response, NextFunction } from 'express';

const server = express();
let isAppInitialized = false;

export const bootstrap = async () => {
  if (isAppInitialized) return;
  
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server));
  
  // Apply CORS middleware (same as main.ts)
  app.use((req: Request, res: Response, next: NextFunction) => {
    const allowedOrigins = [
      'https://www.alshateracademy.com',
      'https://alshateracademy.com',
      'https://shateracdemy1.vercel.app'
    ];

    const origin = req.headers.origin || '';
    const isSubdomain = /\.alshateracademy\.com$/.test(origin);
    const isLocalhost = /^http:\/\/localhost:\d+$/.test(origin);
    const isVercel = /\.vercel\.app$/.test(origin);

    if (allowedOrigins.includes(origin) || isSubdomain || isLocalhost || isVercel) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    }

    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
    res.setHeader('Access-Control-Max-Age', '86400');

    if (req.method === 'OPTIONS') {
      res.status(200).end();
      return;
    }

    next();
  });

  await app.init();
  isAppInitialized = true;
};

export default async (req: any, res: any) => {
  await bootstrap();
  server(req, res);
};
export { server };
