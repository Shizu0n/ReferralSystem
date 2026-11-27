import { Logger as NestLogger } from '@nestjs/common';
import type { Logger as TypeOrmLogger } from 'typeorm';

/**
 * Logger do TypeORM que nunca imprime os valores dos parâmetros das queries
 * (e-mails, hashes de senha, códigos de indicação). Só a quantidade de parâmetros
 * aparece no log. Queries completas só são logadas com DB_LOGGING=true.
 */
export class TypeOrmSanitizingLogger implements TypeOrmLogger {
  private readonly logger = new NestLogger('TypeORM');

  constructor(private readonly logQueries = false) {}

  private describe(query: string, parameters?: unknown[]) {
    const count = parameters?.length ?? 0;
    return count > 0 ? `${query} -- ${count} parâmetro(s) omitido(s)` : query;
  }

  logQuery(query: string, parameters?: unknown[]) {
    if (this.logQueries) this.logger.debug(this.describe(query, parameters));
  }

  logQueryError(error: string | Error, query: string, parameters?: unknown[]) {
    const message = typeof error === 'string' ? error : error.message;
    this.logger.error(
      `Falha na query: ${message} | ${this.describe(query, parameters)}`,
    );
  }

  logQuerySlow(time: number, query: string, parameters?: unknown[]) {
    this.logger.warn(
      `Query lenta (${time} ms): ${this.describe(query, parameters)}`,
    );
  }

  logSchemaBuild(message: string) {
    if (this.logQueries) this.logger.debug(message);
  }

  logMigration(message: string) {
    this.logger.log(message);
  }

  log(level: 'log' | 'info' | 'warn', message: unknown) {
    if (level === 'warn') this.logger.warn(message);
    else if (this.logQueries) this.logger.log(message);
  }
}
