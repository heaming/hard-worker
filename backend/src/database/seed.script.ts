import { DataSource } from 'typeorm';
import { Message } from '../messages/entities/message.entity';
import { Notice } from '../notices/entities/notice.entity';
import { User } from '../users/entities/user.entity';
import { seedDatabase } from './seed';
import { getDatabaseConfig } from '../config/database.config';

// 시드 스크립트용 DataSource 설정
function getSeedDataSourceConfig() {
  const dbType = process.env.DB_TYPE || 'sqlite';
  const nodeEnv = process.env.NODE_ENV || 'development';

  const baseConfig = {
    entities: [Message, Notice, User],
    synchronize: true,
    logging: true,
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
      };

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
      };

    case 'sqlite':
    default:
      return {
        ...baseConfig,
        type: 'sqlite' as const,
        database: process.env.DB_DATABASE || 'hard-worker.db',
      };
  }
}

const dataSource = new DataSource(getSeedDataSourceConfig());

async function runSeed() {
  try {
    await dataSource.initialize();
    console.log('📦 Database connected');
    
    await seedDatabase(dataSource);
    
    await dataSource.destroy();
    console.log('✅ Seed completed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

runSeed();
