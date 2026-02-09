import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';
import * as path from 'path';

// 환경 변수 로드 (.env.local 우선, 없으면 .env)
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // CORS 설정 - 프론트엔드에서 접근 가능하도록
  // Docker 환경과 로컬 환경 모두 지원
  const allowedOrigins = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://frontend:3000', // Docker 네트워크 내부
  ];
  
  app.enableCors({
    origin: (origin, callback) => {
      // origin이 없으면 (같은 origin 요청 등) 허용
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        // 개발 환경에서는 모든 origin 허용 (디버깅용)
        if (process.env.NODE_ENV === 'development') {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      }
    },
    credentials: true,
  });

  await app.listen(3001);
  console.log('🚀 Hard Worker Backend is running on http://localhost:3001');
}
bootstrap();
