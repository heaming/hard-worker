import { Module, Global } from '@nestjs/common';

// @nestjs/config가 설치되지 않은 경우를 대비한 간단한 ConfigModule
// 환경 변수는 process.env로 직접 접근 가능
@Global()
@Module({
  imports: [],
  exports: [],
})
export class ConfigModule {
  // 환경 변수는 process.env로 직접 접근
  // .env 파일은 dotenv 패키지로 로드하거나
  // NestJS의 ConfigModule을 사용할 수 있습니다
}
