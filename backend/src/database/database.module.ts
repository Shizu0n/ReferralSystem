import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/user.entity';
import { TypeOrmSanitizingLogger } from '../common/logging/typeorm-sanitizing-logger';

/**
 * Módulo centralizado de configuração do banco de dados
 * 
 * Configuração SQLite:
 * - Database: DB_PATH ou database/referral-system.db
 * - Synchronize: true (apenas desenvolvimento)
 * - Logging: erros e queries lentas sempre, sem valores dos parâmetros;
 *   queries completas só com DB_LOGGING=true
 */
@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env.DB_PATH || 'database/referral-system.db',
      entities: [User],
      synchronize: true,
      logging: true,
      logger: new TypeOrmSanitizingLogger(process.env.DB_LOGGING === 'true'),
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
