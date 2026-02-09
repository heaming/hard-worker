import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Message } from '../messages/entities/message.entity';
import { Notice } from '../notices/entities/notice.entity';
import { User } from '../users/entities/user.entity';

export function getDatabaseConfig(): TypeOrmModuleOptions {
  const dbType = process.env.DB_TYPE || 'sqlite';
  const nodeEnv = process.env.NODE_ENV || 'development';

  const baseConfig = {
    entities: [Message, Notice, User],
    synchronize: nodeEnv !== 'production', // 프로덕션에서는 false
    logging: nodeEnv === 'development' ? ['error', 'warn'] : false,
  };

  switch (dbType.toLowerCase()) {
    case 'mysql':
    case 'mariadb':
      return {
        ...baseConfig,
        type: 'mysql' as const,
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '3306', 10),
        username: process.env.DB_USERNAME || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_DATABASE || 'hard_worker',
        charset: 'utf8mb4',
        timezone: '+09:00',
        extra: {
          connectionLimit: 10,
        },
      } as TypeOrmModuleOptions;

    case 'postgres':
    case 'postgresql':
      return {
        ...baseConfig,
        type: 'postgres' as const,
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        username: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_DATABASE || 'hard_worker',
      } as TypeOrmModuleOptions;

    case 'sqlite':
    default:
      return {
        ...baseConfig,
        type: 'sqlite' as const,
        database: process.env.DB_DATABASE || 'hard-worker.db',
      } as TypeOrmModuleOptions;
  }
}
