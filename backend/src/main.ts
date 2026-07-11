import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Request, Response, NextFunction } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS Middleware - handles all origins including Railway Load Balancer
  // Must be registered BEFORE any routes or guards
  // Handles preflight OPTIONS requests immediately (before JWT guards run)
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

    // Respond immediately to preflight OPTIONS — before any guards or interceptors
    if (req.method === 'OPTIONS') {
      res.status(200).end();
      return;
    }

    next();
  });

  const port = process.env.PORT || 4000;
  await app.listen(port, '0.0.0.0');

  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
